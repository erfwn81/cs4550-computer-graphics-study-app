# Why homogeneous coordinates work

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. The problem with three numbers

Homogeneous coordinates often feel like a magic trick, so let us build them up slowly. Start with what goes wrong with three numbers. First, the triple one, two, three could be a point or a vector, and the computer cannot tell. Second, rotations and scalings are matrix multiplications, but translation is an addition: p prime equals p plus d. We would love a single tool, so that a whole chain of operations collapses into one matrix. But no three by three matrix can translate: any matrix times the zero vector is zero, so the origin can never move. We need something extra.

## 2. Add a fourth coordinate

In a frame with origin P zero, any point is the origin plus a combination of the basis vectors. Write the origin explicitly with a coefficient of one, and collect the four coefficients. That is the homogeneous representation of a point: x, y, z, one. A vector does not involve the origin at all, so its coefficient on P zero is zero. A vector is x, y, z, zero. The fourth number, called w, simply records how many copies of the origin are included. Now the affine rules enforce themselves. Point minus point: one minus one is zero, so the result is a vector. Point plus vector: one plus zero is one, a point. Point plus point: w would be two, which is not a point or a vector. The bookkeeping that was fussy before is now automatic.

## 3. Translation becomes a shear one dimension up

Here is the picture that makes it click, in the smallest case. One dimensional points live on a line. Translating them by d is an addition. Now add the w coordinate and draw the plane with x across and w up. Points live on the horizontal line w equals one; vectors live on the line w equals zero. The two by two matrix with rows one, d and zero, one is a shear: it slides each horizontal line sideways by d times its height w. On the line w equals one, every point slides by exactly d, which is a translation. On the line w equals zero, nothing moves, which is exactly what should happen to a vector. So translation in n dimensions is a linear map, a shear, in n plus one dimensions. In 3D it is the same story with a four by four matrix.

## 4. Worked example: one matrix, two behaviors

Let us apply the translation by four, zero, minus one to the triple two, three, five, once with w equals one and once with w equals zero. For the point, each row adds its shift times one. x becomes six, y stays three, z becomes four, and w stays one. The point moved. For the vector, the shift is multiplied by zero. The vector stays two, three, five, zero. Here is a nice consistency check. Translate two points p and q and subtract: T p minus T q. Both moved by the same amount, so the difference is still p minus q. The vector between two points is unaffected by translation, which matches what the matrix does to w equals zero tuples. The algebra and the geometry agree.

## 5. Change of frame: columns are axes and origin

Homogeneous coordinates also make a change of frame a single matrix. Here the new frame has its origin at two, one, zero, and its axes turned ninety degrees about z. Put the new basis vectors and the new origin into the columns, with w equals zero for the vectors and one for the origin. This matrix takes coordinates in the new frame and returns coordinates in the old frame. For example new coordinates one, zero, zero, one mean the new origin plus u one, and the matrix returns two, two, zero. The inverse takes old coordinates to new. Undo the shift and undo the rotation, and you get rows zero, one, zero, minus one, then minus one, zero, zero, two. Multiply the two matrices and you get the identity. Now convert the old triple one, zero, zero. As a point it becomes minus one, one, zero, because it feels the moved origin. As a vector it becomes zero, minus one, zero, because it only feels the turned axes. Same numbers in, different numbers out, decided entirely by w.

## 6. Homogeneous coordinates in one slide

To wrap up. Points carry w equals one and vectors w equals zero, so the coordinates themselves know which is which. Translation lives in the last column and is multiplied by w, so it moves points and not vectors. Every affine transformation becomes a four by four matrix, and a chain of them is just a product, which is the most important advantage of homogeneous coordinates and the reason a vertex shader can do all of its work with one matrix multiplication. A change of frame is a matrix whose columns are the new axes and origin. And a preview of chapter five: after a perspective projection, w is no longer one, and the hardware divides by w to get back to ordinary coordinates.

