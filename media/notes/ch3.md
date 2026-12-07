# Chapter 3: Interaction and Animation

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Interaction and Animation

Chapter 3 is where WebGL programs stop being still pictures. In Chapter 2 every program drew one image and quit. Here we make pictures change over time, which is animation, and change in response to the user, which is interaction. These ideas fill the week four and week five quizzes, and by the end you should be able to read and write a complete interactive WebGL page.

## 2. Roadmap

Here is the plan. We start with animation, using the textbook example of a rotating square, and see why the obvious code does not work. That leads to how the display really works, double buffering, and the right way to write a render loop. Then we switch to interaction. We look at input devices first as hardware and then as logical devices, and we compare request, sample and event modes. Next comes practical browser programming: buttons, menus, keyboard events, sliders and window resizing. Then the most calculation-heavy part, converting a mouse position from window pixels to clip coordinates. We finish with picking, meaning figuring out which object was clicked, and with building geometry interactively using buffer sub data.

## 3. Part 1 · Animation

Part one, animation. The key idea fits in one sentence: send the geometry to the GPU once, and then change just one small number every frame.

## 4. The rotating square

Here is the object we will animate. The point cosine theta, sine theta is always on the unit circle. Four such points, a quarter turn apart, form a square centered at the origin. At theta equals zero the corners are zero one, one zero, zero minus one and minus one zero, a diamond with side length square root of two. We store them in the order zero one, minus one zero, one zero, zero minus one, so that a triangle strip draws the top triangle and then the bottom triangle. The orange outline shows the same square rotated by thirty degrees. The important design decision is that the buffer always holds the theta equals zero corners. The rotation is done in the vertex shader, so the data never has to be re-sent.

## 5. A uniform carries the angle

This is the vertex shader in GLSL ES three hundred. Notice the two different qualifiers on its inputs. A position is declared with in. Every vertex gets its own value, read from a buffer. The angle is declared uniform. It has the same value for every vertex in a draw call, and the application sets it. The week four quiz showed a rotated square and asked what kind of variable should carry the new angle to the GPU. The answer is a uniform variable. The body is the standard two D rotation: x prime equals x cosine theta minus y sine theta, and y prime equals x sine theta plus y cosine theta. With this formula a growing theta turns the square counterclockwise. This trigonometry now runs in parallel on the GPU for every vertex, instead of on the CPU one vertex at a time.

## 6. Sending the angle, and a loop that fails

On the JavaScript side there are two steps, just like for attributes. Once, after linking, we ask for the location of the uniform with get uniform location. Then each frame we send the value with uniform one f, which means one value of type float. Only four bytes cross to the GPU per frame. The obvious render loop is shown here: clear, increase theta, send it, draw, and call render again. This does not animate. Each call starts another call before returning, so our JavaScript never finishes. As we will see next, the browser only shows a new frame after our code gives control back. So the screen never updates, and eventually the call stack overflows.

## 7. The display process

To understand the failure we need the display process. The monitor redraws itself from a buffer at a fixed rate, roughly sixty hertz. This refresh runs on its own clock, completely independent of our program. Meanwhile the browser is event driven. It takes one event, such as the page loading or a click, runs the attached JavaScript until that code returns, and only then moves on, which includes putting our latest drawing on screen. So the rule is simple: a frame becomes visible only after your callback returns. A render function must draw one frame and schedule the next call. It must never loop or recurse directly.

## 8. Double buffering

With a single color buffer used for both drawing and display, the hardware may scan it out halfway through a frame, right after the clear or with half the square drawn. You see flicker and tearing. Double buffering uses two color buffers. The front buffer, on the right, is the one being displayed, and the program never touches it. The back buffer is where render draws, out of sight. When the frame is complete, the buffers swap: the finished back buffer becomes the new front, and the old front becomes the next back buffer. So the viewer only ever sees complete frames. Watch the quiz wording: the week four quiz claimed the display reads the back buffer, which is false. And WebGL has no swap function; the browser swaps after your callback returns. Double buffering hides incomplete frames, but it does not make drawing faster.

## 9. The right loop: requestAnimationFrame

