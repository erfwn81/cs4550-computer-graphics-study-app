# Chapter 4 quick review

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Chapter 4 quick review

This is the quick review of Chapter 4, geometric objects and transformations. In about seven minutes we go through the formulas you should be able to write from memory, the orders you must get right, and the traps that show up again and again in quiz and exam options.

## 2. Points, vectors, affine space

Points are locations, vectors are directions with lengths. Point minus point gives a vector, point plus vector gives a point, and that is the only bridge between them. You cannot add points, except in an affine sum, where the weights add up to one. If the weights are also non negative, you stay inside the convex hull, the smallest convex shape around the points. For a triangle, those weights reach every point inside and on the edges. A basis, or coordinate system, has no origin and describes only vectors. A frame is an origin plus a basis and can describe points. When a quiz shows axes drawn from a labeled origin, the term is frame.

## 3. Dot, cross, normal

The angle formula: cosine theta equals u dot v over the product of the lengths. For homogeneous vectors ignore the zero in the fourth place. The standard quiz pair, two, two, one, zero and one, zero, one, zero, has dot product three and lengths three and root two, so cosine theta is one over root two and the angle is forty five degrees. The normal of a triangle is the cross product of two edges from the same corner, p one minus p zero cross p two minus p zero. Its direction follows the right hand rule, and reversing the vertex order flips it. A zero dot product means perpendicular; a zero cross product means parallel.

## 4. Homogeneous coordinates

Points get w equals one, vectors w equals zero. The translation sits in the last column of the matrix and is multiplied by w, so it moves points and leaves vectors alone. That is why translation is the affine transformation that does not apply to vectors. The key advantage of homogeneous coordinates: every affine transformation, translation included, is a four by four matrix, so any chain of them can be multiplied into one matrix. An affine matrix has last row zero, zero, zero, one, so points stay points and vectors stay vectors. A change of frame is a matrix whose columns are the new basis vectors and the new origin.

## 5. Frames in WebGL

Memorize the order of frames: model, world, eye, clip, normalized device, window. The model view matrix takes model coordinates through world to eye coordinates. The projection matrix takes eye coordinates to clip coordinates, which is what the vertex shader outputs in gl underscore Position. Clip coordinates are not normalized. The fixed function hardware divides by w to get normalized device coordinates, the cube from minus one to one, and the viewport maps that to pixels. The two traps: swapping eye and clip, and calling clip coordinates normalized.

## 6. The basic matrices

Here are the upper three by three blocks of the rotation matrices. The row and column of the axis are identity. R x and R z have minus sine above the diagonal; R y has plus sine in the top row and minus sine in the bottom row, because a positive rotation about y turns z toward x. Rotation inverses are transposes. Translation puts the shift in the last column, and its inverse is the opposite shift. Scaling puts factors on the diagonal, and a negative factor reflects: scale by minus one, one, one reflects about the y z plane. The x shear puts cotangent theta in row one, column two, and its inverse is the shear by minus theta.

## 7. Identify a matrix fast

A quick recipe for naming a matrix. Look at the last column first: anything nonzero above the bottom is a translation. Then look at the upper three by three block. If it is diagonal, it is a scaling, and a negative entry means a reflection. If there is exactly one extra entry off the diagonal, it is a shear: the row of that entry is the coordinate that changes and the column is the coordinate driving it, and an entry of one means forty five degrees. If one row and column are identity and the other two mix cosines and sines with opposite signs, it is a rotation about that axis. Rotation plus translation together is a rigid body transformation, as in the week six quiz.

## 8. Order: read right to left

The order rule: the matrix nearest the point acts first, so read right to left. In A B C p, C is first. Translation followed by scaling is S T P. Rotation about a fixed point is T of p f, then R, then T of minus p f, written left to right, with T of minus p f acting first. The instance transformation is T R S: scale, rotate, then translate. On the right, the numbers: translate by three after scaling by two takes one, one to five, two, but translate first and scale second gives eight, two. Pairs that commute: two scalings, two translations, and two rotations about the same axis. Two rotations about different axes do not. And in MV dot js code, the transformation specified last is applied first.

## 9. Cube and WebGL facts

The cube facts. The quad function makes two triangles, a b c and a c d. Faces are outward when listed counter clockwise from outside, which is the right hand rule, and order does matter. Topology, the connectivity, holds when geometry, the positions, changes; not the other way around. Draw arrays uses only a vertex array; draw elements uses vertices plus an index array in an element array buffer, which separates geometry from topology, and with triangle strips it is the expected most efficient cube. Matrices go to the shader with uniform matrix four f v, transpose false, and flatten, because GLSL is column major. Remember that the mat4 constructor in GLSL is filled column by column too.

## 10. Traps in the answer options

Finally the distractors that keep appearing. T S P offered for translate then scale; the right answer is S T P. Geometry holds even if topology changes; false, it is topology that holds. Clip coordinates are a normalized system; false, normalized device coordinates come after the divide by w. An R y matrix drawn with the sign pattern of R x or R z, which is actually a rotation by minus theta. And the frame order with eye and clip swapped. If you can spot these five, you will avoid most of the easy point losses on this chapter. Good luck.

