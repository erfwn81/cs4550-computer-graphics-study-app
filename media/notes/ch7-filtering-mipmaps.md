# Filtering, aliasing and mipmaps

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Why point sampling aliases

Start with a texture of thin stripes, and suppose the stripes repeat at exactly the spacing of our pixel samples. Point sampling looks at one spot per pixel. If every spot happens to land in a light gap, every pixel comes out light, and the stripes vanish completely. If the spacing is slightly different, the samples drift slowly across the stripes and we see broad false waves: a moire pattern. The texture has detail finer than our samples can represent. That is aliasing, and it gets worse the more texels fall inside each pixel.

## 2. The pixel footprint

The real question is how big a pixel is when measured in texels. Close to the camera, a pixel is smaller than a texel, so one texel spreads over many pixels: magnification. Nothing is lost, but nearest sampling shows hard blocks. Far away, a pixel covers many texels: minification. The correct color would be the average of all those texels, but a single sample picks one of them almost at random. So magnification is a smoothness problem, while minification is an aliasing problem.

## 3. Bilinear filtering fixes blockiness

For magnification, linear filtering is enough. Here is how it works. Texel number i has its center at i plus one half. So we subtract one half from s times the width, and the integer part gives the texel to the left of the sample. The fractional parts, alpha horizontally and beta vertically, say how far we are toward the next texel, and they become the weights. With forty and two hundred on one row, eighty and one hundred twenty on the next, alpha a quarter and beta a half, the rows give eighty and ninety, and the final value is eighty five. Smooth, but still only four texels: not enough for strong minification.

## 4. Mipmaps: pre-filter once

For minification we would like to average many texels per pixel, but doing that at draw time is expensive. Mipmapping does the averaging once, in advance. Each level averages two by two blocks of the level below, so level k already contains averages over two to the k by two to the k texels. At draw time, if a pixel covers about eight texels across, the GPU reads level three, where one texel is about one pixel, and a cheap four texel filter there is enough. The cost is one third extra memory.

## 5. Choosing levels

Let us pick levels for a one thousand twenty four texture. Shown one hundred twenty eight pixels wide, there are eight texels per pixel, and log base two of eight is exactly three, so level three. Shown three hundred pixels wide, there are about three point four texels per pixel. Log base two of three point four is about one point seven seven, which falls between levels one and two. With trilinear filtering, LINEAR_MIPMAP_LINEAR, the GPU filters bilinearly in level one and in level two and then blends, about seventy seven percent toward level two. That removes the visible seams where the level changes, which you see with the nearest mipmap modes.

## 6. Filtering in one slide

In one slide: nearest sampling is fastest but blocky up close and aliased far away. Linear filtering averages four texels and fixes magnification. Mipmaps are a pre filtered pyramid that costs one third extra memory and fixes minification. Trilinear filtering, LINEAR_MIPMAP_LINEAR, combines both and gives the best quality, and on modern GPUs it costs almost nothing.

