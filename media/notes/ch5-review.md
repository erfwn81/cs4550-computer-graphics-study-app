# Chapter 5 quick review

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Viewing: quick review

This is a fast review of Chapter 5, viewing. We will go through the key formulas, the points students mix up most often, and the traps that appeared on the Week 8 and Week 9 quizzes and on Practice Exam 2. Keep a pencil handy: the best way to review this chapter is to redo a few small computations, such as a lookAt basis or a point pushed through ortho, rather than rereading definitions.

## 2. Name that view

If the projectors meet at a center of projection, it is perspective; if they share a direction, it is parallel. Among parallel views, orthographic projectors are perpendicular to the plane. Axonometric views tilt the object: isometric has three equal angles at the near corner, dimetric two, trimetric none. Oblique views keep the front face true while showing the sides. For perspective, count the principal directions that are not parallel to the plane: that gives one, two or three vanishing points. Remember the tradeoff too: parallel views allow measurement, perspective views look natural but distances cannot be measured from them.

## 3. lookAt

lookAt: n is eye minus at, normalized; u is up cross n, normalized; v is n cross u. The view matrix is a rotation whose rows are u, v and n, times a translation by minus eye. It sends the eye to the origin and the at point onto the negative z axis, at a distance equal to the length of eye minus at. Quick practice: eye three, zero, four looking at the origin gives n equal to zero point six, zero, zero point eight, u equal to zero point eight, zero, minus zero point six, and v equal to zero, one, zero.

## 4. Trap: the sign of n

The biggest trap: some exam options define n as at minus eye. With the same formulas, n and u both flip sign and v stays the same. Before choosing an option, compute both differences and match the sign of n. Practice Exam 2 used the at minus eye version. Also remember the checks: the three vectors must be unit length, mutually perpendicular, and u cross v must give back n in whichever convention you are using.

## 5. ortho

ortho translates the center of the box to the origin and scales each side to two. Near and far are positive distances; z equals minus near maps to minus one and z equals minus far maps to plus one. Depth is linear because w stays one. The whole matrix is just a translation followed by a scale, which is why the practice exam answer was projection normalization with translation and scaling. If the box is not the same shape as the viewport, the picture is stretched.

## 6. Perspective essentials

Simple perspective: x p equals x over z over d. For the perspective function, top is near times tangent of half fovy, and right is top times aspect. The perspective matrix has bottom row zero, zero, minus one, zero, so w equals minus z. Depth in NDC is a constant plus a term in one over z: monotonic but crowded near the far end, so make near as large as possible.

## 7. Frequently confused

Frequently confused points. Clip coordinates are the output of the vertex shader and are not normalized; normalized device coordinates come only after dividing by w. In frustum, left, right, bottom and top are measured on the near plane, while perspective always builds a symmetric frustum and is the simpler function. A larger field of view shows more of the scene, so each object looks smaller. And the perspective transformation maps lines to lines but is not affine and not invertible.

## 8. Hidden surfaces

Back-face culling discards faces whose outward normal points away from the viewer, where n dot v is negative. In WebGL, enable cull face, cull the back faces, and counter-clockwise winding means front by default. The z-buffer stores depth, not color, and keeps a fragment only if it is nearer than what is stored. You need both enable depth test and clearing the depth buffer bit every frame. The painter's algorithm sorts polygons back to front and fails on cyclic overlap or interpenetrating polygons.

## 9. Traps from the quizzes

Traps that appeared on the quizzes. In the shader, projection times model-view times position. In the spinning pilot story, eye and at stay fixed and only up changes. The camera transformation is rigid body, rotations and translations. Broken lines on a filled mesh come from numerical depth errors and are fixed with polygon offset, which moves the fill slightly away from the viewer. And normalization gives one pipeline for perspective and orthographic views; for ortho it needs only translation and scaling.

## 10. Numbers to rehearse

Here are five numbers worth redoing from scratch. Ortho with left minus four, right four, bottom minus two, top two, near two and far ten sends the point two, minus one, minus six to zero point five, minus zero point five, zero: halfway in depth lands at zero. Simple perspective with d equal to minus one sends three, minus one point five, minus six to zero point five, minus zero point two five, minus one. Perspective with fovy ninety, aspect one point five and near two gives top two and right three. With near one and far one hundred, a point only two units away already has depth about zero point zero one. And a full HD depth buffer at four bytes per pixel is about eight point three megabytes.

## 11. One-line recap

One line to remember: the camera matrix, then the lens matrix, then the divide by w, then the viewport, with the z-buffer deciding visibility at every pixel. If you can compute a lookAt basis in either convention, push a point through ortho and perspective, and explain why depth is nonlinear, you are in good shape for this chapter.

