# Pinhole projection and angle of view

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Pinhole projection and angle of view

This explainer builds the pinhole camera equations slowly, from a picture to a formula, and then derives the field of view. These are the first equations of the course and the seed of everything we do in viewing later.

## 2. Step 1: set up the camera

Here is the side view. The pinhole is at the origin, the camera looks along the z axis, shown in blue, and the film is the back wall at z equals minus d. The box walls are drawn thin. A point in the scene sits at height y and depth z, drawn at the upper right. We want to know where its image lands on the film. We look at the side view because it shows only y and z; the x coordinate works the same way in a top view.

## 3. Step 2: two similar triangles

Let's build the picture one piece at a time. First the ray. Only one ray from the point passes through the tiny hole, and it continues in a straight line until it hits the film, below the axis, at height y p. Now the big triangle in front of the camera: its corners are the pinhole, the point on the axis at depth z, and the scene point. Its legs are z along the axis and y straight up. And the small triangle inside the camera: the pinhole, the center of the film, and the image point. Its legs are d along the axis and the image height. Both triangles have a right angle at the axis and share the same angle at the pinhole, because the ray is one straight line. So they are similar.

## 4. Step 3: write the proportion

Similar triangles have proportional sides. Let's turn that into algebra. Image height over d equals object height over z. Both are the ratio of the vertical leg to the horizontal leg. Multiply both sides by d. The size of the image is y times d over z. The factor d over z is the scale: doubling the distance halves the image. The image lands below the axis when the point is above it, so we attach a minus sign. y p equals minus y divided by z over d. The top view gives the same for x, and every image point lies on the film at z p equals minus d.

## 5. Step 4: a numeric check

Let's test the formula with numbers. The film is five units behind the pinhole, and the point is at four, six, twenty. The scale factor is d over z, five over twenty, one quarter. So x p is minus four times a quarter, minus one, and y p is minus six times a quarter, minus one point five, on the film at z equals minus five. Small and upside down. If we use the synthetic camera's trick and put the image plane in front at z equals plus five, we get one, one point five, five. The same size, but upright. Now try the point eight, twelve, forty. It is twice as far along the same ray. Eight times five over forty is one, and twelve times five over forty is one point five: the same image point. Projection cannot tell these points apart, which is what we mean by depth being lost.

## 6. Step 5: the angle of view

The film has height h. The widest rays the camera can capture are the ones that hit the film's top and bottom edges. The angle between them, theta, is the angle of view. Cut the figure along the axis. The upper half is a right triangle with the half-angle theta over two at the pinhole, opposite side h over two, and adjacent side d. So tangent of theta over two equals h over two, divided by d. Solve for theta: theta equals two times the inverse tangent of h over two d. For a rectangular film in 3D, the diagonal replaces h.

## 7. Step 6: using the formula

Three quick uses of the formula. Film height two at distance one: the inverse tangent of one is forty-five degrees, so ninety degrees. Keep the film at two but move it to distance two: the inverse tangent of one half is about twenty-six point six degrees, so about fifty-three point one degrees. A longer focal length narrows the view. A real camera with twenty-four millimeter film height and a fifty millimeter lens: two times the inverse tangent of zero point two four, about twenty-seven degrees. Notice that doubling d took ninety degrees down to about fifty-three, not to forty-five. The relation goes through the inverse tangent, so it is not proportional. Only for small angles is it nearly so.

## 8. What to remember

To remember: similar triangles give the scale factor d over z, so projection divides by depth. With the film behind the pinhole the image is inverted and the formulas carry minus signs. With the projection plane in front, as in the synthetic camera, the image is x d over z, y d over z, d, upright. And the angle of view is two times the inverse tangent of h over two d, so a longer focal length means a narrower view. In Chapter 5 these same ideas return as the perspective projection matrix and the divide by w.

