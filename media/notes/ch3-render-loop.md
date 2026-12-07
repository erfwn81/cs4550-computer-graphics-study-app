# Double buffering and the render loop

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Two clocks that never agree

Animation problems come from two clocks that are not synchronized. The display refreshes itself from a buffer about every sixteen point seven milliseconds, no matter what. Our program draws whenever its code happens to run. And the browser sits between them: it runs one callback at a time, and only after a callback returns does it put the new drawing on screen. Keep these three facts in mind; everything else in this explainer follows from them.

## 2. Two buffers hide the drawing

If we drew directly into the buffer being displayed, a refresh could catch the image half finished: blank right after the clear, or half a square. Double buffering keeps two color buffers. Render draws into the back buffer, which nobody sees. The display reads only the front buffer, which always holds a finished frame. When drawing is done, the two swap roles. In desktop OpenGL you call a swap function. In WebGL the browser performs the swap for you, after your callback has returned. So returning control is what makes a frame appear.

## 3. Why recursion fails and rAF works

Compare the two loops side by side. Both draw a frame and then arrange for render to run again. The difference is whether render returns. On the left, render calls itself directly. The first call never finishes, so the browser never gets control back, never swaps, and never displays anything. Each call adds a stack frame until the stack overflows. On the right, request animation frame only registers render for the next repaint and returns immediately. Render finishes, the browser swaps and shows the frame, and just before the next refresh it calls render again. One frame per refresh, smooth and complete.

## 4. Timing the loop

On a timeline, request animation frame produces one render before each refresh, sixty frames per second on a sixty hertz display. If you want it slower, wrap the body in set timeout with a delay: with one hundred milliseconds you wait, then render at the next refresh, about ten frames per second. Timers alone, like set interval with sixteen milliseconds, also work, but they drift against the refresh, so some refreshes get two renders and some none.

## 5. Check yourself

Three questions. Pause and answer. One: false. The display reads the front buffer and the program writes the back buffer, then they swap. Two: request animation frame. Set timeout only adds a delay. Three: no. Double buffering never speeds anything up; a fifty millisecond scene still gives about twenty frames per second. It only guarantees that each frame you see is complete.

## 6. Render loop rules

The rules. A render function draws one frame, schedules the next one and returns. The back buffer is drawn into, the front buffer is shown, and the browser swaps when you return. Use request animation frame for smooth animation, and add set timeout only when you want it slower. And if speed must not depend on the display's refresh rate, use the elapsed time from the timestamp instead of a fixed step per frame.

