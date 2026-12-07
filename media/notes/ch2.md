# Chapter 2: Graphics Programming

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Graphics Programming

This chapter is where we stop describing graphics systems and start programming one. We will build a complete WebGL 2 program that draws the Sierpinski gasket, a triangle full of smaller and smaller holes. The program is short, but to write it we have to meet every piece of a real WebGL application: the HTML canvas, the WebGL context, buffers on the GPU, the vertex shader, the fragment shader, primitives, colors, the default view and the viewport. By the end you should be able to read the gasket program line by line and say what each line does and why it is there. That skill is exactly what many quiz and exam questions in the first half of the course test.

## 2. Roadmap

Here is the plan. First the example itself: how to generate the gasket, and three different ways to organize a graphics program around it. Second, the shape of the WebGL API: the categories of functions, the pipeline viewed as a state machine, and the chain of coordinate systems from your numbers to screen pixels. Third, primitives: the seven drawing modes and how to count what they produce. Fourth, color and viewing: RGB and indexed color, the default view volume, aspect ratio and the viewport. Fifth, we assemble the complete program, including both shaders. Finally we make the gasket recursive, move it into three dimensions, and discover why we need hidden-surface removal.

## 3. The Sierpinski gasket

Let us start with the running example of the chapter, the Sierpinski gasket, and use it to compare three ways of organizing a graphics program.

## 4. The random algorithm

Take three points that are not on a line. Here they are minus one minus one, zero one, and one minus one, which form a triangle that fills the default view. The algorithm is almost embarrassingly simple. Pick a starting point p anywhere inside the triangle. In the picture that is p zero. Now choose one of the three vertices at random. Suppose we pick the bottom right vertex, v two. Compute the point halfway between p and that vertex. That is p one, on the dashed line. Then pick another random vertex, say the top one, and move halfway again to get p two. Draw each new point, make it the current point and repeat thousands of times. You might expect a random cloud. Instead a very regular pattern appears: a triangle with its middle missing, and the same pattern inside every remaining corner, at every scale. The midpoints never leave the triangle because a triangle is convex: the segment between two of its points stays inside it.

## 5. Three ways to organize the program

The textbook uses the gasket to compare three program structures, and quizzes love this comparison. In immediate mode, each point is sent to the graphics hardware as soon as it is computed, and then forgotten. Nothing is stored, so redrawing means recomputing everything, and every point is its own small, slow transfer. In retained mode, we compute all the points first, store them in an array, and display the whole array with one call. Redisplay is easy, but every redisplay still sends all the data from the CPU. The modern approach, the one WebGL uses, sends the array once into a buffer that lives in GPU memory, and then simply asks the GPU to draw what it already holds. An animation only changes a few small values per frame. So remember: the application sends data to the GPU, and the GPU does the rendering. And immediate mode is the older style, not the more advanced one.

## 6. Generating the points

Here is the core of the program, still without a single WebGL call. The vertices are MV.js vec2 objects, which match the GLSL vector types. JavaScript has no operator overloading, so instead of writing a plus b we call functions like add, mult and mix. Mix of a, b and one half is the midpoint of a and b. The starting point is the midpoint of two side midpoints, which is guaranteed to be inside the triangle. In the loop, Math dot random times three, rounded down, gives a random index zero, one or two. Push appends the new point to the end of the array. Notice the loop runs numPositions minus one times, because the first point was pushed before the loop. Let us size the data. Five thousand vec2 values are ten thousand floats. Each 32 bit float is four bytes, so the buffer we will send to the GPU is forty thousand bytes. A JavaScript array is an object, not a packed block of floats, so before sending it we will call flatten, which builds a Float32Array.

## 7. The WebGL API

Before we can draw these points we need a mental model of the API we are calling. We will look at it three ways: as categories of functions, as a state machine around a pipeline, and as a chain of coordinate systems.

## 8. Seven categories of graphics functions

