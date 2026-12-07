# From a mouse click to clip coordinates

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Two coordinate systems

When the user clicks, the browser reports the position in window coordinates, but WebGL wants clip coordinates. They differ in three ways. Window coordinates are measured in pixels, clip coordinates are fractions running from minus one to one across the canvas. The window origin is the top left corner, the clip origin is the center. And window y points down while clip y points up. Our conversion has to fix all three: change units, move the origin, and flip the y direction.

## 2. The same point, two names

Here is a six hundred by four hundred canvas. On the left, a click at pixel one fifty, one hundred: a quarter of the way across and a quarter of the way down. On the right the very same spot in clip coordinates is minus zero point five, zero point five. Notice that the clip square is stretched to fill the whole canvas, even though the canvas is wider than it is tall. Minus one is always the left edge and plus one the right edge, whatever the pixel width. That is why each axis can be converted on its own, with its own size.

## 3. Building the x formula

Let us build the x formula in three moves. First, divide by the width. x w over w is the fraction of the way across the canvas, between zero at the left edge and one at the right edge. Second, multiply by two. The range becomes zero to two, which is the width of the clip interval. Third, subtract one, which slides the range to minus one through one. So x equals minus one plus two x w over w. Check: x w equals zero gives minus one, x w equals w gives plus one, and the middle gives zero.

## 4. Building the y formula

For y, the direction is reversed, so we need one extra move at the start. h minus y w measures the distance up from the bottom edge instead of down from the top. A click at the very top, y w zero, is h pixels up; a click at the bottom is zero pixels up. Then we apply exactly the same scale and shift as for x, using the height: y equals minus one plus two times h minus y w, over h. Be careful, the textbook prints w in this formula, but its code uses canvas dot height, which is right. Check the edges. The top, y w equals zero, gives plus one. The bottom, y w equals h, gives minus one. Up is positive, as WebGL expects.

## 5. Worked example: square canvas

A new example. The canvas is five twelve by five twelve, and the click is at one twenty eight, three eighty four. x: two times one twenty eight is two fifty six, over five twelve is a half, minus one is minus zero point five. For y, flip first: five twelve minus three eighty four is one twenty eight pixels up from the bottom. Then two times one twenty eight over five twelve is a half, minus one gives minus zero point five. So the click is at minus zero point five, minus zero point five. Does that make sense? The click was a quarter of the way across and three quarters of the way down, so it should be left of center and below center. Lower left. Correct.

## 6. An offset, scaled canvas

Real pages are messier. This canvas has a drawing buffer of eight hundred by six hundred, but CSS shows it at four hundred by three hundred, starting fifty pixels from the left and one hundred from the top. The click is at client three fifty, one seventy five. Subtract the rectangle's left and top: the click is three hundred pixels from the canvas left and seventy five from its top. Divide by the displayed width, four hundred: two times three hundred over four hundred is one point five, minus one is zero point five. For y, flip within the displayed height: three hundred minus seventy five is two twenty five, times two over three hundred is one point five, minus one is zero point five. If we had used the naive textbook formula with client coordinates and the buffer size, we would get about minus zero point one two five, zero point four one seven, nowhere near the click. So use get bounding client rect.

## 7. Conversion checklist

Here is the checklist. Get the position inside the canvas by subtracting the bounding rectangle's left and top. Divide by the size to get a fraction from zero to one. Multiply by two and subtract one. Flip y by using height minus y. And check your answer: the center must map to zero, zero, and you can always convert back with x w equals x plus one times w over two. Quiz statements often hinge on this: client X and client Y are window coordinates, not clip coordinates.

