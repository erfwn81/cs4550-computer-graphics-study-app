# Picking with color

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Why picking is hard

Picking means the user points at something and the program learns which object it was. The answer we want is an object, not a position. That is hard because the rendering pipeline is a one way street. Vertices become primitives, primitives become fragments, fragments become pixels, and the hardware cannot run that backwards. A finished pixel has no memory of which primitive produced it. And the answer may not even be unique, since several objects can cover the same pixel. Long ago, light pens made picking easy because the display list was drawn at precise times. Today we need a trick.

## 2. Four approaches

There are four classic approaches. Selection shrinks the clipping region around the cursor and records which primitives survive into a hit list. It existed in old OpenGL and is deprecated now. Ray casting shoots a ray from the center of projection through the mouse position and finds the nearest intersection: natural for ray tracers, extra work for a pipeline. Bounding boxes test the click against each object's axis-aligned extent; it is fast, but a click in the empty corner of a box still counts as a hit. Picking with color costs one extra render pass, but it is exact to the pixel and uses only what WebGL already offers.

## 3. The idea

The idea in one picture. Render the scene a second time into a color buffer that is never displayed. In that pass, every object is drawn in its own unique flat color, which acts as its ID. When the user clicks, read the one pixel under the cursor from the hidden buffer. Here it is pure green, and the table says green is object two, the triangle. Then render the real scene as usual. The user never sees the strange flat colors.

## 4. Reading the pixel

Let us do the read with numbers. The canvas is four hundred by three hundred, the mouse is at pixel one twenty, fifty measured from the top left, and each object's id is stored in the red channel as id over two fifty five. Read pixels uses WebGL's convention, with rows counted from the bottom. Row fifty from the top is row three hundred minus one minus fifty, which is two forty nine, from the bottom. So we call read pixels at one twenty, two forty nine, for a one by one block, in RGBA unsigned bytes, into a four byte array. If it returns two, zero, zero, two fifty five, the red byte is two, so the user clicked object two. All zeros in red means the black background: nothing was picked.

## 5. The pick pass

Here is the pick pass. Bind the off-screen framebuffer, clear it to black, and draw every object with a uniform color whose red byte is its index plus one. Then read the pixel under the mouse, flipping y, and unbind the framebuffer so normal rendering goes back to the visible canvas. The hidden buffer is a framebuffer object with a texture or renderbuffer attached as its color attachment. Chapter 7 covers framebuffer objects in detail, and it is where the textbook finishes developing this method.

## 6. Pitfalls

Pitfalls to avoid. Use flat colors only: lighting, blending or antialiasing would change the stored color and break the lookup. Keep the depth test on so that where objects overlap, the front one wins. Flip y, because read pixels counts from the bottom. Remember that read pixels is slow, since it pulls data back against the pipeline; call it once per click, not every frame. And reserve black, id zero, for the background, so that clicking empty space returns nothing.

