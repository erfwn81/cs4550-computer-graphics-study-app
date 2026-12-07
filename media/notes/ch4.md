# Chapter 4: Geometric Objects and Transformations

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Geometric Objects and Transformations

This lecture covers Chapter 4 of Angel and Shreiner, geometric objects and transformations. It is the most mathematical chapter before the midterm, and the ideas come back on the final because viewing and lighting are built on top of them. We start with the three basic objects of geometry: scalars, points and vectors. Then we give them numbers using frames and homogeneous coordinates, which is the single most important idea in the chapter. We build the textbook rotating color cube. And we finish with the transformation matrices themselves: translation, rotation, scaling and shear, how to combine them, and how to send them to a WebGL vertex shader. Have a pencil ready for the worked examples.

## 2. Roadmap

Here is the plan. Part one covers points, vectors, lines, convexity, and the dot and cross products. Part two answers the question: what do the numbers of a point actually mean? The answer is a frame, and homogeneous coordinates let one four by four matrix change frames. Part three applies this to a real model, the cube, and introduces vertex order, topology and drawing by elements. Part four writes down the basic transformation matrices and how to recognize them. Part five is about order: why T times S differs from S times T, rotation about a point that is not the origin, and the WebGL code.

## 3. Part 1: Points, vectors and affine space

Part one. Before we can transform anything, we need to be precise about what we are transforming. There are only three kinds of objects, and only a few legal ways to combine them. The rules feel fussy at first, but they explain later why translation affects a corner of a cube but not the direction of its surface normal.

## 4. Points and vectors

A scalar is just a number. A point is a location: it has no size and no direction. A vector has a length and a direction but no position. Think of the arrow as a directed line segment. In the picture, the arrow from Q to P is the vector v equals P minus Q. The faded arrow on the right is the same vector, because it has the same length and the same direction. That is the key difference: you may slide a vector anywhere, which is what makes head to tail addition work, but a point is pinned to its location. A velocity, a force, a surface normal or a light direction is a vector. A vertex of a model is a point. Keep asking yourself which one you have, because the two will behave differently when we translate an object.

## 5. Affine space: the allowed operations

A vector space contains only scalars and vectors. You can add vectors and scale them. An affine space adds points, together with one new operation: subtracting two points gives a vector, the arrow from one to the other. Rearranged, a point plus a vector gives another point. That is the complete list. Adding two points has no meaning: Los Angeles plus New York is not a place. Multiplying a point by three has no meaning either. There is one important exception, which looks like adding points but is legal: an affine sum, where the weights add up to exactly one. We will see on the next slide that it can always be rewritten using only the allowed operations. A practical consequence: when your code averages vertex positions with weights that sum to one, you are doing legitimate geometry.

## 6. Lines and affine sums

The parametric form of a line: start at the point P zero and move along the direction vector d by the amount alpha. Alpha of zero or more gives a ray. If the line goes through two points Q and R, use d equals R minus Q. Rearranging gives P of alpha equals one minus alpha times Q, plus alpha times R. Alpha equals zero gives Q, alpha equals one gives R, and alpha between zero and one traces the segment between them. Notice the two weights, one minus alpha and alpha, add to one. That generalizes. A weighted sum of points is a point whenever the weights add to one. This is called an affine sum. It is legal because it can be rewritten as P one plus weighted differences of points, which are vectors. With non-negative weights, the result also stays inside the shape spanned by the points.

## 7. Convexity and the convex hull

An object is convex if the segment between any two of its points stays inside it. The convex hull of a set of points is the smallest convex shape containing all of them: stretch a rubber band around nails and the band is the hull. On the right is the week five quiz picture: the shaded outline is the convex hull. On the left, we build a triangle from affine sums. S of alpha moves along edge P Q. Then T of alpha and beta moves along the dashed segment from S to the third corner R. With alpha and beta both between zero and one, T reaches every point inside the triangle and on its edges. The quiz asked exactly this, and the complete answer includes the perimeter. These weights are the barycentric coordinates of a point, and the rasterizer uses the same weights to blend vertex colors across a triangle.

## 8. Dot product and cross product