Every graphics API needs roughly the same kinds of functions, and the textbook sorts them into seven categories. Primitive functions are the what: points, lines and triangles, which in WebGL means drawArrays and drawElements. Attribute functions are the how: color, point size, line width. Viewing functions describe the camera. Transformation functions rotate, translate and scale. Input functions handle the mouse and keyboard. Control functions talk to the window system, set up the context and the shaders, and handle errors. Query functions ask about the implementation or the current state, for example getParameter or getError. Now the important twist: WebGL itself has no viewing functions and no input functions. Views are made by multiplying vertices by transformation matrices, and input comes from ordinary browser events. WebGL concentrates on rendering.

## 9. The pipeline as a state machine

Another way to see the API is as a state machine. Only a couple of functions, drawArrays and drawElements, actually push primitives down the pipeline. Almost everything else changes state: the clear color, the viewport, which buffer is bound, which shader program is in use, whether the depth test is on. And state is persistent. Once you set the clear color, it stays that color until you set it again. This explains a whole family of bugs: if you forget that some other buffer is still bound, your next bufferData call quietly fills the wrong buffer. Old OpenGL had dozens of built in state variables, such as a current color and several matrices. Modern WebGL dropped most of them; your program keeps its own state in buffers and uniforms and passes it to shaders. That is why a Week 3 quiz says WebGL leans toward a data flow model.

## 10. The pipeline a draw call runs

When you call drawArrays, the vertices go through this sequence. The application, running in JavaScript on the CPU, has already put the data on the GPU. The two filled boxes are the programmable stages, written in GLSL. The rest is fixed function. The vertex shader runs once for every vertex. Its minimum job is to write the position, in clip coordinates, into the built in variable gl Position. Next, primitive assembly groups the processed vertices into points, lines or triangles according to the draw mode, and clipping removes whatever is outside the view volume. The rasterizer finds the pixels each primitive covers and makes a fragment, a potential pixel, for each one. A fragment carries a location, a color and a depth. Values that the vertex shader wrote to out variables are interpolated across the primitive here. Finally the fragment shader runs once per fragment and outputs its color. Memorize the order: vertex shader, primitive assembly and clipping, rasterizer, fragment shader. It appears on the Week 4 quiz and on both exams. Also note that WebGL has no default shaders: you must supply both.

## 11. From your numbers to pixels

Early graphics systems made you give positions in screen units, which is absurd if your data are in light years or microns. Modern systems are device independent: you work in object coordinates of your own choosing, and the system maps them to pixels. In between there is a chain of coordinate systems that later chapters develop fully. Object or model coordinates, then world coordinates, then camera or eye coordinates, then clip coordinates, which is what the vertex shader writes, then normalized device coordinates after dividing by w, and finally window coordinates after the viewport mapping. Exam 1 asked for exactly this order. For the gasket we cheated in a useful way: we chose our numbers inside the cube from minus one to one, so object coordinates are already clip coordinates, and the vertex shader just copies them through.

## 12. Mouse pixels to NDC

Here is a numeric example of moving between coordinate systems. The browser measures mouse positions in pixels from the top left corner, with y pointing down. Normalized device coordinates run from minus one to one with y pointing up. The formulas: x ndc equals two x over w, minus one. y ndc equals one minus two y over h. The minus sign flips the y axis. Take a five hundred twelve by five hundred twelve canvas and a click at one hundred twenty eight, three hundred eighty four. For x: two times one twenty eight is two fifty six, over five twelve is one half, minus one gives minus zero point five. For y: two times three eighty four is seven sixty eight, over five twelve is one point five. One minus one point five is minus zero point five. Check the answer with a picture. The click was a quarter of the way across and three quarters of the way down, so in the lower left quarter of the canvas. Minus zero point five, minus zero point five is in the lower left quarter of NDC. You will use exactly this formula in Chapter 3 to place points where the user clicks.

## 13. Primitives and attributes

Next, primitives. WebGL supports only points, line segments and triangles, but it offers seven ways to interpret a list of vertices.

## 14. Points and the three line modes

The same six vertices drawn four ways. With gl dot POINTS each vertex is a separate dot, and its size in pixels comes from gl PointSize in the vertex shader. With gl dot LINES vertices are taken in disjoint pairs: zero and one, two and three, four and five, giving three separate segments; an odd vertex at the end would be ignored. With LINE STRIP consecutive vertices are connected, zero to one, one to two and so on, making an open polyline of five segments; that is the natural choice for approximating a curve. LINE LOOP adds one more segment from the last vertex back to the first, closing the shape, which is what you want for a polygon outline. Practice Exam 2 asks exactly which mode suits curves and which suits outlines.

