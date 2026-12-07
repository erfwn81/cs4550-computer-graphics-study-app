# Chapter 1: Graphics Systems and Models

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Graphics Systems and Models

This lecture covers Chapter 1 of Angel and Shreiner, Graphics Systems and Models. We look at what a graphics system is made of, how a picture is stored as pixels in a framebuffer and shown on a display, how real cameras and our eyes form images, and how the idea of a synthetic camera leads directly to the pipeline that every modern GPU implements.

## 2. Roadmap

Here is the plan. We start with what graphics is used for, including a contrast between games and movies that the quizzes like to test. Then we open up a graphics system and meet the framebuffer, resolution, bit depth, rasterization, and the displays that show the result. Next comes image formation: light, color, and how the eye sees. Then the pinhole camera. That leads to the synthetic-camera model and to the kind of programming interface a 3D library should offer. Finally we follow the history of graphics hardware to the four-stage pipeline: vertex processing, clipping and primitive assembly, rasterization, and fragment processing.

## 3. Where graphics is used

The textbook groups applications into four areas, listed on the left. Now the contrast on the right. A game is real time: it must deliver a new frame every sixtieth of a second or so, so reducing computation time is the primary goal. A movie is rendered offline, frame by frame, at twenty-four or more frames per second of film, so studios can spend hours per frame and realism and detail come first.

## 4. What made modern graphics possible

The left box lists the three enablers. Keep company roles straight. NVIDIA makes GPUs; it is not a special effects studio. Studios such as Pixar run the render farms. On the right, a few true or false traps. CPUs are not single core; they have had multiple cores for years. GPUs do not top out at a hundred and twenty eight cores; recent ones have well over a thousand processing units. And a GPU is not always faster than a CPU. It wins on massively parallel work where the same operation is applied to many data items, but serial, branch-heavy code runs better on a CPU.

## 5. A graphics system

Here is the textbook's model of a graphics system, with six parts: input devices, the CPU, the GPU, memory, the framebuffer, and output devices. Input devices feed the CPU, where your application runs. The application sends geometry and other data to the GPU. The GPU turns that data into pixels and writes them into the framebuffer. And the display reads the framebuffer over and over to light up the screen. In a WebGL program this division is very concrete: the JavaScript runs on the CPU, the shaders run on the GPU, and the application's job is to send data to the GPU, which then does the rendering.

## 6. Pixels and the framebuffer

Almost every modern system is raster based. The image is a grid of picture elements, or pixels, and the grid is stored in the framebuffer, which the course defines as the area of memory whose contents are ready to be displayed. That exact phrase was a Week 1 question and came back on the midterm. Two numbers describe a framebuffer. Its resolution, the number of pixels, sets how much detail you can see. Its depth, or precision, the number of bits per pixel, sets how many colors are possible: k bits give two to the k values. On the right, a triangle given by three vertices has been converted into the pixels it covers. That conversion, from geometric entities to pixel colors and locations in the framebuffer, is called rasterization, or scan conversion.

## 7. Worked example: framebuffer memory

Let's size a framebuffer. The display is nineteen twenty by ten eighty, with twenty-four bits of color per pixel. First count the pixels. Nineteen twenty times ten eighty is two million seventy-three thousand six hundred pixels. Twenty-four bits is three bytes, so one color buffer needs about six point two million bytes, roughly six point two megabytes. The most common error here is forgetting to divide bits by eight, which gives an answer eight times too big. How many colors? Each bit doubles the count, so two to the twenty-fourth, which is about sixteen point eight million. You can also see it as two hundred fifty-six levels each of red, green and blue. A real 3D application keeps two color buffers of thirty-two bits each, red, green, blue and alpha, plus a depth buffer of thirty-two bits. That is three buffers of about eight point three million bytes, close to twenty-five megabytes in total.

## 8. Double buffering and extra buffers

Displaying the framebuffer is decoupled from producing it. In WebGL the browser shows the canvas at just under sixty frames per second, whatever your program is doing. If you drew straight into the buffer being shown, the viewer would sometimes see a half-finished frame: flicker, tearing, partial images. The cure is double buffering. The program draws into a hidden back buffer while the display shows the front buffer, and when the frame is complete the two are swapped. The Week 2 quiz asked for exactly this pairing: double buffering, using two framebuffers. One more tested fact: WebGL gives no direct pixel-writing access to the framebuffer; it reaches it through texture maps.

