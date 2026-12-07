# How the pipeline stages fit together

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. How the pipeline stages fit together

This explainer follows one simple object, a square made of two triangles, through every stage of the graphics pipeline, and counts how much work each stage does. The goal is to see why the stages come in this order and what flows between them.

## 2. Why a pipeline at all?

Graphics applies the same operations to huge amounts of data: every vertex gets transformed the same way, and every pixel gets colored by the same rules. That is the ideal situation for a pipeline. While one stage works on one batch of data, the next stage works on the batch before it, so all stages are busy at once. And within a stage, independent items can be processed in parallel by many cores. The cost is latency: each item takes longer to get from the beginning to the end. But what matters for a frame is throughput, how many vertices and pixels finish per second.

## 3. The input: six vertices

Here is the input. A square is two triangles, and with plain triangles each one lists its own three vertices, so there are six vertices in the array, with two corners repeated. The array is copied to the GPU once with bufferData, and drawArrays with triangles and a count of six starts the pipeline. Suppose that after all the transformations this square covers exactly one hundred by one hundred pixels on screen. Let's follow it.

## 4. Stage by stage

Watch the data change form as it moves right. The vertex processor receives the six vertices and runs the vertex shader six times, once per vertex, each independently of the others. Each run outputs a transformed position, and possibly a color. The primitive assembler groups the vertices three at a time into two triangles, and the clipper checks them against the view volume. Both are fully inside, so both pass unchanged. The rasterizer works out which pixels each triangle covers. Together they cover ten thousand pixels, so it produces about ten thousand fragments, each with a location, a depth, and interpolated values such as color. The fragment processor runs the fragment shader once per fragment, about ten thousand times, and decides each final color. Fragments that survive, here all of them, are written into the framebuffer. Count the work: six vertex shader runs against ten thousand fragment shader runs. Fragment work usually dominates, which is one reason GPUs have so many cores.

## 5. Inside the rasterizer

Zoom in on the rasterizer, the stage that changes the kind of data in the pipeline. Before it, everything is described by vertices. After it, everything is fragments. For each primitive it asks which pixel centers lie inside, shown here as the shaded cells. For each one it produces a fragment, a potential pixel, carrying its location in the framebuffer, a color and a depth. Any value the vertex shader output at the vertices, such as a color or texture coordinates, is interpolated across the triangle, so a fragment halfway between a red vertex and a blue vertex gets a purple color.

## 6. Why this order and no other

The order is forced by the data. Primitive assembly needs vertices in their final positions, so vertex processing comes first. Clipping needs whole primitives, because a triangle whose three vertices are outside the view can still cut across it, so assembly comes before clipping. Rasterization comes after clipping so no time is wasted making fragments that would land off-screen. Fragment processing needs fragments, which only exist after rasterization. And at the end, the depth test discards fragments hidden behind others, and blending can mix a fragment with the color already stored. If you remember why, you never need to memorize the order.

## 7. What to remember

The data changes form along the pipeline: vertices, then primitives, then fragments, then pixels. The vertex shader runs once per vertex and the fragment shader once per fragment, which is usually far more often. The primitive assembler creates lines and polygons from vertices, so that clipping can work on whole primitives. And only the vertex and fragment stages are programmable; the rest is fixed hardware.