Here is the fix: replace the direct call with request animation frame of render. Request animation frame asks the browser to call render just before its next repaint, and to display the result at that repaint. Crucially, it only registers the callback. It returns immediately, so render finishes and the call stack unwinds. This is not real recursion. Then the browser swaps buffers and shows the frame, and at the next refresh calls render again. On a sixty hertz display that is a smooth sixty frames per second. Older textbook code calls it request anim frame; it is the same idea.

## 10. Three ways to schedule frames

There are three scheduling tools. Set interval with sixteen milliseconds calls render over and over, about sixty two times a second, so render must not schedule itself as well. Set timeout calls render once after a delay, so a render that ends with set timeout of render reschedules itself each frame. Neither timer knows anything about the display, so a sixteen millisecond timer drifts against a sixteen point seven millisecond refresh: some refreshes get two renders, one wasted, and some get none, which shows up as stutter. Request animation frame is synchronized with the repaint, which is why it gives the smoothest result. In the course convention, both are said to provide a buffer swap.

## 11. Slowing down on purpose

This timeline shows one hundred milliseconds. The vertical lines are display refreshes, every sixteen point seven milliseconds. In the top row, request animation frame renders once before every refresh, about sixty frames per second. In the bottom row the render body is wrapped in set timeout with one hundred milliseconds, and the timeout then calls request animation frame. Now each frame waits a hundred milliseconds, so we get about ten frames per second. The week four quiz asked why set timeout appears in that render function. The answer is simply to make the animation slower. The week five quiz asked which function makes the browser display the data efficiently at its next refresh. That is still request animation frame.

## 12. Frame timing in numbers

The square adds zero point one radians every frame. At sixty frames per second, each frame lasts one thousand divided by sixty, about sixteen point seven milliseconds. The angular speed is the increment times the frame rate: zero point one times sixty, which is six radians per second. A full turn is two pi, about six point two eight radians, so it takes about one point zero five seconds. Wrap the body in a one hundred millisecond timeout and we get about ten frames per second. Now the speed is one radian per second and a full turn takes about six point three seconds, six times slower. On a one hundred twenty hertz monitor the original code spins twice as fast. The fix uses the timestamp the browser passes to the callback: add omega times the elapsed seconds.

## 13. Check yourself: why setTimeout?

Pause and decide before I answer. Why does this render function use set timeout? Is it to swap buffers, to avoid a partial display, to slow the animation, or to render only once? The answer is c, to slow the animation down. Without the timeout, request animation frame alone would run at about sixty frames per second. The timeout makes each frame wait one hundred milliseconds, giving roughly ten frames per second. Options a and b describe what double buffering and request animation frame already take care of. And d is wrong because the function keeps rescheduling itself: inside the timeout, request animation frame registers render for the next repaint, so the loop continues forever.

## 14. Part 2 · Input devices

Part two, input devices. WebGL has no input functions at all. It only renders. So first we need a vocabulary for input devices, both as hardware and as seen by the program.

## 15. Relative vs absolute positioning

Physically, most devices are either pointing devices or keyboards, and pointing devices split into two families. A mouse or a trackball measures motion. Encoders report how far the ball or sensor moved in two directions, and the system adds those changes up to move the cursor. Lift the mouse, put it down somewhere else, and the cursor does not move. These are relative positioning devices. A data tablet senses where the stylus actually is, through a grid of wires under its surface. It reports location, so it is absolute. That is what you want for tracing a drawing. The week four quiz asked which device returns absolute position: the data tablet. And by the course key, the data tablet is also the predecessor of touch screens, not the light pen.

## 16. More physical devices

A few more devices to know. A joystick reads its tilt as a velocity and integrates it. Leave the stick centered and the cursor stays still. Push it farther and the cursor moves faster. Springs and dampers give it a mechanical feel, which is why flight simulators and games use it. A spaceball looks like a joystick with a ball on top, but it does not move. Pressure sensors read three forces and three twists, six degrees of freedom, enough to position and orient a camera. The light pen was the device of Sutherland's Sketchpad. It detects the moment the CRT beam passes under it, and the timing gives the screen position. Keyboards send character codes, and in ASCII and Unicode the digit one is code forty nine. Remember that number.

## 17. Logical devices: defined by what they return