The dot product multiplies matching components and adds them. Geometrically it equals the product of the lengths times the cosine of the angle between the vectors. So it gives you lengths, angles, and a perpendicularity test: a dot product of zero means the vectors are at ninety degrees. The cross product gives a new vector perpendicular to both inputs. Its length is the area of the parallelogram they span, so parallel vectors give zero. Its direction follows the right hand rule: curl the fingers of your right hand from u toward v, and your thumb points along u cross v. In the picture, u points along positive x, v points along negative z, into the screen, and u cross v points straight up along positive y. Swap the order and the result flips. We use this to compute normals of polygons, which decide which side is the front.

## 9. Angle between two vectors

This is the week six quiz question. What is the angle between two, two, one, zero and one, zero, one, zero? Try it before I build the answer. First, notice the fourth number is zero in both. In homogeneous coordinates that marks them as vectors, so we work with the first three components. The dot product is two times one, plus two times zero, plus one times one, which is three. The lengths: the first is the square root of four plus four plus one, which is the square root of nine, which is three. The second is the square root of one plus zero plus one, the square root of two. So cosine theta equals three over three root two, which is one over root two, and the angle is forty five degrees. Exam 1 asked the same thing with two, two, one and zero, one, one, and the answer is again forty five degrees.

## 10. A face normal with the cross product

Now a normal. The triangle has corners one zero zero, zero one zero, and zero zero one, listed in that order. Which way does its normal point? Make two edge vectors from the first corner. a is p one minus p zero, which is minus one, one, zero. b is p two minus p zero, which is minus one, zero, one. Cross them, one component at a time, using the formula on the slide. Each component comes out as one, so the normal is one, one, one. Check: its dot product with a and with b is zero. Divide by the length, root three, to get the unit normal. It points away from the origin, and from that side the corners run counter clockwise. If we list the corners in the other order, the cross product flips sign. Same plane, opposite normal, so the other side becomes the front. Vertex order carries real information.

## 11. Part 2: Frames and homogeneous coordinates

Part two. So far points and vectors were arrows on paper. A computer needs numbers, and numbers only mean something relative to a reference. That reference is a frame. Then we add a fourth coordinate, which sounds like a trick but turns out to be the foundation of the whole transformation pipeline.

## 12. Coordinate system versus frame

Three linearly independent vectors form a basis, also called a coordinate system. Any vector can be written uniquely as alpha one v one plus alpha two v two plus alpha three v three, and the three alphas are its components. But a basis has no location, so it cannot pin down a point. A frame adds an origin, the point P zero. Now any point is P zero plus a combination of the basis vectors. So frame equals origin plus basis. The week five quiz showed three axes drawn from a labeled origin and asked for the better term. The answer is frame. Graphics uses right handed frames: x to the right, y up, and z coming out of the screen toward you, which in drawings is shown going down and to the left. A three by three matrix can change the basis but never move the origin. For that we need one more coordinate.

## 13. Homogeneous coordinates

Here is the fix. Use four numbers. A point gets a fourth coordinate, w, equal to one. A vector gets w equal to zero. Think of w as counting how many times the frame origin is included: once for a point, zero times for a vector. Point minus point gives w equals zero, a vector, and point plus point would give an illegal w of two. And here is the payoff. Translation, which was an addition, becomes a matrix. The displacement sits in the last column. When you multiply, the displacement gets multiplied by w. For a point, w is one and the displacement is added. For a vector, w is zero and nothing happens. So translation moves points and leaves vectors alone, which is exactly right. This is the most important advantage of homogeneous coordinates: every affine transformation, translation included, becomes a four by four matrix multiplication.

## 14. Translate a point and a vector

Let us make it concrete. Translate by two, minus one, three. Apply it to the triple one, two, zero, once as a point and once as a vector. As a point we append w equals one. Each row adds its displacement times one. x becomes one plus two, three. y becomes two minus one, one. z becomes zero plus three, three. And w stays one. The point moved to three, one, three. As a vector we append w equals zero. The last column is multiplied by zero and contributes nothing, so the vector is unchanged: one, two, zero, zero. Same three numbers, different results, and the matrix sorted it out automatically. Also notice that w was preserved: the point is still a point and the vector is still a vector. This is why the answer to which affine transformation does not apply to vectors is translation.

## 15. Change of frame as one matrix

