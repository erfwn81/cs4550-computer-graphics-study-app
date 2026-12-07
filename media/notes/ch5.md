# Chapter 5: Viewing

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Viewing

This chapter answers one question: how does a three dimensional scene become a flat picture on the screen? We will start with the classical views that architects and engineers draw by hand, because the names of those views show up on quizzes. Then we will place a camera with the lookAt function, choose a lens with ortho, frustum or perspective, and see how every projection is squeezed into the same standard cube so the rest of the pipeline never changes. We will finish with hidden-surface removal: how the GPU decides which surface is in front at each pixel. This is final exam material, and the Week 8 and Week 9 quizzes were built around it, so we will go slowly and work through real numbers.

## 2. Roadmap

Here is the plan. First, classical viewing: what a projector is, what the center of projection is, and how parallel and perspective views differ. Second, the camera: why moving the camera is the same as moving the world the opposite way, and how lookAt builds the camera frame from three points. Third, the lens: the orthographic and perspective projection matrices, and the idea of normalization, which turns every view volume into the same cube. We will also see why perspective depth is nonlinear and why that matters for the depth buffer. Fourth, hidden-surface removal with back-face culling, the z-buffer and the painter's algorithm. Finally, two applications: drawing meshes with polygon offset, and making shadows by projection.

## 3. Classical viewing

Let us begin with classical viewing. Long before computers, architects and engineers drew views by hand, and they gave those views names. Computer graphics can produce all of them, but it thinks about them differently. Knowing the names and what each view preserves is the first thing the quizzes test.

## 4. Projectors meet at a point, or run parallel

Every view has objects, a viewer, projectors and a projection plane. A projector is a straight line that carries a point of the object to the picture. On the left, all projectors meet at one point, the center of projection, or COP. That is a perspective view, and the COP plays the role of the lens center. Now imagine sliding the COP farther and farther away. The projectors become more and more parallel, and in the limit they all share one direction of projection. That is a parallel view, on the right. Because the surface is a plane and the projectors are lines, both are called planar geometric projections. Both map lines to lines. Parallel views keep parallel lines parallel; perspective views do not.

## 5. The family tree of planar projections

This tree organizes all the named views. Parallel views split into orthographic, where the projectors are perpendicular to the plane, and oblique, where they hit the plane at an angle. Orthographic views are either multiview, the front, top and side drawings used in engineering, or axonometric, where the object is tilted so you see several faces at once. Axonometric views are isometric, dimetric or trimetric. On the perspective side, the views are named by the number of vanishing points: one, two or three. The rule is simple: count the principal directions of the object that are not parallel to the projection plane. That count is the number of vanishing points. In computer graphics, all of these are just one of two projection types with a particular camera placement.

## 6. Axonometric views: count the equal angles

Look at the corner of the cube nearest to you and the three edges that meet there. In an isometric view the projection plane is placed symmetrically with respect to all three faces at that corner, so the three projected edges make equal angles of one hundred twenty degrees and are shortened by the same factor. That is why lengths can still be measured along the axes. In a dimetric view the plane is symmetric to two faces, so two angles are equal. In a trimetric view no angles are equal. All three keep parallel lines parallel, but a circle turns into an ellipse. These pictures were computed as true orthographic projections of a cube. A Week 8 quiz showed exactly this kind of figure with theta one equal to theta two equal to theta three; the answer was isometric.

## 7. Perspective: vanishing points

Perspective views shrink objects with distance, which looks natural but means you cannot measure from the picture. Lines that are parallel in space but not parallel to the projection plane meet at a vanishing point. On the left, the box faces us square on. Its width and height directions are parallel to the plane, so only the depth edges converge: one-point perspective. On the right, the box is turned so that only the vertical direction is parallel to the plane. Vertical edges stay vertical, and the two horizontal directions run to two points on the horizon: two-point perspective. Tilt the camera up at a skyscraper and the verticals converge too, giving three-point perspective. Both pictures were drawn with a real perspective projection.

## 8. Check yourself: which view?