## 15. The three triangle modes

Now the filled modes, again with six vertices each. Plain TRIANGLES takes independent groups of three: zero one two, then three four five. Two triangles. TRIANGLE STRIP uses the first three vertices for one triangle, and then every new vertex forms a triangle with the previous two: zero one two, one two three, two three four, three four five. Four triangles, each sharing an edge with its neighbour, from the same six vertices. TRIANGLE FAN keeps the first vertex fixed: every triangle uses vertex zero, the previous vertex and the new one: zero one two, zero two three, zero three four, zero four five. Also four triangles. The Week 3 quiz shows a strip and a fan and asks you to name them, so learn to recognise the zigzag of a strip and the shared hub of a fan.

## 16. Counting with n vertices

Let us turn the pictures into formulas and test them with eight vertices. Lines: disjoint pairs give n over two rounded down, so four segments. A strip connects consecutive vertices, n minus one, so seven. A loop adds the closing segment, n, so eight. Independent triangles: n over three rounded down. Eight over three is two, with two vertices left over and ignored. Strips and fans: the first three vertices make one triangle and every additional vertex adds one more, so n minus two. Eight vertices give six triangles. With six vertices, a strip gives four triangles, which is Practice Exam 1 question 1. And the classic: a square is two triangles. With gl dot TRIANGLES you need six vertices, which is the Week 3 quiz answer. With a strip or a fan you need only four. For the fan, list the corners in order around the boundary. For the strip, list them in zigzag order, for example bottom left, top left, bottom right, top right.

## 17. Simple, convex and flat

Why only triangles? A polygon is filled reliably only if it has three properties. Simple: no two edges cross. The bowtie in the second picture is nonsimple and its inside is ambiguous. Convex: for any two points in the shape, the whole segment between them stays inside. In the concave shape the segment from p one to p two leaves the shape through the notch; in the hexagon on the right it never can. And flat: all vertices in one plane, which four arbitrary points in 3D usually are not. Testing these properties is expensive, so WebGL takes a radical shortcut: the only fillable polygon is the triangle. Three non collinear points always lie in a plane, can never cross themselves, and always form a convex shape. Planar, simple and convex is the Exam 1 answer to why triangles are so popular.

## 18. Triangulation, text and curves

To draw a general polygon you first split it into triangles, which is called triangulation. For a convex polygon with n vertices, a fan from one vertex works and gives n minus two triangles. Not all triangulations are equally good: long thin sliver triangles cause shading artifacts later, so near equilateral triangles are preferred. Concave polygons need smarter algorithms. Text is another thing WebGL does not provide. Stroke text builds characters from lines and curves, so it scales and rotates cleanly. Raster text stores each character as a block of bits and copies it to the framebuffer with a fast bit block transfer, but it becomes blocky when enlarged. In WebGL you would draw text as a texture or just overlay HTML. Curves are approximated with many short line segments, and curved surfaces with many triangles, for example a sphere built from strips between latitude lines and fans at the poles.

## 19. Check yourself: strips

Pause and answer before I explain. A strip with six vertices: how many triangles? The answer is C, four. The first three vertices make the first triangle, and each of the remaining three vertices adds one more, so six minus two equals four. Answer A, two, is what you would get with gl dot TRIANGLES, which uses independent groups of three. For the bonus: a square needs two triangles, and gl dot TRIANGLES does not share vertices, so six vertices. With a strip or a fan the same square needs only four.

## 20. Color and viewing

Now that we can describe shapes, we need to decide what color they are and which part of space we actually see.

## 21. Additive and subtractive color

Our eyes have three kinds of color receptors, so two lights that produce the same three responses look identical. That is why a display needs only three primaries. Monitors and projectors use additive color: start from black and add red, green and blue light. Red plus green gives yellow, all three give white. Printing is subtractive: start from white paper, and inks remove light. Its primaries are cyan, magenta and yellow, and in normalized form cyan is one minus red, magenta is one minus green, yellow is one minus blue. The Week 4 quiz asks which is used for projectors and which for printing. Every RGB color is a point in the unit color cube on the right; the diagonal from black to white holds the grays. WebGL specifies colors as floats from zero to one, independent of how many bits the hardware has. An eight bit value v corresponds to v over two hundred fifty five.

