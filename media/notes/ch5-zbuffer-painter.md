# The z-buffer vs the painter's algorithm

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. The z-buffer vs the painter's algorithm

This explainer compares the two classic answers to the visibility question: sort the polygons and paint back to front, or keep a depth for every pixel. We will see why GPUs chose the second one.

## 2. The problem

The pipeline processes primitives one at a time and in whatever order the application sends them. Without hidden-surface removal, whatever is drawn last at a pixel wins, even if it is behind something else. There are two families of solutions. Object-space algorithms compare polygons with each other to find an order or the visible pieces. Image-space algorithms work at each pixel, asking which surface is nearest along that projector.

## 3. Painter's algorithm

The painter's algorithm copies what a painter does: background first, foreground last, so the near paint covers the far paint. Sort the polygons by depth, draw them from farthest to nearest, and no depth buffer is needed. The costs: sorting takes time proportional to n log n, you need every polygon before you can draw the first one, which fights the pipeline, and the sort must be redone whenever the camera moves. It survives today mainly for transparent objects, which must be blended back to front.

## 4. Where sorting breaks

Sorting by one depth value per polygon can fail completely. Here red covers green, green covers blue and blue covers red. Whatever order you choose, one overlap comes out wrong. The same happens when two polygons pass through each other: each is in front over part of its area. The only fix is to split polygons into pieces that can be ordered, which is complicated and expensive.

## 5. z-buffer trace at one pixel

The z-buffer keeps one depth per pixel. Let us trace a single pixel that receives three fragments. At the start of the frame the depth is cleared to one, the farthest value, and the color to the background. The green fragment arrives with depth zero point six two. That is less than one, so green is written and the stored depth becomes zero point six two. The red fragment has depth zero point three five, less than zero point six two, so it replaces green. The blue fragment has zero point four eight, which is greater than zero point three five, so it is discarded. The final color is red, the nearest surface. Try the fragments in any other order and you get the same answer. That order independence is why the z-buffer suits a pipeline.

## 6. Side by side

Side by side. The painter's algorithm works in object space, needs a sort, uses no extra memory, fails on cyclic overlap, and its cost grows with the number of polygons. The z-buffer works in image space, accepts any order, needs one depth value per pixel, handles every overlap correctly, and its cost grows with the number of fragments. Memory used to be the z-buffer's weakness; at nineteen twenty by ten eighty with four bytes per pixel it is about eight megabytes, which is nothing for a modern GPU.

## 7. Using it correctly in WebGL

In WebGL: enable the depth test once, and clear the depth buffer every frame along with the color buffer. Back-face culling is an optional helper that removes faces pointing away from the viewer before they are rasterized, saving work, but it does not replace the depth test. Two classic quiz traps: the z-buffer stores depth, not color, and enabling the test without clearing the depth buffer is not enough. When you draw lines exactly on top of filled polygons, add polygon offset so rounding does not break the lines.