Pause and decide. A circle on the front face must stay a circle, and you must still see the top and side faces. Take a moment before the answer. The answer is B, oblique. In an oblique projection the projectors are parallel but not perpendicular to the plane, so any face parallel to the plane keeps its true shape, and the slanted projectors also reveal the other faces. Isometric shows several faces, but because every face is tilted relative to the plane, circles become ellipses. Two-point perspective tilts the front face away from the plane and adds foreshortening, so the circle is distorted as well. The price of oblique views is that they look a little unnatural, because real lenses keep the film parallel to the lens.

## 9. Positioning the camera

Now we move from drawing boards to computers. A graphics API does not have an isometric button. Instead it separates two jobs: placing and aiming the camera, and choosing the lens. This section is about the first job.

## 10. Two matrices, then fixed hardware

Here is the whole viewing pipeline. The model-view matrix takes vertices from object coordinates to eye coordinates, where the camera sits at the origin looking down the negative z axis. The projection matrix then applies the lens and produces clip coordinates, which is what the vertex shader writes into gl Position. After that the hardware clips, divides by w to get normalized device coordinates in the cube from minus one to one, and the viewport maps that cube to pixels. In the shader, the order matters: matrices act on column vectors, so the matrix next to the vertex acts first. Projection times model-view times position is correct. A Week 8 quiz asked you to spot the reversed order as a bug.

## 11. Moving the camera = moving the world the other way

With an identity model-view matrix the camera sits at the origin, inside the objects we usually build around the origin. We have to separate them. We can move the camera back along plus z, or move the objects forward along minus z. The picture is identical, because only the relative position matters. The matrix we load moves the objects, so backing the camera up by d means translate by minus d. In general, if the camera moves by C, the model-view matrix is C inverse. To view an object from the plus x axis, rotate the objects by minus ninety degrees about y and then push them away; in code, the transformation applied last is written first. Since we only use rotations and translations, the camera transformation is a rigid body transformation, which was a Week 8 quiz answer.

## 12. lookAt(eye, at, up) builds the camera frame

Working out rotation angles by hand is painful, so APIs let you describe the camera with three things you know: the eye position, a point to look at, and roughly which way is up. lookAt builds an orthonormal frame from them. n is eye minus at, normalized. It points from the target back toward the camera, so the camera looks along minus n, and in eye coordinates n becomes the z axis. u is up cross n, normalized: the camera's right direction, which becomes x. v is n cross u: the true up direction of the camera, which becomes y. The up vector you pass does not need to be perpendicular to the viewing direction; lookAt keeps only the part that lies in the image plane. The three vectors form a right-handed frame: u cross v equals n.

## 13. The camera frame for eye (3, 0, 4)

Here is a concrete camera. The eye is at three, zero, four and it looks at the origin, with up along y. The thin axes are the world axes. At the eye we attach the camera frame. n, in blue, points back away from the target, along zero point six, zero, zero point eight. u, in red, points to the camera's right: zero point eight, zero, minus zero point six. v, in green, points straight up because this camera is level. The dashed line is the viewing direction, minus n, from the eye to the at point. Notice the colors: u, v and n will become x, y and z in eye coordinates, which is why they are drawn in the red, green, blue axis colors.

## 14. Worked example: lookAt basis

Let us compute the frame for this camera step by step: eye at three, zero, four, looking at the origin, with up along y. First, eye minus at is three, zero, four. Its length is the square root of nine plus sixteen, which is five. Dividing by five gives n equals zero point six, zero, zero point eight. Next, u is up cross n. With up equal to zero, one, zero, the x component is one times zero point eight minus zero times zero, which is zero point eight. The y component is zero. The z component is zero times zero minus one times zero point six, which is minus zero point six. Its length is already one. Then v is n cross u. Working through the components, x is zero, y is zero point eight times zero point eight minus zero point six times minus zero point six, which is zero point six four plus zero point three six, equal to one, and z is zero. So v is zero, one, zero. Always check. u dot n is zero point four eight minus zero point four eight, which is zero. And u cross v gives back n, so the frame is right-handed. If a check fails, recheck the order of the cross product.

## 15. Worked example: the view matrix