## 22. Indexed color by the numbers

Old framebuffers had very few bits per pixel. Indexed color makes the most of them: each pixel stores a k bit index into a color lookup table, and each table entry is a full color with m bits per component. So the screen can show two to the k colors at once, chosen from a palette of two to the three m. The common case is k and m both equal to eight. Then you can show two hundred fifty six colors at once, chosen from two to the twenty fourth, about sixteen point seven million. The table itself has two hundred fifty six rows of twenty four bits, which is seven hundred sixty eight bytes. Tiny. Why bother? Memory. A twelve eighty by ten twenty four screen in full RGB needs three bytes per pixel, almost four million bytes. With eight bit indices it needs about one point three million. Memory is cheap now, so RGB is the norm, but lookup tables survive as pseudocoloring, for example mapping temperatures to colors.

## 23. Four ways to set a color

Here are the ways a WebGL program sets colors. The clear color is state: gl dot clearColor only remembers the color, and nothing happens until gl dot clear with the color buffer bit is called. That exact trap is a Week 1 quiz question. Second, the fragment shader can simply write a constant, like opaque red. Third, a uniform: one color sent by the application for a whole draw call, the same for every vertex and every fragment, so nothing is interpolated. Fourth, a per vertex color attribute: a second buffer holds one color per vertex, the vertex shader reads it as an in variable and passes it on as an out variable, and the rasterizer blends it across each triangle. A triangle with red, green and blue corners then shows a smooth rainbow. Alpha, the fourth component, is opacity; keep it at one unless you enable blending.

## 24. The default view volume

Until Chapter 5 we use WebGL default view. It is an orthographic projection: imagine a camera infinitely far away with an infinitely long lens, so all the projectors are parallel. Projecting along z simply drops depth: x, y, z goes to x, y, zero. The default view volume is the cube bounded by x equals plus or minus one, y equals plus or minus one, and z equals plus or minus one. That is a two by two by two cube centered at the origin. The default camera sits at the origin and points down the negative z axis, with y up. Anything inside the cube can be seen; everything else is clipped. Unlike a real camera, the orthographic view also includes things behind the camera position, which is why our flat gasket in the plane z equals zero is visible. The Week 3 quiz and Exam 1 both show this cube and ask you to name the default viewing volume and the default camera orientation.

## 25. Canvas, aspect ratio and viewport

The canvas is the drawing surface, and its width and height are set in the HTML file. The whole clipping rectangle is mapped onto a viewport, a rectangle of the canvas set with gl dot viewport x, y, w, h, all in pixels. The key detail, tested on Exam 1 and Practice Exam 1, is that x and y give the lower left corner of the viewport, measured from the lower left of the canvas, because WebGL y axis points up. By default the viewport is the whole canvas. The aspect ratio of a rectangle is width over height. If the clipping rectangle is square but the viewport is wide, the picture is stretched sideways. The fix is to choose a viewport with the same aspect ratio. Because the viewport is state, you can also draw, move the viewport, and draw again to get several views in one canvas.

## 26. Viewport arithmetic

The viewport mapping is a simple linear stretch. Minus one maps to the left or bottom edge of the viewport, plus one maps to the right or top edge. So x w equals x plus x ndc plus one, times w over two, and the same for y with h. Take an eight hundred by six hundred canvas with the viewport covering all of it, and the NDC point zero point two five, zero point five. x ndc plus one is one point two five, times four hundred is five hundred. y ndc plus one is one point five, times three hundred is four hundred fifty, measured from the bottom. From the top that is one hundred fifty pixels down. But notice the problem: the square region from minus one to one is being squeezed into a four by three rectangle, so the gasket looks stretched. The largest square viewport that fits is six hundred by six hundred, and centering it leaves one hundred pixels on each side. So gl dot viewport one hundred, zero, six hundred, six hundred keeps the triangle undistorted.

## 27. The gasket program

We now have every ingredient. Let us assemble the complete program, file by file and line by line.

