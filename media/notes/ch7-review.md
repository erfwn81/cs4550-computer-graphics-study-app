# Chapter 7 quick review

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Chapter 7 quick review

This is a quick review of Chapter 7, focused on the formulas, the easily confused pairs, and the traps the quizzes have used. Have a pencil ready and try each item before the narration gives the answer.

## 2. Texel and wrap formulas

To find a texel, multiply s by the width and t by the height and take the integer parts. The wrap mode handles coordinates outside zero to one. Repeat keeps the fractional part. Mirrored repeat does the same but flips when the integer part is odd. Clamp to edge uses the border texel. For s equals one point three: repeat gives point three, mirrored gives point seven, clamp gives the edge. For minus point two: repeat gives point eight, mirrored gives point two, clamp gives the left edge.

## 3. Filtering and mipmaps

Bilinear filtering weights the four surrounding texels by products of the fractions alpha and beta, after shifting by one half to texel centers. The weights add to one. A mipmap chain has log base two of the larger side, plus one, levels: eleven for one thousand twenty four, nine for two hundred fifty six. The full chain costs four thirds of the base texture, one third extra. The level used is log base two of the number of texels per pixel.

## 4. Magnification vs minification

This pair is easy to mix up. Magnification is when one texel covers many pixels, the camera is close, and nearest sampling looks blocky; linear filtering smooths it. Minification is when many texels fall into one pixel, the surface is far away, and you see aliasing and moire patterns; mipmapping is the fix. Mipmap filters belong only on the minification filter. A camera photographing a laptop screen produces moire for the same reason: two grids sampled at different rates.

## 5. WebGL texture checklist

Here is the whole texture recipe in five lines. Create and bind the texture object. Flip rows for images and upload with texImage2D. Either generate mipmaps or set the minification filter to linear or nearest, otherwise the texture samples black. Activate a texture unit, bind, and set the sampler uniform to the unit number, the integer zero. In GLSL ES three hundred, the sampler is a uniform sampler two D, the coordinates are an in vec two, and the lookup function is texture.

## 6. Pipeline and two-step facts

Pipeline facts. The geometry pipeline and the pixel pipeline merge at the rasterizer, which is the course answer key; fragment processor was marked wrong on the week ten quiz. Texture coordinates travel through the geometry pipeline as vertex attributes and are interpolated by the rasterizer. Texture images travel through the pixel pipeline into texture memory. For two step mapping, the intermediate surfaces are cylinders, spheres and boxes, not tetrahedra, and the second step uses intermediate surface normals, object normals, or rays from the object center.

## 7. Environment map facts

For environment maps, a cube map has six face images bound to TEXTURE_CUBE_MAP and sampled through a samplerCube with a direction. The direction is the reflection vector, reflect of I and N, where I is the eye space position because the eye is at the origin. The face is the component with the largest magnitude and its sign: four, one, minus eight hits the minus Z face. Remember the four limitations: distant environment, no self reflection, no multiple reflections, and one map per object.

## 8. Bump map facts

For bump mapping, the displaced surface is p plus d times n, and the perturbed normal is n plus the slopes of d times cross products with n, which lie in the tangent plane. The local frame is the tangent, the binormal n cross t, and the normal, in which the flat normal is zero, zero, one. Normal maps store two fifty five times n plus one over two, and the shader decodes with two times the color minus one, so one twenty eight, one twenty eight, two fifty five is the flat normal. The work happens in the fragment shader, and the silhouette never changes.

## 9. Blending and buffers facts

Blending uses alpha times the source plus one minus alpha times the destination. Red at point two five over blue gives point two five, zero, point seven five. Because order matters, draw opaque objects first, then translucent ones from back to front with depth writes turned off. For buffers, a thirty two bit color buffer stores eight bits per channel, the framebuffer depth can exceed a few hundred bits, and readPixels reads from the framebuffer but is slow because it runs against the pipeline.

## 10. Typical traps

Finally, the traps. With statement pair questions, decide each statement alone and keep the order of the letters. Distractor functions such as texFilter do not exist; filters are set with texParameteri. A sampler is never an in variable, and interpolated texture coordinates are never uniforms, which was the whole diffusion shader question. textureCube and texture two D are the old GLSL ES one point zero names that you may still see in quiz code. And for sphere parametrizations, square and add the components: only the correct one gives r squared.