## 9. Raster versus vector displays

Displays came in two families. On the left is a raster display. The electron beam of a cathode-ray tube sweeps every row, called a scan line, from top to bottom, and its intensity at each point comes from the framebuffer. The dashed lines are the retrace, when the beam returns to start the next row. On the right is a vector display, also called random-scan or calligraphic. Here the beam moves directly from one endpoint to the next, tracing the lines themselves, and it can be switched off to jump without drawing. Early graphics systems were vector based because memory for a full framebuffer was too expensive. When memory became cheap, raster displays took over, and flat panels today are raster devices by construction.

## 10. Refresh rate and interlacing

A CRT's phosphor glows for only a few milliseconds after the beam hits it, so the whole image must be redrawn, or refreshed, continuously. If the refresh rate is too low we see flicker. There are two ways to refresh. A noninterlaced, or progressive, display draws every row on every pass. An interlaced display, used by broadcast television, draws the odd rows in one pass, shown in purple, and the even rows in the next, shown in orange. At sixty hertz, the complete picture is redrawn only thirty times per second, but the eye is fooled into seeing sixty, because every part of the screen is touched every sixtieth of a second.

## 11. Worked example: how fast must memory be?

The display must read every pixel from memory once per refresh. How fast does that memory have to be? A full HD display, nineteen twenty by ten eighty, noninterlaced at sixty hertz, reads nineteen twenty times ten eighty times sixty, about one hundred twenty-four million pixels per second. So each pixel gets one over that number of seconds, about eight nanoseconds. With three bytes per pixel that is roughly three hundred seventy megabytes per second, just to keep the picture on screen. Compare an old interlaced television display, six forty by four eighty at sixty fields per second. Each field has half the rows, so the complete frame is drawn thirty times per second: about nine point two million pixels per second. That leaves about one hundred eight nanoseconds per pixel, more than thirteen times slower. This is why interlacing was attractive when memory was slow.

## 12. Color CRTs and flat panels

A color CRT has three kinds of phosphor, red, green and blue, arranged in small triangular groups called triads, and usually three electron guns. A metal sheet full of tiny holes, the shadow mask, sits behind the screen so that each beam can only strike phosphors of its own color. Flat panels work differently. LCD, LED and plasma panels all share one structure. Two outer plates carry parallel wires, horizontal on one and vertical on the other. Sending signals down one wire of each grid creates a field at their crossing strong enough to control the single element in the middle layer there.

## 13. Check yourself: displays

Pause and decide before I give the answer. The picture of two perpendicular wire grids around a layer of light elements is the generic flat-panel display. All three flat-panel technologies use it: LCD, LED and plasma. They differ only in what sits in the middle layer. So the answer is C, three technologies. The trap is D. A color CRT is not built this way at all; it uses electron guns, phosphor triads and a shadow mask inside a vacuum tube. The Week 2 quiz asked a version of this question. The correct count is three.

## 14. Images and imaging systems

Now we switch from hardware to image formation. The textbook's key argument is that the best way to make synthetic images is to imitate how physical images are made by cameras and by our eyes. So we look at objects, viewers, light and color, and then at two imaging systems: the pinhole camera and the human eye.

## 15. Objects, viewers and light

Every image needs two things, an object and a viewer. The viewer, a person or a camera, is what actually forms the image, and different viewers in different places see different images of the same object. Both live in 3D, but the image is 2D. Then there is light. Visible light is electromagnetic radiation from about three hundred fifty to seven hundred eighty nanometers. Graphics uses geometric optics: sources emit energy that travels in straight lines, called rays. Following rays from a light source, through reflections and transparent objects, into the camera is the idea behind ray tracing. It, and energy-based radiosity, can be very realistic but are expensive.

## 16. The human eye and three primaries

The eye has the same parts as a camera. Light passes through the cornea and the lens, the iris opens and closes to control how much gets in, and the lens forms an image on the retina at the back of the eye. The retina is covered with two kinds of sensors. Rods work in dim light and do not see color. Cones give us color vision, and there are three types, each most sensitive to a different range of wavelengths. Because our perception of color comes from only three cone responses, two lights with different spectra look identical if they excite the cones equally. So a display does not need to reproduce every wavelength; mixing three primaries is enough. This is tristimulus theory, and it is why each pixel stores three numbers.

## 17. Additive and subtractive color

