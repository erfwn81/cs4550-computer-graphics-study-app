# Chapter 3 quick review

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Interaction and Animation: quick review

This is the quick review of Chapter 3, interaction and animation. We will go through the key formulas, the points that are easy to confuse, and the traps that have appeared in the weekly quizzes and exams.

## 2. Animation essentials

Animation in one breath. Put the geometry in a buffer once. Carry the changing parameter, such as the angle, in a uniform variable, because it is the same for every vertex. Look up its location once with get uniform location, and send the value every frame with uniform one f. And end the render function with request animation frame of render, never with a direct call to render.

## 3. Front vs back buffer

Double buffering. The front buffer is displayed and the program never draws into it. The back buffer is where the program draws, hidden until the swap. The quiz trap reverses these, so read carefully. In WebGL there is no swap function: the browser swaps after your callback returns. Double buffering prevents partial frames and flicker; it does not make rendering faster.

## 4. Scheduling frames

Request animation frame runs your callback before the next repaint, synchronized with the display, about sixty frames per second. Set interval calls render repeatedly on a timer that is not synchronized. A set timeout of one hundred milliseconds wrapped around request animation frame slows the animation to about ten frames per second; that is the quiz answer for why set timeout is there. For numbers: frame time is one thousand over the frame rate in milliseconds, and the spin speed is the per frame increment times the frame rate.

## 5. Devices and modes

Devices. Mouse and trackball are relative, the data tablet is absolute, and the course key also calls the data tablet the predecessor of touch screens. The six logical classes are string, locator, pick, choice, valuator and stroke; a slider is a valuator, and an on-screen keyboard is still a logical keyboard. Every device has a measure, the data, and a trigger, the signal. Request mode waits for one trigger, sample mode reads immediately, and event mode queues events and calls callbacks. Event mode scales to many quiet devices.

## 6. Browser events

Browser events. Window onload equals init runs init after the page loads; target window, callback init. Buttons and menus need an id so get element by id can find them, while the keyboard handler is attached to the window with no id. A menu is a select element with options, and you read selected index. Key code is a number, forty nine for the one key, so compare numbers or use event dot key. A slider's value is a string, so convert it before doing arithmetic.

## 7. Window to clip

The one formula to memorize. x equals minus one plus two x w over w. y equals minus one plus two times h minus y w, over h. Window coordinates have their origin at the top left with y down; clip coordinates have their origin at the center with y up, which is why y needs the h minus y flip. If the canvas is not at the corner of the page, subtract the bounding rectangle's left and top first, and divide by its displayed size. Quick check: the canvas center always maps to zero, zero.

## 8. Picking and buffers

Picking with color draws each object in a unique flat color into a hidden buffer, then reads the pixel under the mouse with read pixels and looks the color up. Read pixels counts y from the bottom and is slow because it runs against the pipeline. For interactive models, buffer data with a byte count reserves space, and buffer sub data with a byte offset updates part of the existing buffer. A vec two is eight bytes, a vec four sixteen, so vertex i sits at eight i or sixteen i.

## 9. Rapid fire

Rapid fire. Answer each before I do. One: the display reads the back buffer. False, it reads the front buffer. Two: which device returns absolute position? The data tablet. Three: a click at three hundred, three hundred on a six hundred by six hundred canvas. That is the center, so zero, zero. Four: the offset of vertex three in a vec two buffer is three times eight, twenty four bytes. If you missed any of these, revisit the matching section of the lecture before the exam.

## 10. Remember

Five things to remember. Send geometry once and a uniform per frame. The front buffer is shown, the back buffer is drawn, and the browser swaps when your callback returns. Event mode scales, and key code is numeric. Flip y with h minus y when converting a click. And buffer offsets are in bytes. Good luck.