## 28. The HTML file

The program is split into an HTML file and a JavaScript file. The HTML file describes the page and gathers resources. The JavaScript file holds the graphics code. The two shaders sit in script elements. Their type is not JavaScript, so the browser does not run them; it just keeps the text, and the ids vertex shader and fragment shader let initShaders find it later. Next come three ordinary scripts: initShaders dot js, which compiles and links shaders, MV dot js, with the vector and matrix helpers, and finally our application, gasket one dot js. Initialization, geometry and rendering are all JavaScript; only the shaders are GLSL, which is a Week 4 quiz question. The canvas element is the drawing surface, with an id so JavaScript can find it, and its size, five hundred twelve by five hundred twelve, is set right here in the HTML. The text inside only appears in browsers without canvas support.

## 29. init: context, state, shaders

Browsers load files asynchronously and then run an event loop, so our code runs in response to events. Window dot onload equals init registers init to run once the page, the shaders and all the scripts have loaded. Inside, we look up the canvas by its id and ask it for a WebGL 2 context. That context object, which we call gl, holds every WebGL function and constant. Then we set two pieces of state: the viewport covers the whole canvas, and the clear color is opaque white. Practice Exam 1 asks two things here. The purpose of window dot onload equals init is to make the program wait until everything is loaded before running. The target of the event is the window, and the callback, or event listener, is init. initShaders reads the two shader texts, creates a shader object for each, compiles them, attaches them to a program object, links it and returns it. Linking also assigns an index to every shader variable, which we will look up next. useProgram makes this program the current one.

## 30. Buffer and attribute: the data path

These six calls are the heart of every WebGL program, so learn them as a story. createBuffer makes an empty buffer object on the GPU and returns its identifier. bindBuffer makes it the current buffer for the target ARRAY BUFFER, which means vertex attribute data. This is the Week 2 quiz answer to which function makes a buffer current. bufferData copies the flattened floats, forty thousand bytes, into whatever buffer is currently bound. STATIC DRAW is a hint that we will write once and draw many times. Now connect the buffer to the shader. getAttribLocation returns the index of the in variable a Position in the vertex shader, an Exam 1 question. vertexAttribPointer describes how to read the currently bound buffer: two components per vertex, 32 bit floats, not normalized, stride zero meaning tightly packed, starting at byte zero. Finally enableVertexAttribArray switches that input on, so the shader actually reads from the buffer.

## 31. The two shaders

On the left, the vertex shader. Every shader starts with the version line, hash version three hundred es, which selects GLSL ES three point oh, the language of WebGL 2. a Position is declared in, meaning a per vertex input from a buffer. Main writes gl PointSize, the point size in pixels, and gl Position, the built in output that every vertex shader must write. On the right, the fragment shader declares its own output, out vec4 f Color, and writes opaque red to every fragment. Notice the buffer holds only two numbers per vertex but the shader declares a vec4. The missing components are filled with defaults: z becomes zero and w becomes one. So every point lands in the plane z equals zero with w equal to one, exactly as we want. The precision line matters. The vertex shader has a default float precision, but the fragment shader has none, so you must declare one. Medium precision is guaranteed to work everywhere. Forgetting it is one of the most common compile errors. In older WebGL 1 code you will see attribute, varying and gl FragColor instead.

## 32. Check yourself: qualifiers

This is a real quiz and exam question, so try it before listening. The code writes gl Position, so it must be a vertex shader. a Color and a Position come from the application, one value per vertex, so they are in variables. v Color is computed here and sent on to the rasterizer to be interpolated for every fragment, so it is an out variable. The answer is B: vertex shader, out for the first blank, in for the second. Answer A swaps them, and C is wrong because a fragment shader never writes gl Position. A quick check is the naming convention: the letter a means an attribute coming in from the application, and the letter v means a value produced by the vertex shader and passed out.

## 33. Render, and the recursive version