On the left is additive color, used by anything that emits light: monitors, phones, projectors. Start from black and add red, green and blue light. Red plus green gives yellow, green plus blue gives cyan, red plus blue gives magenta, and all three at full strength give white. On the right is subtractive color, used when light reflects off a surface, as with ink on paper in printing. Start from white paper and add inks that absorb light. Cyan absorbs red, magenta absorbs green and yellow absorbs blue. So cyan plus magenta leaves only blue, cyan plus yellow leaves green, magenta plus yellow leaves red, and all three ideally give black. Printers add a separate black ink, so the system is called C M Y K.

## 18. The pinhole camera

The pinhole camera is the simplest imaging system, and it is the mathematical model behind all of graphics viewing. It is a closed box with a tiny hole in one side and film on the opposite wall. The hole is so small that only one ray from each scene point gets through, so each point lands on exactly one film point. Put the pinhole at the origin, point the camera along the z axis, and place the film a distance d behind the hole, at z equals minus d. This is a side view. The point at height y and depth z sends a ray through the pinhole that lands on the film at height y p, below the axis. The ray creates two right triangles, a large one in front of the camera and a small one inside it.

## 19. Projection by similar triangles

The two triangles share the angle at the pinhole and both have a right angle at the axis, so they are similar, and similar triangles have proportional sides. So the image height over d equals the object height over z. In words: the absolute value of y p over d equals the absolute value of y over z. The image lands on the opposite side of the axis, so we add a minus sign. y p equals minus y divided by z over d. The same argument in a top view gives x p equals minus x divided by z over d, and every image point has z p equal to minus d. Three things to remember. First, projection divides by z: farther objects make smaller images. That is perspective. Second, the minus signs mean the image is upside down and mirrored. Third, every point along the same ray lands on the same image point, so depth information is lost.

## 20. Field (angle) of view

The film has a finite height h, so only rays inside a certain cone can reach it. The field of view, also called the angle of view, is the angle theta between the two extreme rays, the ones that land on the top and bottom edges of the film. Split the picture along the axis. Each half is a right triangle with an opposite side of h over two and an adjacent side of d. So the tangent of theta over two equals h over two, divided by d, and theta equals two times the inverse tangent of h over two d. The formula shows the trade-off. A longer focal length, a bigger d, gives a narrower view, like a telephoto lens. A shorter d gives a wider view. That is why the statement the focal length determines the portion of the world the camera sees is true.

## 21. Worked example: angle of view

Let's use the formula. The film is twenty-four millimeters tall and thirty-six wide, a classic camera frame. With a fifty millimeter lens, theta is two times the inverse tangent of twenty-four over one hundred. The inverse tangent of zero point two four is about thirteen point five degrees, so the vertical angle of view is about twenty-seven degrees. In three dimensions the textbook uses the diagonal of the film. The diagonal is the square root of thirty-six squared plus twenty-four squared, about forty-three point three millimeters, which gives about forty-six point eight degrees. Switch to an eighteen millimeter lens. Now it is two times the inverse tangent of twenty-four over thirty-six, about sixty-seven point four degrees. Shorter lens, wider view. Finally a synthetic camera with a clipping window two units tall, one unit in front of the eye. The inverse tangent of one is forty-five degrees, so the field of view is ninety degrees. A neat number worth remembering.

## 22. The synthetic-camera model

The synthetic-camera model makes computer images the way a camera makes real ones. First, objects and viewer are specified independently, so a graphics library should have separate functions for each. Second, the image of a point is found with simple geometry. Draw a line, called a projector, from the point to the center of projection, the C O P, which is the center of the lens. Third, to avoid the upside-down image, place a virtual image plane in front of the C O P. This is the projection plane, and the image is where each projector crosses it. Fourth, a clipping rectangle, or clipping window, on that plane limits what is seen. The projectors through its edges sweep out a pyramid, and anything outside, like the small circle at the top, is clipped.

## 23. Check yourself: pinhole projection

The answer is B, x over z, y over z, one. Projection divides by depth, so A and D, which multiply, are wrong: they would make far objects bigger. C swaps x and y, which makes no sense geometrically. This was the Week 2 quiz question, and B was the keyed answer. A careful note: with the film behind the pinhole, the textbook formula has minus signs, minus x over z and minus y over z at z equals minus one. The keyed form without signs is exactly what you get with the projection plane in front of the center of projection at z equals one, the synthetic camera's trick. Either way, the idea being tested is division by z.