The programmer should not care whether a position came from a mouse or a tablet. A logical device is defined by its interface to the program: what it returns and when. Older standards such as GKS listed six classes. A string device returns characters. A locator returns a position. A pick returns the identifier of an object. A choice returns one of a set of options, like a menu. A valuator returns a number in a range, like a slider or dial. A stroke returns a sequence of positions, like dragging out a path. Modern systems deliver these through widgets, but the vocabulary is still used. Here is the classic exam statement: an on-screen keyboard whose letters you click with the mouse is still a logical keyboard, because it returns a string. That was true on Exam 1.

## 18. Measure, trigger and input modes

Every logical device has a measure, the data it returns, and a trigger, the action that signals the data is ready, such as pressing Enter or clicking. In request mode, on the left, the program names one device and waits until it is triggered, like scanf in C or cin in C plus plus. Everything else is ignored while it waits. In sample mode the program reads the current measure immediately, with no trigger, whenever it chooses to look. In event mode, on the right, any device can be triggered at any time, each trigger puts an event into a queue, and callbacks process the events. The current textbook edition focuses on request and event mode; sample mode comes from the same framework in earlier editions and the course notes.

## 19. The event queue

This is the model every browser uses. Devices such as the mouse, the keyboard, a slider, and even the request for the next animation frame add events to the back of a queue. The event loop takes the oldest event from the front and runs the callback registered for it. That callback runs to completion before the next event is handled. Two consequences. First, event mode scales: a program with a joystick, dials and many buttons simply receives events from whichever device is used, and idle devices cost nothing. Request mode cannot do that, because it would be stuck waiting on one device. Second, callbacks must be short. A slow callback blocks the queue, and with it the display.

## 20. Check yourself: Exam 1 style

Try this one; it is the style used on Exam 1. Statement one says a virtual keyboard selected with the mouse is a logical keyboard. Statement two says that with many mostly quiet devices, request mode scales up better. Decide each. The answer is b, true and false. Statement one is true because logical devices are defined by what they return, and the on-screen keyboard returns characters, exactly like a physical one. Statement two is false. Request mode makes the program wait on one specific device, so it cannot respond to whichever device the user picks. Event mode is the one that scales, because every device simply drops events into the queue when it is used.

## 21. Part 3 · Programming events

Part three, programming events in the browser. Keep one pattern in mind for this whole part: event handlers change state variables, and the render function draws whatever the state currently is.

## 22. Load event and a button

An event has a type and a target, and the function we attach is called a listener or handler. The first line of every course program is window dot onload equals init. The event type is load, the target is the window, and the callback is init. It makes init wait until the whole page, including the shader code, has loaded. Practice Exam 1 asked for exactly that target and callback. Adding a button takes one line of HTML with an id, then get element by id to find it and an onclick handler. Notice the handler does almost nothing. It flips a boolean called direction. The render function reads direction every frame and adds either plus zero point one or minus zero point one to theta. Handlers change state, render draws.

## 23. A menu and the keyboard

A menu is an HTML select element containing option elements, each with a value. In JavaScript we find the menu by its id and, on a click, read selected index to decide what to do: toggle the direction, halve the delay to spin faster, or double it to spin slower. For the keyboard there is no HTML element at all. We attach the handler to the window. The week five quiz said both of these are true: menus use select with options, and the keyboard needs no identifier while buttons and menus do. Look carefully at the key handler. It converts key code, which is a number, into a character with string from char code before comparing. That conversion matters, as the next slides show.

## 24. A slider controls the speed

A slider is an HTML input of type range, with a minimum, a maximum, a step size and an initial value. Its handler reads event dot target dot value. In logical-device terms a slider is a valuator: it returns a number within a range. Here we map it to the delay as one hundred minus the value. Moving the slider right raises the value, lowers the delay, so frames come sooner and the square spins faster. This is the same mapping as the course rotating square program. One trap. The value is a string, not a number. Subtraction happens to convert it automatically, but addition does not: theta plus equals value would glue text together. Always convert with Number or parse float. Also, the input event fires continuously while you drag; the change event fires only when you let go.

## 25. The keyCode trap