Now turn the frame into a matrix. To bring a world point into camera coordinates, first move the eye to the origin, then rotate so u, v and n line up with x, y and z. The rotation has u, v and n as its rows. The translation column is minus u dot eye, minus v dot eye and minus n dot eye. Here u dot eye is two point four minus two point four, which is zero. v dot eye is zero. n dot eye is one point eight plus three point two, which is five. So the last column is zero, zero, minus five. Test it. The at point, the origin, goes to zero, zero, minus five: directly in front of the camera on the negative z axis, five units away, which matches the distance from eye to at. The point three, zero, zero goes to two point four, zero, minus three point two. It is to the right of center and in front of the camera. Its distance from the origin is the square root of five point seven six plus ten point two four, which is four, the same as its distance from the eye in world space. A rigid transformation keeps distances, so this is a good check.

## 16. Two conventions for n: know which one you face

Here is the trap. The textbook's look-at section starts from the viewing direction, at minus eye, and some instructor exam options define n that way, pointing from the eye toward the target. If you keep the same formulas, u equals up cross n and v equals n cross u, then flipping n flips u, because u is computed from n. But v is n cross u, and two sign flips cancel, so v stays the same. On Practice Exam 2, the correct option used n equals at minus eye. So when you see answer options, compute both eye minus at and at minus eye, look at the sign of n in the options, and stay consistent. The matrix that lookAt builds is the same either way; only the labels change.

## 17. The up vector, and other camera APIs

A Week 8 quiz described a pilot looking at a bird that flies ahead at the same speed. The plane starts to spin. The pilot has not moved and the bird has not moved, so eye and at are unchanged, but the picture rotates. The only lookAt parameter that changed is up: it controls the twist about the line of sight. One warning: if up is parallel to the viewing direction, for example looking straight down with up along y, then up cross n is zero and the frame is undefined. Choose another up vector. Other APIs describe the same camera differently: the older PHIGS style with a view reference point, a view plane normal and a view up vector; roll, pitch and yaw for flight simulators; and elevation, azimuth and twist for orbiting a target.

## 18. Projections

The camera is placed. Now we choose the lens. We will build the orthographic projection, then perspective, and we will see the key idea of normalization: every projection becomes an orthographic projection of one standard cube.

## 19. Every view volume becomes the canonical cube

A lens decides what the camera can see, the view volume. For ortho it is a box. For perspective it is a frustum, a pyramid with its tip cut off. The GPU, however, only knows one volume: the cube from minus one to one in every axis, the canonical view volume. So the projection matrix distorts the scene until the chosen volume fills that cube. This is called projection normalization. The payoff is big: one pipeline handles both parallel and perspective views, since you just load a different matrix, and clipping against the flat sides of a cube is simple. The Week 8 quiz stated both facts, that normalization allows a single pipeline and that it converts every projection into an orthogonal projection of the default volume, and both were true.

## 20. ortho(l, r, b, t, n, f): translate, then scale

The ortho function builds its matrix from two simple steps. First translate the center of the box to the origin. Then scale each side to length two. Multiply them and you get this matrix. Two details matter. First, near and far are positive distances in front of the camera, so the actual planes are z equals minus near and z equals minus far. Second, the z scale is negative. That flips from right-handed camera coordinates to left-handed clip coordinates, so the near plane goes to minus one and the far plane to plus one: bigger depth means farther. The bottom row is zero, zero, zero, one, so w stays one and the mapping is affine. Depth is linear. Practice Exam 2 asked which two operations this needs: translation and scaling.

## 21. Worked example: ortho to NDC

Let us apply ortho with left minus four, right four, bottom minus two, top two, near two and far ten, to the point two, minus one, minus six. The x scale is two over eight, a quarter. The y scale is two over four, a half. The z scale is minus two over eight, minus a quarter. The box is centered in x and y, so those offsets are zero. The z offset is minus far plus near over far minus near, minus twelve over eight, which is minus one point five. So x is a quarter times two, zero point five, and y is a half times minus one, minus zero point five. For z: minus a quarter times minus six is plus one point five, and adding minus one point five gives zero. The result in NDC is zero point five, minus zero point five, zero. Notice that depth six is exactly halfway between near two and far ten, and it lands exactly halfway in NDC, at zero. That is what linear depth means. Hold on to this, because perspective will behave very differently.

