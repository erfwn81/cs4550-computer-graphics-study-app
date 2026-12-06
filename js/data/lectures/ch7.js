/* CS4550 Computer Graphics Study Hub: Chapter 7 (Discrete techniques: texture, environment and bump mapping). */
window.LECTURES = window.LECTURES || [];
window.LECTURES.push({
  id: 'ch7',
  num: 7,
  title: 'Discrete Techniques: Texture, Environment and Bump Mapping',
  weeks: 'Weeks 10-14',
  exam: [
    {
      point: String.raw`Framebuffer precision is set by its depth k, which can exceed a few hundred bits; a 32-bit color buffer stores each RGBA component with 8 bits, and n × m matches the display resolution.`,
      source: 'Week 10 Quiz Q1-Q2',
    },
    {
      point: 'The pixel pipeline and the geometry pipeline merge at the Rasterizer (course key; Fragment processor was marked wrong).',
      source: 'Week 10 Quiz Q6; Practice Exam 2',
    },
    {
      point: 'gl.readPixels reads from the framebuffer; it is slow because it goes against the direction of the pipeline. GPUs do have their own memory.',
      source: 'Week 10 Quiz Q8-Q9',
    },
    {
      point: 'An orange (dimples that must react to light) is best modeled with bump mapping, not a photo texture.',
      source: 'Week 10 Quiz Q10; Week 14 Quiz Q2',
    },
    {
      point: String.raw`Two-step mapping: in the teapot-and-cylinder picture, the second step follows normals from the intermediate surface. Know all three methods: intermediate normals, object normals, rays from the center.`,
      source: 'Week 11 Quiz Q1',
    },
    {
      point: String.raw`Texture coordinates are interpolated by the rasterizer; given texture coordinates map to one (filtered) texture value. Texture coordinates go through the geometry pipeline, images through the texel pipeline.`,
      source: 'Week 11 Quiz',
    },
    {
      point: 'In texImage2D the target can also be a cube-map face, and parameter 3 (internal format) and parameter 7 (source format) are separate parameters.',
      source: 'Week 11 Quiz',
    },
    {
      point: 'Many texels per pixel is minification; it is fixed by mipmapping, which improves speed, reduces interpolation error and reduces moiré.',
      source: 'Week 11 Quiz',
    },
    {
      point: String.raw`Cube-map face = largest-magnitude component with its sign, e.g. r = (4, 1, −8) hits −Z. In the cube-map fragment shader the reflection vector is in and the samplerCube is uniform.`,
      source: 'Week 11 Quiz',
    },
    {
      point: 'Environment-map limitations: distant-environment assumption, no self-reflection, no multiple reflections, one map per object.',
      source: 'Week 11 Quiz',
    },
    {
      point: 'Textures are applied during fragment processing by a sampler; a sampler gives access to a texture object including all its parameters.',
      source: 'Week 11 Quiz; Practice Exam 2',
    },
    {
      point: 'The smoother (weighted average of four texels) texture value comes from gl.texParameteri with gl.LINEAR.',
      source: 'Practice Exam 2',
    },
    {
      point: 'Cylinder: x = r cos 2πu, y = r sin 2πu, z from v and h; sphere: x = r cos 2πu, y = r sin 2πu cos 2πv, z = r sin 2πu sin 2πv.',
      source: 'Practice Exam 2',
    },
    {
      point: 'Diffusion shader: texture coordinates must be in (not uniform) and the sampler must be uniform (not in); neighbors are one texel apart, d = 1/texSize.',
      source: 'Practice Exam 2',
    },
    {
      point: 'Bump mapping perturbs normals in the fragment shader and needs programmable shaders, unlike environment mapping; normals of rough surfaces change rapidly.',
      source: 'Week 14 Quiz Q3-Q5',
    },
    {
      point: String.raw`Recognize renders: mirror-like picture of surroundings = environment map; relief that changes with the light on a flat polygon = bump map; painted image detail = texture map.`,
      source: 'Week 14 Quiz Q1; Practice Exam 2',
    },
  ],
  topics: ['texture', 'envmap', 'bump', 'buffers', 'pipeline'],
  summary: 'How WebGL uses arrays of texels to paint images onto surfaces, reflect an environment, fake fine bumps by perturbing normals, and blend translucent layers.',
  objectives: [
    'Describe a framebuffer as n × m × k bits and compute per-channel precision and memory from the bit depth.',
    'Explain texture space (s, t), texels, the inverse mapping problem, and two-step mapping with a cylinder, sphere or box.',
    'Set up a WebGL 2 texture end to end: createTexture, bindTexture, texImage2D, texParameteri, activeTexture, uniform1i, and texture() in GLSL ES 3.00.',
    'Predict the result of each wrap mode and of NEAREST, LINEAR and mipmapped filtering, including bilinear weights and mipmap level counts.',
    'Build a cube environment map, compute a reflection vector with reflect(), and name the face it samples.',
    'Derive the bump-mapping normal perturbation, use a tangent frame (t, b, n), and decode a normal map from RGB.',
    'Apply the alpha-blending equation, explain why drawing order matters, and describe render-to-texture with framebuffer objects.',
    'State, the way the course tests it, where the pixel pipeline merges with the geometry pipeline: at the rasterizer.',
  ],
  prereqs: [
    { text: 'Vertex attributes, in/out variables and uniforms', link: '#/lectures/ch2/glsl' },
    { text: 'Normals, the Phong model and the reflection vector', link: '#/lectures/ch6/phong-model' },
    { text: 'Normal matrix and eye coordinates', link: '#/lectures/ch6/implementing' },
  ],
  intro: String.raw`<p>Up to now every surface you have drawn got its color from a lighting formula or from colors stored at the vertices. That is fine for a plastic teapot, but think about a brick wall, a wooden crate, a shiny chrome ball or the dimpled skin of an orange. Modeling every brick, wood grain or dimple with triangles would need millions of polygons and would still look wrong.</p>
<p>This chapter takes a different route. We keep the geometry simple and add the detail <b>while each fragment is being shaded</b>, by looking values up in an array of numbers stored on the GPU. That array can hold colors (texture mapping), a picture of the surroundings (environment or reflection mapping), or tiny surface tilts (bump mapping). All three keep the polygon count low, all three happen during fragment processing, and all three can suffer from aliasing, so we also need filtering and mipmaps.</p>
<p>We start with the memory these techniques live in: buffers and the framebuffer. Then we follow a texture from an image file, through the pixel pipeline into texture memory, and finally into the fragment shader through a <i>sampler</i>. Along the way we work through the numbers the quizzes like to ask about: texel indices, wrap modes, bilinear weights, mipmap levels, cube-map faces, normal-map colors and blending results. We end with compositing, translucency and rendering into a texture with a framebuffer object.</p>`,
  sections: [
    {
      id: 'buffers',
      title: 'Buffers and the framebuffer',
      topic: 'buffers',
      html: String.raw`<p>A <b>buffer</b> is simply a block of memory organized as a grid: $n \times m$ elements, each $k$ bits deep. All buffers share one property that matters for everything in this chapter: they are <i>discrete</i>. They have a limited number of positions (spatial resolution) and a limited number of bits per position (depth, or precision).</p>
<svg class="diagram" viewBox="0 0 900 420" role="img" aria-label="A framebuffer as n by m by k bits, with color, depth and stencil buffers"><rect class="sv-thin" x="150" y="70" width="330" height="210"/><rect class="sv-thin" x="130" y="86" width="330" height="210"/><rect class="sv-thin" x="110" y="102" width="330" height="210"/><rect class="sv-thin" x="90" y="118" width="330" height="210"/><rect class="sv-thin" x="70" y="134" width="330" height="210"/><rect class="sv-soft" x="50" y="150" width="330" height="210"/><rect class="sv-acc2f" x="350" y="160" width="22" height="22"/><rect class="sv-acc2f" x="330" y="176" width="22" height="22"/><rect class="sv-acc2f" x="310" y="192" width="22" height="22"/><rect class="sv-acc2f" x="290" y="208" width="22" height="22"/><rect class="sv-acc2f" x="270" y="224" width="22" height="22"/><rect class="sv-acc2f" x="250" y="240" width="22" height="22"/><line class="sv-acc2" x1="272" y1="240" x2="372" y2="160"/><line class="sv-thin" x1="50" y1="386" x2="368" y2="386"/><polygon class="sv-dot" points="380,386 368,391 368,381"/><line class="sv-thin" x1="380" y1="386" x2="62" y2="386"/><polygon class="sv-dot" points="50,386 62,381 62,391"/><text class="sv-small" x="215" y="416" text-anchor="middle">n columns</text><line class="sv-thin" x1="28" y1="150" x2="28" y2="348"/><polygon class="sv-dot" points="28,360 23,348 33,348"/><line class="sv-thin" x1="28" y1="360" x2="28" y2="162"/><polygon class="sv-dot" points="28,150 33,162 23,162"/><text class="sv-small" x="18" y="255" text-anchor="middle" transform="rotate(-90 18 255)">m rows</text><line class="sv-thin" x1="40" y1="140" x2="130.6" y2="67.5"/><polygon class="sv-dot" points="140,60 133.8,71.4 127.5,63.6"/><text class="sv-small" x="110" y="36" text-anchor="start">k bitplanes</text><text class="sv-small" x="410" y="338" text-anchor="start">one pixel</text><text class="sv-small" x="410" y="364" text-anchor="start">= k bits</text><line class="sv-thin" x1="261" y1="262" x2="406" y2="332"/><text class="sv-label" x="720" y="40" text-anchor="middle">WebGL framebuffer</text><rect class="sv-soft" x="560" y="64" width="320" height="64" rx="10"/><text class="sv-small" x="720" y="92" text-anchor="middle">Front color buffer</text><text class="sv-small" x="720" y="118" text-anchor="middle">32 bits (RGBA 8+8+8+8)</text><rect class="sv-soft" x="560" y="142" width="320" height="64" rx="10"/><text class="sv-small" x="720" y="170" text-anchor="middle">Back color buffer</text><text class="sv-small" x="720" y="196" text-anchor="middle">32 bits</text><rect class="sv-soft2" x="560" y="220" width="320" height="64" rx="10"/><text class="sv-small" x="720" y="248" text-anchor="middle">Depth buffer</text><text class="sv-small" x="720" y="274" text-anchor="middle">24 bits</text><rect class="sv-soft2" x="560" y="298" width="320" height="64" rx="10"/><text class="sv-small" x="720" y="326" text-anchor="middle">Stencil buffer</text><text class="sv-small" x="720" y="352" text-anchor="middle">8 bits</text><text class="sv-small" x="720" y="400" text-anchor="middle">k can exceed a few hundred bits</text></svg>
<p>The <b>framebuffer</b> is the whole set of buffers the GPU renders into: the front and back color buffers (double buffering), the depth buffer for hidden-surface removal, and often a stencil buffer for masking. For the framebuffer that feeds the screen, $n$ and $m$ match the display resolution. The depth $k$ counts all bits at one position, summed over every constituent buffer, so it easily reaches a few hundred bits. Each slice of one bit across the whole grid is a <i>bitplane</i>; all $k$ bits at one location form a <i>pixel</i>.</p>
<div class="callout"><b>Precision comes from depth.</b> The number of bits per element sets how finely a value can be represented. A 32-bit RGBA color buffer splits into four 8-bit channels, so each channel has $2^8 = 256$ levels. A 24-bit RGB buffer can show $2^{24} = 16{,}777{,}216$ colors. A typical depth buffer has 24 bits and shares a 32-bit word with an 8-bit stencil buffer.</div>
<p><b>Memory estimate.</b> A 1920 × 1080 canvas with front and back 32-bit color buffers plus a 24-bit depth and 8-bit stencil buffer uses $32+32+24+8 = 96$ bits $= 12$ bytes per pixel, so $1920 \cdot 1080 \cdot 12 = 24{,}883{,}200$ bytes, about 23.7 MiB.</p>
<p>We normally reach the framebuffer only <i>indirectly</i>: we send geometry, the rasterizer makes fragments, and the fragment shader colors them. WebGL can read pixels back with <code>gl.readPixels(x, y, width, height, gl.RGBA, gl.UNSIGNED_BYTE, array)</code>, which copies a block of the framebuffer into a <code>Uint8Array</code>. This is slow because it runs against the forward direction of the pipeline: the CPU has to wait until the GPU finishes and data has to cross from GPU memory back to processor memory. Keep the three kinds of memory in mind: processor (CPU) memory, GPU memory, and texture memory on the GPU. GPUs do have their own memory, and that is exactly where textures live.</p>`,
    },
    {
      id: 'images',
      title: 'Digital images in a WebGL program',
      topic: 'texture',
      html: String.raw`<p>A digital image, inside our program, is just an array of pixels. For an RGBA image with one unsigned byte per channel, the natural JavaScript container is a single typed array, because WebGL wants a flat stream of numbers, not nested JavaScript arrays:</p>
<pre class="code" data-lang="javascript">var texSize = 64;
var image = new Uint8Array(4 * texSize * texSize);   // RGBA, row after row
// pixel in row i, column j starts at index 4 * (i * texSize + j)</pre>
<p>The index formula is worth memorizing: rows are stored one after another, so to reach row $i$ you skip $i$ full rows of <code>texSize</code> pixels, then move $j$ pixels along the row, and multiply by the number of components (4 for RGBA, 3 for RGB, 1 for luminance).</p>
<p>Images come from three places. (1) <b>Code</b>: patterns such as a checkerboard computed in loops (procedural images). (2) <b>Data</b>: numbers from a simulation or measurement, scaled to 0 to 255 (or 0.0 to 1.0 for floating-point textures). (3) <b>Files</b>: photographs in standard formats. File formats differ in how they store pixels: GIF stores a color table plus indices; TIFF can be raw or losslessly compressed; JPEG uses lossy compression with very high ratios and little visible damage; PNG is lossless and supports alpha. WebGL itself does not decode any file format. It only accepts blocks of pixels. The browser does the decoding for us, so we load a file into an <code>Image</code> object and hand that object to WebGL:</p>
<pre class="code" data-lang="javascript">var image = new Image();
image.onload = function () { configureTexture(image); };  // upload only after decoding
image.src = "brick.png";</pre>
<div class="callout warn"><b>Wait for onload.</b> Image loading is asynchronous. If you call <code>texImage2D</code> before the image has loaded, there is nothing to upload. Also, browsers refuse textures from another web origin unless the server allows it, which is why texture demos often fail when opened as local files.</div>`,
    },
    {
      id: 'mapping-methods',
      title: 'Mapping methods and where they happen in the pipeline',
      topic: 'pipeline',
      html: String.raw`<p>Instead of adding geometry, the mapping methods alter the shading of each fragment using a stored array (the <i>map</i>). There are three major techniques:</p>
<ul>
<li><b>Texture mapping</b> uses an image to set or modify the color of a fragment: bricks, wood, labels, a photo of a face.</li>
<li><b>Bump mapping</b> perturbs the <i>normal vector</i> used in lighting, so a smooth surface appears to have small bumps and dents that react correctly to moving lights (the orange).</li>
<li><b>Environment (reflection) mapping</b> paints a picture of the surroundings onto a surface, looked up along the reflected view direction, so the object appears mirror-like without tracing rays.</li>
</ul>
<p>What they share: all three work during fragment processing, all three store the map as a 1-, 2- or 3-dimensional digital image, all three keep geometric complexity low while creating the illusion of complex geometry, and all three are subject to aliasing.</p>
<svg class="diagram" viewBox="0 0 1200 380" role="img" aria-label="Geometry pipeline and pixel pipeline merging at the rasterizer"><text class="sv-label" x="30" y="40" text-anchor="start">Geometry pipeline</text><rect class="sv-thin" x="30" y="70" width="160" height="84" rx="12"/><text class="sv-small" x="110" y="120" text-anchor="middle">Vertices</text><line class="sv-line" x1="190" y1="112" x2="212" y2="112"/><polygon class="sv-dot" points="226,112 212,117.9 212,106.1"/><rect class="sv-thin" x="226" y="70" width="160" height="84" rx="12"/><text class="sv-small" x="306" y="106" text-anchor="middle">Vertex</text><text class="sv-small" x="306" y="134" text-anchor="middle">processing</text><line class="sv-line" x1="386" y1="112" x2="408" y2="112"/><polygon class="sv-dot" points="422,112 408,117.9 408,106.1"/><rect class="sv-thin" x="422" y="70" width="160" height="84" rx="12"/><text class="sv-small" x="502" y="106" text-anchor="middle">Clipper and</text><text class="sv-small" x="502" y="134" text-anchor="middle">prim. assembly</text><line class="sv-line" x1="582" y1="112" x2="604" y2="112"/><polygon class="sv-dot" points="618,112 604,117.9 604,106.1"/><rect class="sv-soft2" x="618" y="70" width="160" height="84" rx="12"/><text class="sv-small" x="698" y="120" text-anchor="middle">Rasterizer</text><line class="sv-line" x1="778" y1="112" x2="800" y2="112"/><polygon class="sv-dot" points="814,112 800,117.9 800,106.1"/><rect class="sv-thin" x="814" y="70" width="160" height="84" rx="12"/><text class="sv-small" x="894" y="106" text-anchor="middle">Fragment</text><text class="sv-small" x="894" y="134" text-anchor="middle">processing</text><line class="sv-line" x1="974" y1="112" x2="996" y2="112"/><polygon class="sv-dot" points="1010,112 996,117.9 996,106.1"/><rect class="sv-thin" x="1010" y="70" width="160" height="84" rx="12"/><text class="sv-small" x="1090" y="106" text-anchor="middle">Frame</text><text class="sv-small" x="1090" y="134" text-anchor="middle">buffer</text><text class="sv-label" x="226" y="362" text-anchor="start">Pixel (texture) pipeline</text><rect class="sv-soft" x="226" y="240" width="160" height="84" rx="12"/><text class="sv-small" x="306" y="276" text-anchor="middle">Image</text><text class="sv-small" x="306" y="304" text-anchor="middle">(pixels)</text><line class="sv-line" x1="386" y1="282" x2="408" y2="282"/><polygon class="sv-dot" points="422,282 408,287.9 408,276.1"/><rect class="sv-soft" x="422" y="240" width="160" height="84" rx="12"/><text class="sv-small" x="502" y="276" text-anchor="middle">Pixel</text><text class="sv-small" x="502" y="304" text-anchor="middle">operations</text><line class="sv-line" x1="582" y1="282" x2="604" y2="282"/><polygon class="sv-dot" points="618,282 604,287.9 604,276.1"/><rect class="sv-soft" x="618" y="240" width="160" height="84" rx="12"/><text class="sv-small" x="698" y="276" text-anchor="middle">Texture</text><text class="sv-small" x="698" y="304" text-anchor="middle">memory</text><line class="sv-acc2" x1="698" y1="240" x2="698" y2="176"/><polygon class="sv-acc2f" points="698,158 705.6,176 690.4,176"/><text class="sv-small" x="718" y="205" text-anchor="start">pipelines merge at the rasterizer</text><text class="sv-small" x="718" y="232" text-anchor="start">(texels applied to fragments)</text></svg>
<p>WebGL really has <b>two parallel pipelines</b>. The <i>geometry pipeline</i> carries vertices (with their positions, colors, normals and texture coordinates) through vertex processing, clipping and primitive assembly to the rasterizer. The <i>pixel pipeline</i> carries images through pixel operations (unpacking, format conversion) into texture memory. The two meet where fragments are produced and shaded.</p>
<div class="callout"><b>Course answer key:</b> the pixel (texture) pipeline merges with the geometry pipeline at the <b>rasterizer</b>. The rasterizer interpolates the texture coordinates across each triangle, and the texels are then applied to the resulting fragments. (The newest edition of the textbook phrases this as merging with fragment processing after rasterization. On this course's quizzes and practice exam, the expected answer is <i>Rasterizer</i>.)</div>
<p>Two consequences follow. Texture coordinates are ordinary vertex attributes, so they travel through the geometry pipeline. Texture images never pass through the vertex shader; they go through the pixel (texel) pipeline. And because texturing happens per fragment, every textured fragment is still depth-tested afterwards like any other.</p>`,
    },
    {
      id: 'texture-space',
      title: 'Two-dimensional texture mapping: texture space and the inverse map',
      topic: 'texture',
      html: String.raw`<p>Once an image is used as a texture we call its elements <b>texels</b> (texture elements) rather than pixels, to keep straight which grid we mean. Conceptually we treat the texel array as a continuous pattern $T(s,t)$, where $s$ and $t$ are <b>texture coordinates</b> scaled so that both run over $[0, 1]$, whatever the image size. $(0,0)$ is one corner of the image and $(1,1)$ the opposite corner.</p>
<svg class="diagram" viewBox="0 0 920 440" role="img" aria-label="Texture space with s and t axes mapped to a triangle on screen"><rect class="sv-soft" x="80" y="87.5" width="37.5" height="37.5"/><rect class="sv-soft" x="80" y="162.5" width="37.5" height="37.5"/><rect class="sv-soft" x="80" y="237.5" width="37.5" height="37.5"/><rect class="sv-soft" x="80" y="312.5" width="37.5" height="37.5"/><rect class="sv-soft" x="117.5" y="50" width="37.5" height="37.5"/><rect class="sv-soft" x="117.5" y="125" width="37.5" height="37.5"/><rect class="sv-soft" x="117.5" y="200" width="37.5" height="37.5"/><rect class="sv-soft" x="117.5" y="275" width="37.5" height="37.5"/><rect class="sv-soft" x="155" y="87.5" width="37.5" height="37.5"/><rect class="sv-soft" x="155" y="162.5" width="37.5" height="37.5"/><rect class="sv-soft" x="155" y="237.5" width="37.5" height="37.5"/><rect class="sv-soft" x="155" y="312.5" width="37.5" height="37.5"/><rect class="sv-soft" x="192.5" y="50" width="37.5" height="37.5"/><rect class="sv-soft" x="192.5" y="125" width="37.5" height="37.5"/><rect class="sv-soft" x="192.5" y="200" width="37.5" height="37.5"/><rect class="sv-soft" x="192.5" y="275" width="37.5" height="37.5"/><rect class="sv-soft" x="230" y="87.5" width="37.5" height="37.5"/><rect class="sv-soft" x="230" y="162.5" width="37.5" height="37.5"/><rect class="sv-soft" x="230" y="237.5" width="37.5" height="37.5"/><rect class="sv-soft" x="230" y="312.5" width="37.5" height="37.5"/><rect class="sv-soft" x="267.5" y="50" width="37.5" height="37.5"/><rect class="sv-soft" x="267.5" y="125" width="37.5" height="37.5"/><rect class="sv-soft" x="267.5" y="200" width="37.5" height="37.5"/><rect class="sv-soft" x="267.5" y="275" width="37.5" height="37.5"/><rect class="sv-soft" x="305" y="87.5" width="37.5" height="37.5"/><rect class="sv-soft" x="305" y="162.5" width="37.5" height="37.5"/><rect class="sv-soft" x="305" y="237.5" width="37.5" height="37.5"/><rect class="sv-soft" x="305" y="312.5" width="37.5" height="37.5"/><rect class="sv-soft" x="342.5" y="50" width="37.5" height="37.5"/><rect class="sv-soft" x="342.5" y="125" width="37.5" height="37.5"/><rect class="sv-soft" x="342.5" y="200" width="37.5" height="37.5"/><rect class="sv-soft" x="342.5" y="275" width="37.5" height="37.5"/><rect class="sv-line" x="80" y="50" width="300" height="300"/><line class="sv-x" x1="80" y1="350" x2="414" y2="350"/><polygon class="sv-xf" points="430,350 414,356.7 414,343.3"/><text class="sv-label" x="440" y="358" text-anchor="start">s</text><line class="sv-y" x1="80" y1="350" x2="80" y2="26"/><polygon class="sv-yf" points="80,10 86.7,26 73.3,26"/><text class="sv-label" x="66" y="20" text-anchor="end">t</text><text class="sv-small" x="72" y="380" text-anchor="end">(0,0)</text><text class="sv-small" x="386" y="42" text-anchor="start">(1,1)</text><text class="sv-small" x="380" y="380" text-anchor="middle">1</text><text class="sv-small" x="68" y="58" text-anchor="end">1</text><path class="sv-acc" d="M125 305 L335 260 L200 95 Z"/><circle class="sv-accf" cx="125" cy="305" r="6"/><circle class="sv-accf" cx="335" cy="260" r="6"/><circle class="sv-accf" cx="200" cy="95" r="6"/><text class="sv-small" x="115" y="331" text-anchor="middle">A</text><text class="sv-small" x="353" y="266" text-anchor="start">B</text><text class="sv-small" x="200" y="81" text-anchor="middle">C</text><text class="sv-small" x="361.3" y="76.8" text-anchor="middle"></text><text class="sv-small" x="230" y="414" text-anchor="middle">texture space: T(s, t), texels</text><path class="sv-acc" d="M600 330 L840 300 L700 90 Z"/><circle class="sv-accf" cx="600" cy="330" r="6"/><circle class="sv-accf" cx="840" cy="300" r="6"/><circle class="sv-accf" cx="700" cy="90" r="6"/><text class="sv-small" x="588" y="358" text-anchor="middle">A</text><text class="sv-small" x="856" y="306" text-anchor="start">B</text><text class="sv-small" x="700" y="74" text-anchor="middle">C</text><circle class="sv-acc2f" cx="725" cy="250" r="7"/><text class="sv-small" x="740" y="244" text-anchor="start">fragment</text><text class="sv-small" x="720" y="414" text-anchor="middle">object on screen (fragments)</text><line class="sv-line" x1="430" y1="150" x2="544" y2="150"/><polygon class="sv-dot" points="560,150 544,156.7 544,143.3"/><text class="sv-small" x="495" y="132" text-anchor="middle">forward</text><line class="sv-acc2" x1="560" y1="250" x2="446" y2="250"/><polygon class="sv-acc2f" points="430,250 446,243.3 446,256.7"/><text class="sv-small" x="495" y="285" text-anchor="middle">inverse:</text><text class="sv-small" x="495" y="310" text-anchor="middle">which texel?</text></svg>
<p>Texture mapping needs a chain of coordinate systems: texture coordinates $(s,t)$, parametric coordinates $(u,v)$ of a surface, object (and then eye and clip) coordinates, and finally screen coordinates. The <b>forward map</b> says where a texture point lands on the object: $x = x(s,t)$, $y = y(s,t)$, $z = z(s,t)$. That is easy to imagine but hard to use, because rendering works pixel by pixel. When we shade a fragment we need the <b>inverse map</b>: given this point on the screen (and so on the object), which $(s,t)$, and therefore which texel, should color it?</p>
<p>For a parametric patch a <b>linear map</b> between texture and parameter rectangles is the simplest choice:</p>
$$u = u_{min} + \frac{s - s_{min}}{s_{max}-s_{min}}(u_{max}-u_{min}), \qquad v = v_{min} + \frac{t - t_{min}}{t_{max}-t_{min}}(v_{max}-v_{min})$$
<p>It is easy and invertible, but it ignores curvature: equal-sized texture squares get stretched to cover patches of different sizes.</p>
<p>A deeper problem: a pixel is a small square, not a point. Projected back onto a curved surface and into texture space, its <i>preimage</i> is a curved region that may cover many texels or only part of one. Using just the texel under the pixel center (point sampling) can miss detail entirely. With a periodic stripe texture, every sample may land between the stripes, so the stripes vanish or form moiré patterns:</p>
<svg class="diagram" viewBox="0 0 900 370" role="img" aria-label="Point sampling misses periodic stripes"><rect class="sv-zf" x="40" y="70" width="12" height="150"/><rect class="sv-zf" x="80" y="70" width="12" height="150"/><rect class="sv-zf" x="120" y="70" width="12" height="150"/><rect class="sv-zf" x="160" y="70" width="12" height="150"/><rect class="sv-zf" x="200" y="70" width="12" height="150"/><rect class="sv-zf" x="240" y="70" width="12" height="150"/><rect class="sv-zf" x="280" y="70" width="12" height="150"/><rect class="sv-zf" x="320" y="70" width="12" height="150"/><rect class="sv-zf" x="360" y="70" width="12" height="150"/><rect class="sv-zf" x="400" y="70" width="12" height="150"/><rect class="sv-zf" x="440" y="70" width="12" height="150"/><rect class="sv-zf" x="480" y="70" width="12" height="150"/><rect class="sv-zf" x="520" y="70" width="12" height="150"/><rect class="sv-zf" x="560" y="70" width="12" height="150"/><rect class="sv-zf" x="600" y="70" width="12" height="150"/><rect class="sv-zf" x="640" y="70" width="12" height="150"/><rect class="sv-zf" x="680" y="70" width="12" height="150"/><rect class="sv-zf" x="720" y="70" width="12" height="150"/><rect class="sv-zf" x="760" y="70" width="12" height="150"/><rect class="sv-zf" x="800" y="70" width="12" height="150"/><rect class="sv-zf" x="840" y="70" width="12" height="150"/><rect class="sv-thin" x="40" y="70" width="820" height="150"/><circle class="sv-acc2f" cx="66" cy="145" r="7"/><circle class="sv-acc2f" cx="106" cy="145" r="7"/><circle class="sv-acc2f" cx="146" cy="145" r="7"/><circle class="sv-acc2f" cx="186" cy="145" r="7"/><circle class="sv-acc2f" cx="226" cy="145" r="7"/><circle class="sv-acc2f" cx="266" cy="145" r="7"/><circle class="sv-acc2f" cx="306" cy="145" r="7"/><circle class="sv-acc2f" cx="346" cy="145" r="7"/><circle class="sv-acc2f" cx="386" cy="145" r="7"/><circle class="sv-acc2f" cx="426" cy="145" r="7"/><circle class="sv-acc2f" cx="466" cy="145" r="7"/><circle class="sv-acc2f" cx="506" cy="145" r="7"/><circle class="sv-acc2f" cx="546" cy="145" r="7"/><circle class="sv-acc2f" cx="586" cy="145" r="7"/><circle class="sv-acc2f" cx="626" cy="145" r="7"/><circle class="sv-acc2f" cx="666" cy="145" r="7"/><circle class="sv-acc2f" cx="706" cy="145" r="7"/><circle class="sv-acc2f" cx="746" cy="145" r="7"/><circle class="sv-acc2f" cx="786" cy="145" r="7"/><circle class="sv-acc2f" cx="826" cy="145" r="7"/><text class="sv-small" x="450" y="44" text-anchor="middle">texture: thin stripes, period = sample spacing</text><text class="sv-small" x="450" y="260" text-anchor="middle">point samples (dots) always land on the light gap</text><rect class="sv-thin" x="40" y="290" width="820" height="60"/><text class="sv-small" x="450" y="328" text-anchor="middle">result: a plain light surface, the stripes vanish</text></svg>
<p>Averaging the texture over the preimage is better, though still imperfect. This is the root of the filtering and mipmapping machinery we meet in the sampling sections.</p>`,
    },
    {
      id: 'two-step',
      title: 'Two-step (two-part) mapping with intermediate surfaces',
      topic: 'texture',
      html: String.raw`<p>For a general object, finding a good $(s,t)$ for every point is hard. <b>Two-step mapping</b> splits the job. Step 1 maps the texture onto a simple <i>intermediate surface</i> whose parametrization we know exactly: a cylinder, a sphere or a box. Step 2 transfers the texture from the intermediate surface onto the real object. The method works whether the object is described geometrically or parametrically.</p>
<svg class="diagram" viewBox="0 0 960 440" role="img" aria-label="Two-step texture mapping: texture to cylinder, cylinder to object"><line class="sv-grid" x1="80" y1="80" x2="80" y2="320"/><line class="sv-grid" x1="120" y1="80" x2="120" y2="320"/><line class="sv-grid" x1="160" y1="80" x2="160" y2="320"/><line class="sv-grid" x1="200" y1="80" x2="200" y2="320"/><line class="sv-grid" x1="240" y1="80" x2="240" y2="320"/><line class="sv-grid" x1="40" y1="140" x2="280" y2="140"/><line class="sv-grid" x1="40" y1="200" x2="280" y2="200"/><line class="sv-grid" x1="40" y1="260" x2="280" y2="260"/><rect class="sv-line" x="40" y="80" width="240" height="240"/><text class="sv-small" x="160" y="354" text-anchor="middle">texture (s, t)</text><text class="sv-small" x="160" y="64" text-anchor="middle">s = u, t = v</text><line class="sv-line" x1="300" y1="200" x2="374" y2="200"/><polygon class="sv-dot" points="390,200 374,206.7 374,193.3"/><text class="sv-small" x="345" y="182" text-anchor="middle">step 1</text><ellipse class="sv-soft" cx="520" cy="90" rx="100" ry="26"/><path class="sv-line" d="M620 310 L619.7 312 L618.8 314.1 L617.2 316.1 L615.1 318 L612.4 319.9 L609.1 321.8 L605.3 323.6 L600.9 325.3 L596 326.9 L590.7 328.4 L584.9 329.8 L578.8 331 L572.2 332.2 L565.4 333.2 L558.3 334 L550.9 334.7 L543.3 335.3 L535.6 335.7 L527.8 335.9 L520 336 L512.2 335.9 L504.4 335.7 L496.7 335.3 L489.1 334.7 L481.7 334 L474.6 333.2 L467.8 332.2 L461.2 331 L455.1 329.8 L449.3 328.4 L444 326.9 L439.1 325.3 L434.7 323.6 L430.9 321.8 L427.6 319.9 L424.9 318 L422.8 316.1 L421.2 314.1 L420.3 312 L420 310"/><path class="sv-muted" d="M420 310 L420.3 308 L421.2 305.9 L422.8 303.9 L424.9 302 L427.6 300.1 L430.9 298.2 L434.7 296.4 L439.1 294.7 L444 293.1 L449.3 291.6 L455.1 290.2 L461.2 289 L467.8 287.8 L474.6 286.8 L481.7 286 L489.1 285.3 L496.7 284.7 L504.4 284.3 L512.2 284.1 L520 284 L527.8 284.1 L535.6 284.3 L543.3 284.7 L550.9 285.3 L558.3 286 L565.4 286.8 L572.2 287.8 L578.8 289 L584.9 290.2 L590.7 291.6 L596 293.1 L600.9 294.7 L605.3 296.4 L609.1 298.2 L612.4 300.1 L615.1 302 L617.2 303.9 L618.8 305.9 L619.7 308 L620 310"/><path class="sv-grid" d="M620 145 L619.7 147 L618.8 149.1 L617.2 151.1 L615.1 153 L612.4 154.9 L609.1 156.8 L605.3 158.6 L600.9 160.3 L596 161.9 L590.7 163.4 L584.9 164.8 L578.8 166 L572.2 167.2 L565.4 168.2 L558.3 169 L550.9 169.7 L543.3 170.3 L535.6 170.7 L527.8 170.9 L520 171 L512.2 170.9 L504.4 170.7 L496.7 170.3 L489.1 169.7 L481.7 169 L474.6 168.2 L467.8 167.2 L461.2 166 L455.1 164.8 L449.3 163.4 L444 161.9 L439.1 160.3 L434.7 158.6 L430.9 156.8 L427.6 154.9 L424.9 153 L422.8 151.1 L421.2 149.1 L420.3 147 L420 145"/><path class="sv-grid" d="M620 200 L619.7 202 L618.8 204.1 L617.2 206.1 L615.1 208 L612.4 209.9 L609.1 211.8 L605.3 213.6 L600.9 215.3 L596 216.9 L590.7 218.4 L584.9 219.8 L578.8 221 L572.2 222.2 L565.4 223.2 L558.3 224 L550.9 224.7 L543.3 225.3 L535.6 225.7 L527.8 225.9 L520 226 L512.2 225.9 L504.4 225.7 L496.7 225.3 L489.1 224.7 L481.7 224 L474.6 223.2 L467.8 222.2 L461.2 221 L455.1 219.8 L449.3 218.4 L444 216.9 L439.1 215.3 L434.7 213.6 L430.9 211.8 L427.6 209.9 L424.9 208 L422.8 206.1 L421.2 204.1 L420.3 202 L420 200"/><path class="sv-grid" d="M620 255 L619.7 257 L618.8 259.1 L617.2 261.1 L615.1 263 L612.4 264.9 L609.1 266.8 L605.3 268.6 L600.9 270.3 L596 271.9 L590.7 273.4 L584.9 274.8 L578.8 276 L572.2 277.2 L565.4 278.2 L558.3 279 L550.9 279.7 L543.3 280.3 L535.6 280.7 L527.8 280.9 L520 281 L512.2 280.9 L504.4 280.7 L496.7 280.3 L489.1 279.7 L481.7 279 L474.6 278.2 L467.8 277.2 L461.2 276 L455.1 274.8 L449.3 273.4 L444 271.9 L439.1 270.3 L434.7 268.6 L430.9 266.8 L427.6 264.9 L424.9 263 L422.8 261.1 L421.2 259.1 L420.3 257 L420 255"/><line class="sv-grid" x1="616.6" y1="96.7" x2="616.6" y2="316.7"/><line class="sv-grid" x1="590.7" y1="108.4" x2="590.7" y2="328.4"/><line class="sv-grid" x1="545.9" y1="115.1" x2="545.9" y2="335.1"/><line class="sv-grid" x1="494.1" y1="115.1" x2="494.1" y2="335.1"/><line class="sv-grid" x1="449.3" y1="108.4" x2="449.3" y2="328.4"/><line class="sv-grid" x1="423.4" y1="96.7" x2="423.4" y2="316.7"/><line class="sv-line" x1="420" y1="90" x2="420" y2="310"/><line class="sv-line" x1="620" y1="90" x2="620" y2="310"/><line class="sv-thin" x1="650" y1="310" x2="650" y2="102"/><polygon class="sv-dot" points="650,90 655,102 645,102"/><text class="sv-small" x="664" y="200" text-anchor="start">h</text><line class="sv-thin" x1="520" y1="90" x2="620" y2="90"/><text class="sv-small" x="570" y="82" text-anchor="middle">r</text><text class="sv-small" x="520" y="372" text-anchor="middle">intermediate cylinder</text><line class="sv-line" x1="690" y1="200" x2="764" y2="200"/><polygon class="sv-dot" points="780,200 764,206.7 764,193.3"/><text class="sv-small" x="735" y="182" text-anchor="middle">step 2</text><path class="sv-soft2" d="M918 200 L920.5 210 L920.5 220.2 L918.2 229.9 L914.3 238.7 L909.6 246.4 L904.5 253.5 L899.4 260.1 L894.2 266.3 L888.6 271.8 L882.5 276 L875.8 278.3 L868.8 278.3 L862 275.9 L855.6 271.9 L850 267.5 L845 263.9 L840.2 262.2 L834.9 262.8 L828.4 265.5 L820.5 269 L811.4 271.8 L801.8 272.3 L792.8 269.5 L785.8 263 L781.4 253.5 L780.2 242 L781.8 229.9 L785.4 218.5 L789.8 208.5 L794 200 L797.2 192.5 L799.2 185.4 L800.3 178.2 L801 170.6 L802.2 162.7 L804.2 155.1 L807.3 148.1 L811.2 141.9 L815.7 136.3 L820.5 131 L825.4 125.4 L830.5 119 L836.2 112.2 L842.6 105.5 L850 100.1 L858 97.4 L866 98.4 L873.2 103.6 L878.8 112.6 L882.5 124 L884.3 136.3 L884.8 147.9 L885 157.5 L886.1 164.6 L888.8 169.8 L893.5 173.9 L899.7 178.2 L906.7 183.7 L913.1 191 L918 200 Z"/><text class="sv-small" x="850" y="372" text-anchor="middle">object surface</text><text class="sv-small" x="500" y="420" text-anchor="middle">x = r cos 2πu,  y = r sin 2πu,  z = v·h</text></svg>
<p><b>Cylinder</b> of radius $r$ and height $h$, with $u, v \in [0,1]$:</p>
$$x = r\cos(2\pi u), \quad y = r\sin(2\pi u), \quad z = v\,h, \qquad s = u,\; t = v$$
<p>As $u$ goes from 0 to 1 the angle $2\pi u$ goes once around; as $v$ goes from 0 to 1 the height goes from 0 to $h$. Because the curved side of a cylinder can be unrolled flat, this map has <b>no shape distortion</b> (we ignore the top and bottom caps). <i>Note:</i> the textbook prints the last equation as $z = v/h$; the height-spanning form is $z = v\,h$. On a multiple-choice question, pick the option that matches the textbook's set of equations.</p>
<p><b>Sphere</b> of radius $r$, in the form used by the textbook and the practice exam:</p>
$$x = r\cos(2\pi u), \quad y = r\sin(2\pi u)\cos(2\pi v), \quad z = r\sin(2\pi u)\sin(2\pi v)$$
<p>Check it: $x^2+y^2+z^2 = r^2[\cos^2 + \sin^2(\cos^2+\sin^2)] = r^2$, so every point lies on the sphere. A sphere cannot be flattened without distortion (the map-maker's problem), and this mapping distorts most near the poles. <b>Box</b>: map the texture onto six faces that unfold like a cardboard box. This is the basis of cube environment maps.</p>
<p><b>Step 2</b> has three standard strategies:</p>
<svg class="diagram" viewBox="0 0 960 450" role="img" aria-label="Three ways to carry the texture from the intermediate surface to the object"><path class="sv-acc" d="M20 97.9 L25 96.6 L30 95.2 L35 94 L40 92.8 L45 91.6 L50 90.5 L55 89.5 L60 88.5 L65 87.6 L70 86.7 L75 85.9 L80 85.1 L85 84.4 L90 83.8 L95 83.2 L100 82.6 L105 82.1 L110 81.7 L115 81.3 L120 80.9 L125 80.7 L130 80.4 L135 80.2 L140 80.1 L145 80 L150 80 L155 80 L160 80.1 L165 80.2 L170 80.4 L175 80.7 L180 80.9 L185 81.3 L190 81.7 L195 82.1 L200 82.6 L205 83.2 L210 83.8 L215 84.4 L220 85.1 L225 85.9 L230 86.7 L235 87.6 L240 88.5 L245 89.5 L250 90.5 L255 91.6 L260 92.8 L265 94 L270 95.2 L275 96.6 L280 97.9"/><path class="sv-acc2" d="M30 228.8 L34 231.2 L38 233.7 L42 236.3 L46 238.8 L50 241.2 L54 243.5 L58 245.5 L62 247.1 L66 248.5 L70 249.4 L74 249.9 L78 250 L82 249.6 L86 248.8 L90 247.6 L94 246.1 L98 244.2 L102 242 L106 239.6 L110 237.1 L114 234.6 L118 232 L122 229.6 L126 227.3 L130 225.2 L134 223.4 L138 221.9 L142 220.9 L146 220.2 L150 220 L154 220.2 L158 220.9 L162 221.9 L166 223.4 L170 225.2 L174 227.3 L178 229.6 L182 232 L186 234.6 L190 237.1 L194 239.6 L198 242 L202 244.2 L206 246.1 L210 247.6 L214 248.8 L218 249.6 L222 250 L226 249.9 L230 249.4 L234 248.5 L238 247.1 L242 245.5 L246 243.5 L250 241.2 L254 238.8 L258 236.3 L262 233.7 L266 231.2 L270 228.8"/><line class="sv-line" x1="70" y1="86.7" x2="94.9" y2="234.1"/><polygon class="sv-dot" points="96.8,245 90.4,234.9 99.5,233.4"/><line class="sv-line" x1="115" y1="81.3" x2="124.9" y2="216.7"/><polygon class="sv-dot" points="125.7,227.6 120.3,217 129.5,216.3"/><line class="sv-line" x1="160" y1="80.1" x2="157.3" y2="209.8"/><polygon class="sv-dot" points="157.1,220.8 152.7,209.7 161.9,209.9"/><line class="sv-line" x1="205" y1="83.2" x2="188.7" y2="224.7"/><polygon class="sv-dot" points="187.4,235.7 184.1,224.2 193.3,225.3"/><line class="sv-line" x1="245" y1="89.5" x2="215.1" y2="237.8"/><polygon class="sv-dot" points="212.9,248.5 210.5,236.8 219.6,238.7"/><text class="sv-small" x="150" y="400" text-anchor="middle">(a) normals from the</text><text class="sv-small" x="150" y="428" text-anchor="middle">intermediate surface</text><path class="sv-acc" d="M340 97.9 L345 96.6 L350 95.2 L355 94 L360 92.8 L365 91.6 L370 90.5 L375 89.5 L380 88.5 L385 87.6 L390 86.7 L395 85.9 L400 85.1 L405 84.4 L410 83.8 L415 83.2 L420 82.6 L425 82.1 L430 81.7 L435 81.3 L440 80.9 L445 80.7 L450 80.4 L455 80.2 L460 80.1 L465 80 L470 80 L475 80 L480 80.1 L485 80.2 L490 80.4 L495 80.7 L500 80.9 L505 81.3 L510 81.7 L515 82.1 L520 82.6 L525 83.2 L530 83.8 L535 84.4 L540 85.1 L545 85.9 L550 86.7 L555 87.6 L560 88.5 L565 89.5 L570 90.5 L575 91.6 L580 92.8 L585 94 L590 95.2 L595 96.6 L600 97.9"/><path class="sv-acc2" d="M350 228.8 L354 231.2 L358 233.7 L362 236.3 L366 238.8 L370 241.2 L374 243.5 L378 245.5 L382 247.1 L386 248.5 L390 249.4 L394 249.9 L398 250 L402 249.6 L406 248.8 L410 247.6 L414 246.1 L418 244.2 L422 242 L426 239.6 L430 237.1 L434 234.6 L438 232 L442 229.6 L446 227.3 L450 225.2 L454 223.4 L458 221.9 L462 220.9 L466 220.2 L470 220 L474 220.2 L478 220.9 L482 221.9 L486 223.4 L490 225.2 L494 227.3 L498 229.6 L502 232 L506 234.6 L510 237.1 L514 239.6 L518 242 L522 244.2 L526 246.1 L530 247.6 L534 248.8 L538 249.6 L542 250 L546 249.9 L550 249.4 L554 248.5 L558 247.1 L562 245.5 L566 243.5 L570 241.2 L574 238.8 L578 236.3 L582 233.7 L586 231.2 L590 228.8"/><line class="sv-line" x1="400" y1="249.8" x2="386.2" y2="98.5"/><polygon class="sv-dot" points="385.2,87.5 390.8,98.1 381.6,98.9"/><line class="sv-line" x1="435" y1="233.9" x2="352.6" y2="105.3"/><polygon class="sv-dot" points="346.6,96.1 356.5,102.8 348.7,107.8"/><line class="sv-line" x1="470" y1="220" x2="470" y2="91"/><polygon class="sv-dot" points="470,80 474.6,91 465.4,91"/><line class="sv-line" x1="505" y1="233.9" x2="587.4" y2="105.3"/><polygon class="sv-dot" points="593.4,96.1 591.3,107.8 583.5,102.8"/><line class="sv-line" x1="540" y1="249.8" x2="553.8" y2="98.5"/><polygon class="sv-dot" points="554.8,87.5 558.4,98.9 549.2,98.1"/><text class="sv-small" x="470" y="400" text-anchor="middle">(b) normals from the</text><text class="sv-small" x="470" y="428" text-anchor="middle">object surface</text><path class="sv-acc" d="M660 97.9 L665 96.6 L670 95.2 L675 94 L680 92.8 L685 91.6 L690 90.5 L695 89.5 L700 88.5 L705 87.6 L710 86.7 L715 85.9 L720 85.1 L725 84.4 L730 83.8 L735 83.2 L740 82.6 L745 82.1 L750 81.7 L755 81.3 L760 80.9 L765 80.7 L770 80.4 L775 80.2 L780 80.1 L785 80 L790 80 L795 80 L800 80.1 L805 80.2 L810 80.4 L815 80.7 L820 80.9 L825 81.3 L830 81.7 L835 82.1 L840 82.6 L845 83.2 L850 83.8 L855 84.4 L860 85.1 L865 85.9 L870 86.7 L875 87.6 L880 88.5 L885 89.5 L890 90.5 L895 91.6 L900 92.8 L905 94 L910 95.2 L915 96.6 L920 97.9"/><path class="sv-acc2" d="M670 228.8 L674 231.2 L678 233.7 L682 236.3 L686 238.8 L690 241.2 L694 243.5 L698 245.5 L702 247.1 L706 248.5 L710 249.4 L714 249.9 L718 250 L722 249.6 L726 248.8 L730 247.6 L734 246.1 L738 244.2 L742 242 L746 239.6 L750 237.1 L754 234.6 L758 232 L762 229.6 L766 227.3 L770 225.2 L774 223.4 L778 221.9 L782 220.9 L786 220.2 L790 220 L794 220.2 L798 220.9 L802 221.9 L806 223.4 L810 225.2 L814 227.3 L818 229.6 L822 232 L826 234.6 L830 237.1 L834 239.6 L838 242 L842 244.2 L846 246.1 L850 247.6 L854 248.8 L858 249.6 L862 250 L866 249.9 L870 249.4 L874 248.5 L878 247.1 L882 245.5 L886 243.5 L890 241.2 L894 238.8 L898 236.3 L902 233.7 L906 231.2 L910 228.8"/><line class="sv-muted" x1="790" y1="330" x2="755" y2="233.9"/><line class="sv-line" x1="755" y1="233.9" x2="705.6" y2="98.4"/><polygon class="sv-dot" points="701.9,88.1 710,96.8 701.3,100"/><line class="sv-muted" x1="790" y1="330" x2="790" y2="220"/><line class="sv-line" x1="790" y1="220" x2="790" y2="91"/><polygon class="sv-dot" points="790,80 794.6,91 785.4,91"/><line class="sv-muted" x1="790" y1="330" x2="825" y2="233.9"/><line class="sv-line" x1="825" y1="233.9" x2="874.4" y2="98.4"/><polygon class="sv-dot" points="878.1,88.1 878.7,100 870,96.8"/><circle class="sv-dot" cx="790" cy="330" r="6"/><text class="sv-small" x="808" y="336" text-anchor="start">center</text><text class="sv-small" x="790" y="400" text-anchor="middle">(c) rays from the</text><text class="sv-small" x="790" y="428" text-anchor="middle">object center</text><text class="sv-small" x="480" y="34" text-anchor="middle">intermediate surface (top curve)    object surface (bottom curve)</text></svg>
<ol><li><b>(a) Normals from the intermediate surface</b>: start at a point on the intermediate surface, follow its normal until you hit the object, and paint that point with the texel.</li>
<li><b>(b) Normals from the object surface</b>: start at a point on the object, follow the object's normal outward until it hits the intermediate surface, and take the texel found there.</li>
<li><b>(c) Rays from the object's center</b>: draw a line from the center through the object point and use the texel where the line meets the intermediate surface.</li></ol>
<div class="callout"><b>Quiz pattern (Week 11).</b> A texture is wrapped on a cylinder, which is then mapped onto a white teapot; the picture shows lines leaving the cylinder along its own normals and hitting the teapot. That is method (a), normals from the intermediate surface. Read the arrows: where do they start, and whose normal are they following?</div>
<p>True statements you should recognize: two-step mapping works for geometric or parametric surfaces; typical intermediate surfaces are cylinders, spheres and boxes (not tetrahedra); step 2 depends on the object's geometry (its normals or its center), not only on a parametrization; and because one continuous mapping covers the intermediate surface, it helps avoid seams and discontinuities between separately textured pieces. It does not reduce the amount of computation.</p>`,
    },
    {
      id: 'webgl-textures',
      title: 'Texture mapping in WebGL: objects, images, coordinates and samplers',
      topic: 'texture',
      html: String.raw`<p>Texture mapping needs three things: (1) put a texture image into texture memory on the GPU, (2) give every fragment texture coordinates, and (3) look the texture up and apply it in the fragment shader.</p>
<p><b>Texture objects.</b> Like buffer and program objects, a texture object bundles the texel array and all its parameters (wrap modes, filters, mipmaps) and stays in GPU memory, so switching textures is just a bind:</p>
<pre class="code" data-lang="javascript">var texture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, texture);        // later calls affect this object
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);  // image rows are stored top-down
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
gl.generateMipmap(gl.TEXTURE_2D);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);</pre>
<p><b>texImage2D in full</b>: <code>gl.texImage2D(target, level, internalFormat, width, height, border, format, type, pixels)</code>.</p>
<table><tr><th>Parameter</th><th>Meaning</th></tr>
<tr><td>target</td><td><code>gl.TEXTURE_2D</code>, or one cube-map face such as <code>gl.TEXTURE_CUBE_MAP_POSITIVE_X</code></td></tr>
<tr><td>level</td><td>mipmap level; 0 is the full-resolution image</td></tr>
<tr><td>internalFormat</td><td>how the GPU stores the texels (e.g. <code>gl.RGBA</code>, <code>gl.RGBA8</code>)</td></tr>
<tr><td>width, height</td><td>size of the image in texels</td></tr>
<tr><td>border</td><td>must be 0</td></tr>
<tr><td>format, type</td><td>how the source pixels are laid out in CPU memory (e.g. <code>gl.RGBA</code>, <code>gl.UNSIGNED_BYTE</code>)</td></tr>
<tr><td>pixels</td><td>a <code>Uint8Array</code>, or (with the shorter 6-argument form) an <code>Image</code>, canvas or video</td></tr></table>
<p>The internal format (parameter 3) and the source format (parameter 7) are separate parameters with separate jobs, so they are not required to be identical, although for unsized RGBA they usually match.</p>
<p><b>Why flip Y?</b> Image files list their top row first, but texture coordinate $t = 0$ corresponds to the first row uploaded. Without <code>UNPACK_FLIP_Y_WEBGL</code> a photo appears upside down. Procedural <code>Uint8Array</code> textures do not need the flip if you build them bottom row first.</p>
<p><b>Texture coordinates</b> are just another vertex attribute: an array of <code>vec2</code> per vertex, sent in a buffer and read in the vertex shader as <code>in vec2 aTexCoord</code>. The vertex shader copies it to <code>out vec2 vTexCoord</code>, the rasterizer interpolates it (perspective-correctly) across the triangle, and the fragment shader receives it as <code>in vec2 vTexCoord</code>. Note that the vertex shader never touches the texture image itself.</p>
<p><b>Samplers.</b> In the fragment shader a <code>uniform sampler2D</code> is a handle to a texture <i>unit</i>. A sampler gives access to the texture object including all its parameters: <code>texture(uTextureMap, vTexCoord)</code> returns the filtered, wrapped sample at that coordinate. Samplers are always uniforms (never <code>in</code> or <code>out</code>). The connection on the JavaScript side is by unit number:</p>
<pre class="code" data-lang="javascript">gl.activeTexture(gl.TEXTURE0);                 // choose texture unit 0
gl.bindTexture(gl.TEXTURE_2D, texture);        // put our texture on unit 0
gl.uniform1i(gl.getUniformLocation(program, "uTextureMap"), 0);  // the integer 0, not gl.TEXTURE0</pre>
<p><b>Combining with color.</b> <code>fColor = vColor * texture(uTextureMap, vTexCoord);</code> <i>modulates</i>: each channel is multiplied, so a white texel keeps the vertex color and a black texel gives black (the texture acts as a mask). <code>fColor = texture(uTextureMap, vTexCoord);</code> lets the texture fully decide the color (decal). In the Week 11 crate question, one wood texture multiplied by red, green and blue face colors produces differently tinted faces.</p>`,
    },
    {
      id: 'sampling',
      title: 'Texture sampling: wrapping, magnification, minification and filtering',
      topic: 'texture',
      html: String.raw`<p><b>Wrapping.</b> Coordinates outside $[0,1]$ are legal; the wrap mode decides what they mean. Set it per axis with <code>gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mode)</code> and <code>gl.TEXTURE_WRAP_T</code>:</p>
<ul><li><code>gl.REPEAT</code> (default): use the fractional part, $s - \lfloor s \rfloor$. The texture tiles.</li>
<li><code>gl.MIRRORED_REPEAT</code>: tile, but flip every other copy. If $\lfloor s\rfloor$ is odd, use $1 - \text{fract}(s)$.</li>
<li><code>gl.CLAMP_TO_EDGE</code>: clamp to the edge, so the border texels are stretched outward.</li></ul>
<svg class="diagram" viewBox="0 0 1000 380" role="img" aria-label="Wrap modes REPEAT, MIRRORED_REPEAT and CLAMP_TO_EDGE, sampled at s = 1.3"><text class="sv-small" x="290" y="40" text-anchor="middle">0</text><line class="sv-grid" x1="290" y1="50" x2="290" y2="330"/><text class="sv-small" x="480" y="40" text-anchor="middle">1</text><line class="sv-grid" x1="480" y1="50" x2="480" y2="330"/><text class="sv-small" x="670" y="40" text-anchor="middle">2</text><line class="sv-grid" x1="670" y1="50" x2="670" y2="330"/><text class="sv-small" x="860" y="40" text-anchor="middle">3</text><line class="sv-grid" x1="860" y1="50" x2="860" y2="330"/><text class="sv-small" x="270" y="40" text-anchor="end">s =</text><text class="sv-small" x="270" y="100" text-anchor="end">REPEAT</text><path class="sv-soft" d="M290 120 L480 120 L480 58 Z"/><path class="sv-soft2" d="M480 120 L670 120 L670 58 Z"/><path class="sv-soft2" d="M670 120 L860 120 L860 58 Z"/><circle class="sv-dot" cx="537" cy="101.4" r="7"/><text class="sv-small" x="880" y="100" text-anchor="start">→ 0.3</text><text class="sv-small" x="270" y="195" text-anchor="end">MIRRORED_REPEAT</text><path class="sv-soft" d="M290 215 L480 215 L480 153 Z"/><path class="sv-soft2" d="M480 215 L670 215 L480 153 Z"/><path class="sv-soft2" d="M670 215 L860 215 L860 153 Z"/><circle class="sv-dot" cx="537" cy="171.6" r="7"/><text class="sv-small" x="880" y="195" text-anchor="start">→ 0.7</text><text class="sv-small" x="270" y="290" text-anchor="end">CLAMP_TO_EDGE</text><path class="sv-soft" d="M290 310 L480 310 L480 248 Z"/><path class="sv-soft2" d="M480 310 L670 310 L670 248 L480 248 Z"/><path class="sv-soft2" d="M670 310 L860 310 L860 248 L670 248 Z"/><circle class="sv-dot" cx="537" cy="248" r="7"/><text class="sv-small" x="880" y="290" text-anchor="start">→ 1.0</text><line class="sv-acc2" x1="537" y1="50" x2="537" y2="330"/><text class="sv-small" x="537" y="360" text-anchor="middle">s = 1.3</text><text class="sv-small" x="385" y="360" text-anchor="middle">real texture</text></svg>
<p><b>Which texel?</b> With a $W \times H$ texture, multiply: the continuous texel position is $(sW, tH)$. Texel $i$ covers $[i, i+1)$ and its center is at $i + 0.5$. Point sampling picks texel $(\lfloor sW \rfloor, \lfloor tH \rfloor)$, clamped to the last index.</p>
<p><b>Magnification vs minification.</b> When the camera is close, one texel covers many pixels: <b>magnification</b>. The texture looks blocky with nearest sampling. When the surface is far away or seen at a grazing angle, many texels fall inside one pixel: <b>minification</b>. Now a single sample is a poor representative and we get aliasing: shimmering, jaggies and moiré patterns. (The textbook's own sentence defining these two words has them swapped; the definitions here are the standard ones and match the quizzes.)</p>
<svg class="diagram" viewBox="0 0 900 460" role="img" aria-label="Magnification versus minification of a texture"><line class="sv-grid" x1="70" y1="60" x2="70" y2="380"/><line class="sv-grid" x1="50" y1="80" x2="370" y2="80"/><line class="sv-grid" x1="90" y1="60" x2="90" y2="380"/><line class="sv-grid" x1="50" y1="100" x2="370" y2="100"/><line class="sv-grid" x1="110" y1="60" x2="110" y2="380"/><line class="sv-grid" x1="50" y1="120" x2="370" y2="120"/><line class="sv-grid" x1="130" y1="60" x2="130" y2="380"/><line class="sv-grid" x1="50" y1="140" x2="370" y2="140"/><line class="sv-grid" x1="150" y1="60" x2="150" y2="380"/><line class="sv-grid" x1="50" y1="160" x2="370" y2="160"/><line class="sv-grid" x1="170" y1="60" x2="170" y2="380"/><line class="sv-grid" x1="50" y1="180" x2="370" y2="180"/><line class="sv-grid" x1="190" y1="60" x2="190" y2="380"/><line class="sv-grid" x1="50" y1="200" x2="370" y2="200"/><line class="sv-grid" x1="210" y1="60" x2="210" y2="380"/><line class="sv-grid" x1="50" y1="220" x2="370" y2="220"/><line class="sv-grid" x1="230" y1="60" x2="230" y2="380"/><line class="sv-grid" x1="50" y1="240" x2="370" y2="240"/><line class="sv-grid" x1="250" y1="60" x2="250" y2="380"/><line class="sv-grid" x1="50" y1="260" x2="370" y2="260"/><line class="sv-grid" x1="270" y1="60" x2="270" y2="380"/><line class="sv-grid" x1="50" y1="280" x2="370" y2="280"/><line class="sv-grid" x1="290" y1="60" x2="290" y2="380"/><line class="sv-grid" x1="50" y1="300" x2="370" y2="300"/><line class="sv-grid" x1="310" y1="60" x2="310" y2="380"/><line class="sv-grid" x1="50" y1="320" x2="370" y2="320"/><line class="sv-grid" x1="330" y1="60" x2="330" y2="380"/><line class="sv-grid" x1="50" y1="340" x2="370" y2="340"/><line class="sv-grid" x1="350" y1="60" x2="350" y2="380"/><line class="sv-grid" x1="50" y1="360" x2="370" y2="360"/><rect class="sv-soft" x="50" y="60" width="160" height="160"/><rect class="sv-soft" x="210" y="220" width="160" height="160"/><line class="sv-line" x1="210" y1="60" x2="210" y2="380"/><line class="sv-line" x1="50" y1="220" x2="370" y2="220"/><rect class="sv-line" x="50" y="60" width="320" height="320"/><text class="sv-label" x="210" y="36" text-anchor="middle">Magnification</text><text class="sv-small" x="210" y="414" text-anchor="middle">thick = 1 texel, thin = pixels</text><text class="sv-small" x="210" y="442" text-anchor="middle">one texel covers many pixels</text><rect class="sv-accf" fill-opacity="0.35" x="530" y="80" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="530" y="120" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="530" y="160" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="530" y="200" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="530" y="240" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="530" y="280" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="530" y="320" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="530" y="360" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="550" y="60" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="550" y="100" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="550" y="140" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="550" y="180" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="550" y="220" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="550" y="260" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="550" y="300" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="550" y="340" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="570" y="80" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="570" y="120" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="570" y="160" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="570" y="200" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="570" y="240" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="570" y="280" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="570" y="320" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="570" y="360" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="590" y="60" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="590" y="100" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="590" y="140" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="590" y="180" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="590" y="220" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="590" y="260" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="590" y="300" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="590" y="340" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="610" y="80" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="610" y="120" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="610" y="160" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="610" y="200" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="610" y="240" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="610" y="280" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="610" y="320" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="610" y="360" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="630" y="60" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="630" y="100" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="630" y="140" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="630" y="180" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="630" y="220" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="630" y="260" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="630" y="300" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="630" y="340" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="650" y="80" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="650" y="120" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="650" y="160" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="650" y="200" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="650" y="240" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="650" y="280" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="650" y="320" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="650" y="360" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="670" y="60" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="670" y="100" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="670" y="140" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="670" y="180" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="670" y="220" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="670" y="260" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="670" y="300" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="670" y="340" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="690" y="80" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="690" y="120" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="690" y="160" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="690" y="200" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="690" y="240" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="690" y="280" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="690" y="320" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="690" y="360" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="710" y="60" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="710" y="100" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="710" y="140" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="710" y="180" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="710" y="220" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="710" y="260" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="710" y="300" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="710" y="340" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="730" y="80" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="730" y="120" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="730" y="160" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="730" y="200" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="730" y="240" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="730" y="280" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="730" y="320" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="730" y="360" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="750" y="60" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="750" y="100" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="750" y="140" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="750" y="180" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="750" y="220" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="750" y="260" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="750" y="300" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="750" y="340" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="770" y="80" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="770" y="120" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="770" y="160" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="770" y="200" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="770" y="240" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="770" y="280" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="770" y="320" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="770" y="360" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="790" y="60" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="790" y="100" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="790" y="140" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="790" y="180" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="790" y="220" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="790" y="260" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="790" y="300" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="790" y="340" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="810" y="80" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="810" y="120" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="810" y="160" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="810" y="200" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="810" y="240" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="810" y="280" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="810" y="320" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="810" y="360" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="830" y="60" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="830" y="100" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="830" y="140" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="830" y="180" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="830" y="220" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="830" y="260" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="830" y="300" width="20" height="20"/><rect class="sv-accf" fill-opacity="0.35" x="830" y="340" width="20" height="20"/><line class="sv-acc2" x1="690" y1="60" x2="690" y2="380"/><line class="sv-acc2" x1="530" y1="220" x2="850" y2="220"/><rect class="sv-acc2" x="530" y="60" width="320" height="320"/><text class="sv-label" x="690" y="36" text-anchor="middle">Minification</text><text class="sv-small" x="690" y="414" text-anchor="middle">thick = 1 pixel, small squares = texels</text><text class="sv-small" x="690" y="442" text-anchor="middle">many texels fall in one pixel</text></svg>
<p><b>Filtering.</b> <code>gl.NEAREST</code> (point sampling) takes the single closest texel: fastest, most aliased. <code>gl.LINEAR</code> takes a weighted average of the four texels around the sample point (bilinear filtering), giving smoother values. Set them with <code>gl.texParameteri</code> on <code>gl.TEXTURE_MAG_FILTER</code> and <code>gl.TEXTURE_MIN_FILTER</code>. So when a question asks which WebGL function gives a smoother texture value, the answer is <code>gl.texParameteri</code> with <code>gl.LINEAR</code>. There is no <code>gl.texFilter</code>.</p>
<p>Bilinear filtering in formulas: let $u = sW - 0.5$, $v = tH - 0.5$, $i = \lfloor u\rfloor$, $j = \lfloor v\rfloor$, $\alpha = u - i$, $\beta = v - j$. Then</p>
$$T = (1-\alpha)(1-\beta)T_{i,j} + \alpha(1-\beta)T_{i+1,j} + (1-\alpha)\beta\,T_{i,j+1} + \alpha\beta\,T_{i+1,j+1}$$
<svg class="diagram" viewBox="0 0 760 430" role="img" aria-label="Bilinear filtering of four texels"><rect class="sv-grid" x="170" y="100" width="360" height="240"/><line class="sv-muted" x1="260" y1="100" x2="260" y2="340"/><line class="sv-muted" x1="170" y1="220" x2="530" y2="220"/><circle class="sv-dot" cx="170" cy="340" r="9"/><text class="sv-small" x="154" y="374" text-anchor="end">T(1,2) = 40</text><circle class="sv-dot" cx="530" cy="340" r="9"/><text class="sv-small" x="546" y="374" text-anchor="start">T(2,2) = 200</text><circle class="sv-dot" cx="170" cy="100" r="9"/><text class="sv-small" x="154" y="86" text-anchor="end">T(1,3) = 80</text><circle class="sv-dot" cx="530" cy="100" r="9"/><text class="sv-small" x="546" y="86" text-anchor="start">T(2,3) = 120</text><circle class="sv-acc2f" cx="260" cy="340" r="7"/><text class="sv-small" x="260" y="374" text-anchor="middle">80</text><circle class="sv-acc2f" cx="260" cy="100" r="7"/><text class="sv-small" x="260" y="86" text-anchor="middle">90</text><circle class="sv-accf" cx="260" cy="220" r="11"/><text class="sv-small" x="278" y="206" text-anchor="start">sample = 85</text><text class="sv-small" x="215" y="412" text-anchor="middle">fu = 0.25</text><text class="sv-small" x="546" y="228" text-anchor="start">fv = 0.5</text><text class="sv-small" x="350" y="40" text-anchor="middle">texel centers (dots) around the sample point</text></svg>
<p>The four weights add to 1, so the result always lies between the smallest and largest of the four texels. At the edges of the image the filter needs texels outside the array, and the wrap mode supplies them.</p>`,
    },
    {
      id: 'mipmaps',
      title: 'Mipmapping, texture coordinates in practice and multitexturing',
      topic: 'texture',
      html: String.raw`<p>Linear filtering averages only four texels. Under strong minification hundreds of texels may fall in one pixel, so we still alias. <b>Mipmapping</b> fixes this by precomputing a pyramid of pre-filtered copies, each half the width and height of the one before, down to $1 \times 1$. At draw time the GPU picks the level whose texels are about the size of a pixel.</p>
<svg class="diagram" viewBox="0 0 940 440" role="img" aria-label="Mipmap pyramid from 256 by 256 down to 1 by 1"><line class="sv-grid" x1="72" y1="64" x2="72" y2="320"/><line class="sv-grid" x1="40" y1="96" x2="296" y2="96"/><line class="sv-grid" x1="104" y1="64" x2="104" y2="320"/><line class="sv-grid" x1="40" y1="128" x2="296" y2="128"/><line class="sv-grid" x1="136" y1="64" x2="136" y2="320"/><line class="sv-grid" x1="40" y1="160" x2="296" y2="160"/><line class="sv-grid" x1="168" y1="64" x2="168" y2="320"/><line class="sv-grid" x1="40" y1="192" x2="296" y2="192"/><line class="sv-grid" x1="200" y1="64" x2="200" y2="320"/><line class="sv-grid" x1="40" y1="224" x2="296" y2="224"/><line class="sv-grid" x1="232" y1="64" x2="232" y2="320"/><line class="sv-grid" x1="40" y1="256" x2="296" y2="256"/><line class="sv-grid" x1="264" y1="64" x2="264" y2="320"/><line class="sv-grid" x1="40" y1="288" x2="296" y2="288"/><rect class="sv-soft" x="40" y="64" width="256" height="256"/><text class="sv-small" x="168" y="352" text-anchor="middle">level 0</text><text class="sv-small" x="168" y="380" text-anchor="middle">256×256</text><line class="sv-grid" x1="362" y1="192" x2="362" y2="320"/><line class="sv-grid" x1="330" y1="224" x2="458" y2="224"/><line class="sv-grid" x1="394" y1="192" x2="394" y2="320"/><line class="sv-grid" x1="330" y1="256" x2="458" y2="256"/><line class="sv-grid" x1="426" y1="192" x2="426" y2="320"/><line class="sv-grid" x1="330" y1="288" x2="458" y2="288"/><rect class="sv-soft2" x="330" y="192" width="128" height="128"/><text class="sv-small" x="394" y="352" text-anchor="middle">level 1</text><text class="sv-small" x="394" y="380" text-anchor="middle">128×128</text><line class="sv-grid" x1="532" y1="256" x2="532" y2="320"/><line class="sv-grid" x1="500" y1="288" x2="564" y2="288"/><rect class="sv-soft2" x="500" y="256" width="64" height="64"/><text class="sv-small" x="532" y="352" text-anchor="middle">level 2</text><text class="sv-small" x="532" y="380" text-anchor="middle">64×64</text><rect class="sv-soft2" x="626" y="288" width="32" height="32"/><text class="sv-small" x="642" y="352" text-anchor="middle">level 3</text><text class="sv-small" x="642" y="380" text-anchor="middle">32×32</text><rect class="sv-soft2" x="729" y="304" width="16" height="16"/><text class="sv-small" x="737" y="352" text-anchor="middle">level 4</text><text class="sv-small" x="737" y="380" text-anchor="middle">16×16</text><text class="sv-big" x="790" y="312" text-anchor="middle">…</text><rect class="sv-soft2" x="860" y="316" width="4" height="4"/><text class="sv-small" x="862" y="352" text-anchor="middle">level 8</text><text class="sv-small" x="862" y="380" text-anchor="middle">1×1</text><text class="sv-small" x="470" y="34" text-anchor="middle">each level halves width and height (¼ of the texels)</text><text class="sv-small" x="470" y="420" text-anchor="middle">total memory ≈ 1 + 1/4 + 1/16 + … = 4/3 of level 0</text></svg>
<p><b>Level count.</b> For a $W \times H$ texture there are $\lfloor \log_2 \max(W,H) \rfloor + 1$ levels. A $64\times 64$ texture has $32, 16, 8, 4, 2, 1$ below it: 7 levels. <b>Memory.</b> Each level has a quarter of the texels of the previous one, so the whole chain costs $1 + \frac14 + \frac1{16} + \dots = \frac43$ of level 0: one third extra. <b>Level choice.</b> If about $\rho$ texels map across one pixel, the GPU uses level $\lambda = \log_2 \rho$.</p>
<p>Create the levels with <code>gl.generateMipmap(gl.TEXTURE_2D)</code>, or upload each one yourself with the <code>level</code> argument of <code>texImage2D</code> (they can even be different images). Mipmaps only affect <b>minification</b>, so they are selected with <code>TEXTURE_MIN_FILTER</code>:</p>
<table><tr><th>MIN_FILTER value</th><th>Within a level</th><th>Between levels</th></tr>
<tr><td><code>NEAREST_MIPMAP_NEAREST</code></td><td>nearest texel</td><td>nearest level</td></tr>
<tr><td><code>LINEAR_MIPMAP_NEAREST</code></td><td>bilinear</td><td>nearest level</td></tr>
<tr><td><code>NEAREST_MIPMAP_LINEAR</code></td><td>nearest texel</td><td>blend two levels</td></tr>
<tr><td><code>LINEAR_MIPMAP_LINEAR</code></td><td>bilinear</td><td>blend two levels (<b>trilinear</b>)</td></tr></table>
<p>Read the names as <i>filter within a level</i> then <i>MIPMAP</i> then <i>how to combine levels</i>. (The textbook paragraph describing the two middle modes reverses them; the table above follows the WebGL specification.) Benefits of mipmapping: faster sampling of small, distant surfaces (better cache use), fewer interpolation errors, and much less moiré. Modern GPUs make filtering and mipmapping nearly free.</p>
<div class="callout warn"><b>The black-texture trap.</b> The default <code>TEXTURE_MIN_FILTER</code> is <code>NEAREST_MIPMAP_LINEAR</code>. If you never create mipmaps and leave that default, the texture is <i>incomplete</i> and samples as black. Either call <code>generateMipmap</code> or set the min filter to <code>gl.LINEAR</code> or <code>gl.NEAREST</code>.</div>
<p><b>Working with texture coordinates.</b> Assigning $(s,t)$ is easy for rectangles: give the four corners $(0,0), (1,0), (1,1), (0,1)$. For curved models such as the Utah teapot, giving every patch the same coordinates makes the checks shrink on small patches (the handle) and grow on large ones. One remedy is <b>texture-coordinate generation</b>: compute $s = a_s x + b_s y + c_s z + d_s w$ (and similarly $t$) from distances to planes. Done in object coordinates, the pattern sticks to the object; done in eye coordinates, the object appears to move through a fixed texture field. Texture coordinates can also be transformed by a matrix like positions.</p>
<p><b>Procedural textures</b> are computed instead of loaded: the textbook builds an $8 \times 8$ checkerboard in a <code>Uint8Array</code>, and a fragment shader can do it with no image at all: <code>float c = mod(floor(8.0*vTexCoord.s) + floor(8.0*vTexCoord.t), 2.0);</code>. WebGL 2 also supports <b>3D textures</b> (<code>gl.texImage3D</code>, <code>sampler3D</code>, coordinates $(s,t,p)$) for solid materials such as wood or for medical volume data.</p>
<p><b>Multitexturing.</b> The GPU has several texture units (WebGL 2 guarantees at least 16 for the fragment shader). Bind a different texture to each unit and give each sampler its unit number:</p>
<pre class="code" data-lang="javascript">gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, checkerTex);
gl.uniform1i(gl.getUniformLocation(program, "uTex0"), 0);
gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sineTex);
gl.uniform1i(gl.getUniformLocation(program, "uTex1"), 1);</pre>
<p>The fragment shader combines them, most simply by multiplication (modulation): <code>fColor = vColor * texture(uTex0, vTexCoord) * texture(uTex1, vTexCoord);</code>. Typical uses: a base color map times a light map or shadow map.</p>`,
    },
    {
      id: 'envmap',
      title: 'Environment maps: cube maps, sphere maps and the reflection map example',
      topic: 'envmap',
      html: String.raw`<p>A chrome ball in a room shows a distorted picture of the room. Doing this exactly needs global information (ray tracing). <b>Environment mapping</b> approximates it with a texture lookup: compute the direction a view ray would bounce, and look up what the surroundings look like in that direction.</p>
<p>How do we capture the surroundings? Place a camera at the center of the object (with the object removed) and render the scene onto an enclosing surface. The classic choice was a sphere. <b>Sphere mapping</b> stores the environment as a circular image (an orthographic picture of a mirrored ball); its texture coordinates are easy to compute from the reflection vector ($s = r_x/f + \frac12$, $t = r_y/f + \frac12$ with $f = 2\sqrt{r_x^2+r_y^2+(r_z+1)^2}$), but the image is hard to produce and WebGL does not support sphere maps. The modern choice is a box: a <b>cube map</b> made of six square images, rendered by six 90-degree cameras looking along $\pm x$, $\pm y$, $\pm z$.</p>
<svg class="diagram" viewBox="0 0 960 520" role="img" aria-label="Cube map faces and a reflected view ray hitting the plus X face"><rect class="sv-soft" x="122" y="70" width="92" height="92"/><text class="sv-label" x="168" y="125" text-anchor="middle">+Y</text><rect class="sv-soft" x="30" y="162" width="92" height="92"/><text class="sv-label" x="76" y="217" text-anchor="middle">−X</text><rect class="sv-soft" x="122" y="162" width="92" height="92"/><text class="sv-label" x="168" y="217" text-anchor="middle">+Z</text><rect class="sv-soft2" x="214" y="162" width="92" height="92"/><text class="sv-label" x="260" y="217" text-anchor="middle">+X</text><rect class="sv-soft" x="306" y="162" width="92" height="92"/><text class="sv-label" x="352" y="217" text-anchor="middle">−Z</text><rect class="sv-soft" x="122" y="254" width="92" height="92"/><text class="sv-label" x="168" y="309" text-anchor="middle">−Y</text><text class="sv-small" x="214" y="40" text-anchor="middle">six faces, unfolded</text><text class="sv-small" x="214" y="386" text-anchor="middle">TEXTURE_CUBE_MAP_POSITIVE_X …</text><text class="sv-small" x="214" y="414" text-anchor="middle">… NEGATIVE_Z</text><rect class="sv-line" x="525" y="50" width="350" height="350"/><text class="sv-label" x="887" y="233" text-anchor="start">+X</text><text class="sv-label" x="513" y="233" text-anchor="end">−X</text><text class="sv-label" x="700" y="38" text-anchor="middle">−Z</text><text class="sv-label" x="700" y="434" text-anchor="middle">+Z</text><circle class="sv-soft" cx="700" cy="225" r="46"/><circle class="sv-dot" cx="598" cy="382" r="8"/><text class="sv-small" x="584" y="390" text-anchor="end">eye</text><line class="sv-z" x1="598" y1="382" x2="707.2" y2="278"/><polygon class="sv-zf" points="718.8,267 711.8,282.9 702.6,273.2"/><line class="sv-y" x1="718.8" y1="267" x2="743.7" y2="322.7"/><polygon class="sv-yf" points="749.4,335.4 738.3,325.1 749.1,320.3"/><text class="sv-label" x="757.5" y="334" text-anchor="start">n</text><line class="sv-acc2" x1="718.8" y1="267" x2="857.1" y2="255.8"/><polygon class="sv-acc2f" points="875,254.4 857.7,263.3 856.4,248.3"/><text class="sv-small" x="804.9" y="294.7" text-anchor="start">R = reflect(I, n)</text><circle class="sv-acc2f" cx="875" cy="254.4" r="8"/><text class="sv-label" x="636.4" y="328.5" text-anchor="start">I</text><line class="sv-x" x1="545" y1="460" x2="603" y2="460"/><polygon class="sv-xf" points="615,460 603,465 603,455"/><text class="sv-small" x="623" y="468" text-anchor="start">x</text><line class="sv-z" x1="545" y1="460" x2="545" y2="498"/><polygon class="sv-zf" points="545,510 540,498 550,498"/><text class="sv-small" x="555" y="510" text-anchor="start">z</text><text class="sv-small" x="820" y="468" text-anchor="middle">top view</text></svg>
<p><b>Setting up a cube map</b>: bind a texture to <code>gl.TEXTURE_CUBE_MAP</code> and call <code>texImage2D</code> six times, once per face target <code>gl.TEXTURE_CUBE_MAP_POSITIVE_X</code>, <code>NEGATIVE_X</code>, <code>POSITIVE_Y</code>, <code>NEGATIVE_Y</code>, <code>POSITIVE_Z</code>, <code>NEGATIVE_Z</code>. In the shader declare <code>uniform samplerCube uTexMap;</code> and sample it with a 3D <i>direction</i>: <code>texture(uTexMap, R)</code>. (The textbook and the Week 11 quiz show the GLSL ES 1.00 name <code>textureCube</code>; in GLSL ES 3.00 the overloaded <code>texture</code> is used.)</p>
<p><b>Which face?</b> The hardware picks the face from the component of the direction with the <b>largest magnitude</b>, and its sign. For $R = (0.3, 0.4, -0.5)$, $|{-0.5}|$ is largest and negative, so the $-Z$ face is used; the other two components, divided by 0.5, give the position within that face. The length of $R$ does not matter.</p>
<p><b>The reflection vector.</b> In eye coordinates the camera is at the origin, so the vector from the eye to a surface point is the point's eye-space position $p$. GLSL's <code>reflect(I, N)</code> returns $I - 2(N\cdot I)N$ (with $N$ unit length), which is the mirror image of the incoming direction $I$ about the normal. The textbook's reflection-map example computes in the vertex shader</p>
<pre class="code" data-lang="glsl">vec4 eyePos = modelView * aPosition;
vec4 N = modelView * aNormal;          // a rotation: the normal matrix is the rotation itself
R = reflect(eyePos.xyz, N.xyz);        // out vec3 R, interpolated by the rasterizer</pre>
<p>and the fragment shader is just <code>fColor = texture(uTexMap, R);</code>. Compare with an ordinary <i>cube texture</i> (a skybox), which is looked up with the view direction itself rather than the reflected one. The environment map is usually defined in world coordinates, so with a moving camera you must bring $R$ back from eye to world coordinates (or pass the model matrix and its inverse as uniforms, as the textbook suggests).</p>
<p><b>Limitations</b> (all four appeared together on the Week 11 quiz): the environment is assumed to be very far away compared with the object's size; an object cannot reflect itself (no self-reflection); no multiple reflections between objects; and each reflective object needs its own map, computed from its own center. The capture pass also leaves the mirror out of its own picture. These are examples of <b>multipass rendering</b>: several renders feed one final image. Environment maps can be implemented without programmable shaders in older fixed-function hardware; bump mapping cannot.</p>`,
    },
    {
      id: 'bump',
      title: 'Bump mapping: perturbing normals in tangent space',
      topic: 'bump',
      html: String.raw`<p>Map a photo of an orange onto a sphere and it looks right only for the lighting in the photo. Move the light and the shading of the dimples does not move, because a photo contains the <i>shades</i> of the dimples, not their <i>orientation</i>. A real orange is defined mostly by small variations in shape. <b>Bump mapping</b> (Blinn) keeps the smooth geometry but perturbs the normal at every fragment, so lighting reacts as if the bumps were really there.</p>
<svg class="diagram" viewBox="0 125 900 295" role="img" aria-label="Smooth surface with slowly changing normals and rough surface with rapidly changing normals"><path class="sv-muted" d="M40 270 L43 269.2 L46 268.4 L49 267.6 L52 266.8 L55 266 L58 265.2 L61 264.4 L64 263.6 L67 262.8 L70 262 L73 261.2 L76 260.4 L79 259.6 L82 258.8 L85 258 L88 257.2 L91 256.4 L94 255.6 L97 254.8 L100 254.1 L103 253.3 L106 252.5 L109 251.7 L112 250.9 L115 250.2 L118 249.4 L121 248.6 L124 247.9 L127 247.1 L130 246.3 L133 245.6 L136 244.8 L139 244.1 L142 243.3 L145 242.6 L148 241.9 L151 241.1 L154 240.4 L157 239.7 L160 238.9 L163 238.2 L166 237.5 L169 236.8 L172 236.1 L175 235.4 L178 234.7 L181 234 L184 233.3 L187 232.6 L190 232 L193 231.3 L196 230.6 L199 229.9 L202 229.3 L205 228.6 L208 228 L211 227.4 L214 226.7 L217 226.1 L220 225.5 L223 224.8 L226 224.2 L229 223.6 L232 223 L235 222.4 L238 221.8 L241 221.3 L244 220.7 L247 220.1 L250 219.6 L253 219 L256 218.5 L259 217.9 L262 217.4 L265 216.9 L268 216.3 L271 215.8 L274 215.3 L277 214.8 L280 214.3 L283 213.8 L286 213.4 L289 212.9 L292 212.4 L295 212 L298 211.5 L301 211.1 L304 210.7 L307 210.2 L310 209.8 L313 209.4 L316 209 L319 208.6 L322 208.2 L325 207.9 L328 207.5 L331 207.1 L334 206.8 L337 206.5 L340 206.1 L343 205.8 L346 205.5 L349 205.2 L352 204.9 L355 204.6 L358 204.3 L361 204 L364 203.8 L367 203.5 L370 203.3 L373 203 L376 202.8 L379 202.6 L382 202.4 L385 202.2 L388 202 L391 201.8 L394 201.6 L397 201.4 L400 201.3 L403 201.1 L406 201 L409 200.9 L412 200.7 L415 200.6 L418 200.5 L421 200.4 L424 200.3 L427 200.3 L430 200.2 L433 200.1 L436 200.1 L439 200.1 L442 200 L445 200 L448 200 L451 200 L454 200 L457 200 L460 200.1 L463 200.1 L466 200.1 L469 200.2 L472 200.2 L475 200.3 L478 200.4 L481 200.5 L484 200.6 L487 200.7 L490 200.8 L493 200.9 L496 201.1 L499 201.2 L502 201.4 L505 201.5 L508 201.7 L511 201.9 L514 202.1 L517 202.3 L520 202.5 L523 202.7 L526 202.9 L529 203.2 L532 203.4 L535 203.7 L538 203.9 L541 204.2 L544 204.5 L547 204.8 L550 205.1 L553 205.4 L556 205.7 L559 206 L562 206.3 L565 206.7 L568 207 L571 207.4 L574 207.8 L577 208.1 L580 208.5 L583 208.9 L586 209.3 L589 209.7 L592 210.1 L595 210.5 L598 211 L601 211.4 L604 211.8 L607 212.3 L610 212.7 L613 213.2 L616 213.7 L619 214.2 L622 214.7 L625 215.2 L628 215.7 L631 216.2 L634 216.7 L637 217.2 L640 217.7 L643 218.3 L646 218.8 L649 219.4 L652 219.9 L655 220.5 L658 221.1 L661 221.7 L664 222.2 L667 222.8 L670 223.4 L673 224 L676 224.6 L679 225.3 L682 225.9 L685 226.5 L688 227.1 L691 227.8 L694 228.4 L697 229.1 L700 229.7 L703 230.4 L706 231.1 L709 231.7 L712 232.4 L715 233.1 L718 233.8 L721 234.5 L724 235.2 L727 235.9 L730 236.6 L733 237.3 L736 238 L739 238.7 L742 239.4 L745 240.1 L748 240.9 L751 241.6 L754 242.3 L757 243.1 L760 243.8 L763 244.6 L766 245.3 L769 246.1 L772 246.8 L775 247.6 L778 248.4 L781 249.1 L784 249.9 L787 250.7 L790 251.5 L793 252.2 L796 253 L799 253.8 L802 254.6 L805 255.4 L808 256.1 L811 256.9 L814 257.7 L817 258.5 L820 259.3 L823 260.1 L826 260.9 L829 261.7 L832 262.5 L835 263.3 L838 264.1 L841 264.9 L844 265.7 L847 266.5 L850 267.3 L853 268.1 L856 268.9 L859 269.7"/><path class="sv-acc" d="M40 270 L42.3 266.8 L44.7 263.7 L47.2 260.8 L49.7 258.3 L52.4 256.3 L55.2 254.7 L58.2 253.8 L61.3 253.3 L64.5 253.5 L67.9 254.1 L71.4 255.1 L75 256.5 L78.6 258.1 L82.3 259.7 L85.9 261.3 L89.5 262.8 L93 263.9 L96.4 264.6 L99.6 264.9 L102.8 264.6 L105.7 263.8 L108.6 262.4 L111.3 260.5 L113.9 258.2 L116.3 255.4 L118.8 252.4 L121.1 249.2 L123.5 246 L125.9 242.9 L128.4 240 L130.9 237.4 L133.6 235.3 L136.4 233.7 L139.4 232.7 L142.4 232.2 L145.6 232.3 L149 232.8 L152.4 233.9 L155.9 235.3 L159.5 236.9 L163.1 238.6 L166.7 240.3 L170.2 241.9 L173.7 243.2 L177 244.2 L180.3 244.6 L183.4 244.6 L186.4 244 L189.3 242.8 L192.1 241.1 L194.7 239 L197.3 236.4 L199.8 233.5 L202.2 230.4 L204.7 227.3 L207.2 224.2 L209.7 221.4 L212.3 218.9 L215.1 216.8 L217.9 215.1 L220.8 214.1 L223.8 213.6 L227 213.7 L230.3 214.3 L233.6 215.4 L237 216.9 L240.5 218.6 L244 220.5 L247.4 222.4 L250.9 224.2 L254.2 225.8 L257.5 227 L260.8 227.8 L263.9 228 L266.9 227.7 L269.8 226.8 L272.6 225.4 L275.4 223.5 L278 221.1 L280.7 218.4 L283.3 215.5 L285.9 212.6 L288.5 209.6 L291.2 206.9 L293.9 204.4 L296.7 202.4 L299.5 200.8 L302.5 199.8 L305.5 199.4 L308.6 199.6 L311.8 200.3 L315 201.5 L318.3 203.1 L321.6 205 L324.9 207.1 L328.2 209.3 L331.5 211.3 L334.7 213.2 L337.9 214.7 L341.1 215.8 L344.1 216.4 L347.1 216.4 L350.1 215.9 L353 214.8 L355.8 213.2 L358.6 211.1 L361.4 208.7 L364.2 206 L367 203.3 L369.8 200.5 L372.6 197.9 L375.5 195.6 L378.4 193.7 L381.3 192.2 L384.3 191.3 L387.3 191 L390.4 191.3 L393.5 192.1 L396.6 193.5 L399.7 195.2 L402.8 197.4 L405.9 199.7 L409.1 202.1 L412.1 204.4 L415.2 206.6 L418.3 208.4 L421.3 209.9 L424.3 210.8 L427.3 211.2 L430.2 211.1 L433.2 210.3 L436.1 209.1 L439.1 207.3 L442 205.2 L445 202.9 L448 200.3 L451 197.8 L454 195.4 L457 193.3 L460.1 191.5 L463.1 190.2 L466.2 189.4 L469.2 189.2 L472.2 189.6 L475.3 190.5 L478.2 192 L481.2 194 L484.2 196.3 L487.1 198.8 L490 201.5 L492.9 204.1 L495.7 206.5 L498.6 208.7 L501.5 210.5 L504.4 211.8 L507.4 212.6 L510.3 212.8 L513.3 212.5 L516.4 211.6 L519.5 210.2 L522.6 208.4 L525.7 206.3 L528.9 204.1 L532.1 201.8 L535.3 199.6 L538.6 197.7 L541.7 196.1 L544.9 194.9 L548 194.2 L551.1 194.1 L554.1 194.6 L557.1 195.7 L559.9 197.3 L562.8 199.4 L565.6 201.9 L568.3 204.6 L571 207.4 L573.7 210.3 L576.4 213 L579.1 215.5 L581.9 217.6 L584.7 219.3 L587.5 220.4 L590.5 221 L593.5 221 L596.6 220.4 L599.8 219.4 L603.1 218 L606.4 216.2 L609.8 214.2 L613.2 212.2 L616.6 210.2 L619.9 208.4 L623.3 207 L626.5 205.9 L629.7 205.4 L632.9 205.4 L635.9 206 L638.8 207.1 L641.6 208.8 L644.3 211 L647 213.6 L649.5 216.4 L652.1 219.4 L654.6 222.5 L657.2 225.4 L659.7 228.1 L662.4 230.5 L665.1 232.5 L667.9 233.9 L670.8 234.8 L673.9 235.1 L677 234.9 L680.3 234.2 L683.6 233 L687.1 231.5 L690.6 229.8 L694.1 228 L697.6 226.2 L701.1 224.5 L704.6 223.2 L708 222.2 L711.2 221.7 L714.4 221.8 L717.4 222.4 L720.3 223.6 L723.1 225.3 L725.8 227.5 L728.3 230.2 L730.8 233.1 L733.3 236.2 L735.7 239.4 L738.1 242.5 L740.6 245.4 L743.1 248 L745.7 250.2 L748.5 251.9 L751.4 253 L754.4 253.6 L757.6 253.6 L760.9 253.2 L764.3 252.2 L767.8 250.9 L771.4 249.4 L775 247.7 L778.6 246 L782.2 244.5 L785.7 243.2 L789.2 242.2 L792.5 241.8 L795.7 241.8 L798.8 242.4 L801.7 243.5 L804.4 245.2 L807.1 247.4 L809.6 250 L812 253 L814.4 256.1 L816.8 259.4 L819.1 262.6 L821.5 265.6 L824 268.3 L826.6 270.7 L829.3 272.5 L832.2 273.9 L835.2 274.7 L838.3 274.9 L841.6 274.6 L845 273.8 L848.6 272.6 L852.2 271.2 L855.8 269.6 L859.5 268"/><line class="sv-thin" x1="70" y1="322" x2="59.7" y2="283.3"/><polygon class="sv-dot" points="57.1,273.7 63.8,282.2 55.6,284.4"/><line class="sv-thin" x1="134" y1="305.3" x2="124.3" y2="266.5"/><polygon class="sv-dot" points="121.8,256.8 128.3,265.5 120.2,267.6"/><line class="sv-thin" x1="198" y1="290.2" x2="189.4" y2="251.1"/><polygon class="sv-dot" points="187.2,241.3 193.5,250.2 185.3,252"/><line class="sv-thin" x1="262" y1="277.4" x2="255" y2="238"/><polygon class="sv-dot" points="253.3,228.2 259.2,237.3 250.9,238.7"/><line class="sv-thin" x1="326" y1="267.8" x2="321.1" y2="228"/><polygon class="sv-dot" points="319.9,218.1 325.3,227.5 317,228.6"/><line class="sv-thin" x1="390" y1="261.8" x2="387.6" y2="221.9"/><polygon class="sv-dot" points="387,211.9 391.8,221.7 383.4,222.2"/><line class="sv-thin" x1="454" y1="260" x2="454.2" y2="220"/><polygon class="sv-dot" points="454.2,210 458.4,220 450,220"/><line class="sv-thin" x1="518" y1="262.4" x2="520.8" y2="222.5"/><polygon class="sv-dot" points="521.4,212.5 524.9,222.7 516.6,222.2"/><line class="sv-thin" x1="582" y1="268.8" x2="587.2" y2="229.1"/><polygon class="sv-dot" points="588.4,219.2 591.3,229.6 583,228.6"/><line class="sv-thin" x1="646" y1="278.8" x2="653.2" y2="239.5"/><polygon class="sv-dot" points="655,229.6 657.3,240.2 649.1,238.7"/><line class="sv-thin" x1="710" y1="292" x2="718.8" y2="252.9"/><polygon class="sv-dot" points="721,243.2 722.9,253.8 714.7,252"/><line class="sv-thin" x1="774" y1="307.4" x2="783.8" y2="268.6"/><polygon class="sv-dot" points="786.3,258.9 787.9,269.6 779.8,267.5"/><line class="sv-thin" x1="838" y1="324.1" x2="848.3" y2="285.5"/><polygon class="sv-dot" points="850.9,275.8 852.4,286.5 844.3,284.4"/><line class="sv-acc2" x1="57.2" y1="254" x2="47" y2="217.4"/><polygon class="sv-acc2f" points="44.3,207.8 51,216.3 42.9,218.5"/><line class="sv-acc2" x1="82.3" y1="259.7" x2="97.9" y2="225.1"/><polygon class="sv-acc2f" points="102,216 101.7,226.8 94.1,223.4"/><line class="sv-acc2" x1="106.7" y1="263.4" x2="90.5" y2="229"/><polygon class="sv-acc2f" points="86.3,220 94.3,227.2 86.7,230.8"/><line class="sv-acc2" x1="125.1" y1="243.9" x2="95.3" y2="220.4"/><polygon class="sv-acc2f" points="87.4,214.2 97.9,217.1 92.7,223.7"/><line class="sv-acc2" x1="145.6" y1="232.3" x2="150" y2="194.5"/><polygon class="sv-acc2f" points="151.2,184.6 154.2,195 145.9,194"/><line class="sv-acc2" x1="171.4" y1="242.4" x2="185.1" y2="206.9"/><polygon class="sv-acc2f" points="188.7,197.6 189,208.5 181.2,205.4"/><line class="sv-acc2" x1="193.8" y1="239.7" x2="168.8" y2="211.1"/><polygon class="sv-acc2f" points="162.2,203.6 172,208.4 165.7,213.9"/><line class="sv-acc2" x1="212.3" y1="218.9" x2="187.5" y2="190.1"/><polygon class="sv-acc2f" points="181,182.5 190.7,187.3 184.3,192.8"/><line class="sv-acc2" x1="234.8" y1="215.9" x2="249.6" y2="180.9"/><polygon class="sv-acc2f" points="253.5,171.7 253.5,182.5 245.7,179.3"/><line class="sv-acc2" x1="259.7" y1="227.6" x2="267.2" y2="190.3"/><polygon class="sv-acc2f" points="269.2,180.5 271.3,191.1 263.1,189.5"/><line class="sv-acc2" x1="280.7" y1="218.4" x2="252.8" y2="192.6"/><polygon class="sv-acc2f" points="245.4,185.8 255.6,189.5 249.9,195.7"/><line class="sv-acc2" x1="300.5" y1="200.5" x2="287.7" y2="164.7"/><polygon class="sv-acc2f" points="284.3,155.3 291.7,163.3 283.7,166.1"/><line class="sv-acc2" x1="323.8" y1="206.4" x2="344.3" y2="174.4"/><polygon class="sv-acc2f" points="349.7,166 347.9,176.7 340.8,172.2"/><line class="sv-acc2" x1="347.1" y1="216.4" x2="343.4" y2="178.6"/><polygon class="sv-acc2f" points="342.4,168.7 347.5,178.2 339.2,179"/><line class="sv-acc2" x1="367.9" y1="202.4" x2="341.2" y2="175.3"/><polygon class="sv-acc2f" points="334.2,168.2 344.2,172.4 338.2,178.3"/><line class="sv-acc2" x1="389.3" y1="191.1" x2="394.4" y2="153.5"/><polygon class="sv-acc2f" points="395.8,143.6 398.6,154 390.3,152.9"/><line class="sv-acc2" x1="412.1" y1="204.4" x2="434.6" y2="173.8"/><polygon class="sv-acc2f" points="440.5,165.7 438,176.3 431.2,171.3"/><line class="sv-acc2" x1="434.2" y1="210" x2="419.6" y2="174.9"/><polygon class="sv-acc2f" points="415.8,165.6 423.5,173.3 415.7,176.5"/><line class="sv-acc2" x1="456" y1="194" x2="434.6" y2="162.6"/><polygon class="sv-acc2f" points="429,154.3 438.1,160.2 431.1,164.9"/><line class="sv-acc2" x1="478.2" y1="192" x2="497.7" y2="159.4"/><polygon class="sv-acc2f" points="502.8,150.8 501.3,161.5 494.1,157.2"/><line class="sv-acc2" x1="499.6" y1="209.4" x2="519.9" y2="177.3"/><polygon class="sv-acc2f" points="525.3,168.8 523.5,179.5 516.4,175"/><line class="sv-acc2" x1="521.5" y1="209" x2="502.1" y2="176.4"/><polygon class="sv-acc2f" points="497,167.8 505.7,174.2 498.5,178.5"/><line class="sv-acc2" x1="544.9" y1="194.9" x2="534.6" y2="158.3"/><polygon class="sv-acc2f" points="531.9,148.7 538.7,157.2 530.6,159.4"/><line class="sv-acc2" x1="566.5" y1="202.8" x2="593.2" y2="175.7"/><polygon class="sv-acc2f" points="600.2,168.6 596.2,178.7 590.2,172.8"/><line class="sv-acc2" x1="586.6" y1="220.1" x2="599" y2="184.2"/><polygon class="sv-acc2f" points="602.2,174.7 602.9,185.5 595,182.8"/><line class="sv-acc2" x1="609.8" y1="214.2" x2="590.2" y2="181.6"/><polygon class="sv-acc2f" points="585.1,173.1 593.8,179.5 586.6,183.8"/><line class="sv-acc2" x1="633.9" y1="205.5" x2="640.5" y2="168.1"/><polygon class="sv-acc2f" points="642.2,158.2 644.6,168.8 636.3,167.3"/><line class="sv-acc2" x1="653.8" y1="221.5" x2="683" y2="197.2"/><polygon class="sv-acc2f" points="690.7,190.8 685.7,200.4 680.3,193.9"/><line class="sv-acc2" x1="673.9" y1="235.1" x2="673.9" y2="197.1"/><polygon class="sv-acc2f" points="673.9,187.1 678.1,197.1 669.7,197.1"/><line class="sv-acc2" x1="698.8" y1="225.6" x2="682.6" y2="191.2"/><polygon class="sv-acc2f" points="678.3,182.2 686.4,189.4 678.8,193"/><line class="sv-acc2" x1="722.2" y1="224.7" x2="743.5" y2="193.2"/><polygon class="sv-acc2f" points="749.1,184.9 747,195.6 740,190.9"/><line class="sv-acc2" x1="740.6" y1="245.4" x2="768.6" y2="219.8"/><polygon class="sv-acc2f" points="776,213 771.4,222.9 765.8,216.7"/><line class="sv-acc2" x1="762" y1="252.9" x2="752.3" y2="216.2"/><polygon class="sv-acc2f" points="749.7,206.5 756.3,215.1 748.2,217.2"/><line class="sv-acc2" x1="788" y1="242.5" x2="779" y2="205.6"/><polygon class="sv-acc2f" points="776.6,195.9 783.1,204.6 774.9,206.6"/><line class="sv-acc2" x1="809.6" y1="250" x2="838.2" y2="225"/><polygon class="sv-acc2f" points="845.7,218.4 841,228.2 835.5,221.9"/><line class="sv-acc2" x1="827.5" y1="271.3" x2="849.5" y2="240.3"/><polygon class="sv-acc2f" points="855.3,232.2 852.9,242.8 846.1,237.9"/><path class="sv-line" d="M40 330 L43 329.2 L46 328.4 L49 327.6 L52 326.8 L55 326 L58 325.2 L61 324.4 L64 323.6 L67 322.8 L70 322 L73 321.2 L76 320.4 L79 319.6 L82 318.8 L85 318 L88 317.2 L91 316.4 L94 315.6 L97 314.8 L100 314.1 L103 313.3 L106 312.5 L109 311.7 L112 310.9 L115 310.2 L118 309.4 L121 308.6 L124 307.9 L127 307.1 L130 306.3 L133 305.6 L136 304.8 L139 304.1 L142 303.3 L145 302.6 L148 301.9 L151 301.1 L154 300.4 L157 299.7 L160 298.9 L163 298.2 L166 297.5 L169 296.8 L172 296.1 L175 295.4 L178 294.7 L181 294 L184 293.3 L187 292.6 L190 292 L193 291.3 L196 290.6 L199 289.9 L202 289.3 L205 288.6 L208 288 L211 287.4 L214 286.7 L217 286.1 L220 285.5 L223 284.8 L226 284.2 L229 283.6 L232 283 L235 282.4 L238 281.8 L241 281.3 L244 280.7 L247 280.1 L250 279.6 L253 279 L256 278.5 L259 277.9 L262 277.4 L265 276.9 L268 276.3 L271 275.8 L274 275.3 L277 274.8 L280 274.3 L283 273.8 L286 273.4 L289 272.9 L292 272.4 L295 272 L298 271.5 L301 271.1 L304 270.7 L307 270.2 L310 269.8 L313 269.4 L316 269 L319 268.6 L322 268.2 L325 267.9 L328 267.5 L331 267.1 L334 266.8 L337 266.5 L340 266.1 L343 265.8 L346 265.5 L349 265.2 L352 264.9 L355 264.6 L358 264.3 L361 264 L364 263.8 L367 263.5 L370 263.3 L373 263 L376 262.8 L379 262.6 L382 262.4 L385 262.2 L388 262 L391 261.8 L394 261.6 L397 261.4 L400 261.3 L403 261.1 L406 261 L409 260.9 L412 260.7 L415 260.6 L418 260.5 L421 260.4 L424 260.3 L427 260.3 L430 260.2 L433 260.1 L436 260.1 L439 260.1 L442 260 L445 260 L448 260 L451 260 L454 260 L457 260 L460 260.1 L463 260.1 L466 260.1 L469 260.2 L472 260.2 L475 260.3 L478 260.4 L481 260.5 L484 260.6 L487 260.7 L490 260.8 L493 260.9 L496 261.1 L499 261.2 L502 261.4 L505 261.5 L508 261.7 L511 261.9 L514 262.1 L517 262.3 L520 262.5 L523 262.7 L526 262.9 L529 263.2 L532 263.4 L535 263.7 L538 263.9 L541 264.2 L544 264.5 L547 264.8 L550 265.1 L553 265.4 L556 265.7 L559 266 L562 266.3 L565 266.7 L568 267 L571 267.4 L574 267.8 L577 268.1 L580 268.5 L583 268.9 L586 269.3 L589 269.7 L592 270.1 L595 270.5 L598 271 L601 271.4 L604 271.8 L607 272.3 L610 272.7 L613 273.2 L616 273.7 L619 274.2 L622 274.7 L625 275.2 L628 275.7 L631 276.2 L634 276.7 L637 277.2 L640 277.7 L643 278.3 L646 278.8 L649 279.4 L652 279.9 L655 280.5 L658 281.1 L661 281.7 L664 282.2 L667 282.8 L670 283.4 L673 284 L676 284.6 L679 285.3 L682 285.9 L685 286.5 L688 287.1 L691 287.8 L694 288.4 L697 289.1 L700 289.7 L703 290.4 L706 291.1 L709 291.7 L712 292.4 L715 293.1 L718 293.8 L721 294.5 L724 295.2 L727 295.9 L730 296.6 L733 297.3 L736 298 L739 298.7 L742 299.4 L745 300.1 L748 300.9 L751 301.6 L754 302.3 L757 303.1 L760 303.8 L763 304.6 L766 305.3 L769 306.1 L772 306.8 L775 307.6 L778 308.4 L781 309.1 L784 309.9 L787 310.7 L790 311.5 L793 312.2 L796 313 L799 313.8 L802 314.6 L805 315.4 L808 316.1 L811 316.9 L814 317.7 L817 318.5 L820 319.3 L823 320.1 L826 320.9 L829 321.7 L832 322.5 L835 323.3 L838 324.1 L841 324.9 L844 325.7 L847 326.5 L850 327.3 L853 328.1 L856 328.9 L859 329.7"/><text class="sv-small" x="450" y="380" text-anchor="middle">smooth surface p (below): normals change slowly</text><text class="sv-small" x="450" y="408" text-anchor="middle">rough surface p′ = p + d(u,v) n (above): normals change rapidly</text></svg>
<p><b>Derivation.</b> Let $p(u,v)$ be a parametric surface. Its partial derivatives $p_u = \partial p/\partial u$ and $p_v = \partial p/\partial v$ lie in the tangent plane, and the unit normal is $n = \dfrac{p_u \times p_v}{|p_u \times p_v|}$. Displace the surface along the normal by a small <b>bump (displacement) function</b> $d(u,v)$ with $|d| \ll 1$:</p>
$$p' = p + d(u,v)\,n$$
<p>Differentiating, $p'_u = p_u + \dfrac{\partial d}{\partial u}n + d\,n_u$ and $p'_v = p_v + \dfrac{\partial d}{\partial v}n + d\,n_v$. Because $d$ is small we drop the last terms, take the cross product and use $n \times n = 0$:</p>
$$n' = p'_u \times p'_v \approx p_u\times p_v + \frac{\partial d}{\partial u}(n \times p_v) + \frac{\partial d}{\partial v}(p_u \times n)$$
<p>The textbook and lecture slides write this (after scaling) as $n' \approx n + \frac{\partial d}{\partial u}\, n\times p_v + \frac{\partial d}{\partial v}\, n\times p_u$. Since $p_u \times n = -(n\times p_u)$, the careful expansion has a minus sign on the second term; you can check it on the plane $p = (u, v, 0)$ with height $d$, whose true normal is $(-d_u, -d_v, 1)$. The idea that matters for exams is the same either way: both correction vectors are cross products with $n$, so they lie in the <b>tangent plane</b>, and the normal is tilted by an amount proportional to the slopes $\partial d/\partial u$ and $\partial d/\partial v$. Only the slopes of $d$ are needed, never $d$ itself.</p>
<p><b>From samples.</b> In practice $d$ is a sampled height image $D = [d_{ij}]$, and the slopes are differences of neighbors: $\partial d/\partial u \approx d_{ij} - d_{i-1,j}$, $\partial d/\partial v \approx d_{ij} - d_{i,j-1}$. Height above sea level, for instance, is the displacement function for terrain.</p>
<p><b>Tangent space.</b> The perturbation is easiest to express in a local frame at each point: the unit normal $n$ (or the perturbed $m$), the <b>tangent</b> $t$ (along $p_u$), and the <b>binormal</b> $b = n \times t$. In this frame the unperturbed normal is always $(0,0,1)$, so one normal map works on any surface orientation.</p>
<svg class="diagram" viewBox="0 0 860 450" role="img" aria-label="Tangent frame t, b, n at a surface point with a perturbed normal"><path class="sv-soft" d="M53 363 L513 432 L747 297 L287 228 Z"/><text class="sv-small" x="230" y="364" text-anchor="middle">tangent plane</text><line class="sv-x" x1="400" y1="330" x2="582.2" y2="357.3"/><polygon class="sv-xf" points="600,360 581.1,364.8 583.3,349.9"/><text class="sv-small" x="610" y="388" text-anchor="start">t (tangent)</text><line class="sv-y" x1="400" y1="330" x2="514.4" y2="264"/><polygon class="sv-yf" points="530,255 518.2,270.5 510.6,257.4"/><text class="sv-small" x="542" y="251" text-anchor="start">b = n × t</text><line class="sv-z" x1="400" y1="330" x2="400" y2="138"/><polygon class="sv-zf" points="400,120 407.6,138 392.4,138"/><text class="sv-label" x="414" y="140" text-anchor="start">n</text><line class="sv-muted" x1="400" y1="120" x2="312.5" y2="83.3"/><line class="sv-acc2" x1="400" y1="330" x2="318.5" y2="100.2"/><polygon class="sv-acc2f" points="312.5,83.3 325.6,97.7 311.4,102.7"/><text class="sv-label" x="302.5" y="71.3" text-anchor="middle">n′ = n + Δ</text><circle class="sv-dot" cx="400" cy="330" r="7"/><text class="sv-label" x="386" y="360" text-anchor="end">p</text><text class="sv-small" x="640" y="70" text-anchor="middle">Δ lies in the tangent plane</text><text class="sv-small" x="640" y="98" text-anchor="middle">(dashed: from n to n′)</text></svg>
<p>The matrix $M = [\,t\;\; b\;\; n\,]^T$ converts a vector from eye (or object) coordinates to tangent coordinates by taking dot products with $t$, $b$ and $n$. It is cheaper to move the light and view vectors <i>into</i> tangent space in the vertex shader (once per vertex) than to move every normal-map normal <i>out</i> of it in the fragment shader.</p>
<p><b>Normal maps.</b> Precompute the perturbed unit normals and store them as colors. A component $n \in [-1,1]$ is encoded as $c = 255\cdot\frac{n+1}{2}$ and decoded in the shader with <code>2.0 * texel.rgb - 1.0</code> (texel values arrive in $[0,1]$). The flat normal $(0,0,1)$ becomes $(128,128,255)$, the familiar light blue of normal maps.</p>
<p><b>Why a fragment shader?</b> The normal must change <i>inside</i> each triangle, so the perturbation and the lighting are done per fragment (Week 14). Vertex lighting would only see the bumps at the vertices. This is why bump mapping cannot run in real time without programmable shaders.</p>
<p><b>Silhouettes stay smooth.</b> Bump mapping changes only normals; positions never move. The outline of a bump-mapped sphere is still a perfect circle, bumps do not cast shadows on themselves, and they do not hide each other. <b>Displacement mapping</b> really moves the vertices by $d(u,v)$ (common in ray tracing and with heavy tessellation), so its silhouettes are bumpy, at the cost of far more geometry.</p>`,
    },
    {
      id: 'blending',
      title: 'Compositing, blending and render-to-texture',
      topic: 'buffers',
      html: String.raw`<p>A fourth color component, <b>alpha</b> ($\alpha$), stores opacity: 1 is fully opaque, 0 fully transparent. <b>Blending</b> combines an incoming fragment (the <i>source</i>) with the color already in the color buffer (the <i>destination</i>) instead of overwriting it:</p>
$$C = s\,C_s + d\,C_d$$
<p>The usual "over" operator uses the source factor $s = \alpha_s$ and destination factor $d = 1 - \alpha_s$:</p>
<pre class="code" data-lang="javascript">gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);</pre>
<svg class="diagram" viewBox="0 0 1000 410" role="img" aria-label="Alpha blending examples and order dependence"><text class="sv-small" x="170" y="36" text-anchor="middle">red (α = 0.25) over blue</text><rect class="sv-zf" x="40" y="60" width="190" height="190"/><rect class="sv-xf" x="110" y="130" width="190" height="190" fill-opacity="0.25"/><rect class="sv-thin" x="110" y="130" width="190" height="190"/><text class="sv-small" x="170" y="360" text-anchor="middle">overlap = 0.25·red + 0.75·blue</text><text class="sv-small" x="170" y="388" text-anchor="middle">= (0.25, 0, 0.75)</text><text class="sv-small" x="510" y="36" text-anchor="middle">order 1: red, then blue</text><rect class="sv-thin" x="370" y="60" width="280" height="260"/><rect class="sv-xf" x="400" y="90" width="150" height="150" fill-opacity="0.5"/><rect class="sv-zf" x="470" y="150" width="150" height="150" fill-opacity="0.5"/><text class="sv-small" x="510" y="360" text-anchor="middle">draw red (α 0.5) first,</text><text class="sv-small" x="510" y="388" text-anchor="middle">then blue (α 0.5)</text><text class="sv-small" x="830" y="36" text-anchor="middle">order 2: blue, then red</text><rect class="sv-thin" x="690" y="60" width="280" height="260"/><rect class="sv-zf" x="720" y="90" width="150" height="150" fill-opacity="0.5"/><rect class="sv-xf" x="790" y="150" width="150" height="150" fill-opacity="0.5"/><text class="sv-small" x="830" y="360" text-anchor="middle">draw blue (α 0.5) first,</text><text class="sv-small" x="830" y="388" text-anchor="middle">then red (α 0.5)</text></svg>
<p><b>Order matters.</b> The blend equation is not symmetric in source and destination, so drawing the same two translucent polygons in a different order gives a different color, as the two right panels show. And the depth buffer interacts badly with translucency: if a translucent surface is drawn first and writes depth, an object behind it is then rejected and never shows through. The standard recipe:</p>
<ol><li>Draw all opaque objects first, with depth test and depth writes on.</li>
<li>Draw translucent objects afterwards, sorted back to front, with the depth test still on but <code>gl.depthMask(false)</code> so they do not write depth.</li>
<li>Restore <code>gl.depthMask(true)</code>.</li></ol>
<p><b>Antialiasing by area averaging.</b> A pixel that a thin line or polygon edge only partly covers should get a mix of colors proportional to coverage. If a black edge covers 30% of a white pixel, the pixel should be $0.3\cdot 0 + 0.7 \cdot 1 = 0.7$ gray. Storing the coverage as alpha and blending is one way to achieve that; multisampling is the hardware version. The same alpha machinery also produces fog and depth-of-field effects.</p>
<p><b>Render-to-texture.</b> Sometimes the image we need as a texture must itself be rendered: a dynamic environment map (six renders from the object's center), a shadow map (depth from the light's point of view), an image-processing pass (blur, edge detection, the diffusion example), or an off-screen color-ID image for picking. A <b>framebuffer object</b> (FBO) is an off-screen framebuffer whose color attachment is a texture:</p>
<svg class="diagram" viewBox="0 0 1000 380" role="img" aria-label="Render to texture with a framebuffer object, then use the texture in a second pass"><text class="sv-small" x="220" y="40" text-anchor="middle">Pass 1: bindFramebuffer(fbo)</text><rect class="sv-thin" x="30" y="70" width="170" height="90" rx="12"/><text class="sv-small" x="115" y="111" text-anchor="middle">scene</text><text class="sv-small" x="115" y="139" text-anchor="middle">geometry</text><line class="sv-line" x1="200" y1="115" x2="246" y2="115"/><polygon class="sv-dot" points="260,115 246,120.9 246,109.1"/><rect class="sv-soft" x="260" y="60" width="200" height="110" rx="12"/><text class="sv-small" x="360" y="123" text-anchor="middle">FBO</text><rect class="sv-soft2" x="250" y="180" width="220" height="60" rx="12"/><text class="sv-small" x="360" y="218" text-anchor="middle">color: texture</text><rect class="sv-thin" x="250" y="250" width="220" height="60" rx="12"/><text class="sv-small" x="360" y="288" text-anchor="middle">depth: renderbuffer</text><line class="sv-thin" x1="360" y1="170" x2="360" y2="180"/><line class="sv-acc2" x1="470" y1="210" x2="584" y2="210"/><polygon class="sv-acc2f" points="600,210 584,216.7 584,203.3"/><text class="sv-small" x="535" y="196" text-anchor="middle">sample</text><text class="sv-small" x="740" y="40" text-anchor="middle">Pass 2: bindFramebuffer(null)</text><rect class="sv-thin" x="600" y="160" width="180" height="100" rx="12"/><text class="sv-small" x="690" y="206" text-anchor="middle">object uses</text><text class="sv-small" x="690" y="234" text-anchor="middle">the texture</text><line class="sv-line" x1="780" y1="210" x2="826" y2="210"/><polygon class="sv-dot" points="840,210 826,215.9 826,204.1"/><rect class="sv-soft" x="840" y="160" width="130" height="100" rx="12"/><text class="sv-small" x="905" y="218" text-anchor="middle">canvas</text><text class="sv-small" x="500" y="350" text-anchor="middle">uses: dynamic environment maps, shadows, picking, image processing</text></svg>
<pre class="code" data-lang="javascript">var fbo = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, targetTex, 0);
var rb = gl.createRenderbuffer();
gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, 512, 512);
gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
// ... draw pass 1 (set gl.viewport(0, 0, 512, 512)) ...
gl.bindFramebuffer(gl.FRAMEBUFFER, null);   // back to the canvas for pass 2</pre>
<p>Check <code>gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE</code> after setup. A texture cannot be sampled while it is the current render target (a feedback loop), so iterative image processing such as diffusion uses two textures and swaps them each frame (<b>ping-ponging</b>). In the classic diffusion shader each fragment averages its four neighbors, offset by one texel, $d = 1/\text{texSize}$:</p>
<pre class="code" data-lang="glsl">#version 300 es
precision mediump float;
in vec2 vTexCoord;            // interpolated by the rasterizer: in, not uniform
uniform sampler2D uImage;     // samplers are always uniform
out vec4 fColor;
void main() {
  float d = 1.0 / 1024.0;     // one texel of a 1024 x 1024 texture
  fColor = ( texture(uImage, vTexCoord + vec2( d, 0.0))
           + texture(uImage, vTexCoord + vec2(-d, 0.0))
           + texture(uImage, vTexCoord + vec2(0.0,  d))
           + texture(uImage, vTexCoord + vec2(0.0, -d)) ) / 4.0;
}</pre>`,
    },
  ],
  definitions: [
    {
      term: 'Buffer',
      def: 'A block of memory of n × m elements, each k bits deep; inherently discrete in space and in precision.',
    },
    {
      term: 'Framebuffer',
      def: 'The set of buffers the GPU renders into: front and back color buffers, depth buffer, and often a stencil buffer.',
    },
    {
      term: 'Bitplane',
      def: 'One bit at every position of a buffer; a buffer of depth k has k bitplanes.',
    },
    {
      term: 'Texel',
      def: 'One element of a texture array (texture element), named to distinguish it from a screen pixel.',
    },
    {
      term: 'Texture coordinates (s, t)',
      def: 'Floating-point coordinates over [0, 1] that locate a point in the texture regardless of its size in texels.',
    },
    {
      term: 'Inverse mapping',
      def: 'Going from a screen point or object point back to the texture coordinates that should color it, which is what per-fragment rendering needs.',
    },
    {
      term: 'Two-step mapping',
      def: 'Mapping a texture first to a simple intermediate surface (cylinder, sphere, box) and then from that surface to the object.',
    },
    {
      term: 'Texture object',
      def: 'A GPU object holding a texture image and its parameters (wrap, filters, mipmaps), created with gl.createTexture and selected with gl.bindTexture.',
    },
    {
      term: 'Sampler',
      def: 'A uniform shader variable (sampler2D, samplerCube, sampler3D) that gives access to a texture unit and returns filtered samples with texture().',
    },
    {
      term: 'Texture unit',
      def: 'A numbered slot (gl.TEXTURE0, gl.TEXTURE1, ...) to which a texture is bound; a sampler is set to the unit number with gl.uniform1i.',
    },
    {
      term: 'Magnification',
      def: 'One texel covers several pixels (surface close to the camera).',
    },
    {
      term: 'Minification',
      def: 'Several texels fall inside one pixel (surface far away or at a grazing angle); the main source of texture aliasing.',
    },
    {
      term: 'Point sampling (NEAREST)',
      def: 'Using the single texel nearest the sample point; fastest and most prone to aliasing.',
    },
    {
      term: 'Linear filtering (LINEAR)',
      def: 'Weighted average of the four nearest texels (bilinear); smoother values.',
    },
    {
      term: 'Mipmap',
      def: 'A pyramid of pre-filtered texture copies, each half the size of the previous, used to reduce minification aliasing.',
    },
    {
      term: 'Trilinear filtering',
      def: 'LINEAR_MIPMAP_LINEAR: bilinear filtering in the two nearest mipmap levels, then a linear blend between them.',
    },
    {
      term: 'Moiré pattern',
      def: 'A false, wavy pattern produced when a regular pattern is sampled at a rate that cannot represent it (aliasing).',
    },
    {
      term: 'Cube map',
      def: 'Six square images forming the faces of a cube, sampled with a 3D direction through a samplerCube.',
    },
    {
      term: 'Bump (displacement) function d(u, v)',
      def: 'A small height field whose partial derivatives tell how much to tilt the surface normal.',
    },
    {
      term: 'Tangent space',
      def: 'A local frame at each surface point made of tangent t, binormal b = n × t and normal n, in which the unperturbed normal is (0, 0, 1).',
    },
    {
      term: 'Normal map',
      def: 'A texture storing perturbed unit normals as colors, c = 255(n + 1)/2 per component.',
    },
    {
      term: 'Alpha blending',
      def: 'Combining source and destination colors, usually C = α_s C_s + (1 − α_s) C_d, enabled with gl.enable(gl.BLEND).',
    },
    {
      term: 'Framebuffer object (FBO)',
      def: 'An off-screen framebuffer whose attachments can be textures, used for render-to-texture.',
    },
  ],
  math: [
    {
      title: 'Texel lookup (point sampling)',
      tex: String.raw`(i, j) = \big(\min(\lfloor sW \rfloor, W-1),\; \min(\lfloor tH \rfloor, H-1)\big)`,
      explain: 'Scale s by the width W and t by the height H, then take the integer part. Byte offset in an RGBA Uint8Array: 4(jW + i).',
    },
    {
      title: 'Wrap modes',
      tex: String.raw`\text{REPEAT: } s-\lfloor s\rfloor \qquad \text{MIRRORED: } \begin{cases} f & \lfloor s\rfloor \text{ even} \\ 1-f & \lfloor s\rfloor \text{ odd}\end{cases} \qquad \text{CLAMP: } \min(\max(s,0),1)`,
      explain: 'f is the fractional part of s. Clamp-to-edge in practice clamps to the centers of the border texels, so it returns the edge texel.',
    },
    {
      title: 'Bilinear filtering',
      tex: String.raw`T = (1-\alpha)(1-\beta)T_{ij} + \alpha(1-\beta)T_{i+1,j} + (1-\alpha)\beta T_{i,j+1} + \alpha\beta T_{i+1,j+1}`,
      explain: 'i, j and the fractions α, β come from u = sW − 0.5 and v = tH − 0.5. The weights sum to 1.',
    },
    {
      title: 'Mipmap levels and memory',
      tex: String.raw`L = \lfloor \log_2 \max(W,H) \rfloor + 1, \qquad \sum_{k\ge 0} 4^{-k} = \tfrac{4}{3}`,
      explain: 'L counts level 0 through 1 × 1. A full chain adds one third to the memory of the base texture. Level used ≈ log2 of texels per pixel.',
    },
    {
      title: 'Cylinder (intermediate surface)',
      tex: String.raw`x = r\cos 2\pi u,\; y = r\sin 2\pi u,\; z = v\,h,\quad s=u,\; t=v`,
      explain: 'u goes around, v goes up. The textbook prints z = v/h; the curved side unrolls flat, so there is no shape distortion.',
    },
    {
      title: 'Sphere (intermediate surface)',
      tex: String.raw`x = r\cos 2\pi u,\; y = r\sin 2\pi u\cos 2\pi v,\; z = r\sin 2\pi u \sin 2\pi v`,
      explain: 'Satisfies x² + y² + z² = r². Distortion is worst at the poles (x = ±r).',
    },
    {
      title: 'Reflection vector (GLSL reflect)',
      tex: String.raw`R = I - 2(N\cdot I)N`,
      explain: 'I points from the eye to the surface (eye-space position), N is the unit normal. Same as r = 2(l·n)n − l with I = −l.',
    },
    {
      title: 'Perturbed normal',
      tex: String.raw`p' = p + d\,n, \qquad n' \approx n + \frac{\partial d}{\partial u}(n\times p_v) + \frac{\partial d}{\partial v}(n \times p_u)`,
      explain: 'Textbook form. Both correction terms lie in the tangent plane; a careful expansion gives the second term as (p_u × n), i.e. the opposite sign.',
    },
    {
      title: 'Normal map encoding',
      tex: String.raw`c = 255\cdot\frac{n+1}{2}, \qquad n = 2\,\frac{c}{255} - 1`,
      explain: 'Maps [−1, 1] to [0, 255]. In the shader, texture() already returns c/255, so n = 2.0*texel.rgb − 1.0.',
    },
    {
      title: 'Alpha blending (over)',
      tex: String.raw`C = \alpha_s C_s + (1-\alpha_s) C_d`,
      explain: 'gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA). Not symmetric, so drawing order matters.',
    },
  ],
  examples: [
    {
      id: 'ex-texel',
      title: 'From (s, t) to a texel and a byte offset',
      topic: 'texture',
      problem: String.raw`The textbook's $64\times64$ RGBA checkerboard has $8\times8$ squares (each 8 texels wide), white where the square indices have different parity. With <code>gl.NEAREST</code>, which texel does $(s,t) = (0.40, 0.83)$ hit, where is it in the <code>Uint8Array</code>, and what color is it?`,
      steps: [
        String.raw`Scale by the size: $sW = 0.40\cdot 64 = 25.6$ and $tH = 0.83 \cdot 64 = 53.12$.`,
        String.raw`Nearest texel: column $i = \lfloor 25.6\rfloor = 25$, row $j = \lfloor 53.12 \rfloor = 53$.`,
        String.raw`Byte offset of that texel: $4(jW + i) = 4(53\cdot 64 + 25) = 4\cdot 3417 = 13668$; bytes 13668 to 13671 hold R, G, B, A.`,
        String.raw`Checker square: column square $\lfloor 25/8\rfloor = 3$, row square $\lfloor 53/8 \rfloor = 6$. Parities differ (3 odd, 6 even), so $c = 255$: white.`,
        String.raw`Cross-check with the procedural shader formula: $\lfloor 8\cdot0.40\rfloor + \lfloor 8\cdot 0.83\rfloor = 3 + 6 = 9$, and $9 \bmod 2 = 1$: white again.`,
      ],
      answer: 'Texel (column 25, row 53), byte offset 13668, white (255, 255, 255, 255).',
    },
    {
      id: 'ex-wrap',
      title: 'Wrap modes at s = 1.3 and s = −0.2',
      topic: 'texture',
      problem: 'Find the effective texture coordinate for $s = 1.3$ and for $s = -0.2$ under <code>REPEAT</code>, <code>MIRRORED_REPEAT</code> and <code>CLAMP_TO_EDGE</code>.',
      steps: [
        String.raw`REPEAT keeps the fractional part: $1.3 - \lfloor 1.3\rfloor = 0.3$; $-0.2 - \lfloor -0.2 \rfloor = -0.2 - (-1) = 0.8$.`,
        String.raw`MIRRORED_REPEAT: for $1.3$, $\lfloor 1.3\rfloor = 1$ is odd, so use $1 - 0.3 = 0.7$. For $-0.2$, $\lfloor -0.2\rfloor = -1$ is odd and the fractional part is 0.8, so use $1 - 0.8 = 0.2$ (the mirror image of $0.2$ across $s = 0$).`,
        String.raw`CLAMP_TO_EDGE: $1.3$ clamps to the right edge (the last column of texels, effectively $s = 1$); $-0.2$ clamps to the left edge (the first column, effectively $s = 0$).`,
      ],
      answer: '$s=1.3$: 0.3 (repeat), 0.7 (mirrored), 1.0 edge (clamp). $s=-0.2$: 0.8, 0.2, 0.0 edge.',
    },
    {
      id: 'ex-bilinear',
      title: 'Bilinear filtering of four texels',
      topic: 'texture',
      problem: String.raw`A $4\times4$ grayscale texture has $T_{1,2} = 40$, $T_{2,2} = 200$, $T_{1,3} = 80$, $T_{2,3} = 120$ (column, row). Sample at $(s,t) = (0.4375, 0.75)$ with <code>gl.LINEAR</code>, and compare with <code>gl.NEAREST</code>.`,
      steps: [
        'Shift to texel-center coordinates: $u = sW - 0.5 = 1.75 - 0.5 = 1.25$, $v = tH - 0.5 = 3.0 - 0.5 = 2.5$.',
        String.raw`Lower-left texel $i = 1$, $j = 2$; fractions $\alpha = 0.25$, $\beta = 0.5$.`,
        'Interpolate along row 2: $40 + 0.25(200-40) = 80$. Along row 3: $80 + 0.25(120 - 80) = 90$.',
        String.raw`Interpolate between rows: $80 + 0.5(90 - 80) = 85$. Same with weights: $0.375\cdot40 + 0.125\cdot200 + 0.375\cdot80 + 0.125\cdot120 = 15+25+30+15 = 85$.`,
        String.raw`NEAREST instead: texel $(\lfloor 1.75\rfloor, \lfloor 3.0\rfloor) = (1, 3)$, value 80.`,
      ],
      answer: 'LINEAR gives 85; NEAREST gives 80.',
    },
    {
      id: 'ex-mipmap',
      title: 'Mipmap levels, memory and level choice',
      topic: 'texture',
      problem: String.raw`A $1024\times1024$ RGBA8 texture is mipmapped. (a) How many levels? (b) How much memory with and without mipmaps? (c) The textured square covers 128 pixels across on screen; which level is used? (d) How many levels does a $512\times128$ texture have?`,
      steps: [
        String.raw`(a) $\log_2 1024 = 10$, so levels 0 through 10: $1024, 512, \dots, 2, 1$, which is 11 levels.`,
        String.raw`(b) Level 0: $1024\cdot1024\cdot 4 = 4{,}194{,}304$ bytes (4 MiB). The whole chain multiplies this by $1 + \frac14 + \frac1{16} + \dots + \frac1{4^{10}} \approx \frac43$: exactly $5{,}592{,}404$ bytes, about one third more.`,
        String.raw`(c) 1024 texels across 128 pixels is $\rho = 8$ texels per pixel, so $\lambda = \log_2 8 = 3$: level 3, which is $128 \times 128$, one texel per pixel.`,
        String.raw`(d) Use the larger side: $\lfloor\log_2 512\rfloor + 1 = 10$ levels ($512{\times}128, 256{\times}64, \dots, 4{\times}1, 2{\times}1, 1{\times}1$); once a side reaches 1 it stays 1.`,
      ],
      answer: '11 levels; about 4.0 MiB → 5.33 MiB (exactly 5,592,404 bytes); level 3; 10 levels.',
    },
    {
      id: 'ex-cubeface',
      title: 'Reflection vector and cube-map face',
      topic: 'envmap',
      problem: String.raw`In eye coordinates, a view direction $I = (0.6, 0, -0.8)$ hits a mirror surface with unit normal $N = (0, 0.6, 0.8)$. Compute $R$ = <code>reflect(I, N)</code> and the cube-map face it samples. Then find the face and in-face coordinates for the textbook direction $(0.3, 0.4, -0.5)$.`,
      steps: [
        String.raw`$N\cdot I = 0\cdot0.6 + 0.6\cdot 0 + 0.8\cdot(-0.8) = -0.64$.`,
        String.raw`$R = I - 2(N\cdot I)N = (0.6, 0, -0.8) + 1.28\,(0, 0.6, 0.8) = (0.6,\; 0.768,\; 0.224)$.`,
        String.raw`Largest magnitude: $|0.768|$ in $y$, positive, so the $+Y$ face. (Check $|R| = 1$: $0.36 + 0.590 + 0.050 = 1.000$, as expected for a reflection of a unit vector.)`,
        String.raw`For $(0.3, 0.4, -0.5)$ the largest magnitude is $|{-0.5}|$, so the $-Z$ face. For that face the specification uses $s_c = -x$, $t_c = -y$, $m_a = 0.5$, giving $s = \frac12(\frac{-0.3}{0.5}+1) = 0.2$ and $t = \frac12(\frac{-0.4}{0.5} + 1) = 0.1$.`,
      ],
      answer: '$R = (0.6, 0.768, 0.224)$ → $+Y$ face. $(0.3, 0.4, -0.5)$ → $-Z$ face at about $(0.2, 0.1)$ in that face.',
    },
    {
      id: 'ex-normalmap',
      title: 'Encoding and decoding a normal map texel',
      topic: 'bump',
      problem: String.raw`A tangent-space normal $n = (0.6, 0, 0.8)$ is stored in an 8-bit normal map. What RGB is stored, what does the shader decode, and how does the diffuse term change for a light straight above, $L = (0,0,1)$?`,
      steps: [
        String.raw`Encode each component: $255(0.6+1)/2 = 204$, $255(0+1)/2 = 127.5 \to 128$, $255(0.8+1)/2 = 229.5 \to 230$. Stored RGB = $(204, 128, 230)$.`,
        'The sampler returns $c/255 = (0.8000, 0.5020, 0.9020)$; decode with $2c - 1$: $(0.600, 0.004, 0.804)$.',
        String.raw`Rounding changed the length slightly ($\approx 1.003$), so normalize: $(0.598, 0.004, 0.801)$.`,
        String.raw`Diffuse factor $\max(n\cdot L, 0) = 0.801$, compared with $1.0$ for the flat normal $(0,0,1)$, i.e. $(128,128,255)$. This fragment is about 20% darker: it looks tilted toward $+t$.`,
      ],
      answer: 'Stored (204, 128, 230); decoded and normalized ≈ (0.598, 0.004, 0.801); diffuse 0.80 instead of 1.0.',
    },
    {
      id: 'ex-blend',
      title: 'Blending red over blue, and why order matters',
      topic: 'buffers',
      problem: String.raw`With <code>gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)</code>, a red fragment $(1,0,0)$ with $\alpha = 0.25$ is drawn over a blue pixel $(0,0,1)$. Find the result. Then draw red ($\alpha=0.5$) and blue ($\alpha=0.5$) over white in both orders.`,
      steps: [
        String.raw`$C = \alpha_s C_s + (1-\alpha_s)C_d = 0.25(1,0,0) + 0.75(0,0,1) = (0.25, 0, 0.75)$: a blue-violet, mostly blue.`,
        String.raw`Alpha channel with the same factors (destination alpha 1): $0.25\cdot0.25 + 0.75\cdot 1 = 0.8125$. Use <code>gl.blendFuncSeparate</code> if you want alpha handled differently.`,
        'Red then blue over white: after red $0.5(1,0,0) + 0.5(1,1,1) = (1, 0.5, 0.5)$; after blue $0.5(0,0,1) + 0.5(1,0.5,0.5) = (0.5, 0.25, 0.75)$.',
        'Blue then red: after blue $(0.5, 0.5, 1)$; after red $0.5(1,0,0) + 0.5(0.5,0.5,1) = (0.75, 0.25, 0.5)$.',
      ],
      answer: '$(0.25, 0, 0.75)$. The two orders give $(0.5, 0.25, 0.75)$ and $(0.75, 0.25, 0.5)$: different, so translucent objects must be sorted.',
    },
    {
      id: 'ex-cylinder',
      title: 'Cylinder mapping forward and inverse',
      topic: 'texture',
      problem: String.raw`An intermediate cylinder has $r = 1$, $h = 2$ (using $z = v\,h$). (a) Where does texture point $(s,t) = (0.125, 0.5)$ land? (b) An object point $(-1, 1, 0.5)$ is projected outward from the cylinder's axis onto the cylinder. What $(s,t)$ does it get?`,
      steps: [
        String.raw`(a) $u = s = 0.125$ so the angle is $2\pi(0.125) = \pi/4$; $v = t = 0.5$.`,
        String.raw`$x = \cos(\pi/4) \approx 0.707$, $y = \sin(\pi/4) \approx 0.707$, $z = 0.5\cdot 2 = 1$. Point $(0.707, 0.707, 1)$.`,
        String.raw`(b) Inverse: the angle around the axis is $\operatorname{atan2}(y, x) = \operatorname{atan2}(1, -1) = 3\pi/4$, so $s = \frac{3\pi/4}{2\pi} = 0.375$.`,
        String.raw`Height: $t = z/h = 0.5/2 = 0.25$. Moving radially outward keeps the angle and the height, so the cylinder point is $(\cos 135°, \sin 135°, 0.5)$, with the same $(s,t)$.`,
      ],
      answer: '(a) $(0.707, 0.707, 1)$. (b) $(s,t) = (0.375, 0.25)$.',
    },
  ],
  code: [
    {
      title: 'Complete texture setup in JavaScript',
      lang: 'javascript',
      code: String.raw`// texture coordinates: one vec2 per vertex, like colors
var tBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, tBuffer);
gl.bufferData(gl.ARRAY_BUFFER, flatten(texCoords), gl.STATIC_DRAW);
var aTexCoord = gl.getAttribLocation(program, "aTexCoord");
gl.vertexAttribPointer(aTexCoord, 2, gl.FLOAT, false, 0, 0);
gl.enableVertexAttribArray(aTexCoord);

function configureTexture(image) {
  var texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.uniform1i(gl.getUniformLocation(program, "uTextureMap"), 0);
}

var image = new Image();
image.onload = function () { configureTexture(image); render(); };
image.src = "crate.png";`,
      explain: String.raw`The first block sends texture coordinates exactly like any other attribute (2 floats per vertex). configureTexture creates a texture object, makes unit 0 active and binds the texture there, flips rows so the photo is not upside down, uploads the decoded image (6-argument form takes the size from the image), builds the mipmap pyramid, chooses trilinear minification and bilinear magnification, sets repeat wrapping, and tells the sampler uTextureMap to read unit 0 (the integer 0). The image is used only inside onload, after the browser has decoded it.`,
    },
    {
      title: 'Vertex and fragment shaders for a textured, colored cube (GLSL ES 3.00)',
      lang: 'glsl',
      code: String.raw`#version 300 es
in vec4 aPosition;
in vec4 aColor;
in vec2 aTexCoord;
out vec4 vColor;
out vec2 vTexCoord;
uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;
void main() {
  vColor = aColor;
  vTexCoord = aTexCoord;            // passed on, interpolated by the rasterizer
  gl_Position = uProjectionMatrix * uModelViewMatrix * aPosition;
}

#version 300 es
precision mediump float;
in vec4 vColor;
in vec2 vTexCoord;
uniform sampler2D uTextureMap;      // samplers are uniforms
out vec4 fColor;
void main() {
  fColor = vColor * texture(uTextureMap, vTexCoord);   // modulate
}`,
      explain: String.raw`Vertex shader: texture coordinates arrive as an attribute (in vec2) and leave as out vec2; the shader never sees the image. Fragment shader: a precision statement is required for floats; vTexCoord arrives interpolated (in); the sampler2D uniform is the link to texture unit 0; texture() returns the filtered, wrapped sample, which is multiplied channel by channel by the vertex color. Replace the last line with fColor = texture(uTextureMap, vTexCoord); for a pure decal.`,
    },
    {
      title: 'Cube environment map: setup and shaders',
      lang: 'javascript',
      code: String.raw`var cubeMap = gl.createTexture();
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_CUBE_MAP, cubeMap);
var faces = [gl.TEXTURE_CUBE_MAP_POSITIVE_X, gl.TEXTURE_CUBE_MAP_NEGATIVE_X,
             gl.TEXTURE_CUBE_MAP_POSITIVE_Y, gl.TEXTURE_CUBE_MAP_NEGATIVE_Y,
             gl.TEXTURE_CUBE_MAP_POSITIVE_Z, gl.TEXTURE_CUBE_MAP_NEGATIVE_Z];
for (var i = 0; i < 6; ++i)
  gl.texImage2D(faces[i], 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, faceColor[i]);
gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
gl.uniform1i(gl.getUniformLocation(program, "uTexMap"), 0);

// vertex shader (GLSL ES 3.00)
//   in vec4 aPosition;  in vec4 aNormal;  out vec3 R;
//   uniform mat4 uModelViewMatrix;  uniform mat4 uProjectionMatrix;  uniform mat3 uNormalMatrix;
//   void main() {
//     vec3 eyePos = (uModelViewMatrix * aPosition).xyz;
//     vec3 N = normalize(uNormalMatrix * aNormal.xyz);
//     R = reflect(eyePos, N);
//     gl_Position = uProjectionMatrix * uModelViewMatrix * aPosition;
//   }
// fragment shader
//   precision mediump float;  in vec3 R;  uniform samplerCube uTexMap;  out vec4 fColor;
//   void main() { fColor = texture(uTexMap, R); }`,
      explain: String.raw`As in the textbook reflection-map example, each face is a single texel of one color (faceColor[i] is a 4-byte Uint8Array), uploaded with one texImage2D call per face target. The vertex shader computes the eye-space position (the vector from the eye at the origin to the vertex), the eye-space normal through the normal matrix, and R = reflect(I, N); R is interpolated by the rasterizer. The fragment shader samples the samplerCube with that direction; the face is chosen by the largest-magnitude component of R.`,
    },
    {
      title: 'Bump-map fragment shader with a normal map',
      lang: 'glsl',
      code: String.raw`#version 300 es
precision mediump float;
in vec3 L;                 // light vector in tangent space (from the vertex shader)
in vec2 vTexCoord;
uniform sampler2D uNormalMap;
uniform vec4 uDiffuseProduct;
out vec4 fColor;
void main() {
  vec4 texel = texture(uNormalMap, vTexCoord);
  vec3 N = normalize(2.0 * texel.rgb - 1.0);    // [0,1] colors back to [-1,1]
  vec3 LL = normalize(L);
  float Kd = max(dot(N, LL), 0.0);
  fColor = vec4(Kd * uDiffuseProduct.rgb, 1.0);
}`,
      explain: String.raw`The vertex shader has already expressed the light vector in tangent space using dot products with t, b = cross(n, t) and n, so L and the stored normals live in the same frame. Per fragment, the shader reads the stored normal, decodes it from color to vector, renormalizes both vectors (interpolation and 8-bit rounding shorten them), and evaluates the diffuse term. Because this runs per fragment, the shading varies inside each triangle and follows the light as it moves.`,
    },
    {
      title: 'Translucency: opaque first, then sorted translucent objects',
      lang: 'javascript',
      code: String.raw`gl.enable(gl.DEPTH_TEST);
gl.disable(gl.BLEND);
drawOpaqueObjects();

gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
gl.depthMask(false);                 // test against depth, but do not write it
translucent.sort(function (a, b) { return a.eyeZ - b.eyeZ; });   // farthest (most negative z) first
translucent.forEach(drawObject);
gl.depthMask(true);`,
      explain: String.raw`Opaque geometry fills the depth buffer normally. Translucent geometry is then blended with the over operator; the depth test still hides translucent pieces behind opaque ones, but depthMask(false) keeps translucent surfaces from blocking each other. Sorting back to front (eye-space z is negative in front of the camera, so the most negative is farthest) makes the order-dependent blend come out right.`,
    },
  ],
  mistakes: [
    {
      wrong: 'The pixel pipeline merges with the geometry pipeline at the framebuffer (or at the vertex processor).',
      right: String.raw`On this course's quizzes the answer is the rasterizer: texture coordinates are interpolated there and texels are applied to the fragments it produces. Texture images never pass through the vertex shader.`,
    },
    {
      wrong: 'Minification means one texel covers many pixels.',
      right: String.raw`That is magnification. Minification is many texels per pixel, which causes aliasing and is fixed with mipmaps. (The textbook paragraph swaps the words; trust the definition.)`,
    },
    {
      wrong: 'gl.uniform1i(samplerLoc, gl.TEXTURE0) connects the sampler to unit 0.',
      right: 'Pass the unit number, 0. gl.TEXTURE0 is a large enum constant used only with gl.activeTexture.',
    },
    {
      wrong: 'A sampler can be declared in, out or uniform.',
      right: 'Samplers are always uniform. Texture coordinates are the interpolated in variable.',
    },
    {
      wrong: 'Setting TEXTURE_MAG_FILTER to LINEAR_MIPMAP_LINEAR improves close-up textures.',
      right: 'Mipmaps only help minification; MAG_FILTER accepts only NEAREST or LINEAR.',
    },
    {
      wrong: 'My texture is black, so the image must be broken.',
      right: 'Usually the default MIN_FILTER (NEAREST_MIPMAP_LINEAR) is in effect without mipmaps, making the texture incomplete, or texImage2D ran before image.onload.',
    },
    {
      wrong: 'Bump mapping makes the silhouette bumpy.',
      right: 'Only normals change, so silhouettes stay smooth. Displacement mapping moves geometry and changes the outline.',
    },
    {
      wrong: 'Bump mapping can be done per vertex in the vertex shader.',
      right: 'The normal must vary inside each triangle, so the perturbation and lighting are done in the fragment shader.',
    },
    {
      wrong: 'A cube map face is chosen by the first component of the direction, or by its length.',
      right: 'It is the component with the largest magnitude, together with its sign; the length is irrelevant.',
    },
    {
      wrong: 'Translucent objects can be drawn in any order with the depth test as usual.',
      right: 'Blending depends on order. Draw opaque first, then translucent back to front with gl.depthMask(false).',
    },
  ],
  practice: [
    {
      q: String.raw`The following two statements are ___ and ___, respectively.<br>(I) A color buffer with 24 bits per pixel can display $2^{24}$ different colors.<br>(II) Every buffer in the framebuffer must use the same number of bits per pixel.`,
      opts: ['TT', 'TF', 'FT', 'FF'],
      a: 1,
      topic: 'buffers',
      solution: String.raw`(I) is true: 24 bits give $2^{24} = 16{,}777{,}216$ combinations. (II) is false: each constituent buffer has its own depth $k$, for example 32-bit color, 24-bit depth and 8-bit stencil. TT would require identical depths; FT and FF wrongly reject the simple counting in (I).`,
    },
    {
      q: String.raw`A $512\times256$ texture uses <code>gl.NEAREST</code>. Which texel (column, row) is sampled at $(s,t) = (0.5, 0.25)$?`,
      opts: ['(128, 128)', '(255, 63)', '(256, 64)', '(64, 256)'],
      a: 2,
      topic: 'texture',
      solution: String.raw`Column $\lfloor 0.5\cdot512\rfloor = 256$, row $\lfloor 0.25 \cdot 256\rfloor = 64$. (255, 63) comes from subtracting 1 by mistake; (64, 256) swaps the axes; (128, 128) multiplies both by the wrong size.`,
    },
    {
      q: 'A textured floor looks blocky when the camera is very close to it. Which call makes the texture values smoother in that situation?',
      opts: [
        'gl.generateMipmap(gl.TEXTURE_2D)',
        'gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR_MIPMAP_LINEAR)',
        'gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)',
        'gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)',
      ],
      a: 3,
      topic: 'texture',
      solution: String.raw`Close up means magnification, and bilinear filtering (a weighted average of four texels) set with texParameteri and gl.LINEAR smooths it. Mipmaps only help minification, and MAG_FILTER does not accept a mipmap mode, so the first two options do nothing useful here (the second is an error). Flipping Y only fixes upside-down images.`,
    },
    {
      q: 'With <code>gl.REPEAT</code>, a fragment has $s = -0.25$; with <code>gl.MIRRORED_REPEAT</code>, another has $s = 2.7$. Which effective coordinates are used?',
      opts: ['0.75 and 0.7', '0.25 and 0.3', '0.75 and 0.3', '0.0 and 1.0'],
      a: 0,
      topic: 'texture',
      solution: String.raw`REPEAT: $-0.25 - \lfloor -0.25\rfloor = -0.25 + 1 = 0.75$. MIRRORED: $\lfloor 2.7\rfloor = 2$ is even, so no flip: 0.7. The answer 0.3 would apply only if the integer part were odd; 0.0 and 1.0 are clamping results.`,
    },
    {
      q: String.raw`How many mipmap levels (including level 0) does a $2048\times512$ texture have, and roughly how much memory does the full chain add?`,
      opts: ['10 levels, +50%', '12 levels, +33%', '11 levels, +25%', '12 levels, +100%'],
      a: 1,
      topic: 'texture',
      solution: String.raw`Use the larger side: $\log_2 2048 = 11$, plus level 0 gives 12 levels (the short side bottoms out at 1 and stays there). Each level has a quarter of the texels, so the chain adds about $1/4 + 1/16 + \dots = 1/3$. +25% counts only level 1; +100% would be halving texel counts instead of quartering.`,
    },
    {
      q: String.raw`How many errors does this GLSL ES 3.00 "averaging" fragment shader contain?<pre class="code" data-lang="glsl">#version 300 es
precision mediump float;
varying vec2 vTexCoord;
uniform sampler2D uImage;
out vec4 fColor;
void main() {
  float d = 1.0 / 512.0;   // texture is 512 x 512
  vec4 sum = texture(uImage, vTexCoord + vec2(d, 0.0))
           + texture(uImage, vTexCoord - vec2(d, 0.0))
           + texture(uImage, vTexCoord + vec2(0.0, d))
           + texture(uImage, vTexCoord - vec2(0.0, d));
  fColor = sum / 4;
}</pre>`,
      opts: ['0', '1', '2', '3'],
      a: 2,
      topic: 'texture',
      solution: String.raw`Two errors. <code>varying</code> is GLSL ES 1.00 syntax; in a 300 es shader the interpolated input must be <code>in vec2 vTexCoord;</code>. And <code>sum / 4</code> divides a vec4 by an int, which GLSL ES 3.00 does not convert implicitly; write <code>4.0</code>. The sampler is correctly a uniform, the precision line is present, <code>d = 1/512</code> is exactly one texel, and <code>texture()</code> is the correct 3.00 function.`,
    },
    {
      q: String.raw`A texture has been placed on a sphere that surrounds a coffee mug. For each point on the mug, the renderer travels along the <i>mug's</i> surface normal until it meets the sphere and uses the texel found there. Which second-step method is this?`,
      opts: [
        'Normals from the intermediate surface',
        'Normals from the object surface',
        'Rays from the center of the object',
        'Linear (s, t) to (u, v) mapping',
      ],
      a: 1,
      topic: 'texture',
      solution: String.raw`The rays start on the object (the mug) and follow the object's normals outward: method (b). Method (a) would start on the sphere and follow the sphere's normals inward; method (c) uses lines from the mug's center. A linear map is a one-step parametric technique, not a second step.`,
    },
    {
      q: 'A reflection vector $R = (-0.62, 0.35, -0.58)$ is used to sample a cube map. Which face is used?',
      opts: ['+X', '−X', '−Z', '+Y'],
      a: 1,
      topic: 'envmap',
      solution: String.raw`Compare magnitudes: $0.62 > 0.58 > 0.35$. The largest is the $x$ component and it is negative, so $-X$. $-Z$ is the tempting choice because $-0.58$ is close, but it is smaller in magnitude; $+X$ ignores the sign.`,
    },
    {
      q: 'A normal-map texel stores RGB $(64, 191, 223)$. After decoding with $n = 2c/255 - 1$ and normalizing, the tangent-space normal tilts toward:',
      opts: ['+t and +b', '+t and −b', 'straight along n (no tilt)', '−t and +b'],
      a: 3,
      topic: 'bump',
      solution: String.raw`Decoding gives about $(-0.498, 0.498, 0.749)$, normalized $(-0.48, 0.48, 0.73)$: negative tangent component, positive binormal component, still mostly along $n$. No tilt would be $(128, 128, 255)$. Forgetting the "minus 1" makes every component look positive, which leads to "+t and +b".`,
    },
    {
      q: String.raw`With <code>gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)</code>, a green fragment $(0,1,0)$ with $\alpha = 0.4$ is drawn over a white pixel. The resulting RGB is:`,
      opts: ['(0.4, 1.0, 0.4)', '(0.6, 1.0, 0.6)', '(0.0, 0.4, 0.0)', '(0.6, 0.4, 0.6)'],
      a: 1,
      topic: 'buffers',
      solution: String.raw`$0.4(0,1,0) + 0.6(1,1,1) = (0.6, 1.0, 0.6)$. $(0.4, 1, 0.4)$ swaps the weights; $(0, 0.4, 0)$ forgets the destination term; $(0.6, 0.4, 0.6)$ weights green by alpha but forgets to add white's green.`,
    },
    {
      q: String.raw`A rendered teapot shows a sharp, distorted picture of the surrounding room that slides across its surface as the teapot turns, while its outline stays perfectly smooth. The teapot never reflects its own spout. Which technique was most likely used?`,
      opts: ['Bump mapping', 'Mipmapping', 'Environment (reflection) mapping', 'Procedural checkerboard texture'],
      a: 2,
      topic: 'envmap',
      solution: String.raw`A picture of the surroundings that changes with orientation is an environment map looked up with the reflection vector, and missing self-reflection is one of its known limitations. Bump mapping changes shading relief, not mirrored scenery; mipmapping is a filtering method; a checkerboard does not depend on the surroundings.`,
    },
    {
      q: String.raw`The following two statements are ___ and ___, respectively.<br>(I) Bump mapping changes the silhouette of an object, because the perturbed normals move the surface.<br>(II) A normal-map texel of (128, 128, 255) represents the unperturbed normal (0, 0, 1) in tangent space.`,
      opts: ['TT', 'TF', 'FT', 'FF'],
      a: 2,
      topic: 'bump',
      solution: String.raw`(I) is false: only normals change, positions do not, so the outline stays smooth (that is the difference from displacement mapping). (II) is true: $2(128/255) - 1 \approx 0$ and $2(255/255) - 1 = 1$.`,
    },
  ],
  takeaways: [
    'Buffers are discrete grids n × m × k; precision comes from depth k (32-bit RGBA = 8 bits per channel).',
    'Texture, bump and environment mapping all alter fragment shading using a stored map, keep geometry simple, and can alias.',
    'Course key: the pixel pipeline merges with the geometry pipeline at the rasterizer.',
    'Rendering needs the inverse map (fragment to texel); two-step mapping uses a cylinder, sphere or box plus one of three second-step methods.',
    'WebGL recipe: createTexture, bindTexture, texImage2D, texParameteri, activeTexture, uniform1i(unit), and texture(sampler, coord) in the fragment shader.',
    'Wrap modes decide s outside [0, 1]; NEAREST is fast and aliased, LINEAR averages four texels, and mipmaps (about one third extra memory) fix minification.',
    String.raw`Cube maps: six faces, samplerCube, R = reflect(I, N), face = largest-magnitude component; the environment is assumed far away and self-reflection is impossible.`,
    String.raw`Bump mapping tilts normals by the slopes of d(u, v) within the tangent plane, works in tangent space with normal maps, runs per fragment, and leaves silhouettes smooth.`,
    'Blending C = αC_s + (1 − α)C_d is order dependent: opaque first, translucent back to front with depthMask(false). FBOs let a render become a texture.',
  ],
  refs: [
    { label: 'Textbook §7.1-7.2, Buffers and digital images' },
    {
      label: 'Textbook §7.3-7.4, Mapping methods and two-dimensional texture mapping',
    },
    {
      label: 'Textbook §7.5, Texture mapping in WebGL (objects, samplers, sampling, multitexturing)',
    },
    {
      label: 'Textbook §7.6-7.7, Environment maps and the reflection map example',
    },
    { label: 'Textbook §7.8, Bump mapping (lecture slides, Week 14)' },
    { label: 'Week 10, Week 11 and Week 14 quizzes; Practice Exam 2' },
  ],
});
