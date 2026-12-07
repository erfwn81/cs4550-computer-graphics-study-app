# Framebuffer and display arithmetic

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Framebuffer and display arithmetic

This short explainer practices the three calculations about framebuffers and displays: how many colors a pixel can hold, how much memory a buffer needs, and how fast that memory must be read to keep the screen refreshed.

## 2. Bits to colors

Each bit doubles the number of possible values. So k bits give two to the k colors. One bit gives two, black and white. Eight bits give two hundred fifty-six, which is why old systems used color palettes. Twenty-four bits, eight each for red, green and blue, give two to the twenty-fourth, which is also two hundred fifty-six cubed, about sixteen point eight million. High dynamic range systems use ten or more bits per channel. Ten per channel is thirty bits, about one point oh seven billion values.

## 3. Memory for a 4K display

Now memory, for a 4 K display with thirty-two bits per pixel. Thirty-eight forty times twenty-one sixty is about eight point three million pixels, exactly four times full HD. Thirty-two bits is four bytes, so one buffer is about thirty-three point two million bytes, or thirty-three megabytes. With front and back color buffers and a depth buffer of the same size, that is three times as much, about one hundred megabytes. Easy for a modern GPU, unthinkable for the first raster systems.

## 4. Refresh bandwidth

Finally the speed. A 4 K gaming monitor refreshing at one hundred forty-four hertz. Every pixel is read once per refresh: eight point three million times one hundred forty-four, about one point two billion pixels per second. That leaves less than a nanosecond per pixel, about zero point eight four nanoseconds. At four bytes per pixel that is close to four point eight gigabytes per second, just to send the image to the screen, before the GPU draws anything. This is why the textbook stresses that framebuffer memory must be fast.

## 5. What to remember

Three formulas. Colors equal two to the k. Bytes equal width times height times k over eight, times however many buffers there are. Pixels per second equal width times height times the complete frame rate, which for an interlaced display is half the field rate. And the most common slip in all of these is forgetting to divide bits by eight.