## 22. Oblique projection = shear, then orthographic

An oblique projector hits the plane at an angle theta in the top view and phi in the side view. From the right triangle in the top view, x p equals x plus z times cotangent theta, and likewise y p equals y plus z times cotangent phi. That is exactly a shear. So the oblique projection matrix factors as a shear H of theta and phi, followed by the ordinary orthographic projection. The shear tilts the scene so the projectors become perpendicular to the plane; then orthographic projection of the sheared scene equals the oblique view of the original. For example, with both cotangents equal to one half, the point two, one, minus two goes to one, zero. When theta and phi are ninety degrees the cotangents are zero, the shear disappears, and we are back to orthographic.

## 23. Simple perspective: divide by z

Now perspective. Put the center of projection at the origin, looking down minus z, and put the projection plane at z equals d. Since the plane is in front of the camera, d is negative. Similar triangles in the side view give y p over d equals y over z, so y p equals y divided by z over d, and the same for x. Dividing by z is what makes distant objects small, and it is not linear, so no affine matrix can do it. Homogeneous coordinates rescue us. The matrix M copies z over d into the w component. The hardware then divides x, y and z by w. That final step is the perspective division. Perspective projection preserves lines, but it is not affine and, in this simple form, not invertible, because every point on a projector lands on the same image point.

## 24. Worked example: simple perspective

Two points with the same x and y but different depths. The plane is at z equals minus one, so w equals z over d, which is minus z. For A at three, minus one point five, minus six, the matrix leaves x, y and z alone and sets w to six. Dividing by six gives zero point five, minus zero point two five, minus one. You can check with the formula: x p equals three divided by minus six over minus one, which is three over six, zero point five. For B at depth minus three, w is three, so B lands at one, minus zero point five, minus one. A is twice as far away as B, and its image is half as far from the center. That is diminution, the hallmark of perspective. Notice also that both images have z equal to minus one: this simple version throws away depth, which is why WebGL needs a better matrix.

## 25. frustum and perspective

WebGL style code offers two perspective functions. frustum takes left, right, bottom and top measured on the near plane, plus the near and far distances. The frustum does not have to be symmetric, which helps for stereo or tiled displays. perspective is the simplified version that a Week 8 quiz asked about. It always gives a frustum symmetric about the z axis, and you describe it with an angle: fovy, the full vertical field of view, the aspect ratio width over height, and near and far. From the side view, half of fovy relates top to near: top equals near times tangent of half of fovy. Then right is top times aspect. Remember far greater than near greater than zero, and set aspect from the canvas, or circles become ellipses.

## 26. Worked example: fovy to frustum and back

Let us go both directions between perspective and frustum. Perspective with fovy ninety, aspect one point five, near two, far fifty. Half of ninety is forty five, and tangent of forty five is one, so top is two times one, which is two. Right is top times aspect, three. So this is the same volume as frustum with left minus three, right three, bottom minus two, top two, near two and far fifty. Now backwards. Suppose a symmetric frustum has top two and near two root three. Then tangent of half of fovy is top over near, which is one over root three. The angle whose tangent is one over root three is thirty degrees, so fovy is sixty degrees. The aspect ratio is the width of the near rectangle over its height: right minus left is six, top minus bottom is four, so aspect is one point five. Same window, closer near plane in the first case, so a wider field of view.

## 27. The WebGL perspective matrix

This is the matrix that frustum builds. The textbook derives it by shearing the frustum to make it symmetric, scaling its sides to forty five degrees, and then applying a perspective normalization matrix that keeps a depth value. The explainer on the perspective matrix goes through that derivation slowly. For now, read off two things. The bottom row is zero, zero, minus one, zero. It copies minus z into w, and that sets up the divide; it is the signature of a perspective matrix. And the third row maps z so that the near plane goes to minus one and the far plane to plus one after the divide. For the symmetric perspective function, the third column entries in the first two rows are zero, and the diagonal becomes near over right and near over top.

## 28. Perspective depth is nonlinear