Render clears the color buffer to the clear color and then calls drawArrays with mode POINTS, starting at vertex zero, for numPositions vertices. That runs the vertex shader five thousand times. Since the picture is static, we draw once. Below is the second version of the gasket. Looking at the random picture, the middle triangle formed by the side midpoints never receives a point, and the same holds inside each corner. So divideTriangle splits a triangle at its midpoints, recurses on the three corner triangles, and never draws the middle one. When the count reaches zero it stores the triangle. Each level triples the number of triangles. After n levels there are three to the n triangles, and since each is stored with its own three vertices, three to the n plus one vertices. With five levels that is two hundred forty three triangles and seven hundred twenty nine vertices, drawn with gl dot TRIANGLES. The buffer code is unchanged; only the geometry and the draw mode differ.

## 34. The 3D gasket needs hidden-surface removal

Going to three dimensions is mostly changing vec2 to vec3. The triangle becomes a tetrahedron, and the random algorithm picks one of four vertices. All points the same color make the shape hard to read, so the textbook colors each point by its position, mapping the cube from minus one to one onto the color cube from zero to one: r equals one plus x over two, and similarly for g and b. The recursive version splits a tetrahedron at its six edge midpoints into four corner tetrahedra and draws each final one as four triangles in four colors. But the result looks wrong: triangles are drawn in the order the recursion produced them, and each new one simply paints over what is already there. Without hidden surface removal, the last object drawn wins, an Exam 1 question. WebGL provides the z buffer algorithm. For every pixel it remembers the depth of the closest fragment so far and rejects anything farther. Two lines, a Week 4 quiz question: enable the depth test once in init, and clear the depth buffer bit together with the color buffer bit every time you render. Request animation frame has nothing to do with it.

## 35. Common mistakes

Here are the mistakes I see most often. One: thinking clearColor clears the canvas. It only sets state; gl dot clear does the work. Two: thinking createBuffer or bufferData makes a buffer current. bindBuffer does. Three: forgetting that vertexAttribPointer records whichever buffer is bound at the moment of the call. With a position buffer and a color buffer, you must bind each one before describing its attribute, or both attributes end up reading the same buffer. Four: counting strip triangles as n over three. Strips and fans give n minus two. Five: calling vertex colors uniforms. Anything that differs per vertex is an attribute; a uniform is the same for the whole draw call and cannot be changed inside a shader. Six: putting the viewport origin at the top left, and enabling the depth test without clearing the depth buffer.

## 36. Exam tips

These facts have come up repeatedly on the weekly quizzes and the practice exams, so make sure you can recall them instantly. The pipeline order: vertex shader, primitive assembly and clipping, rasterizer, fragment shader. The application sends data to the GPU and the GPU does the rendering, and retained mode is faster than immediate mode because it cuts bus traffic. The default view volume is the two by two by two cube centered at the origin, and the default camera is at the origin looking down negative z. A sphere is made of triangle strips between latitude lines and triangle fans at the poles. For shader qualifiers: the same value for every vertex means uniform, per vertex input means in, and a value to be interpolated means out. And window dot onload equals init makes the program wait until everything is loaded, with init as the callback. None of this is guaranteed to appear, but it is the core vocabulary.

## 37. Check yourself: hidden surfaces

One more. Which lines do you need to enable the z buffer algorithm? The answer is B, lines one and two. Line one turns on depth testing, and you do it once. Line two clears the depth buffer along with the color buffer, every frame, so that old depths do not block new fragments. Line three schedules animation frames. It is useful for animation, which we cover in Chapter 3, but it has nothing to do with hidden surface removal, so A and C are wrong.

## 38. Summary

To summarize. The Sierpinski gasket can be made by repeatedly moving halfway toward a random vertex, or by recursively splitting triangles and dropping the middle; both work because triangles and tetrahedra are convex. WebGL is retained mode on the GPU: send the data once, then draw, and it has no viewing or input functions of its own. The data path is create buffer, bind buffer, buffer data, get attribute location, vertex attribute pointer, enable vertex attribute array, and draw arrays. Strips and fans make n minus two triangles, and triangles are the only fillable primitive because they are always flat, simple and convex. The default view is an orthographic two by two by two cube with the camera looking down negative z, and the viewport maps it to a rectangle measured from the lower left. Finally, GLSL ES three hundred shaders use in, out and uniform, write gl Position, need a precision in the fragment shader, and the 3D gasket needs the depth test plus a depth buffer clear.