Changing frames now becomes one matrix. Suppose a new frame has basis vectors u, v and n and origin p, all written in the old frame. Vectors have w equal zero, the origin has w equal one. Put them in a matrix as columns. This matrix converts coordinates measured in the new frame into the old frame. Its inverse goes the other way, from old to new. In chapter five, the look at camera matrix is built exactly like this. A small example. Put the new origin at two, one, zero, and turn the axes ninety degrees, so u is zero, one, zero and v is minus one, zero, zero. The old point three, one, zero is one unit to the right of the new origin, which is the negative v direction. So its new coordinates are zero, minus one, zero. A vector with the same numbers would ignore the shifted origin and only feel the turned axes.

## 16. Frames in the WebGL pipeline

A vertex passes through six frames, in this order. Model coordinates, where each object is defined conveniently, for instance a cube centered at the origin. World coordinates, where all objects are placed in one scene. Eye coordinates, where the camera sits at the origin looking down negative z. The model and view matrices are usually multiplied into one model view matrix. Then the projection matrix produces clip coordinates, still with four components and not normalized. That is what the vertex shader writes to gl underscore Position. After the shader, the fixed function hardware divides by w, the perspective division, giving normalized device coordinates in the cube from minus one to one. Finally the viewport maps that cube to pixels in window coordinates. Exam 1 asked for this order, and the classic wrong answer swaps eye and clip. Another trap: the normalized system is N D C, not clip coordinates.

## 17. Part 3: Modeling the colored cube

Part three. Let us build a real 3D object: the textbook color cube. It is simple enough to write by hand, but it raises every practical question about meshes: how to store vertices, which way faces point, how colors are filled in, and how to draw efficiently.

## 18. The cube: geometry and outward faces

The cube has eight vertices, stored once in an array called vertices, in homogeneous coordinates. The front face comes first: zero is front bottom left, one front top left, two front top right, three front bottom right, and four to seven are the back corners. A polygon has two sides, and the order of its vertices tells the system which side is the front. The rule: a face is outward facing if its vertices go counter clockwise when you look at it from outside the object. That is the right hand rule: curl your fingers along the order and your thumb points out. For the front face, zero, three, two, one goes bottom left, bottom right, top right, top left. That is counter clockwise from the front, so it faces out. Zero, one, two, three is the same square traversed the other way, so it faces in.

## 19. quad() and colorCube()

Here is how the textbook turns faces into triangles. The quad function takes four vertex indices in outward order and pushes two triangles: a, b, c and a, c, d. So each call produces six vertices and two triangles, which was a week six quiz question. Each vertex also gets a color from the corners of the RGB color cube. Color cube calls quad six times, once per face, always in outward order, giving thirty six vertices for draw arrays with gl dot TRIANGLES. The week six quiz listed the faces as zero, three, two, one, then two, three, seven, six, and so on. Those are just cyclic shifts of the same outward orders, so the answer was: yes, order matters, and these faces are outward facing. If each vertex has a different color, the rasterizer interpolates the colors across each triangle using barycentric weights, which is why the cube shows smooth color gradients.

## 20. Topology vs geometry, and drawElements

Geometry is where the vertices are. Topology is how they are connected: which vertices make each face, which faces share an edge. For a cube every edge is shared by two faces and every vertex by three, no matter where the vertices are. So topology holds even if geometry changes. The week six quiz flipped this into the false statement that geometry holds when topology changes. The vertex list structure separates the two, and drawing by elements does the same on the GPU. We send the eight vertices once and add an index array of thirty six indices, twelve triangles. The indices go in a buffer bound to gl dot ELEMENT ARRAY BUFFER as a Uint8Array, and we call draw elements with unsigned byte. Draw arrays needs only vertices; draw elements needs vertices and indices. For complex meshes, element arrays are preferred, and with triangle strips the cube needs even fewer indices.

## 21. Check yourself: which is more efficient?

Pause and pick an answer. This is the week six quiz question about the rotating cube. ... The expected answer is D, draw elements with triangle strips. Draw elements stores each of the eight vertices once and reuses them through indices, instead of copying positions into a thirty six entry array. Strips share vertices between consecutive triangles, so each face needs four indices instead of six. To draw several separate strips in one call, WebGL 2 supports primitive restart, where the largest index value, two hundred fifty five for unsigned bytes, means start a new strip. A related quiz question asked how to make a render function that already uses draw elements with triangles more efficient: switch to triangle strips. Removing hidden surface removal is never the answer, because the cube would draw incorrectly. Real speed always depends on the hardware, but these are the textbook expectations.