Divide the third row by w, which is minus z, and you get this formula for depth in NDC: a constant plus a multiple of one over z. That is a hyperbola, not a straight line. It is monotonic, so farther points always get larger depth and hidden-surface removal still works. But look at the curve. With near one and far one hundred, a point at distance two already has depth zero point zero one, half the range gone in the first unit. By distance ten it is zero point eight two. Everything beyond shares the rest. The depth buffer has a fixed number of levels, so far surfaces that are close together round to the same value and flicker: z-fighting. The ratio far over near is what hurts, so keep near as large as your scene allows.

## 29. Worked example: from eye space to the pixel

Let us follow one vertex all the way to the screen. Perspective with fovy ninety, aspect one point five, near two and far fifty, a nine hundred by six hundred viewport, and the eye-space point one, one, minus four. The matrix has near over right, two thirds, and near over top, one, on the diagonal. The third row gives minus thirteen twelfths times minus four, which is twenty six sixths, minus twenty five sixths, leaving one sixth. The bottom row copies minus z, so w is four. These are clip coordinates. The hardware divides by w equal to four: one sixth, one quarter, and one twenty fourth. All inside the cube, so nothing is clipped. These are normalized device coordinates. The viewport maps minus one to one onto the pixel range. x window is one sixth plus one, over two, times nine hundred, which is five hundred twenty five. y window is one quarter plus one, over two, times six hundred, which is three hundred seventy five, measured from the bottom. The stored depth is one twenty fourth plus one, over two, about zero point five two. The point is only two units beyond the near plane in a volume forty eight units deep, yet it has already used more than half the depth range. That is the nonlinearity in action.

## 30. Check yourself: the near plane

Think about where perspective depth spends its precision, then choose. Pause now. The answer is B, increase near. Perspective depth behaves like a constant plus one over z, and the ratio of far to near decides how badly precision is squeezed. With near equal to one thousandth, almost every depth level is used up within a few centimeters of the camera, so distant surfaces round to the same stored depth and fight. Raising near to one improves distant precision by roughly a factor of a thousand. Increasing far makes things slightly worse, not better. Disabling the depth test breaks hidden-surface removal entirely, and you cannot switch projection type for part of a scene within one view.

## 31. Hidden-surface removal

All the faces of every object travel down the pipeline, but only some are visible. The last part of the chapter is about deciding which surface is in front at each pixel. Algorithms come in two classes. Object-space algorithms compare polygons with each other, like the painter's algorithm. Image-space algorithms work per pixel, like the z-buffer, and they fit a pipeline much better.

## 32. Back-face culling

For a closed object, a face whose outward normal points away from the viewer can never be seen. With n the outward normal and v the vector from the face to the viewer, the face is visible when n dot v is positive, meaning the angle between them is less than ninety degrees. If n dot v is negative it is a back face, and we can throw it away before rasterization. WebGL makes the decision on screen using winding: by default a triangle that appears counter-clockwise is a front face. Culling is off by default; enable it with these calls. It is only enough by itself for a single convex closed object. With several objects, or a concave one, front faces can still hide each other, so culling is a speed-up alongside the z-buffer: for a scene of cubes, it removes about half the faces early.

## 33. The z-buffer: keep the nearest depth per pixel

The z-buffer is an image-space algorithm. Next to the color buffer we keep a depth buffer with one entry per pixel. At the start of a frame every depth is cleared to the farthest value, one. Each fragment that arrives is compared with the stored depth at its pixel. If it is nearer, smaller, its color and depth are written; otherwise it is discarded. Follow one pixel here. The triangle arrives with depth zero point seven, less than one, so it is written. The circle arrives with zero point three, less than zero point seven, so it replaces the triangle. If the circle had come first, the triangle's zero point seven would fail against zero point three. Either order gives the same, correct picture. The cost grows with the number of fragments, and the price is memory: one depth value per pixel.

## 34. The z-buffer in WebGL: two calls, both needed

In WebGL the depth buffer is part of the framebuffer, and you control the algorithm from the JavaScript application with two calls. Enable the depth test once, during initialization. Then clear the depth buffer at the start of every frame, together with the color buffer, by combining the two bits with a bitwise or. Week 9 tested both points. One statement claimed the z-buffer saves color information; that is false, it saves depth. Another showed enable depth test followed by a clear of only the color buffer and asked whether that guarantees correct hidden-surface removal. It does not: without clearing, the depths from the previous frame remain and new fragments fail against them. As a size check, a nineteen twenty by ten eighty depth buffer at four bytes per pixel is about eight point three megabytes.