This is a favorite quiz question. What is wrong with this handler? The switch compares event dot key code against the character one. But key code returns the numeric Unicode value, forty nine for the one key. JavaScript switch statements use strict equality, so forty nine never equals the string one, and the case never runs. The week five quiz answer was that key code does not return the actual character; it returns the code. There are three fixes: convert with string from char code, compare against forty nine, fifty and fifty one, or use the modern event dot key property, which already holds the string one. Key code is deprecated, but it is still widely supported, which is why it appears in course code.

## 26. Window coordinates vs clip coordinates

Now position input. A mouse event tells us where it happened in client X and client Y. Those are window coordinates: pixels, origin at the top left, y growing downward. On the left, a six hundred by four hundred canvas with a click at one fifty, one hundred. WebGL clip coordinates, on the right, put the origin at the center, run from minus one to one in both directions, and point y up. The same physical spot is minus zero point five, zero point five. The week five quiz had a true or false on this: in WebGL the y axis is up, true; in the HTML canvas y is down and the origin is at the top right, false, because the origin is the top left. The formulas at the bottom do the conversion; the next slide derives them with numbers.

## 27. Worked example: click to clip

Let us convert this click step by step. The canvas is six hundred wide and four hundred tall, and the click is at one fifty, one hundred. For x: divide by the width to get a fraction, one fifty over six hundred is a quarter. Double it, a half, and subtract one. x equals minus zero point five. For y we must flip first, because window y grows downward. Four hundred minus one hundred is three hundred: the click is three hundred pixels up from the bottom. Now scale and shift the same way: two times three hundred over four hundred is one point five, minus one gives zero point five. Sanity check: a quarter across and a quarter down should be upper left, and it is. Forgetting the flip gives the lower left, the most common error.

## 28. Robust conversion with getBoundingClientRect

The textbook formula uses client X and client Y directly with canvas dot width and height. That silently assumes the canvas sits at the very top left of the page at its natural size. Client coordinates are really measured from the top left of the browser viewport. On a real page with a heading above the canvas, every click would be off. The robust version asks the canvas where it is with get bounding client rect. Subtracting the rectangle's left and top gives the position inside the canvas. Dividing by the rectangle's displayed width and height, rather than the drawing buffer size, keeps it correct even when CSS stretches the canvas, because clip coordinates are just fractions of the canvas. The explainer on window to clip conversion works a full numeric example of this.

## 29. Window events: resizing

Resizing the browser is a window event, and it raises design questions: redraw the old content, keep or change the aspect ratio, and resize new primitives or not. For a real scene we usually avoid distortion. The textbook handler finds the smaller of inner width and inner height. If that is less than the canvas size, part of the canvas is cut off by the window, so it sets a square viewport of that size. Here the canvas is five twelve square and the window is only four fifty tall, so the call is g l viewport of zero, sixty two, four fifty, four fifty. Viewport y is measured from the bottom, so sixty two lifts the square against the top edge, inside the visible part.

## 30. Part 4 · Picking and building models

Part four. Two last questions: how can the program tell which object the user clicked, and how do mouse clicks turn into new geometry on the GPU?

## 31. Picking: four approaches

Picking is the logical operation that returns an object, not a position. It is surprisingly hard on modern hardware. Primitives flow forward through vertex processing, clipping, rasterization and fragment processing, and a finished pixel has no memory of which primitive made it. There are four classic approaches. Selection shrinks the clipping region to a tiny area around the cursor, re-renders, and records which primitives survive in a hit list. Ray casting shoots a ray from the center of projection through the mouse and finds the closest object it hits. Bounding boxes test the click against each object's axis-aligned extent: fast but approximate. And picking with color, which is the practical WebGL method, shown next.

## 32. Picking with color

On the left is what the user sees: shaded, possibly lit and textured objects. In the middle is a second rendering into a color buffer that is never displayed, where each object gets a unique flat color: object one red, object two green, object three blue. When the user clicks, we read the single pixel under the cursor from the hidden buffer with g l read pixels. Here it returns zero, two fifty five, zero, two fifty five, which is green, and a lookup table says green is object two, the triangle. Then we render the normal scene for display. This is exactly the pair of images in the week five quiz, and the answer was picking with color.

## 33. Color picking in code