## 24. The API and graphics architectures

We now have a model of image formation. Next we ask two questions. What should the interface between a programmer and the graphics system look like? And what kind of hardware architecture implements that interface efficiently? The answers lead us to the graphics pipeline.

## 25. The programmer's interface

The interface between an application and the graphics system is the application programming interface, or API: the set of functions in a graphics library. Early 2D systems used the pen-plotter model, with just moveto and lineto. That works for 2D, but for 3D you would have to compute every projection yourself. A 3D API built on the synthetic camera lets you specify objects, a viewer, light sources and material properties, and does the projection for you. The functions fall into groups. Primitive functions say what to draw, and attribute functions say how, for example color. Viewing and transformation functions place the camera and objects. Input functions handle devices, control functions initialize and handle errors, and query functions ask about the implementation.

## 26. Specifying objects in WebGL

Here is how objects look in WebGL. Three vertices are pushed into a JavaScript array. On their own they are just three locations in space, not yet a shape. The bufferData call copies the whole array into GPU memory once. Then the first argument of drawArrays decides what the vertices mean. With triangles, they form one filled triangle. With line strip, the same three vertices make two connected segments, A to B and B to C. With points, they are three separate dots. Notice the division of labor: the program describes geometry, and the graphics system decides which pixels to color. WebGL supports only points, line segments and triangles directly, because those are what hardware can draw fastest.

## 27. Describing the camera

A camera needs four kinds of information: its position, which is the center of projection; its orientation; its focal length, which sets how much of the world it sees; and the size of its film plane. The textbook's library packages these into two helper calls that we will study in Chapter 5. lookAt takes the eye position, a point to look at, and an up direction, which covers position and orientation. perspective takes a vertical field of view in degrees, the aspect ratio of the canvas, and near and far distances, which play the role of focal length and film size and also bound the clipping volume. And remember the Week 2 fact: the camera location is the center of the lens.

## 28. From display processors to pipelines

Early graphics systems used an ordinary computer to drive a vector CRT, and the host had to resend every line fast enough to avoid flicker. Display processors fixed this. The host assembled the drawing instructions once and sent them to the display processor, which kept them in its own memory as a display list and replayed it on every refresh, freeing the host. Later, custom VLSI chips made hardware pipelines possible. The figure shows the idea for computing a plus b times c. A multiplier feeds an adder. For one set of numbers this is no faster than one processor. But with many sets, while the adder finishes set one, the multiplier already works on set two, so results come out twice as fast.

## 29. Throughput versus latency

Let's quantify the benefit with numbers. Suppose processing a vertex takes four steps of ten nanoseconds each, and we have a thousand vertices. On a single unit that finishes one vertex before starting the next, each vertex takes forty nanoseconds, so a thousand take forty thousand nanoseconds, or forty microseconds. In a four-stage pipeline, the first vertex still needs forty nanoseconds to get through all four stages. That time for one item is the latency. But once the pipeline is full, a finished vertex comes out every ten nanoseconds. The total is forty plus nine hundred ninety-nine times ten, about ten thousand thirty nanoseconds, nearly four times faster. So the throughput quadrupled while the latency did not improve at all. In general, adding stages raises throughput but also raises latency. Pipelines pay off only when the same work is applied to many items, which is exactly the situation in graphics.

## 30. The graphics pipeline

A scene is a set of objects, each object a set of primitives, each primitive a set of vertices. Processing all of that into an image breaks into four stages. We start with the vertices. Stage one is vertex processing. Each vertex is handled independently. Its main job is coordinate transformation, from model coordinates through the camera to a projection, using four by four matrices. It can also compute a color for each vertex. In WebGL this is the vertex shader. Stage two is clipping and primitive assembly. Vertices are grouped into lines and triangles, and then primitives outside the view volume are clipped out, while those that cross its boundary are cut. Stage three is the rasterizer. It finds the pixels each primitive covers and emits a fragment for each, interpolating the vertex values across the primitive. Stage four is fragment processing. It decides each fragment's final color, with texture if desired, and discards fragments hidden behind closer surfaces. In WebGL this is the fragment shader. Surviving fragments update the framebuffer, and the display shows it. The orange boxes are the programmable stages.

## 31. What flows between the stages