## 35. Painter's algorithm vs z-buffer

The painter's algorithm is the obvious alternative: sort the polygons by depth and draw them from back to front, so nearer ones paint over farther ones. It needs no depth buffer, and it is still how transparent objects are usually drawn. But it is an object-space method. It needs every polygon before it can sort, which fits a pipeline badly, and sorting must be redone whenever the view changes. Worse, one depth number per polygon is not always enough. In this picture red covers green, green covers blue and blue covers red, so no back-to-front order exists. Polygons that pass through each other cause the same problem. The fix is splitting polygons, which is expensive. The z-buffer never has this problem, because it decides at every pixel separately.

## 36. Meshes: lines over hidden fills, plus polygon offset

A height field is a surface y equals f of x and z, sampled on a grid, like terrain. Drawing only line strips is cheap, but where the surface folds you see the back lines through the front. The fix is to draw each grid cell twice: first as two filled triangles in the background color with the depth test on, which hides whatever is behind, and then as a black outline. Now a new problem appears. Each line lies exactly on its filled triangle, at the same depth, and rounding in the rasterizer makes parts of the line slightly deeper, so they fail the depth test and the lines look broken. That was the Week 9 question about broken mesh lines: the cause is numerical depth error. The cure is polygon offset, which pushes the filled polygons slightly away from the viewer so the lines win.

## 37. Shadows are projections from the light

Projection has one more use: simple shadows. The shadow of a polygon on flat ground is the projection of that polygon onto the ground, with the light as the center of projection. Translate the light to the origin, apply a simple perspective projection onto the plane y equals minus the light height, and translate back. In the example the light is at height two above the origin. The polygon edge ends at one, one, zero, halfway down, so its shadow is twice as far out, at two, zero, zero, exactly what similar triangles predict. In a program you draw the object, then multiply the model-view matrix by this shadow matrix and draw the same vertices again in black. This only works for shadows on a plane; shadow maps handle the general case.

## 38. Common mistakes

Here are the mistakes that cost the most points. Writing model-view times projection times vertex in the shader: the projection must be on the left. Mixing the two conventions for n: when n is defined as at minus eye, both n and u flip sign, and v stays. Passing negative near and far: they are positive distances, and the planes are at minus near and minus far. Using the full fovy instead of half, or an aspect ratio that does not match the canvas. Choosing a near plane that is far too small, which wrecks depth precision and causes z-fighting. And enabling the depth test without clearing the depth buffer every frame. Also remember that back-face culling alone does not solve hidden surfaces, and that clip coordinates are not yet normalized.

## 39. Exam tips

These are the facts the Week 8 and Week 9 quizzes and Practice Exam 2 kept coming back to, so they are good bets for review, although no particular question is guaranteed. Name views by counting equal angles for axonometric views and vanishing points for perspective. The camera transformation is rigid body, and in the spinning pilot story only up changes. perspective is the simplified, symmetric version of frustum. Normalization gives one pipeline for both projection types, and the orthographic normalization uses only translation and scaling. The perspective transformation preserves lines but is neither affine nor reversible. Broken lines on a mesh come from numerical depth errors, fixed by polygon offset. And for camera basis questions, always check the sign convention of n first.

## 40. Summary

To sum up. Viewing is two independent steps: the camera, then the lens. lookAt turns eye, at and up into the frame u, v, n, and the view matrix is a rotation with those rows times a translation by minus eye. The lens is either ortho, an affine map with linear depth, or perspective, which copies minus z into w so the hardware can divide. Every view volume is normalized to the same cube, so one pipeline serves all projections. A vertex goes from clip coordinates, through the divide, to normalized device coordinates, and through the viewport to pixels. Perspective depth is nonlinear, so keep near large. Finally, the z-buffer keeps the nearest depth at each pixel, works in any drawing order, and must be cleared every frame. Culling and polygon offset are helpful companions.