## 22. Part 4: Affine transformations

Part four, the transformations themselves. Every matrix in this part is four by four, acts on a column vector written on its right, and has a last row of zero, zero, zero, one. Learn each matrix by what it does to x, y and z, not by memorizing sixteen symbols.

## 23. What affine transformations preserve

An affine transformation is a four by four matrix with last row zero, zero, zero, one. It has twelve free entries, so twelve degrees of freedom, but a vector, with w equal zero, only feels the nine entries of the upper three by three block. The defining property: affine transformations preserve lines. Transform a line, p zero plus alpha d, and you get C p zero plus alpha C d, another line. So the pipeline only needs to transform the endpoints of each segment, or the vertices of each triangle, and the rasterizer fills in the rest. Parallel lines stay parallel too. What is not preserved in general is angles and lengths. Shear and non-uniform scaling change angles, and any scaling changes lengths. Translation and rotation preserve everything. They are the rigid body transformations: an object can change position and orientation but not its shape or size.

## 24. Translation and scaling

Translation puts the displacement in the last column. Its inverse simply moves back: T of minus d. Scaling puts the three scale factors on the diagonal, with the origin as the fixed point. Its inverse uses the reciprocals. Equal factors give uniform scaling, which keeps the shape. Unequal factors stretch the object and change its angles. A factor between zero and one shrinks, above one enlarges, and a negative factor reflects. For example, scale by minus one, one, one negates x only: that mirrors the object across the plane x equals zero, which is the y z plane. The week six quiz asked exactly that, and Exam 1 showed three mirror images of a figure and expected the answer scaling, scaling, scaling, because a reflection is a scaling with negative factors. Remember that both matrices are about the origin. Scaling an object that is not centered at the origin also moves it.

## 25. Rotation about the coordinate axes

These three matrices are the heart of the chapter. In each one, the row and column of the rotation axis look like the identity, because that coordinate does not change. R x leaves x alone and rotates y and z. R z leaves z alone and rotates x and y, with cosine, minus sine in the first row and sine, cosine in the second. R x has the same pattern in the y z block. Now look carefully at R y. Its plus sine is in the top row and its minus sine in the bottom row: the opposite placement. That is not a typo. It is the sign that Exam 1 and Practice Exam 1 tested. The next slide explains why. Finally, a rotation is undone by minus theta, which is just the transpose: rotation matrices are orthogonal.

## 26. Positive rotation direction

In a right handed frame, a positive rotation looks counter clockwise when you stand on the positive end of the axis and look toward the origin. For z, that means looking at the screen with z pointing at you. Here is the rule that explains every sign. Positive rotations go around cyclically: about x, y turns toward z. About y, z turns toward x. About z, x turns toward y. For R y the plane is z then x, so in x, y, z order the signs look swapped. Check: rotate two, one, zero by ninety degrees about z. Cosine is zero and sine is one. x prime is zero minus one, so minus one, and y prime is two plus zero, so two. A quarter turn counter clockwise. And R y of ninety degrees applied to zero, zero, one: x prime is cosine times zero plus sine times one, which is one, and z prime is zero. So z turned into x, as the cyclic rule says. Test one axis like this whenever you doubt a sign.

## 27. Shear

Shear is the fourth basic transformation. Picture a deck of cards: push the top sideways while the bottom stays put. Each point moves in x by an amount proportional to its height y, while y and z stay the same. The amount is set by the angle theta between the slanted side and the x axis: x prime equals x plus y cotangent theta. The matrix has a single off diagonal entry, cotangent theta, in row one, column two. To read any shear matrix, the row of the extra entry tells you which coordinate changes, and the column tells you which coordinate it depends on. An entry of one means cotangent theta equals one, so theta is forty five degrees. The inverse shears back the other way, H of minus theta. Shear is affine but not rigid. The week six quiz showed a sheared cube and asked for its name.

## 28. Check yourself: name the matrix