Vertex processing takes vertices and outputs transformed vertices, with colors and other attributes. Primitive assembly and clipping takes those vertices, groups them into primitives, and outputs only the primitives, or pieces of primitives, that can appear in the image. Clipping must be done primitive by primitive, not vertex by vertex, because a triangle whose three vertices are all outside the view volume can still cross it. The midterm asked what the primitive assembler does: it creates lines and polygons from vertices. Rasterization takes primitives and outputs fragments, each carrying a location, a color and a depth. Fragment processing turns surviving fragments into pixels.

## 32. The programmable stages: shaders

For many years the pipeline had fixed functionality: you could set parameters, but not change the operations. The major advance was making two stages programmable. The vertex processor runs a vertex shader, and the fragment processor runs a fragment shader, both written in a shading language; we use GLSL E S three hundred. Between them, clipping, primitive assembly and rasterization remain fixed hardware. A shader was originally a program for computing shading, but shaders now do many jobs, including general-purpose computing.

## 33. Immediate versus retained mode

How geometry reaches the GPU makes a big difference. In immediate mode, used by early OpenGL, each vertex is sent down the pipeline as soon as the program specifies it, and nothing is kept, so redrawing a frame means sending everything again over the bus between CPU and GPU. In retained mode, the program generates all the vertices, stores them in an array, and moves the whole array to the GPU once, where it stays for repeated drawing. Retained mode is much faster and drastically reduces bus traffic, and it is how WebGL works. This topic appeared on the Week 2 quiz, on Practice Exam 1 and on the midterm. In particular, the claim that immediate mode is more advanced than retained mode is false. It is the older approach.

## 34. Pipeline versus ray tracing

It helps to contrast the pipeline with the physical approaches. The pipeline processes each primitive independently. No stage needs to know about the rest of the scene, so everything parallelizes, and that is why commodity GPUs render complex scenes in real time. The price is that lighting is local: a surface is lit by the light sources, but it does not see other objects, so effects such as one object shadowing another or mirror reflections need extra tricks. Ray tracing, photon mapping and radiosity are global. They follow rays or energy through the whole scene and naturally produce shadows, reflections and light bouncing between surfaces, but they are expensive and traditionally run offline, although ray tracing can come close to real time on modern hardware.

## 35. Check yourself: pipeline order

Pause and choose. The answer is C: vertex shader, then primitive assembly with clipping, then the rasterizer, then the fragment shader. Primitive assembly needs processed vertices, so the vertex shader must come first, which rules out A. The rasterizer needs whole primitives to know which pixels they cover, so assembly must come before rasterization, which rules out B. And the fragment shader works on fragments, which only exist after rasterization, which rules out D. A version of this question was on the midterm, alongside a question asking what the primitive assembler does.

## 36. Common mistakes

Games put speed first; movies put realism first. An interlaced display at sixty hertz redraws the full image thirty times per second, because each pass covers only half the rows. Pinhole projection divides by depth; multiplying would make distant objects larger. Clipping must happen on assembled primitives, not on single vertices, because a triangle with all vertices outside can still cross the view. A fragment is a potential pixel; it can be discarded by the depth test or blended before it ever becomes a pixel. And only the vertex and fragment processors are programmable; clipping, assembly and rasterization are fixed.

## 37. Exam tips

Here are facts that the Week 1 and Week 2 quizzes and the first exam phrased almost word for word. The framebuffer is the area of memory whose contents are ready to be displayed. Fragments carry color, location and depth. Double buffering avoids partial displays and flicker, and it uses two framebuffers. The focal length determines the portion of the world the camera sees. The camera location is given by the center of the lens, the center of projection. The generic flat-panel figure represents three technologies. Also be ready for picture questions: a triangle drawn as a block of pixels illustrates rasterization, and a smoothly lit torus illustrates shading. I cannot promise which of these will appear on a future exam, but they have all been tested before.

## 38. Summary

To sum up. A graphics system has six parts, and the framebuffer at its center holds the image ready for display. Its memory is width times height times bits per pixel, divided by eight. Raster displays sweep every row, vector displays trace lines, and interlacing halves the rate at which the full frame is redrawn. Our three cone types mean three primaries suffice: red, green and blue add light on screens, while cyan, magenta and yellow subtract it on paper. The pinhole camera gives projection as division by depth, and the field of view is two times the inverse tangent of h over two d. The synthetic camera separates objects from viewer and uses a center of projection, a projection plane and a clipping window. And the pipeline runs vertex processing, clipping and assembly, rasterization and fragment processing, with the first and last stages programmable.