In WebGL two the hidden buffer is a framebuffer object with a texture attached. On a click we bind it, clear it to black, which means nothing, and draw each object with a color whose red byte is its id plus one. Read pixels copies one pixel back, and we unbind. The colors must come back exactly, because we match them against a table. So the pick pass uses flat colors only: no lighting, no blending, no antialiasing. Two details about read pixels. Its y coordinate counts from the bottom of the framebuffer, so we flip the mouse y: height minus one minus y. And reading data back from the GPU goes against the direction of the pipeline, so it is slow. The week ten quiz said exactly that. Once per click is fine; every frame is not.

## 34. Building models: bufferSubData

A drawing program does not know in advance how many vertices the user will create, but a GPU buffer has a fixed size. The textbook solution: allocate a big buffer once, then fill it piece by piece. Passing a number instead of an array to buffer data reserves that many bytes. A vec two of floats is eight bytes, so eight times max num vertices. On each click we bind the buffer, because buffer sub data acts on whatever is bound, and overwrite eight bytes at byte offset eight times index with the new clip-coordinate point. Exam 1 asked what buffer sub data does: it adds or replaces part of an existing buffer on the GPU. Finally render draws index vertices, not the maximum, so the unused zeros are never drawn.

## 35. Byte offsets in numbers

Let us practice offsets. Positions are vec twos at eight bytes each, colors are vec fours at sixteen bytes, and we allow two hundred vertices. The buffers need eight times two hundred, sixteen hundred bytes, and sixteen times two hundred, thirty two hundred bytes. Five points are already stored, in vertices zero to four. The sixth point is vertex five. Its position goes at byte forty, its color at byte eighty. In the textbook rectangle program, two clicks produce four corners. If index is eight when they are written, the offsets are sixty four, seventy two, eighty and eighty eight, and index becomes twelve. Each group of four is drawn as a triangle fan. The classic bug is passing the vertex number as the offset. Writing at byte five lands in the middle of vertex zero's x value and corrupts it. Offsets are always in bytes.

## 36. Check yourself: convert and store

Two quick calculations. Pause and work them out. First the clip coordinates. x is minus one plus two times six hundred over eight hundred, which is minus one plus one point five, so zero point five. For y, flip: four hundred minus three hundred is one hundred pixels from the bottom. Minus one plus two times one hundred over four hundred is minus zero point five. So the click is at zero point five, minus zero point five, the lower right, which matches a click three quarters across and three quarters down. Second, seven points occupy vertices zero through six, so the new one is vertex seven, and each vec two is eight bytes: the offset is fifty six bytes.

## 37. Common mistakes

Here are the mistakes that cost points. Left column. A render function that calls itself directly never lets the browser show a frame. In double buffering the display reads the front buffer, not the back. Client X and client Y are window coordinates, not clip coordinates. And forgetting the y flip puts every click upside down. Right column. Key code is a number, so comparing it with the character one never matches. A slider value is a string, so adding it concatenates text. Buffer sub data offsets are in bytes, not vertices. And read pixels counts rows from the bottom, so the mouse y needs flipping there too.

## 38. Exam tips

Some patterns from the course assessments. If a value is the same for every vertex and changes each frame, like the rotation angle, it is a uniform, sent with uniform one f. Request animation frame means display at the next refresh and call render again; a set timeout around it means slower. The absolute positioning device is the data tablet, and by the course key it is also the predecessor of touch screens. With many mostly quiet devices, event mode scales better. Window onload equals init has target window and callback init. And practice reading whole programs: the Exam 1 rotating square page had four HTML elements and four handlers.

## 39. Summary

To wrap up. Animate by sending geometry to the GPU once and updating a uniform every frame. Double buffering plus a request animation frame loop gives smooth animation with only complete frames, as long as your callback returns. Input is described with logical devices, measure and trigger, and browsers use event mode with a queue and callbacks. In code, handlers change state and the render function draws it. A mouse click becomes clip coordinates with x equals minus one plus two x over w, and y equals minus one plus two times h minus y, over h. Finally, picking with color uses a hidden buffer and read pixels, and interactive models are built by writing into a preallocated buffer with buffer sub data at byte offsets. Next chapter: geometric objects and transformations.