Two matrices from Exam 1. Name each one before I answer. ... Matrix A is the identity except for a one in row three, column two. Row three means z is the coordinate that changes, and column two means it changes in proportion to y. So z prime equals z plus y: a shear along the z axis. The entry is cotangent theta equal to one, so the angle is forty five degrees. The answer was shearing along the z axis characterized by forty five degrees. Matrix B leaves y alone, because the second row and column are the identity, and mixes x and z with cosines and sines. So it is a rotation by theta about the y axis. Check the signs: plus sine top right, minus sine bottom left, the R y pattern. A rotation has cosines on the diagonal and a pair of sines with opposite signs; a shear has a single extra entry.

## 29. Part 5: Composing transformations

Part five. Real transformations are chains: scale, then rotate, then move. Homogeneous coordinates let us multiply the chain into one matrix. The catch is that matrix multiplication does not commute, so we need a reliable rule for reading the order.

## 30. Order matters: T S versus S T

With column vectors, the matrix nearest the point acts first. In q equals C B A p, A is applied first, then B, then C. So read a product from right to left. Here is why it matters. T S p: S acts first, taking one, one to two, two. Then T adds three in x, giving five, two. That is the path that climbs first. S T p: T acts first, taking one, one to four, one. Then S doubles everything, giving eight, two. That is the path that runs to the right first. Same two matrices, different answers. Look at the matrices. T S keeps the translation column as three. S T multiplies the translation by the scale factor and gets six. Scaling is about the origin, so moving first changes what it does. Two scalings, two translations, or two rotations about the same axis do commute; Practice Exam 1 asked exactly that.

## 31. Rotation about a fixed point

The basic rotation matrix always rotates about the origin. To spin an object about its own center, the fixed point p f, we use three steps, shown in the four panels. Move the center to the origin with T of minus p f. Rotate. Move back with T of p f. Written as one matrix, M equals T of p f, times R z, times T of minus p f. Read right to left: the vertex meets T of minus p f first. For the center two, one, zero and ninety degrees, the rotation block stays zero, minus one, one, zero, and the last column works out to three, minus one, zero. Apply it to the corner three, one, zero. x prime is zero times three, minus one, plus three, which is two. y prime is three plus zero minus one, which is two. The corner moves to two, two, zero. R z alone would have sent it to minus one, three, zero.

## 32. The instance transformation M = TRS

Modeling uses one prototype per object type, defined at a convenient size, centered at the origin and aligned with the axes. Each copy in the scene is an instance with its own instance transformation: scale it, then orient it, then put it in place. As a product that is M equals T R S, with S on the right because it acts first. Scaling comes first, while the object is still centered. Here we stretch by two in x, rotate ninety degrees about z, and move five units in x. Multiplying the rotation by the scaling doubles its first column, and the translation fills the last column. Follow one corner, one half, one half, one half. Scaling gives one, one half, one half. The quarter turn gives minus one half, one, one half. The translation gives four and a half, one, one half. The single matrix gives the same answer directly. Exam 1 also asked you to read a combined matrix back into T, S and R factors.

## 33. General rotation and arbitrary axes

Any orientation can be reached with three rotations about the coordinate axes. Practice Exam 1 asked: start with a cube centered at the origin and rotate it forty five degrees about y, then forty five degrees about z. The first rotation goes on the right, so R equals R z of forty five times R y of forty five. With cosine and sine of forty five both one over root two, you get the matrix on the slide. Multiply it out yourself once; it is a great check of the R y signs. For an axis that is not a coordinate axis, use the same move, solve, undo idea. Translate the fixed point to the origin. Rotate about x and then about y so that the axis lines up with z. Rotate by theta about z. Then undo the alignment rotations and the translation in reverse order. In code, M V dot js rotate with an angle and an axis builds this matrix for you.

## 34. MV.js, the CTM and uniformMatrix4fv

In MV dot js, mat4 makes an identity, mult multiplies two matrices, and translate, scale, rotate X, rotate Y, rotate Z and rotate build the matrices from this chapter, with angles in degrees. A current transformation matrix starts as the identity and is usually changed by post multiplying, so each new matrix is appended on the right, next to the vertex. That gives the rule: the transformation specified last is applied first. The application gets the uniform location and calls uniform matrix four f v with false and flatten of the matrix. GLSL stores matrices column by column, while MV dot js matrices are written row by row, so flatten converts them, and WebGL requires the transpose flag to be false. The week six quiz asked exactly this.

