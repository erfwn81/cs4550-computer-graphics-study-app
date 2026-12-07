# Chapter 1 quick review

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Chapter 1 quick review

This is a fast review of Chapter 1. We hit the formulas you should be able to use without notes, the pairs of ideas that students mix up, and the traps that appeared on the quizzes and the first exam.

## 2. Framebuffer formulas

Three framebuffer formulas. The number of colors is two to the k, where k is the bits per pixel. The memory for one buffer is width times height times k, divided by eight to get bytes. And the time available to read each pixel is one over width times height times the number of complete frames per second. For full HD at twenty-four bits, that gives about six point two megabytes per buffer, about sixteen point seven million colors, and about eight nanoseconds per pixel at sixty hertz. Remember that for an interlaced display, the complete frame rate is half the field rate.

## 3. Camera formulas

Two camera formulas. With the pinhole at the origin and the film at z equals minus d, a point x, y, z projects to minus x over z over d, minus y over z over d, minus d. Projection is division by depth, and the minus signs mean the image is inverted. If the projection plane is in front of the center of projection, as in the synthetic camera, drop the minus signs; with d equals one that is x over z, y over z, one, the Week 2 quiz answer. The angle of view is two times the inverse tangent of h over two d, so a longer focal length gives a narrower view.

## 4. Frequently confused pairs

These pairs get mixed up. Resolution, the number of pixels, sets detail; depth, the bits per pixel, sets the number of colors. Raster displays sweep every row; vector displays trace the lines themselves. Interlaced refresh draws odd rows then even rows; noninterlaced draws all rows each pass. Additive red, green and blue is for light-emitting screens; subtractive cyan, magenta and yellow is for ink. A fragment is a potential pixel carrying location, color and depth; a pixel is what ends up in the framebuffer. And latency is the time for one item to pass through a pipeline, while throughput is how many items finish per unit time.

## 5. The pipeline in one picture

Draw this from memory. Vertices enter the vertex processor, which transforms them and can compute colors; that is the vertex shader. The clipper and primitive assembler group vertices into lines and triangles and remove what is outside the view volume. The rasterizer turns each primitive into fragments carrying location, color and depth. The fragment processor computes final colors, applies textures, and discards hidden fragments; that is the fragment shader. The survivors land in the framebuffer. Only the two orange boxes are programmable.

## 6. Synthetic camera vocabulary

Synthetic camera vocabulary. Objects and viewer are specified independently, so libraries have separate functions for each. A projector is a line from a point to the center of projection, the C O P. The projection plane sits in front of the C O P, so images come out upright. A clipping window on that plane limits what is visible. And a camera is described by four things: position, orientation, focal length, and film plane size. The camera's location is the center of the lens.

## 7. Displays and color at a glance

A quick pass over the hardware and color facts. A CRT's phosphor glows for only a few milliseconds, so the image must be refreshed continuously, and a color CRT uses red, green and blue phosphor triads with a shadow mask so each electron beam reaches only its own color. LCD, LED and plasma flat panels share one structure: two perpendicular grids of wires that address the element at each crossing. Double buffering avoids flicker and partial frames: the program draws into the back buffer while the front buffer is shown, then they swap. And because the eye has three types of cones, three primaries are enough: red, green and blue add light on screens, while cyan, magenta and yellow subtract it on paper.

## 8. Traps from the quizzes

Five statements from the quizzes. In video games, reducing computation time is not the primary goal: false, games are real time, so speed is primary. GPUs are always faster than CPUs: false, they win only on parallel work. Special effects companies such as NVIDIA run large clusters: false, NVIDIA makes GPUs. Immediate mode is more advanced than retained mode: false, it is the older and slower approach. WebGL provides access to the framebuffer through texture maps: true, it is indirect access.

## 9. Quick check

Work it out. Eight bits give two to the eighth, two hundred fifty-six colors. The pixel count is ten twenty-four times seven sixty-eight, seven hundred eighty-six thousand four hundred thirty-two, and with one byte per pixel that is also the byte count. So the answer is B. Choice C forgot to divide bits by eight. Choice A confuses bits with colors. And D is the twenty-four bit case.

## 10. Review summary

Five lines to leave with. The framebuffer is memory whose contents are ready to be displayed. Projection divides by depth, and the angle of view is two times the inverse tangent of h over two d. The pipeline order is vertex processing, clipping and assembly, rasterization, fragment processing. Only the vertex and fragment stages are programmable. And retained mode, storing geometry on the GPU, beats immediate mode.