## 35. Spinning the cube in the shader

The rotating cube can be animated in three ways. One: rotate the vertices in JavaScript and resend them every frame, which is slow. Two: build the rotation matrix in JavaScript and send its sixteen numbers as a uniform; the vertices stay on the GPU. Three, shown here: send only the three angles, and let the vertex shader compute sines, cosines and the three rotation matrices. Only three numbers per frame, but trig for every vertex. On modern GPUs trig is cheap and vertices run in parallel, so this is often the best choice, though the textbook stresses that it depends on the application. One trap: the mat4 constructor is filled column by column. The second group of four numbers is the second column, zero, cos, sin, zero, which places minus sine in row two and plus sine in row three, exactly the R x matrix. Writing rows instead gives the transpose, a rotation in the opposite direction.

## 36. Smooth rotation, quaternions, trackball (lighter)

This slide is background with lighter emphasis. Orienting objects with three angles about the coordinate axes, the Euler angles, works, but animating between orientations by changing the three angles separately looks jerky, because the viewer sees the individual turns. Any rotation about the origin is really a single rotation about one axis; that axis is the direction d that the matrix leaves unchanged. Quaternions represent such an axis angle rotation with four numbers: the cosine of half the angle and the sine of half the angle times the unit axis. Rotating a point is r times p times r inverse. Quaternions interpolate smoothly and avoid gimbal lock, where two axes line up and a degree of freedom is lost. The virtual trackball uses the same geometry: lift two mouse positions onto a unit sphere, take their cross product as the rotation axis, and use its length, which is the sine of the angle, to set how far to turn.

## 37. Common mistakes

Here are the mistakes that cost the most points. First, reading a matrix product left to right. With column vectors the rightmost matrix acts first, so translate then scale is S T p. Second, forgetting that basic rotation and scaling matrices use the origin as the fixed point. To rotate about a center, sandwich the rotation between T of p f and T of minus p f. Third, putting the minus sine in the wrong place in R y. Test with zero, zero, one: a positive rotation about y must send it toward positive x. Fourth, translating a vector. Normals and directions have w equal zero and are unaffected by translation. Fifth, calling clip coordinates normalized. Only N D C, after dividing by w, are normalized. Sixth, thinking vertex order inside quad does not matter, or that the z buffer decides the facing. Order defines the front face; the z buffer only decides which surface is nearest.

## 38. Exam tips

Some patterns from the quizzes and exams. To name a rotation matrix, find the row and column that look like the identity: that is the axis. Then check the sign pattern. A single off diagonal one is a forty five degree shear: the row names the coordinate that changes and the column the one it depends on. Translation followed by scaling applied to P is S T P. The true or false statement about the most important advantage of homogeneous coordinates is true, and so is the statement that affine transformations preserve lines. The frames go model, world, eye, clip, normalized device, window. A quad call makes two triangles, and counter clockwise from outside means outward facing. None of this is guaranteed to appear, but these are the patterns the course has used.

## 39. Check yourself: order of application

Three quick ones. Pause after each. ... One: in p prime equals A B C p, C is applied first, because it is nearest the point. This was the week six quiz. Two: translation followed by scaling applied to P is S T P. T sits next to P because it acts first. Exam 1 and Practice Exam 1 both offered T S P as a distractor. Three: the CTM equals R z of thirty times T of four, zero, zero. The translation is on the right, so the vertex is first moved four units along x and then rotated thirty degrees about the origin, which swings it around the origin rather than spinning it in place. If you got all three, you have the single most important habit of this chapter: read the matrices from right to left.

## 40. Summary

To summarize. Points have position, vectors have direction and length. Point minus point is a vector, point plus vector is a point, and points can only be combined in affine sums whose weights add to one. A frame is an origin plus a basis, and in homogeneous coordinates points have w equal one and vectors w equal zero, which makes every affine transformation, translation included, a four by four matrix. The pipeline frames run model, world, eye, clip, normalized device and window. The cube is stored as a vertex list plus indices, with faces listed counter clockwise from outside. Know the translation, scaling, three rotation and shear matrices, including the R y signs. Read products from right to left: rotation about a fixed point is T of p f, R, T of minus p f, and the instance transformation is T R S. And send matrices with uniform matrix four f v, transpose false, and flatten.

