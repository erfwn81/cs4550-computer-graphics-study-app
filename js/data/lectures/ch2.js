window.LECTURES = window.LECTURES || [];
window.LECTURES.push({
  id: 'ch2', num: 2, title: 'Graphics Programming', weeks: 'Weeks 2-4', exam: 'midterm',
  topics: ['webgl', 'shaders', 'primitives', 'buffers', 'pipeline'],
  summary: 'Your first complete WebGL 2 program: the Sierpinski gasket, the WebGL API, primitives, color, the default view, buffers and the two GLSL shaders.',
  objectives: [
    'After this lecture you can explain the random and the recursive algorithms for the Sierpinski gasket and why the GPU version stores all points in a buffer first.',
    'After this lecture you can name the seven categories of graphics API functions and say which ones WebGL leaves to the browser or to transformations.',
    'After this lecture you can write the full data path from a JavaScript array to a vertex shader input: createBuffer, bindBuffer, bufferData, getAttribLocation, vertexAttribPointer, enableVertexAttribArray, drawArrays.',
    'After this lecture you can count the points, segments and triangles produced by each of the seven WebGL drawing modes for any number of vertices.',
    'After this lecture you can state when a polygon is simple, convex and flat, and explain why WebGL only fills triangles.',
    'After this lecture you can work with RGB, RGBA and indexed color numerically and choose between a per-vertex color attribute and a uniform.',
    'After this lecture you can describe the default orthographic view volume, map between window pixels and normalized device coordinates, and use gl.viewport to avoid distortion.',
    'After this lecture you can write a GLSL ES 3.00 vertex and fragment shader pair and turn on hidden-surface removal for the 3D gasket.',
  ],
  prereqs: [
    { text: 'The graphics pipeline and the synthetic camera (Chapter 1)', link: '#/lectures/ch1' },
    { text: 'Framebuffer, pixels and rasterization (Chapter 1)', link: '#/lectures/ch1' },
  ],
  intro: String.raw`<p>Chapter 1 described what a graphics system is. Chapter 2 is where you actually <b>program</b> one. The whole chapter is built around a single small example, the <b>Sierpinski gasket</b>: a triangle full of smaller and smaller holes. It is a good first program because it is easy to generate (a few lines of JavaScript), it looks interesting, and it forces you to meet every piece of a real WebGL application along the way.</p>
<p>To draw even one dot with WebGL you must answer several questions. Where does the drawing appear on the page? (An HTML <code>canvas</code>.) How does the GPU get the dots? (A <b>buffer</b> that you fill from JavaScript.) What does the GPU do with each dot? (A <b>vertex shader</b> positions it and a <b>fragment shader</b> colors it, both written in GLSL.) What part of space is visible? (By default, the cube from $-1$ to $1$ on every axis.) This chapter answers each question in turn and then puts the answers together into one complete program.</p>
<p>Along the way you will learn the vocabulary the rest of the course uses: primitives and attributes, the pipeline as a state machine, coordinate systems from object space to window pixels, triangle strips and fans, RGB and indexed color, viewports and aspect ratio, and the <code>in</code> / <code>out</code> / <code>uniform</code> qualifiers. Many quiz and exam questions in the first half of the course test exactly these ideas, often by showing a few lines of code and asking what they do. If you can read and explain the gasket program line by line by the end of this lecture, you are in good shape for the midterm material on WebGL.</p>`,
  sections: [
    {
      id: 'gasket', title: 'The Sierpinski gasket and three ways to organize a graphics program', topic: 'webgl',
      html: String.raw`<p>Start with three points that are not on one line, say $v_0=(-1,-1)$, $v_1=(0,1)$ and $v_2=(1,-1)$. They form a triangle. The <b>random (chaos game) algorithm</b> is:</p>
<ol><li>Pick any starting point $p$ inside the triangle.</li><li>Pick one of the three vertices at random.</li><li>Compute $q$, the point halfway between $p$ and that vertex.</li><li>Display $q$.</li><li>Set $p = q$ and go back to step 2.</li></ol>
<svg class="diagram" viewBox="0 0 520 490"><polygon class="sv-line" points="60,370 260,40 460,370"/>
<line class="sv-muted" x1="230" y1="270" x2="460" y2="370"/><line class="sv-muted" x1="345" y1="320" x2="260" y2="40"/>
<circle class="sv-dot" cx="60" cy="370" r="7"/><circle class="sv-dot" cx="260" cy="40" r="7"/><circle class="sv-dot" cx="460" cy="370" r="7"/>
<circle class="sv-accf" cx="230" cy="270" r="9"/><circle class="sv-acc2f" cx="345" cy="320" r="9"/><circle class="sv-acc2f" cx="302.5" cy="180" r="9"/>
<text class="sv-label" x="20" y="405">v0 (−1,−1)</text><text class="sv-label" x="280" y="40">v1 (0,1)</text><text class="sv-label" x="370" y="405">v2 (1,−1)</text>
<text class="sv-label" x="150" y="262">p0</text><text class="sv-label" x="352" y="300">p1</text><text class="sv-label" x="252" y="188">p2</text>
<text class="sv-small" x="20" y="448">p1 = midpoint(p0, v2)</text><text class="sv-small" x="20" y="478">p2 = midpoint(p1, v1)</text></svg>
<p>You might expect a random cloud of dots. Instead, after a few thousand points a very regular picture appears: the triangle with a missing middle triangle, and each of the three remaining corner triangles also missing its middle, and so on at every scale. This is the gasket. The randomness only decides the order in which points appear, not the final shape.</p>
<p>Why does a midpoint stay inside? A triangle is <b>convex</b>: the segment between any two of its points stays inside it. The current point and the chosen vertex are both in the triangle, so their midpoint is too. That is why no point is ever clipped away.</p>
<h4>Three program structures</h4>
<p>The textbook uses the gasket to compare three ways to organize the code. This comparison is a favorite quiz topic.</p>
<ul>
<li><b>Immediate mode.</b> Compute a point, send it to the display at once, forget it. Nothing is stored, so to redraw (for example after the window is resized) you must recompute everything. Each point is a separate small transfer from the CPU to the graphics hardware, which is slow.</li>
<li><b>Retained mode.</b> Compute all points first, store them in an array, then display the whole array with one call. Redisplay only needs the stored array, but every redisplay still sends all the data from the CPU again.</li>
<li><b>Retained mode with the data on the GPU</b> (what modern WebGL does). Compute the points, send the array <i>once</i> to a buffer that lives in GPU memory, then ask the GPU to draw what it already has. An animation only changes a few small values (like an angle) each frame; the big vertex array never crosses the CPU-GPU bus again.</li>
</ul>
<div class="callout">Key idea: in WebGL the application's job is to <b>send data to the GPU</b>, and the <b>GPU does the rendering</b>. Retained mode is much faster than immediate mode and drastically reduces traffic on the CPU-GPU bus.</div>
<div class="callout warn">Pitfall: "immediate mode is more advanced than retained mode" is false. Immediate mode is the older style (old OpenGL <code>glBegin/glEnd</code>).</div>`,
    },
    {
      id: 'programming-2d', title: 'Programming two-dimensional applications', topic: 'buffers',
      html: String.raw`<p>The course treats 2D graphics as a <b>special case of 3D</b>. A point in the plane is simply a 3D point with $z=0$: $(x, y)$ and $(x, y, 0)$ describe the same location. WebGL stores every position internally as a four-component vector $(x, y, z, w)$, so whether you send 2, 3 or 4 numbers per vertex, the hardware works the same way. If you send only $(x, y)$, the missing components are filled in as $z=0$ and $w=1$.</p>
<p>The textbook separates two words that sound alike. A <b>vertex</b> is an object that has attributes, one of which is its position. A <b>point</b> is a location in space (and also the simplest primitive). The same vertices can describe very different things: two vertices can be two points or a line segment; three can be three points, a triangle, or two connected segments. So you must always say both <i>which vertices</i> and <i>how to interpret them</i>, and that second part is the first argument of <code>gl.drawArrays</code>.</p>
<h4>Representing points in JavaScript</h4>
<p>The textbook's <code>MV.js</code> library defines <code>vec2</code>, <code>vec3</code> and <code>vec4</code> to match the GLSL types, plus functions such as <code>add</code>, <code>mult</code> and <code>mix</code> (JavaScript has no operator overloading, so you cannot write <code>a + b</code> for vectors). <code>mix(a, b, 0.5)</code> is the midpoint of $a$ and $b$.</p>
<p>A JavaScript array is an <i>object</i> with a <code>length</code> property and methods such as <code>push</code>. The GPU wants something much simpler: a packed block of 32-bit IEEE floats. Two ways bridge the gap:</p>
<ul><li>a <b>typed array</b>, e.g. <code>new Float32Array([x, y])</code>, which already is a packed block of floats; or</li>
<li>the MV.js function <b>flatten</b>, which turns an array of <code>vec2</code>/<code>vec3</code>/<code>vec4</code> (or a matrix) into a <code>Float32Array</code> just before sending it.</li></ul>
<p>Here is the core of the random gasket in the style of the textbook (no WebGL calls yet):</p>
<pre class="code" data-lang="javascript">const numPositions = 5000;
var vertices = [vec2(-1, -1), vec2(0, 1), vec2(1, -1)];
var u = mix(vertices[0], vertices[1], 0.5);   // midpoint of one side
var v = mix(vertices[0], vertices[2], 0.5);   // midpoint of another side
var p = mix(u, v, 0.5);                       // a point inside the triangle
var positions = [p];
for (var i = 0; i &lt; numPositions - 1; ++i) {
  var j = Math.floor(Math.random() * 3);      // 0, 1 or 2
  p = mix(positions[i], vertices[j], 0.5);
  positions.push(p);                          // append to the end
}</pre>
<p>Notice the loop runs <code>numPositions - 1</code> times because the first point was pushed before the loop. <code>Math.random()</code> returns a number in $[0,1)$; times 3 and rounded down it gives a random index 0, 1 or 2. <code>push</code> <b>appends</b> to the end of the array (a Practice Exam 1 question asks exactly this).</p>
<p><b>Size check.</b> 5000 positions of type <code>vec2</code> become $5000 \times 2 = 10\,000$ floats after flattening. Each float is 4 bytes, so the buffer holds $40\,000$ bytes. With <code>vec3</code> the same points would take $60\,000$ bytes, with a $z$ that is always 0.</p>`,
    },
    {
      id: 'api', title: 'The WebGL API: function categories and the state machine', topic: 'webgl',
      html: String.raw`<p>Think of the graphics system as a <b>black box</b>: its inputs are function calls from your program (plus input-device measurements), and its output is the picture. Every graphics API has to offer roughly the same kinds of functions. The textbook sorts them into seven categories:</p>
<table><tr><th>Category</th><th>What it does</th><th>In WebGL</th></tr>
<tr><td>Primitive</td><td>the <i>what</i>: points, line segments, triangles</td><td><code>gl.drawArrays</code>, <code>gl.drawElements</code> with a mode such as <code>gl.TRIANGLES</code></td></tr>
<tr><td>Attribute</td><td>the <i>how</i>: color, point size, line width, normals, texture coordinates</td><td>vertex attributes in buffers, uniforms, <code>gl_PointSize</code>, <code>gl.lineWidth</code></td></tr>
<tr><td>Viewing</td><td>describe the camera</td><td><b>none built in</b>: views are made with transformations (MV.js <code>lookAt</code>, <code>ortho</code>, <code>perspective</code>)</td></tr>
<tr><td>Transformation</td><td>rotate, translate, scale objects</td><td>matrices built in JavaScript and applied in the shaders</td></tr>
<tr><td>Input</td><td>keyboard, mouse, tablet</td><td><b>none built in</b>: the browser provides events</td></tr>
<tr><td>Control</td><td>talk to the window system, initialize, handle errors</td><td>getting the context, <code>initShaders</code>, <code>gl.viewport</code>, <code>gl.enable</code></td></tr>
<tr><td>Query</td><td>ask about the implementation or state</td><td><code>gl.getParameter</code>, <code>gl.getError</code>, <code>gl.getAttribLocation</code></td></tr></table>
<p>The two "none built in" entries are worth remembering. OpenGL and WebGL concentrate on <i>rendering</i>. Input comes from HTML events; viewing is done by multiplying vertices by matrices.</p>
<h4>The pipeline as a state machine</h4>
<p>A second way to look at the API: the graphics system is a <b>state machine</b>. Some functions make primitives flow through the pipeline (in WebGL, essentially <code>drawArrays</code> and <code>drawElements</code>). All the others <b>change state</b>: the clear color, the viewport, which buffer is bound, which program is in use, whether depth testing is on. State is <b>persistent</b>: once you set the clear color it stays the same until you set it again. This explains many bugs. If you forget that a different buffer is still bound, the next <code>bufferData</code> goes into the wrong buffer.</p>
<p>Old OpenGL kept dozens of built-in state variables (current color, current normal, several matrices). Modern OpenGL and WebGL removed most of them; your application defines its own state (uniforms, buffers) and passes it to shaders. This is why the Week 3 quiz says WebGL leans toward a <b>data-flow</b> model rather than the classic state-based model.</p>
<h4>OpenGL versus WebGL</h4>
<p>Desktop OpenGL is a C library plus glue libraries for each window system, and programs must be recompiled per platform. WebGL 2.0 is OpenGL ES 3.0 exposed to JavaScript inside an HTML canvas. The same HTML and JavaScript run in any modern browser with no recompiling. All functions and constants are members of a <b>WebGL context</b> object, conventionally named <code>gl</code>: <code>gl.bindBuffer</code>, <code>gl.TRIANGLES</code>, <code>gl.FLOAT</code>. Neither API is object oriented, so a single operation often has many typed variants, e.g. <code>gl.uniform1f</code> (one float), <code>gl.uniform3fv</code> (array of three floats), <code>gl.uniformMatrix4fv</code> (a 4x4 matrix).</p>`,
    },
    {
      id: 'pipeline', title: 'The rendering pipeline seen from a WebGL program', topic: 'pipeline',
      html: String.raw`<p>When you call <code>gl.drawArrays</code>, the vertices in the bound buffers go through a fixed sequence of stages:</p>
<svg class="diagram" viewBox="0 0 1400 230"><rect class="sv-line" x="10" y="40" width="190" height="110" rx="14"/><text class="sv-label" x="105" y="88" text-anchor="middle">Application</text><text class="sv-small" x="105" y="120" text-anchor="middle">(JS on CPU)</text><line class="sv-line" x1="202" y1="95" x2="226" y2="95"/><polygon class="sv-dot" points="238,95 222,86 222,104"/><rect class="sv-soft" x="240" y="40" width="190" height="110" rx="14"/><text class="sv-label" x="335" y="88" text-anchor="middle">Vertex</text><text class="sv-small" x="335" y="120" text-anchor="middle">shader</text><line class="sv-line" x1="432" y1="95" x2="456" y2="95"/><polygon class="sv-dot" points="468,95 452,86 452,104"/><rect class="sv-line" x="470" y="40" width="190" height="110" rx="14"/><text class="sv-label" x="565" y="88" text-anchor="middle">Primitive</text><text class="sv-small" x="565" y="120" text-anchor="middle">assembly + clip</text><line class="sv-line" x1="662" y1="95" x2="686" y2="95"/><polygon class="sv-dot" points="698,95 682,86 682,104"/><rect class="sv-line" x="700" y="40" width="190" height="110" rx="14"/><text class="sv-label" x="795" y="88" text-anchor="middle">Rasterizer</text><text class="sv-small" x="795" y="120" text-anchor="middle">(fixed)</text><line class="sv-line" x1="892" y1="95" x2="916" y2="95"/><polygon class="sv-dot" points="928,95 912,86 912,104"/><rect class="sv-soft" x="930" y="40" width="190" height="110" rx="14"/><text class="sv-label" x="1025" y="88" text-anchor="middle">Fragment</text><text class="sv-small" x="1025" y="120" text-anchor="middle">shader</text><line class="sv-line" x1="1122" y1="95" x2="1146" y2="95"/><polygon class="sv-dot" points="1158,95 1142,86 1142,104"/><rect class="sv-line" x="1160" y="40" width="190" height="110" rx="14"/><text class="sv-label" x="1255" y="88" text-anchor="middle">Frame-</text><text class="sv-small" x="1255" y="120" text-anchor="middle">buffer</text><rect class="sv-soft" x="420" y="182" width="40" height="28" rx="6"/><text class="sv-small" x="472" y="204">programmable (GLSL shaders)</text><rect class="sv-line" x="830" y="182" width="40" height="28" rx="6"/><text class="sv-small" x="882" y="204">fixed function</text></svg>
<ol>
<li><b>Vertex shader</b> (programmable): runs once per vertex. Its minimum job is to write the vertex position, in clip coordinates, to the built-in variable <code>gl_Position</code>.</li>
<li><b>Primitive assembly and clipping</b> (fixed): groups the processed vertices into points, lines or triangles according to the draw mode, and clips away whatever lies outside the view volume.</li>
<li><b>Rasterizer</b> (fixed): finds which pixels each primitive covers and produces a <b>fragment</b> (a potential pixel) for each. Values written by the vertex shader into <code>out</code> variables are <b>interpolated</b> across the primitive here.</li>
<li><b>Fragment shader</b> (programmable): runs once per fragment and outputs its color (or discards it).</li>
<li>Per-fragment tests such as the depth test, then the <b>framebuffer</b>.</li>
</ol>
<div class="callout">Order to memorize: <b>vertex shader, primitive assembly and clipping, rasterizer, fragment shader</b>. Only the two shaders are programmable in this course. This ordering question appears on the Week 4 quiz, Exam 1 and Practice Exam 2.</div>
<p>A fragment carries a location in the framebuffer, a color and a depth (plus any other interpolated values). Whether it becomes a pixel depends on the tests that follow. There are <b>no default shaders</b> in WebGL: a program that draws anything must supply both a vertex and a fragment shader.</p>`,
    },
    {
      id: 'coordinates', title: 'Coordinate systems: from object space to window pixels', topic: 'viewing',
      html: String.raw`<p>Early graphics systems made you give every position in screen units. Modern systems are <b>device independent</b>: you describe objects in whatever units suit the problem (meters, light-years, microns), and the system maps them to pixels for you. The coordinates you choose are called <b>object</b> (or world, or application) coordinates; the pixel positions at the end are <b>window</b> (or screen, or device) coordinates.</p>
<svg class="diagram" viewBox="0 0 1400 210"><rect class="sv-line" x="10" y="70" width="170" height="100" rx="14"/><text class="sv-label" x="95" y="112" text-anchor="middle">Object</text><text class="sv-small" x="95" y="146" text-anchor="middle">(model)</text><line class="sv-acc" x1="182" y1="120" x2="236" y2="120"/><polygon class="sv-accf" points="248,120 232,111 232,129"/><text class="sv-small" x="215" y="52" text-anchor="middle">model</text><rect class="sv-line" x="250" y="70" width="170" height="100" rx="14"/><text class="sv-label" x="335" y="128" text-anchor="middle">World</text><line class="sv-acc" x1="422" y1="120" x2="476" y2="120"/><polygon class="sv-accf" points="488,120 472,111 472,129"/><text class="sv-small" x="455" y="52" text-anchor="middle">view</text><rect class="sv-line" x="490" y="70" width="170" height="100" rx="14"/><text class="sv-label" x="575" y="112" text-anchor="middle">Camera</text><text class="sv-small" x="575" y="146" text-anchor="middle">(eye)</text><line class="sv-acc" x1="662" y1="120" x2="716" y2="120"/><polygon class="sv-accf" points="728,120 712,111 712,129"/><text class="sv-small" x="695" y="52" text-anchor="middle">projection</text><rect class="sv-soft" x="730" y="70" width="170" height="100" rx="14"/><text class="sv-label" x="815" y="112" text-anchor="middle">Clip</text><text class="sv-small" x="815" y="146" text-anchor="middle">(x,y,z,w)</text><line class="sv-acc" x1="902" y1="120" x2="956" y2="120"/><polygon class="sv-accf" points="968,120 952,111 952,129"/><text class="sv-small" x="935" y="52" text-anchor="middle">divide by w</text><rect class="sv-line" x="970" y="70" width="170" height="100" rx="14"/><text class="sv-label" x="1055" y="112" text-anchor="middle">NDC</text><text class="sv-small" x="1055" y="146" text-anchor="middle">cube [−1,1]³</text><line class="sv-acc" x1="1142" y1="120" x2="1196" y2="120"/><polygon class="sv-accf" points="1208,120 1192,111 1192,129"/><text class="sv-small" x="1175" y="52" text-anchor="middle">viewport</text><rect class="sv-line" x="1210" y="70" width="170" height="100" rx="14"/><text class="sv-label" x="1295" y="112" text-anchor="middle">Window</text><text class="sv-small" x="1295" y="146" text-anchor="middle">(pixels)</text><text class="sv-small" x="10" y="202">gasket: vertices are given directly in clip coordinates, so the vertex shader just copies them</text></svg>
<p>In between, the pipeline uses several intermediate systems, which Chapters 4 and 5 develop fully. In order: object (model) coordinates, world coordinates, camera (eye) coordinates, <b>clip coordinates</b> (what the vertex shader outputs in <code>gl_Position</code>), <b>normalized device coordinates</b> (NDC, after dividing $x, y, z$ by $w$), and finally window coordinates (after the viewport mapping). The real Exam 1 asked for exactly this order.</p>
<p>For the gasket we chose our numbers so that object coordinates <i>are</i> clip coordinates: every vertex already lies in the cube from $(-1,-1,-1)$ to $(1,1,1)$, and $w=1$. So the vertex shader just copies the position through. Anything outside that cube would be clipped.</p>
<h4>Window to NDC and back</h4>
<p>Two different "window" conventions exist. The browser (and mouse events) measure pixels from the <b>top-left</b> corner with $y$ pointing down. WebGL's window coordinates are measured from the <b>bottom-left</b> with $y$ up. For a canvas of width $w$ and height $h$, a mouse position $(x_m, y_m)$ maps to NDC by</p>
$$x_{ndc} = \frac{2x_m}{w} - 1, \qquad y_{ndc} = 1 - \frac{2y_m}{h}.$$
<svg class="diagram" viewBox="0 0 820 420"><rect class="sv-line" x="40" y="50" width="300" height="300"/>
<line class="sv-x" x1="40" y1="50" x2="130" y2="50"/><polygon class="sv-xf" points="140,50 124,41 124,59"/><line class="sv-y" x1="40" y1="50" x2="40" y2="140"/><polygon class="sv-yf" points="40,150 31,134 49,134"/>
<text class="sv-small" x="150" y="40">x</text><text class="sv-small" x="12" y="170">y</text><text class="sv-small" x="40" y="35">(0,0)</text><text class="sv-small" x="250" y="380">(512,512)</text>
<line class="sv-muted" x1="40" y1="265" x2="115" y2="265"/><line class="sv-muted" x1="115" y1="50" x2="115" y2="265"/><circle class="sv-acc2f" cx="115" cy="265" r="9"/><text class="sv-small" x="128" y="260">(128, 384)</text>
<text class="sv-label" x="60" y="410">canvas / mouse pixels</text>
<rect class="sv-line" x="480" y="50" width="300" height="300"/><line class="sv-grid" x1="630" y1="50" x2="630" y2="350"/><line class="sv-grid" x1="480" y1="200" x2="780" y2="200"/>
<line class="sv-x" x1="630" y1="200" x2="720" y2="200"/><polygon class="sv-xf" points="730,200 714,191 714,209"/><line class="sv-y" x1="630" y1="200" x2="630" y2="110"/><polygon class="sv-yf" points="630,100 621,116 639,116"/>
<text class="sv-small" x="736" y="192">x</text><text class="sv-small" x="640" y="108">y</text><text class="sv-small" x="440" y="380">(−1,−1)</text><text class="sv-small" x="730" y="40">(1,1)</text>
<circle class="sv-acc2f" cx="555" cy="275" r="9"/><text class="sv-small" x="568" y="270">(−0.5, −0.5)</text>
<text class="sv-label" x="560" y="410">NDC</text>
<line class="sv-acc" x1="350" y1="200" x2="455" y2="200"/><polygon class="sv-accf" points="470,200 452,190 452,210"/></svg>
<p>Example: on a $512 \times 512$ canvas, a click at $(128, 384)$ gives $x_{ndc} = 256/512 - 1 = -0.5$ and $y_{ndc} = 1 - 768/512 = -0.5$. A point in the lower-left quarter of the canvas lands in the lower-left quarter of NDC, as it should. You will use this formula in Chapter 3 to place points where the user clicks.</p>`,
    },
    {
      id: 'primitives', title: 'Primitives: points, lines and the three triangle modes', topic: 'primitives',
      html: String.raw`<p>Modern GPUs are optimized for very few primitive types, so WebGL supports only <b>points, line segments and triangles</b>. Everything else (circles, spheres, curves, text) is built from those. You choose the interpretation with the first argument of <code>gl.drawArrays(mode, first, count)</code>.</p>
<svg class="diagram" viewBox="0 0 1040 270"><g transform="translate(0,0)"><circle class="sv-dot" cx="40" cy="115" r="6"/><text class="sv-small" x="6" y="123">0</text><circle class="sv-dot" cx="80" cy="45.7" r="6"/><text class="sv-small" x="54" y="35.7">1</text><circle class="sv-dot" cx="160" cy="45.7" r="6"/><text class="sv-small" x="168" y="35.7">2</text><circle class="sv-dot" cx="200" cy="115" r="6"/><text class="sv-small" x="212" y="123">3</text><circle class="sv-dot" cx="160" cy="184.3" r="6"/><text class="sv-small" x="168" y="210.3">4</text><circle class="sv-dot" cx="80" cy="184.3" r="6"/><text class="sv-small" x="54" y="210.3">5</text><text class="sv-label" x="120" y="250" text-anchor="middle">POINTS</text></g><g transform="translate(260,0)"><line class="sv-acc" x1="40" y1="115" x2="80" y2="45.7"/><line class="sv-acc" x1="160" y1="45.7" x2="200" y2="115"/><line class="sv-acc" x1="160" y1="184.3" x2="80" y2="184.3"/><circle class="sv-dot" cx="40" cy="115" r="6"/><text class="sv-small" x="6" y="123">0</text><circle class="sv-dot" cx="80" cy="45.7" r="6"/><text class="sv-small" x="54" y="35.7">1</text><circle class="sv-dot" cx="160" cy="45.7" r="6"/><text class="sv-small" x="168" y="35.7">2</text><circle class="sv-dot" cx="200" cy="115" r="6"/><text class="sv-small" x="212" y="123">3</text><circle class="sv-dot" cx="160" cy="184.3" r="6"/><text class="sv-small" x="168" y="210.3">4</text><circle class="sv-dot" cx="80" cy="184.3" r="6"/><text class="sv-small" x="54" y="210.3">5</text><text class="sv-label" x="120" y="250" text-anchor="middle">LINES</text></g><g transform="translate(520,0)"><line class="sv-acc" x1="40" y1="115" x2="80" y2="45.7"/><line class="sv-acc" x1="80" y1="45.7" x2="160" y2="45.7"/><line class="sv-acc" x1="160" y1="45.7" x2="200" y2="115"/><line class="sv-acc" x1="200" y1="115" x2="160" y2="184.3"/><line class="sv-acc" x1="160" y1="184.3" x2="80" y2="184.3"/><circle class="sv-dot" cx="40" cy="115" r="6"/><text class="sv-small" x="6" y="123">0</text><circle class="sv-dot" cx="80" cy="45.7" r="6"/><text class="sv-small" x="54" y="35.7">1</text><circle class="sv-dot" cx="160" cy="45.7" r="6"/><text class="sv-small" x="168" y="35.7">2</text><circle class="sv-dot" cx="200" cy="115" r="6"/><text class="sv-small" x="212" y="123">3</text><circle class="sv-dot" cx="160" cy="184.3" r="6"/><text class="sv-small" x="168" y="210.3">4</text><circle class="sv-dot" cx="80" cy="184.3" r="6"/><text class="sv-small" x="54" y="210.3">5</text><text class="sv-label" x="120" y="250" text-anchor="middle">LINE_STRIP</text></g><g transform="translate(780,0)"><line class="sv-acc" x1="40" y1="115" x2="80" y2="45.7"/><line class="sv-acc" x1="80" y1="45.7" x2="160" y2="45.7"/><line class="sv-acc" x1="160" y1="45.7" x2="200" y2="115"/><line class="sv-acc" x1="200" y1="115" x2="160" y2="184.3"/><line class="sv-acc" x1="160" y1="184.3" x2="80" y2="184.3"/><line class="sv-acc" x1="80" y1="184.3" x2="40" y2="115"/><circle class="sv-dot" cx="40" cy="115" r="6"/><text class="sv-small" x="6" y="123">0</text><circle class="sv-dot" cx="80" cy="45.7" r="6"/><text class="sv-small" x="54" y="35.7">1</text><circle class="sv-dot" cx="160" cy="45.7" r="6"/><text class="sv-small" x="168" y="35.7">2</text><circle class="sv-dot" cx="200" cy="115" r="6"/><text class="sv-small" x="212" y="123">3</text><circle class="sv-dot" cx="160" cy="184.3" r="6"/><text class="sv-small" x="168" y="210.3">4</text><circle class="sv-dot" cx="80" cy="184.3" r="6"/><text class="sv-small" x="54" y="210.3">5</text><text class="sv-label" x="120" y="250" text-anchor="middle">LINE_LOOP</text></g></svg>
<ul>
<li><code>gl.POINTS</code>: each vertex is a separate point. Its size in pixels is set by writing <code>gl_PointSize</code> in the vertex shader.</li>
<li><code>gl.LINES</code>: vertices are taken in pairs, (0,1), (2,3), ... Each pair is an independent segment; an odd last vertex is ignored.</li>
<li><code>gl.LINE_STRIP</code>: a connected <b>polyline</b>: (0,1), (1,2), (2,3), ... Good for approximating a curve.</li>
<li><code>gl.LINE_LOOP</code>: like a strip, plus a final segment from the last vertex back to the first. Good for a polygon outline.</li>
</ul>
<svg class="diagram" viewBox="0 0 1050 340"><polygon class="sv-soft" points="20,250 80,90 140,250"/><polygon class="sv-soft2" points="170,250 230,90 290,250"/><circle class="sv-dot" cx="20" cy="250" r="6"/><text class="sv-small" x="14" y="282">0</text><circle class="sv-dot" cx="80" cy="90" r="6"/><text class="sv-small" x="74" y="76">1</text><circle class="sv-dot" cx="140" cy="250" r="6"/><text class="sv-small" x="134" y="282">2</text><circle class="sv-dot" cx="170" cy="250" r="6"/><text class="sv-small" x="164" y="282">3</text><circle class="sv-dot" cx="230" cy="90" r="6"/><text class="sv-small" x="224" y="76">4</text><circle class="sv-dot" cx="290" cy="250" r="6"/><text class="sv-small" x="284" y="282">5</text><text class="sv-label" x="155" y="325" text-anchor="middle">TRIANGLES</text><polygon class="sv-soft" points="380,250 430,90 480,250"/><polygon class="sv-soft2" points="430,90 480,250 530,90"/><polygon class="sv-soft" points="480,250 530,90 580,250"/><polygon class="sv-soft2" points="530,90 580,250 630,90"/><circle class="sv-dot" cx="380" cy="250" r="6"/><text class="sv-small" x="374" y="282">0</text><circle class="sv-dot" cx="430" cy="90" r="6"/><text class="sv-small" x="424" y="76">1</text><circle class="sv-dot" cx="480" cy="250" r="6"/><text class="sv-small" x="474" y="282">2</text><circle class="sv-dot" cx="530" cy="90" r="6"/><text class="sv-small" x="524" y="76">3</text><circle class="sv-dot" cx="580" cy="250" r="6"/><text class="sv-small" x="574" y="282">4</text><circle class="sv-dot" cx="630" cy="90" r="6"/><text class="sv-small" x="624" y="76">5</text><text class="sv-label" x="505" y="325" text-anchor="middle">TRIANGLE_STRIP</text><polygon class="sv-soft" points="860,270 712,244 764,155"/><polygon class="sv-soft2" points="860,270 764,155 860,120"/><polygon class="sv-soft" points="860,270 860,120 956,155"/><polygon class="sv-soft2" points="860,270 956,155 1008,244"/><circle class="sv-dot" cx="860" cy="270" r="6"/><text class="sv-small" x="874" y="292">0</text><circle class="sv-dot" cx="712" cy="244" r="6"/><text class="sv-small" x="686" y="252">1</text><circle class="sv-dot" cx="764" cy="155" r="6"/><text class="sv-small" x="740" y="145">2</text><circle class="sv-dot" cx="860" cy="120" r="6"/><text class="sv-small" x="854" y="106">3</text><circle class="sv-dot" cx="956" cy="155" r="6"/><text class="sv-small" x="966" y="145">4</text><circle class="sv-dot" cx="1008" cy="244" r="6"/><text class="sv-small" x="1020" y="252">5</text><text class="sv-label" x="860" y="325" text-anchor="middle">TRIANGLE_FAN</text></svg>
<ul>
<li><code>gl.TRIANGLES</code>: every group of three vertices is an independent triangle: (0,1,2), (3,4,5), ...</li>
<li><code>gl.TRIANGLE_STRIP</code>: the first three vertices make a triangle; after that, <b>each new vertex makes a triangle with the previous two</b>: (0,1,2), (1,2,3), (2,3,4), ... Neighbouring triangles share an edge.</li>
<li><code>gl.TRIANGLE_FAN</code>: the <b>first vertex is shared by every triangle</b>; each new vertex makes a triangle with the previous vertex and vertex 0: (0,1,2), (0,2,3), (0,3,4), ...</li>
</ul>
<h4>Counting formulas</h4>
<p>With $n$ vertices (assume $n$ is big enough for at least one primitive):</p>
<table><tr><th>Mode</th><th>Primitives</th><th>$n=6$</th></tr>
<tr><td>POINTS</td><td>$n$ points</td><td>6</td></tr>
<tr><td>LINES</td><td>$\lfloor n/2 \rfloor$ segments</td><td>3</td></tr>
<tr><td>LINE_STRIP</td><td>$n-1$ segments</td><td>5</td></tr>
<tr><td>LINE_LOOP</td><td>$n$ segments</td><td>6</td></tr>
<tr><td>TRIANGLES</td><td>$\lfloor n/3 \rfloor$ triangles</td><td>2</td></tr>
<tr><td>TRIANGLE_STRIP</td><td>$n-2$ triangles</td><td>4</td></tr>
<tr><td>TRIANGLE_FAN</td><td>$n-2$ triangles</td><td>4</td></tr></table>
<p>The strip result "6 vertices give 4 triangles" is Practice Exam 1 Q1. A <b>square</b> needs 6 vertices with <code>gl.TRIANGLES</code> (Week 3 quiz) but only 4 with a strip or a fan. For a fan, list the corners in order around the boundary; for a strip, list them in zigzag order (for example bottom-left, top-left, bottom-right, top-right), because a strip alternates sides.</p>
<p><b>Why strips and fans save work.</b> A grid of $10 \times 10$ quads is 200 triangles. With <code>gl.TRIANGLES</code> that is $200 \times 3 = 600$ vertices. With one strip per row, each row of 10 quads needs $2 \cdot 10 + 2 = 22$ vertices, so 10 rows need 220 vertices: almost a third. Every vertex sent is a vertex-shader run, so fewer vertices means less work.</p>
<div class="callout">A sphere built from longitude and latitude lines uses <b>triangle strips</b> for the bands between latitude circles and <b>triangle fans</b> at the two poles, where every triangle shares the pole vertex. (Exam 1.)</div>
<p>A detail you rarely need: to keep every triangle in a strip facing the same way, WebGL uses the order $(k+1, k, k+2)$ for odd-numbered triangles. The <i>set</i> of vertices in each triangle is still the previous two plus the new one.</p>`,
    },
    {
      id: 'polygons', title: 'Polygons, triangulation, text and curved objects', topic: 'primitives',
      html: String.raw`<p>Surfaces of 3D objects are approximated by many small flat polygons. Mathematically, a polygon is a closed sequence of vertices that all lie in one plane, whose edges do not cross. Graphics systems care about three properties:</p>
<svg class="diagram" viewBox="0 0 1000 270"><polygon class="sv-soft" points="40,200 60,80 140,50 210,110 190,200"/><text class="sv-label" x="125" y="250" text-anchor="middle">simple</text>
<polygon class="sv-soft2" points="270,60 430,200 430,60 270,200"/><circle class="sv-acc2f" cx="350" cy="130" r="7"/><text class="sv-label" x="350" y="250" text-anchor="middle">nonsimple</text>
<polygon class="sv-soft" points="530,60 730,60 730,200 630,120 530,200"/><line class="sv-acc2" x1="545" y1="175" x2="715" y2="175"/><circle class="sv-dot" cx="545" cy="175" r="6"/><circle class="sv-dot" cx="715" cy="175" r="6"/><text class="sv-small" x="497" y="183">p1</text><text class="sv-small" x="738" y="183">p2</text><text class="sv-label" x="630" y="250" text-anchor="middle">concave</text>
<polygon class="sv-soft" points="965,130 922.5,56.4 837.5,56.4 795,130 837.5,203.6 922.5,203.6"/><line class="sv-acc" x1="830" y1="160" x2="930" y2="95"/><circle class="sv-dot" cx="830" cy="160" r="6"/><circle class="sv-dot" cx="930" cy="95" r="6"/><text class="sv-small" x="840" y="188">p1</text><text class="sv-small" x="950" y="92">p2</text><text class="sv-label" x="880" y="250" text-anchor="middle">convex</text></svg>
<ul>
<li><b>Simple</b>: no two edges cross. A "bowtie" is nonsimple; its interior is ambiguous.</li>
<li><b>Convex</b>: for any two points inside (or on) the polygon, the whole segment between them is inside. A concave shape has a notch where such a segment leaves the shape.</li>
<li><b>Flat</b> (planar): all vertices lie in the same plane. Four arbitrary points in 3D usually do not.</li>
</ul>
<p>Only polygons that are simple, convex and flat are guaranteed to be filled the same way by every implementation. Testing these properties is expensive, so APIs leave it to the application. WebGL's answer is radical: the <b>only fillable polygon is the triangle</b>. Three non-collinear points always define a plane, a triangle can never cross itself, and it is always convex. So a triangle is automatically <b>flat, simple and convex</b>, which is exactly why triangles are the popular primitive (Exam 1).</p>
<h4>Triangulation</h4>
<p>To draw a general polygon you first split it into triangles, a process called <b>triangulation</b>. For a convex polygon with vertices $v_0, \dots, v_{n-1}$ a fan from $v_0$ works and gives $n-2$ triangles. Not all triangulations are equally good: long thin "sliver" triangles cause shading artifacts later, so near-equilateral triangles are preferred. (The Delaunay triangulation is one well-known way to avoid slivers.) A concave polygon needs a smarter algorithm, because a fan from the wrong vertex would cover the notch.</p>
<p>If you want both a filled triangle and its outline, draw it twice: once with <code>gl.TRIANGLES</code> and once with <code>gl.LINE_LOOP</code> using the same vertices.</p>
<h4>Text</h4>
<p>There are two classic kinds of text. <b>Stroke text</b> defines each character with line segments or curves, so it can be scaled and rotated like any geometry without losing quality. <b>Raster text</b> stores each character as a small block of bits and copies it into the framebuffer with a fast <b>bit-block transfer</b> (bitblt); enlarging it by replicating pixels makes it blocky, and rotating it rarely makes sense. WebGL has no text primitive at all: you draw characters as textures on rectangles, or simply put an HTML element or a second 2D canvas on top of the WebGL canvas.</p>
<h4>Curved objects</h4>
<p>Curves and curved surfaces are approximated: a circle by a fan or a line loop with many vertices, a curve by a line strip, a sphere by strips and fans. More vertices means a better approximation but more work. Later chapters build curves and surfaces mathematically and then tessellate them into triangles.</p>`,
    },
    {
      id: 'color', title: 'Attributes and color: RGB, indexed color and setting colors', topic: 'shaders',
      html: String.raw`<p>If primitives are the <i>what</i>, <b>attributes</b> are the <i>how</i>: color, point size, line width, and later normals and texture coordinates. In WebGL an attribute can be attached to each vertex (a <b>vertex attribute</b> in a buffer) or set once for a whole draw call (a <b>uniform</b>), or computed inside a shader.</p>
<p>Point size is set in the vertex shader with <code>gl_PointSize = 3.0;</code> (in pixels). Line width is set with <code>gl.lineWidth(w)</code>, but most browsers only support a width of 1. Large points and wide lines look jagged; that jaggedness is called <b>aliasing</b>.</p>
<h4>Three-color theory and additive color</h4>
<p>Our eyes have three kinds of color receptors (cones). Two lights that produce the same three responses look identical, so a display needs only three <b>primaries</b>. Monitors and projectors use <b>additive</b> color: they start from black and add red, green and blue light. Printing uses <b>subtractive</b> color: it starts from white paper and inks remove light, with primaries cyan, magenta and yellow. (Week 4 quiz: additive for projectors and displays, subtractive for printing.) In normalized form the two are related by $C = 1-R$, $M = 1-G$, $Y = 1-B$.</p>
<svg class="diagram" viewBox="0 0 560 420"><line class="sv-thin" x1="150" y1="300" x2="350" y2="300"/><line class="sv-thin" x1="150" y1="300" x2="150" y2="100"/><line class="sv-thin" x1="350" y1="300" x2="350" y2="100"/><line class="sv-thin" x1="150" y1="100" x2="350" y2="100"/><line class="sv-thin" x1="70" y1="364" x2="270" y2="364"/><line class="sv-thin" x1="70" y1="364" x2="70" y2="164"/><line class="sv-thin" x1="270" y1="364" x2="270" y2="164"/><line class="sv-thin" x1="70" y1="164" x2="270" y2="164"/><line class="sv-thin" x1="150" y1="300" x2="70" y2="364"/><line class="sv-thin" x1="350" y1="300" x2="270" y2="364"/><line class="sv-thin" x1="150" y1="100" x2="70" y2="164"/><line class="sv-thin" x1="350" y1="100" x2="270" y2="164"/><line class="sv-muted" x1="150" y1="300" x2="270" y2="164"/><circle class="sv-dot" cx="150" cy="300" r="7"/><text class="sv-small" x="160" y="328">black</text><circle class="sv-xf" cx="350" cy="300" r="7"/><text class="sv-small" x="362" y="308">red (1,0,0)</text><circle class="sv-yf" cx="150" cy="100" r="7"/><text class="sv-small" x="120" y="86">green (0,1,0)</text><circle class="sv-dot" cx="350" cy="100" r="7"/><text class="sv-small" x="360" y="88">yellow (1,1,0)</text><circle class="sv-zf" cx="70" cy="364" r="7"/><text class="sv-small" x="30" y="394">blue (0,0,1)</text><circle class="sv-dot" cx="270" cy="364" r="7"/><text class="sv-small" x="280" y="394">magenta (1,0,1)</text><circle class="sv-dot" cx="70" cy="164" r="7"/><text class="sv-small" x="10" y="154">cyan</text><circle class="sv-dot" cx="270" cy="164" r="7"/><text class="sv-small" x="282" y="192">white</text></svg>
<p>Each RGB color is a point in the unit <b>color cube</b>. The corners are black $(0,0,0)$, the three primaries, the three pairs (yellow $= R+G$, cyan $= G+B$, magenta $= R+B$) and white $(1,1,1)$. The diagonal from black to white holds the grays.</p>
<h4>RGB in the API</h4>
<p>A framebuffer with 8 bits per component has $2^{24} = 16\,777\,216$ possible colors. To stay device independent, WebGL and GLSL describe colors as floats from 0.0 to 1.0, and the hardware converts. An 8-bit value $v$ corresponds to $v/255$; for example the orange $(255, 128, 0)$ is about $(1.0, 0.502, 0.0)$. A fourth component <b>alpha</b> (RGBA) is an opacity: $A=1$ is fully opaque, $A=0$ fully transparent. Use $A = 1$ unless you deliberately enable blending.</p>
<h4>Indexed color</h4>
<p>Old framebuffers had few bits per pixel. With <b>indexed color</b>, each pixel stores a $k$-bit <i>index</i> into a <b>color lookup table</b> whose entries are full colors with $m$ bits per component. The screen can then show $2^k$ colors at once, chosen from a palette of $2^{3m}$. The table has $2^k$ rows of $3m$ bits. With $k = m = 8$: 256 simultaneous colors out of about 16.7 million, and a table of $256 \times 24$ bits $= 768$ bytes. For a $1280 \times 1024$ screen, RGB needs $1280 \cdot 1024 \cdot 3 = 3\,932\,160$ bytes but 8-bit indices need only $1\,310\,720$ bytes. Today memory is cheap and RGB is the norm, but lookup tables survive as <b>pseudocoloring</b> (mapping a temperature, say, to a color).</p>
<h4>Setting colors in a WebGL program</h4>
<ul>
<li><b>Clear color</b>: <code>gl.clearColor(1.0, 1.0, 1.0, 1.0)</code> only <i>sets state</i>. Nothing is cleared until <code>gl.clear(gl.COLOR_BUFFER_BIT)</code> runs (Week 1 quiz).</li>
<li><b>Fixed in the fragment shader</b>: <code>fColor = vec4(1.0, 0.0, 0.0, 1.0);</code> makes everything red.</li>
<li><b>Uniform</b>: one color for the whole draw call, sent with <code>gl.uniform4fv</code>. Same for every vertex and fragment, so nothing is interpolated.</li>
<li><b>Per-vertex attribute</b>: a second buffer of colors, read in the vertex shader as <code>in vec4 aColor</code>, passed on as <code>out vec4 vColor</code>, and interpolated by the rasterizer, so a triangle with red, green and blue corners shows a smooth blend.</li>
</ul>`,
    },
    {
      id: 'viewing', title: 'Viewing and control: the default view, canvas, aspect ratio and viewport', topic: 'viewing',
      html: String.raw`<p>The synthetic-camera model keeps the description of the objects separate from the description of the camera. Until Chapter 5 we use WebGL's <b>default view</b>, which is an <b>orthographic projection</b>: imagine a camera infinitely far away with an infinitely long lens, so all projectors are parallel. An orthographic projection along $z$ takes $(x, y, z)$ to $(x, y, 0)$: it simply drops depth.</p>
<svg class="diagram" viewBox="0 0 700 440"><polygon class="sv-muted" points="230,300 470,300 470,60 230,60"/><line class="sv-thin" x1="130" y1="380" x2="230" y2="300"/><line class="sv-thin" x1="370" y1="380" x2="470" y2="300"/><line class="sv-thin" x1="370" y1="140" x2="470" y2="60"/><line class="sv-thin" x1="130" y1="140" x2="230" y2="60"/><polygon class="sv-soft" points="130,380 370,380 370,140 130,140"/><line class="sv-x" x1="300" y1="220" x2="492" y2="220"/><text class="sv-small" x="500" y="228">x</text><line class="sv-y" x1="300" y1="220" x2="300" y2="28"/><text class="sv-small" x="308" y="34">y</text><line class="sv-z" x1="300" y1="220" x2="210" y2="292"/><text class="sv-small" x="186" y="306">z</text><line class="sv-acc2" x1="300" y1="220" x2="345" y2="184"/><circle class="sv-acc2f" cx="345" cy="184" r="7"/><circle class="sv-dot" cx="300" cy="220" r="7"/><text class="sv-small" x="100" y="410">(−1,−1,1)</text><text class="sv-small" x="460" y="48">(1,1,−1)</text><text class="sv-small" x="490" y="330">camera at origin,</text><text class="sv-small" x="490" y="358">looking down −z</text><line class="sv-thin" x1="500" y1="310" x2="353" y2="190"/></svg>
<p>The <b>default view volume</b> is the cube bounded by the planes $x=\pm 1$, $y=\pm 1$, $z=\pm 1$: a $2 \times 2 \times 2$ cube centered at the origin. The default camera sits at the origin and points down the $-z$ axis, with $y$ up. Anything inside the cube is visible; everything else is clipped. Unlike a real camera, the orthographic view also shows objects "behind" the camera position, which is why the plane $z=0$ (where our 2D gasket lives) is visible. (Week 3 quiz and Exam 1 both show this cube and ask you to name it.)</p>
<p><b>2D viewing</b> is the special case where everything lies in $z=0$: the visible part of the plane is a rectangle, the <b>viewing</b> or <b>clipping rectangle</b>, here the square $[-1,1] \times [-1,1]$.</p>
<h4>The HTML canvas and the event loop</h4>
<p>The drawing surface is a canvas element such as <code>&lt;canvas id="gl-canvas" width="512" height="512"&gt;</code>. Its size is set in the HTML file (Week 1 quiz). In JavaScript you get the WebGL 2 context with <code>canvas.getContext('webgl2')</code>. The browser loads the page and its scripts and then runs an <b>event loop</b>: your code runs only in response to events. <code>window.onload = init;</code> registers <code>init</code> as the callback for the window's load event, so it runs once everything (HTML, shaders, scripts) is loaded. The target of the event is the window; the callback is <code>init</code> (Practice Exam 1 Q7 and Q8). Every program in the course has an <code>init</code> and a <code>render</code> function.</p>
<h4>Aspect ratio and the viewport</h4>
<p>The <b>aspect ratio</b> of a rectangle is width divided by height. The whole clipping rectangle is mapped onto the drawing area. If their aspect ratios differ, the picture is stretched. A <b>viewport</b> is a rectangular part of the canvas that the drawing is mapped into:</p>
<pre class="code" data-lang="javascript">gl.viewport(x, y, w, h);   // pixels; (x, y) = LOWER-left corner</pre>
<svg class="diagram" viewBox="0 0 640 360"><rect class="sv-line" x="40" y="30" width="400" height="250"/><rect class="sv-soft" x="90" y="105" width="200" height="150"/>
<circle class="sv-acc2f" cx="90" cy="255" r="7"/><circle class="sv-dot" cx="40" cy="280" r="7"/><text class="sv-small" x="20" y="310">(0,0)</text><text class="sv-small" x="98" y="244">(x, y)</text>
<text class="sv-small" x="150" y="98">w</text><text class="sv-small" x="298" y="185">h</text><text class="sv-label" x="120" y="185">viewport</text><text class="sv-small" x="320" y="22">canvas</text>
<line class="sv-y" x1="40" y1="280" x2="40" y2="20"/><line class="sv-x" x1="40" y1="280" x2="480" y2="280"/><text class="sv-small" x="490" y="288">x</text><text class="sv-small" x="12" y="30">y</text>
<text class="sv-small" x="460" y="130">origin is the</text><text class="sv-small" x="460" y="158">LOWER-left</text><text class="sv-small" x="460" y="186">corner</text></svg>
<p>The NDC square is mapped onto the viewport by</p>
$$x_w = x + \frac{(x_{ndc}+1)\,w}{2}, \qquad y_w = y + \frac{(y_{ndc}+1)\,h}{2}.$$
<p>Example: an $800 \times 600$ canvas (aspect 4:3) shows the square clipping region stretched horizontally if the viewport is the whole canvas. Using <code>gl.viewport(100, 0, 600, 600)</code> gives a square viewport centered horizontally, and the gasket keeps its shape. With <code>gl.viewport(0, 0, 800, 600)</code>, the NDC point $(0.25, 0.5)$ lands at $x_w = 1.25 \cdot 400 = 500$, $y_w = 1.5 \cdot 300 = 450$ pixels from the bottom (150 from the top). The viewport is part of the state, so drawing, changing the viewport and drawing again gives several views in one canvas.</p>`,
    },
    {
      id: 'gasket-program', title: 'The gasket program: HTML, init, buffers and render', topic: 'buffers',
      html: String.raw`<p>The program has two files. The <b>HTML file</b> describes the page: it holds the canvas and the two shaders (as script elements with ids) and loads <code>initShaders.js</code>, <code>MV.js</code> and the application. The <b>JavaScript file</b> holds <code>init</code> and <code>render</code>. Initialization, geometry generation and rendering are written in JavaScript; only the shaders are GLSL (Week 4 quiz). The full listing is in the code section below; here we follow the data.</p>
<svg class="diagram" viewBox="0 0 1450 255"><rect class="sv-line" x="10" y="40" width="260" height="110" rx="14"/><text class="sv-label" x="140" y="88" text-anchor="middle">positions[]</text><text class="sv-small" x="140" y="124" text-anchor="middle">JS array of vec2</text><line class="sv-line" x1="272" y1="95" x2="286" y2="95"/><polygon class="sv-dot" points="298,95 282,86 282,104"/><rect class="sv-line" x="300" y="40" width="260" height="110" rx="14"/><text class="sv-label" x="430" y="88" text-anchor="middle">flatten()</text><text class="sv-small" x="430" y="124" text-anchor="middle">Float32Array</text><line class="sv-line" x1="562" y1="95" x2="576" y2="95"/><polygon class="sv-dot" points="588,95 572,86 572,104"/><rect class="sv-soft" x="590" y="40" width="260" height="110" rx="14"/><text class="sv-label" x="720" y="88" text-anchor="middle">bufferData</text><text class="sv-small" x="720" y="124" text-anchor="middle">GPU buffer (VBO)</text><line class="sv-line" x1="852" y1="95" x2="866" y2="95"/><polygon class="sv-dot" points="878,95 862,86 862,104"/><rect class="sv-line" x="880" y="40" width="260" height="110" rx="14"/><text class="sv-small" x="1010" y="88" text-anchor="middle">vertexAttribPointer</text><text class="sv-small" x="1010" y="124" text-anchor="middle">2 floats per vertex</text><line class="sv-line" x1="1142" y1="95" x2="1156" y2="95"/><polygon class="sv-dot" points="1168,95 1152,86 1152,104"/><rect class="sv-soft2" x="1170" y="40" width="260" height="110" rx="14"/><text class="sv-small" x="1300" y="88" text-anchor="middle">in vec4 aPosition</text><text class="sv-small" x="1300" y="124" text-anchor="middle">vertex shader</text><text class="sv-small" x="10" y="200">CPU side</text><line class="sv-muted" x1="575" y1="20" x2="575" y2="250"/><text class="sv-small" x="595" y="200">GPU side</text><text class="sv-small" x="595" y="234">bindBuffer picks the buffer; enableVertexAttribArray turns the input on</text></svg>
<h4>Step 1: get the context and set state</h4>
<pre class="code" data-lang="javascript">var canvas = document.getElementById("gl-canvas");
gl = canvas.getContext("webgl2");
if (!gl) alert("WebGL 2.0 isn't available");
gl.viewport(0, 0, canvas.width, canvas.height);
gl.clearColor(1.0, 1.0, 1.0, 1.0);          // white, opaque</pre>
<h4>Step 2: compile and link the shaders</h4>
<p><code>initShaders(gl, "vertex-shader", "fragment-shader")</code> reads the two scripts, creates a shader object for each, compiles them, attaches both to a <b>program object</b>, links it and returns it. <code>gl.useProgram(program)</code> makes it the current program. When the program is linked, each shader variable gets an index (a location) that the application can look up.</p>
<h4>Step 3: put the data in a GPU buffer</h4>
<pre class="code" data-lang="javascript">var bufferId = gl.createBuffer();                 // make a buffer object
gl.bindBuffer(gl.ARRAY_BUFFER, bufferId);         // make it current
gl.bufferData(gl.ARRAY_BUFFER, flatten(positions), gl.STATIC_DRAW);</pre>
<p><code>createBuffer</code> only creates an empty buffer and returns its identifier. <code>bindBuffer</code> makes it the <b>current</b> buffer for the target <code>gl.ARRAY_BUFFER</code> (vertex attribute data); this is the answer to the Week 2 quiz question "which function makes a buffer current". <code>bufferData</code> copies the bytes into whatever buffer is currently bound. The last argument is a usage hint: <code>gl.STATIC_DRAW</code> means "written once, drawn many times". To change only part of an existing buffer later, use <code>gl.bufferSubData(target, byteOffset, data)</code> (Exam 1).</p>
<h4>Step 4: connect the buffer to the shader input</h4>
<pre class="code" data-lang="javascript">var positionLoc = gl.getAttribLocation(program, "aPosition");
gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);
gl.enableVertexAttribArray(positionLoc);</pre>
<p><code>getAttribLocation</code> returns the index of the <code>in</code> variable <code>aPosition</code> in the vertex shader (Exam 1). <code>vertexAttribPointer(index, size, type, normalized, stride, offset)</code> describes how to read the <b>currently bound</b> buffer: 2 components per vertex, each a 32-bit float, not normalized, stride 0 (tightly packed), starting at byte 0. <code>enableVertexAttribArray</code> switches the input on, so the shader reads from the buffer.</p>
<p><b>Stride and offset.</b> If each vertex stores a <code>vec3</code> position followed by a <code>vec4</code> color in one interleaved buffer, a vertex is $7 \times 4 = 28$ bytes long. Then the position uses stride 28, offset 0, and the color uses stride 28, offset $3 \times 4 = 12$.</p>
<svg class="diagram" viewBox="0 0 770 195"><rect class="sv-soft" x="20" y="60" width="52" height="56"/><text class="sv-small" x="46" y="96" text-anchor="middle">x</text><rect class="sv-soft" x="72" y="60" width="52" height="56"/><text class="sv-small" x="98" y="96" text-anchor="middle">y</text><rect class="sv-soft" x="124" y="60" width="52" height="56"/><text class="sv-small" x="150" y="96" text-anchor="middle">z</text><rect class="sv-soft2" x="176" y="60" width="52" height="56"/><text class="sv-small" x="202" y="96" text-anchor="middle">r</text><rect class="sv-soft2" x="228" y="60" width="52" height="56"/><text class="sv-small" x="254" y="96" text-anchor="middle">g</text><rect class="sv-soft2" x="280" y="60" width="52" height="56"/><text class="sv-small" x="306" y="96" text-anchor="middle">b</text><rect class="sv-soft2" x="332" y="60" width="52" height="56"/><text class="sv-small" x="358" y="96" text-anchor="middle">a</text><rect class="sv-soft" x="384" y="60" width="52" height="56"/><text class="sv-small" x="410" y="96" text-anchor="middle">x</text><rect class="sv-soft" x="436" y="60" width="52" height="56"/><text class="sv-small" x="462" y="96" text-anchor="middle">y</text><rect class="sv-soft" x="488" y="60" width="52" height="56"/><text class="sv-small" x="514" y="96" text-anchor="middle">z</text><rect class="sv-soft2" x="540" y="60" width="52" height="56"/><text class="sv-small" x="566" y="96" text-anchor="middle">r</text><rect class="sv-soft2" x="592" y="60" width="52" height="56"/><text class="sv-small" x="618" y="96" text-anchor="middle">g</text><rect class="sv-soft2" x="644" y="60" width="52" height="56"/><text class="sv-small" x="670" y="96" text-anchor="middle">b</text><rect class="sv-soft2" x="696" y="60" width="52" height="56"/><text class="sv-small" x="722" y="96" text-anchor="middle">a</text><text class="sv-small" x="20" y="146" text-anchor="middle">0</text><text class="sv-small" x="176" y="146" text-anchor="middle">12</text><text class="sv-small" x="384" y="146" text-anchor="middle">28</text><text class="sv-small" x="540" y="146" text-anchor="middle">40</text><text class="sv-small" x="748" y="146" text-anchor="middle">56</text><line class="sv-acc" x1="20" y1="40" x2="384" y2="40"/><line class="sv-acc" x1="20" y1="30" x2="20" y2="50"/><line class="sv-acc" x1="384" y1="30" x2="384" y2="50"/><text class="sv-small" x="140" y="26">stride = 28 bytes</text><line class="sv-acc2" x1="20" y1="170" x2="176" y2="170"/><polygon class="sv-acc2f" points="176,170 160,161 160,179"/><text class="sv-small" x="190" y="178">color offset = 12 bytes</text></svg>
<h4>Step 5: render</h4>
<pre class="code" data-lang="javascript">function render() {
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.POINTS, 0, numPositions);
}</pre>
<p><code>drawArrays(mode, first, count)</code> runs the vertex shader <code>count</code> times starting at vertex <code>first</code>. Because the gasket is static, it is drawn once. An alternative is <code>gl.drawElements(mode, count, type, offset)</code>, which reads an <b>index</b> buffer bound to <code>gl.ELEMENT_ARRAY_BUFFER</code> so shared vertices are stored once. A square drawn as two triangles needs 6 vertices with <code>drawArrays</code> but only 4 vertices plus 6 small indices with <code>drawElements</code>.</p>
<div class="callout warn">Order matters: <code>vertexAttribPointer</code> describes the buffer that is bound <i>at the time of the call</i>. Bind the color buffer, then set up the color attribute; bind the position buffer, then set up the position attribute.</div>`,
    },
    {
      id: 'glsl', title: 'The two shaders and GLSL ES 3.00 basics', topic: 'shaders',
      html: String.raw`<p>Shaders are small programs in the OpenGL ES Shading Language (GLSL), a C-like language with vector and matrix types: <code>float</code>, <code>int</code>, <code>bool</code>, <code>vec2/3/4</code>, <code>mat2/3/4</code> (Week 3 quiz: yes, <code>vec2</code> and <code>mat3</code> exist). Each shader is a complete program whose entry point is <code>main()</code>.</p>
<pre class="code" data-lang="glsl">#version 300 es
in vec4 aPosition;          // per-vertex input from a buffer

void main()
{
    gl_PointSize = 1.0;     // point size in pixels
    gl_Position = aPosition; // required output, clip coordinates
}</pre>
<pre class="code" data-lang="glsl">#version 300 es
precision mediump float;    // required in fragment shaders
out vec4 fColor;            // the fragment's color

void main()
{
    fColor = vec4(1.0, 0.0, 0.0, 1.0);   // opaque red
}</pre>
<ul>
<li><code>#version 300 es</code> selects GLSL ES 3.00 (WebGL 2). It must come before anything else in the source; only whitespace or comments may precede it.</li>
<li><code>in</code> in a vertex shader is a <b>per-vertex attribute</b> coming from a buffer. <code>in</code> in a fragment shader is a value that the rasterizer has <b>interpolated</b> from the vertex shader's <code>out</code>.</li>
<li><code>out</code> in a vertex shader is sent to the rasterizer to be interpolated. <code>out vec4 fColor</code> in a fragment shader is the color written to the framebuffer.</li>
<li><code>uniform</code> is set by the application and is <b>constant for the whole draw call</b>. Shaders can read uniforms but cannot change them (Week 3 quiz).</li>
<li><code>gl_Position</code> is built in and must be written by every vertex shader. <code>gl_PointSize</code> is another built-in, needed for points.</li>
<li>The vertex shader defaults to high precision. The fragment shader has <b>no default float precision</b>, so you must write <code>precision mediump float;</code> (or <code>highp</code>). <code>mediump</code> is guaranteed to work everywhere, including older mobile GPUs.</li>
</ul>
<p>Older WebGL 1 code (GLSL ES 1.00) uses <code>attribute</code> instead of vertex <code>in</code>, <code>varying</code> instead of <code>out</code>/<code>in</code> between the shaders, and the built-in <code>gl_FragColor</code> instead of a declared output. You will see it online; the course uses the 3.00 syntax.</p>
<h4>Naming convention</h4>
<p>The textbook uses prefixes that tell you where a value comes from: <b>a</b> for attributes (application to vertex shader, e.g. <code>aColor</code>), <b>v</b> for values computed in the vertex shader and sent on (<code>vColor</code>), <b>f</b> for fragment shader outputs (<code>fColor</code>), <b>u</b> for uniforms (<code>uColor</code>). In JavaScript, the data array is <code>colors</code>, the buffer <code>cBuffer</code>, and the shader location <code>colorLoc</code>. (Week 3 quiz: variables passed from the application to the vertex shader start with "a".)</p>
<div class="callout">Decide the qualifier by asking: is it the same for every vertex in this draw? <b>uniform</b>. Different for each vertex, coming from a buffer? <b>in</b> (vertex shader). Computed per vertex and needed per fragment? <b>out</b> in the vertex shader, <b>in</b> in the fragment shader.</div>`,
    },
    {
      id: 'recursion-3d', title: 'Polygons and recursion, the 3D gasket and hidden-surface removal', topic: 'hsr',
      html: String.raw`<p>Look at the random gasket again: the middle triangle formed by joining the side midpoints never gets a point, and the same holds inside each remaining corner triangle. That suggests a second, <b>deterministic</b> algorithm with filled triangles: split a triangle into four by its side midpoints, throw away the middle one, and recurse on the other three.</p>
<svg class="diagram" viewBox="0 0 930 290"><polygon class="sv-soft" points="20,210 120,37 220,210"/><polygon class="sv-soft" points="250,210 300,123.5 350,210"/><polygon class="sv-soft" points="450,210 350,210 400,123.5"/><polygon class="sv-soft" points="350,37 400,123.5 300,123.5"/><polygon class="sv-soft" points="480,210 505,166.8 530,210"/><polygon class="sv-soft" points="580,210 530,210 555,166.8"/><polygon class="sv-soft" points="530,123.5 555,166.8 505,166.8"/><polygon class="sv-soft" points="680,210 630,210 655,166.8"/><polygon class="sv-soft" points="630,123.5 655,166.8 605,166.8"/><polygon class="sv-soft" points="580,210 605,166.8 630,210"/><polygon class="sv-soft" points="580,37 605,80.3 555,80.3"/><polygon class="sv-soft" points="530,123.5 555,80.3 580,123.5"/><polygon class="sv-soft" points="630,123.5 580,123.5 605,80.3"/><polygon class="sv-soft" points="710,210 722.5,188.4 735,210"/><polygon class="sv-soft" points="760,210 735,210 747.5,188.4"/><polygon class="sv-soft" points="735,166.8 747.5,188.4 722.5,188.4"/><polygon class="sv-soft" points="810,210 785,210 797.5,188.4"/><polygon class="sv-soft" points="785,166.8 797.5,188.4 772.5,188.4"/><polygon class="sv-soft" points="760,210 772.5,188.4 785,210"/><polygon class="sv-soft" points="760,123.5 772.5,145.1 747.5,145.1"/><polygon class="sv-soft" points="735,166.8 747.5,145.1 760,166.8"/><polygon class="sv-soft" points="785,166.8 760,166.8 772.5,145.1"/><polygon class="sv-soft" points="910,210 885,210 897.5,188.4"/><polygon class="sv-soft" points="885,166.8 897.5,188.4 872.5,188.4"/><polygon class="sv-soft" points="860,210 872.5,188.4 885,210"/><polygon class="sv-soft" points="860,123.5 872.5,145.1 847.5,145.1"/><polygon class="sv-soft" points="835,166.8 847.5,145.1 860,166.8"/><polygon class="sv-soft" points="885,166.8 860,166.8 872.5,145.1"/><polygon class="sv-soft" points="810,210 822.5,188.4 835,210"/><polygon class="sv-soft" points="860,210 835,210 847.5,188.4"/><polygon class="sv-soft" points="835,166.8 847.5,188.4 822.5,188.4"/><polygon class="sv-soft" points="810,37 822.5,58.6 797.5,58.6"/><polygon class="sv-soft" points="785,80.3 797.5,58.6 810,80.3"/><polygon class="sv-soft" points="835,80.3 810,80.3 822.5,58.6"/><polygon class="sv-soft" points="760,123.5 772.5,101.9 785,123.5"/><polygon class="sv-soft" points="810,123.5 785,123.5 797.5,101.9"/><polygon class="sv-soft" points="785,80.3 797.5,101.9 772.5,101.9"/><polygon class="sv-soft" points="860,123.5 835,123.5 847.5,101.9"/><polygon class="sv-soft" points="835,80.3 847.5,101.9 822.5,101.9"/><polygon class="sv-soft" points="810,123.5 822.5,101.9 835,123.5"/>
<text class="sv-label" x="60" y="250">n = 0</text><text class="sv-label" x="290" y="250">n = 1</text><text class="sv-label" x="520" y="250">n = 2</text><text class="sv-label" x="750" y="250">n = 3</text>
<text class="sv-small" x="35" y="282">1 triangle</text><text class="sv-small" x="265" y="282">3 triangles</text><text class="sv-small" x="495" y="282">9 triangles</text><text class="sv-small" x="720" y="282">27 triangles</text></svg>
<pre class="code" data-lang="javascript">function triangle(a, b, c) { positions.push(a, b, c); }

function divideTriangle(a, b, c, count) {
  if (count === 0) { triangle(a, b, c); return; }
  var ab = mix(a, b, 0.5), ac = mix(a, c, 0.5), bc = mix(b, c, 0.5);
  --count;
  divideTriangle(a, ab, ac, count);   // keep three corners,
  divideTriangle(c, ac, bc, count);   // drop the middle
  divideTriangle(b, bc, ab, count);
}</pre>
<p>Each level triples the number of triangles. After $n$ subdivisions there are $3^n$ triangles and, since each is stored with its own 3 vertices, $3^{n+1}$ vertices. For $n=5$: 243 triangles, 729 vertices, $729 \times 8 = 5832$ bytes of <code>vec2</code> data. They are drawn with <code>gl.drawArrays(gl.TRIANGLES, 0, positions.length)</code>.</p>
<h4>The three-dimensional gasket</h4>
<p>Replace the triangle by a <b>tetrahedron</b> (four vertices). The random algorithm carries over directly: pick one of <b>four</b> vertices at random and move halfway (<code>Math.floor(Math.random() * 4)</code>), with <code>vec3</code> positions. A tetrahedron is convex, so points never escape. Because all points now have the same color, the 3D shape is hard to see, so the textbook colors each point by its position: map the cube $[-1,1]^3$ onto the color cube $[0,1]^3$ with</p>
$$r = \frac{1+x}{2}, \quad g = \frac{1+y}{2}, \quad b = \frac{1+z}{2}.$$
<p>For example $(-0.5, 0.25, 0)$ gets color $(0.25, 0.625, 0.5)$. In GLSL this is one line: <code>vColor = vec4((1.0 + aPosition.xyz) / 2.0, 1.0);</code>.</p>
<p>The recursive version subdivides a tetrahedron by the midpoints of its 6 edges into 4 corner tetrahedra (the middle part is discarded) and draws each final tetrahedron as 4 triangles, each face in its own base color. After $n$ steps: $4^n$ tetrahedra, $4^{n+1}$ triangles, $12 \cdot 4^n$ vertices. For $n=3$: 64 tetrahedra, 256 triangles, 768 vertices.</p>
<h4>Hidden-surface removal</h4>
<p>Run that program and the picture looks wrong: triangles are drawn in the order the recursion produced them, and each new triangle simply overwrites the pixels below. Without any hidden-surface removal, the color of a pixel is that of the <b>last</b> primitive drawn there (Exam 1). We want instead the surface <b>closest</b> to the viewer. WebGL supports the <b>z-buffer</b> (depth-buffer) algorithm: for every pixel it remembers the depth of the closest fragment so far and rejects fragments that are farther away. Two lines turn it on (Week 4 quiz):</p>
<pre class="code" data-lang="javascript">gl.enable(gl.DEPTH_TEST);                               // once, in init
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);    // every frame, in render</pre>
<p>The depth buffer must be cleared each frame, otherwise old depths from the previous frame block new fragments. <code>requestAnimationFrame</code> has nothing to do with hidden surfaces.</p>
<div class="callout">Advanced detail: with no transformation matrices, WebGL's depth test keeps the fragment with the <i>smaller</i> NDC $z$, so in the raw default cube $z=-1$ counts as nearest. Once you use <code>ortho</code> or <code>perspective</code> (Chapter 5), eye-space points in front of the camera (negative $z$) are mapped so that nearer means smaller depth, and everything matches the "camera looks down $-z$" picture.</div>
<h4>Preview: adding interaction</h4>
<p>The textbook's last gasket example adds an HTML slider that changes the number of subdivisions. The slider is described in the HTML file; its event listener in JavaScript recomputes the points, reloads the buffer with <code>bufferData</code> (or <code>bufferSubData</code>) and calls <code>render</code> again. Chapter 3 covers events, animation with <code>requestAnimationFrame</code> and uniforms that change every frame.</p>`,
    },
  ],
  definitions: [
    { term: 'Sierpinski gasket', def: 'A fractal made of a triangle with its middle removed, repeated at every scale. Generated either by moving halfway toward random vertices or by recursive subdivision.' },
    { term: 'Vertex', def: 'An object with attributes, one of which is a position. Vertices specify primitives; the draw mode says how to interpret them.' },
    { term: 'Primitive', def: 'A basic shape the API can draw directly. WebGL has points, line segments and triangles.' },
    { term: 'Attribute', def: 'A property that controls how a primitive appears: color, point size, normal, texture coordinate. A vertex attribute is stored per vertex in a buffer.' },
    { term: 'Immediate mode', def: 'Each vertex is sent to the graphics system as soon as it is generated and is not stored. Older and slower.' },
    { term: 'Retained mode', def: 'Vertices are stored first and drawn as a group. In WebGL the stored data live in GPU buffers, so redrawing needs no new transfer.' },
    { term: 'State machine', def: 'A view of the graphics system in which most functions change persistent state (clear color, viewport, bound buffer) and only draw calls send primitives down the pipeline.' },
    { term: 'WebGL context', def: 'The JavaScript object returned by canvas.getContext("webgl2"). All WebGL functions and constants are its members (gl.drawArrays, gl.FLOAT).' },
    { term: 'Vertex buffer object (VBO)', def: 'A block of GPU memory holding vertex data, created with gl.createBuffer and filled with gl.bufferData.' },
    { term: 'Program object', def: 'A container that holds a compiled vertex shader and fragment shader linked together; selected with gl.useProgram.' },
    { term: 'Attribute location', def: 'The index of a vertex-shader in variable, returned by gl.getAttribLocation and used by vertexAttribPointer and enableVertexAttribArray.' },
    { term: 'Clip coordinates', def: 'The coordinates the vertex shader writes to gl_Position. Geometry outside the clipping volume is removed.' },
    { term: 'Normalized device coordinates (NDC)', def: 'Clip coordinates divided by w. The visible region is the cube from -1 to 1 on each axis.' },
    { term: 'Window coordinates', def: 'Pixel positions in the canvas. WebGL measures them from the lower-left corner; browser mouse events measure from the top-left.' },
    { term: 'Viewport', def: 'A rectangular area of the canvas, set with gl.viewport(x, y, w, h), into which NDC are mapped.' },
    { term: 'Aspect ratio', def: 'Width divided by height. If the clipping rectangle and viewport have different aspect ratios, the image is distorted.' },
    { term: 'Simple / convex / flat polygon', def: 'Simple: edges do not cross. Convex: the segment between any two interior points stays inside. Flat: all vertices in one plane. Triangles are always all three.' },
    { term: 'Triangulation', def: 'Splitting a polygon into triangles so that WebGL can fill it.' },
    { term: 'Color lookup table', def: 'In indexed color, a table of 2^k full colors; each pixel stores a k-bit index into it.' },
    { term: 'Fragment', def: 'A potential pixel produced by the rasterizer, carrying a location, a color, a depth and other interpolated values.' },
  ],
  math: [
    { title: 'Triangles in a strip or a fan', tex: String.raw`T_{\text{strip}} = T_{\text{fan}} = n - 2, \qquad T_{\text{TRIANGLES}} = \left\lfloor \tfrac{n}{3} \right\rfloor`, explain: String.raw`With $n$ vertices, the first three make one triangle and every further vertex adds one more, so $n-2$. Independent triangles use three new vertices each.` },
    { title: 'Segments for the line modes', tex: String.raw`S_{\text{LINES}} = \left\lfloor \tfrac{n}{2} \right\rfloor, \quad S_{\text{STRIP}} = n-1, \quad S_{\text{LOOP}} = n`, explain: 'LINES uses disjoint pairs. A strip connects consecutive vertices. A loop adds the closing segment from the last vertex back to the first.' },
    { title: 'Recursive 2D gasket size', tex: String.raw`\text{triangles} = 3^{n}, \qquad \text{vertices} = 3^{n+1}`, explain: String.raw`Each subdivision replaces every triangle by 3 smaller ones. Each triangle is stored with its own 3 vertices.` },
    { title: 'Recursive 3D gasket size', tex: String.raw`\text{tetrahedra} = 4^{n}, \quad \text{triangles} = 4^{n+1}, \quad \text{vertices} = 12 \cdot 4^{n}`, explain: 'Each step keeps 4 corner tetrahedra; each final tetrahedron is drawn as 4 triangles of 3 vertices.' },
    { title: 'Mouse pixel to NDC', tex: String.raw`x_{ndc} = \frac{2x_m}{w} - 1, \qquad y_{ndc} = 1 - \frac{2y_m}{h}`, explain: String.raw`$(x_m, y_m)$ is measured from the top-left of a $w \times h$ canvas. The minus sign in $y$ flips the downward browser axis to the upward NDC axis.` },
    { title: 'NDC to window (viewport mapping)', tex: String.raw`x_w = x + \frac{(x_{ndc}+1)w}{2}, \qquad y_w = y + \frac{(y_{ndc}+1)h}{2}`, explain: String.raw`For gl.viewport(x, y, w, h). NDC $-1$ maps to the viewport's left/bottom edge and $+1$ to its right/top edge.` },
    { title: 'Position-to-color mapping (3D gasket)', tex: String.raw`(r, g, b) = \left(\tfrac{1+x}{2}, \tfrac{1+y}{2}, \tfrac{1+z}{2}\right)`, explain: String.raw`Maps the view cube $[-1,1]^3$ onto the color cube $[0,1]^3$, so every location has its own color.` },
    { title: 'Buffer size and stride', tex: String.raw`\text{bytes} = N \cdot c \cdot 4, \qquad \text{stride} = (\text{floats per vertex}) \cdot 4`, explain: String.raw`$N$ vertices with $c$ float components each; a 32-bit float is 4 bytes. In an interleaved buffer the offset of an attribute is 4 times the number of floats before it.` },
    { title: 'Indexed color', tex: String.raw`\text{colors on screen} = 2^{k}, \quad \text{palette} = 2^{3m}, \quad \text{table} = 2^{k} \times 3m \text{ bits}`, explain: String.raw`$k$ bits per pixel index, $m$ bits per color component in the table.` },
  ],
  examples: [
    {
      id: 'ex-counts', title: 'Counting primitives for every draw mode', topic: 'primitives',
      problem: String.raw`A buffer holds 8 vertices. How many primitives does <code>gl.drawArrays(mode, 0, 8)</code> produce for each of the seven modes? How many vertices would a square need in each triangle mode?`,
      steps: [
        String.raw`POINTS: one point per vertex, so 8 points.`,
        String.raw`LINES: disjoint pairs (0,1), (2,3), (4,5), (6,7): $\lfloor 8/2 \rfloor = 4$ segments. LINE_STRIP: $8-1 = 7$ segments. LINE_LOOP: $7 + 1 = 8$ segments.`,
        String.raw`TRIANGLES: groups (0,1,2), (3,4,5); vertices 6 and 7 are left over and ignored: $\lfloor 8/3 \rfloor = 2$ triangles.`,
        String.raw`TRIANGLE_STRIP and TRIANGLE_FAN: $8 - 2 = 6$ triangles each.`,
        String.raw`A square is 2 triangles: 6 vertices with TRIANGLES, 4 with a strip (zigzag order) or a fan (boundary order).`,
      ],
      answer: String.raw`8 points; 4, 7 and 8 segments; 2, 6 and 6 triangles. Square: 6 / 4 / 4 vertices.`,
    },
    {
      id: 'ex-buffer-bytes', title: 'Buffer sizes, stride and offset', topic: 'buffers',
      problem: String.raw`(a) How many bytes does <code>flatten(positions)</code> occupy for the 5000-point 2D gasket? (b) A 3D gasket with $n=3$ subdivisions stores a <code>vec3</code> position and a <code>vec3</code> color per vertex in two separate buffers. How big is each? (c) If instead the position and an RGBA color are interleaved in one buffer, what stride and offsets go into <code>vertexAttribPointer</code>?`,
      steps: [
        String.raw`(a) $5000 \times 2$ floats $\times 4$ bytes $= 40\,000$ bytes.`,
        String.raw`(b) Vertices: $12 \cdot 4^3 = 768$. Each buffer: $768 \times 3 \times 4 = 9216$ bytes, so $18\,432$ bytes in total.`,
        String.raw`(c) One vertex is $3 + 4 = 7$ floats $= 28$ bytes, so stride $= 28$. Position offset $= 0$. Color starts after 3 floats: offset $= 12$.`,
        String.raw`Calls: <code>vertexAttribPointer(positionLoc, 3, gl.FLOAT, false, 28, 0)</code> and <code>vertexAttribPointer(colorLoc, 4, gl.FLOAT, false, 28, 12)</code>.`,
      ],
      answer: String.raw`40 000 bytes; 9216 bytes per buffer; stride 28 with offsets 0 and 12.`,
    },
    {
      id: 'ex-window-ndc', title: 'Mouse click to NDC and NDC to viewport pixels', topic: 'viewing',
      problem: String.raw`(a) A $512 \times 512$ canvas is clicked at browser position $(384, 128)$. What are the NDC coordinates? (b) With <code>gl.viewport(0, 0, 800, 600)</code>, where does the NDC point $(0.25, 0.5)$ appear? (c) Which viewport keeps the square NDC region undistorted on the $800 \times 600$ canvas, as large as possible and centered?`,
      steps: [
        String.raw`(a) $x_{ndc} = 2 \cdot 384 / 512 - 1 = 1.5 - 1 = 0.5$.`,
        String.raw`$y_{ndc} = 1 - 2 \cdot 128 / 512 = 1 - 0.5 = 0.5$. The click is in the upper-right quarter, and so is $(0.5, 0.5)$.`,
        String.raw`(b) $x_w = 0 + (0.25 + 1) \cdot 800 / 2 = 500$; $y_w = 0 + (0.5 + 1) \cdot 600 / 2 = 450$ measured from the bottom, which is $600 - 450 = 150$ from the top.`,
        String.raw`(c) The largest square that fits is $600 \times 600$. Centering it horizontally leaves $(800 - 600)/2 = 100$ pixels on each side.`,
      ],
      answer: String.raw`(a) $(0.5, 0.5)$; (b) pixel $(500, 450)$ from the lower-left; (c) <code>gl.viewport(100, 0, 600, 600)</code>.`,
    },
    {
      id: 'ex-color', title: 'Color arithmetic: RGB, CMY and indexed color', topic: 'shaders',
      problem: String.raw`(a) Convert the 8-bit color $(51, 153, 255)$ to WebGL floats and to CMY. (b) A display uses $k = 8$ bits per pixel index and $m = 10$ bits per component in its lookup table. How many colors can be shown at once, how many are available, and how big is the table? (c) What color does the 3D gasket's vertex shader give the point $(0.5, -1, 0.2)$?`,
      steps: [
        String.raw`(a) Divide by 255: $(0.2, 0.6, 1.0)$. CMY $= (1-0.2, 1-0.6, 1-1.0) = (0.8, 0.4, 0.0)$: a sky blue made of cyan and some magenta.`,
        String.raw`(b) At once: $2^8 = 256$. Available: $2^{3 \cdot 10} = 2^{30} \approx 1.07$ billion. Table: $256$ rows $\times 30$ bits $= 7680$ bits $= 960$ bytes.`,
        String.raw`(c) $r = (1+0.5)/2 = 0.75$, $g = (1-1)/2 = 0$, $b = (1+0.2)/2 = 0.6$.`,
      ],
      answer: String.raw`(a) $(0.2, 0.6, 1.0)$, CMY $(0.8, 0.4, 0)$; (b) 256 of $2^{30}$, 960-byte table; (c) $(0.75, 0, 0.6)$.`,
    },
    {
      id: 'ex-recursion', title: 'Sizing the recursive gaskets', topic: 'primitives',
      problem: String.raw`For the 2D recursive gasket with <code>numTimesToSubdivide = 4</code> and the 3D tetrahedron gasket with 2 subdivisions, find the number of triangles, the <code>count</code> argument of <code>drawArrays</code>, and the bytes of position data (<code>vec2</code> in 2D, <code>vec3</code> in 3D).`,
      steps: [
        String.raw`2D: triangles $= 3^4 = 81$; vertices $= 3 \cdot 81 = 243 = 3^5$; bytes $= 243 \times 2 \times 4 = 1944$.`,
        String.raw`3D: tetrahedra $= 4^2 = 16$; triangles $= 16 \times 4 = 64$; vertices $= 64 \times 3 = 192$.`,
        String.raw`3D bytes: $192 \times 3 \times 4 = 2304$.`,
        String.raw`Both are drawn with <code>gl.TRIANGLES</code>, so <code>count</code> is the vertex count: 243 and 192.`,
      ],
      answer: String.raw`2D: 81 triangles, count 243, 1944 bytes. 3D: 64 triangles, count 192, 2304 bytes.`,
    },
    {
      id: 'ex-grid', title: 'Strips versus independent triangles for a grid', topic: 'primitives',
      problem: String.raw`A height field is a grid of $m \times k$ quads. How many vertices does it take to send it with <code>gl.TRIANGLES</code>, with one triangle strip per row, and with <code>drawElements</code> and shared vertices? Evaluate for $m = 4$ rows of $k = 5$ quads.`,
      steps: [
        String.raw`Triangles: $2mk = 40$. With TRIANGLES: $3 \cdot 40 = 120$ vertices.`,
        String.raw`One strip per row: a row of $k$ quads has $2k$ triangles, so $2k + 2 = 12$ vertices. Four rows: $48$ vertices (4 draw calls).`,
        String.raw`Shared vertices: the grid has $(m+1)(k+1) = 5 \cdot 6 = 30$ distinct vertices; <code>drawElements</code> with TRIANGLES then needs $120$ small indices that point into them.`,
      ],
      answer: String.raw`120 vertices, 48 vertices, or 30 vertices plus 120 indices.`,
    },
  ],
  code: [
    {
      title: 'gasket1.html: canvas and both shaders (WebGL 2)', lang: 'html',
      code: String.raw`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Sierpinski Gasket</title>
<script id="vertex-shader" type="x-shader/x-vertex">
#version 300 es
in vec4 aPosition;
void main()
{
    gl_PointSize = 1.0;
    gl_Position = aPosition;
}
</script>
<script id="fragment-shader" type="x-shader/x-fragment">
#version 300 es
precision mediump float;
out vec4 fColor;
void main()
{
    fColor = vec4(1.0, 0.0, 0.0, 1.0);
}
</script>
<script src="../Common/initShaders.js"></script>
<script src="../Common/MV.js"></script>
<script src="gasket1.js"></script>
</head>
<body>
<canvas id="gl-canvas" width="512" height="512">
Your browser does not support the HTML5 canvas element.
</canvas>
</body>
</html>`,
      explain: 'The page has one canvas (512 by 512 pixels, size set here in HTML) and two script elements whose type the browser does not execute, so they simply hold the GLSL source; their ids let initShaders find them. The vertex shader declares one per-vertex input aPosition and copies it to gl_Position, setting a 1-pixel point size. The fragment shader must declare a float precision, declares its own output fColor and writes opaque red. The three ordinary scripts load the shader helper, the MV.js vector library and the application, in that order. The text inside the canvas element appears only in browsers without canvas support.',
    },
    {
      title: 'gasket1.js: generate, upload, connect, draw', lang: 'javascript',
      code: String.raw`"use strict";
var gl;
const numPositions = 5000;

window.onload = function init() {
  var canvas = document.getElementById("gl-canvas");
  gl = canvas.getContext("webgl2");
  if (!gl) { alert("WebGL 2.0 isn't available"); return; }

  // 1. Generate the points with the random algorithm
  var vertices = [vec2(-1, -1), vec2(0, 1), vec2(1, -1)];
  var u = mix(vertices[0], vertices[1], 0.5);
  var v = mix(vertices[0], vertices[2], 0.5);
  var p = mix(u, v, 0.5);
  var positions = [p];
  for (var i = 0; i < numPositions - 1; ++i) {
    var j = Math.floor(Math.random() * 3);
    p = mix(positions[i], vertices[j], 0.5);
    positions.push(p);
  }

  // 2. WebGL state
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(1.0, 1.0, 1.0, 1.0);

  // 3. Compile and link the shaders, make the program current
  var program = initShaders(gl, "vertex-shader", "fragment-shader");
  gl.useProgram(program);

  // 4. Copy the positions into a GPU buffer
  var bufferId = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufferId);
  gl.bufferData(gl.ARRAY_BUFFER, flatten(positions), gl.STATIC_DRAW);

  // 5. Connect the bound buffer to the shader input aPosition
  var positionLoc = gl.getAttribLocation(program, "aPosition");
  gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(positionLoc);

  render();
};

function render() {
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.POINTS, 0, numPositions);
}`,
      explain: 'window.onload registers init to run after the page and all scripts have loaded. init looks up the canvas by id and asks it for a WebGL 2 context; if that fails it stops. Part 1 builds 5000 points: the start point is the midpoint of two side midpoints, so it is inside the triangle, and each new point is the midpoint between the previous point and a random vertex. Part 2 sets two pieces of state: the viewport covers the whole canvas and the clear color is opaque white (nothing is cleared yet). Part 3 compiles, links and selects the shader program. Part 4 creates a buffer, binds it as the current ARRAY_BUFFER and copies the flattened 32-bit floats into it (40 000 bytes). Part 5 looks up the index of aPosition, describes the bound buffer as 2 floats per vertex, tightly packed from byte 0, and enables that input. render clears the color buffer to white and runs the pipeline on 5000 vertices as points.',
    },
    {
      title: 'gasket2.js: recursive subdivision with filled triangles', lang: 'javascript',
      code: String.raw`var positions = [];
const numTimesToSubdivide = 5;

function triangle(a, b, c) {
  positions.push(a, b, c);
}

function divideTriangle(a, b, c, count) {
  if (count === 0) {
    triangle(a, b, c);                 // small enough: draw it
    return;
  }
  var ab = mix(a, b, 0.5);
  var ac = mix(a, c, 0.5);
  var bc = mix(b, c, 0.5);
  --count;
  divideTriangle(a, ab, ac, count);    // three corner triangles;
  divideTriangle(c, ac, bc, count);    // the middle one (ab, bc, ac)
  divideTriangle(b, bc, ab, count);    // is never drawn
}

// inside init(), instead of the random loop:
var vertices = [vec2(-1, -1), vec2(0, 1), vec2(1, -1)];
divideTriangle(vertices[0], vertices[1], vertices[2], numTimesToSubdivide);
// ... same buffer and attribute code as gasket1 ...

function render() {
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, positions.length);   // 3^6 = 729
}`,
      explain: 'triangle appends three vertices to positions. divideTriangle either stores the triangle (when count reaches 0) or computes the three side midpoints with mix and recurses on the three corner triangles, skipping the middle one. With 5 subdivisions there are 3 to the 5th = 243 triangles and 729 vertices. Only the geometry generation and the draw mode change from gasket1: the data path to the GPU is identical, and render uses gl.TRIANGLES so every group of three vertices is filled.',
    },
    {
      title: 'gasket4.js: 3D tetrahedra, per-vertex colors and the depth test', lang: 'javascript',
      code: String.raw`var positions = [], colors = [];
var baseColors = [vec3(1, 0, 0), vec3(0, 1, 0), vec3(0, 0, 1), vec3(0, 0, 0)];

function triangle(a, b, c, color) {
  colors.push(baseColors[color], baseColors[color], baseColors[color]);
  positions.push(a, b, c);
}
function tetra(a, b, c, d) {             // 4 faces, 4 colors
  triangle(a, c, b, 0); triangle(a, c, d, 1);
  triangle(a, b, d, 2); triangle(b, c, d, 3);
}
function divideTetra(a, b, c, d, count) {
  if (count === 0) { tetra(a, b, c, d); return; }
  var ab = mix(a, b, 0.5), ac = mix(a, c, 0.5), ad = mix(a, d, 0.5);
  var bc = mix(b, c, 0.5), bd = mix(b, d, 0.5), cd = mix(c, d, 0.5);
  --count;
  divideTetra(a, ab, ac, ad, count);
  divideTetra(ab, b, bc, bd, count);
  divideTetra(ac, bc, c, cd, count);
  divideTetra(ad, bd, cd, d, count);
}

// in init():
var v = [vec3(0.0, 0.0, -1.0), vec3(0.0, 0.9428, 0.3333),
         vec3(-0.8165, -0.4714, 0.3333), vec3(0.8165, -0.4714, 0.3333)];
divideTetra(v[0], v[1], v[2], v[3], 3);          // 768 vertices
gl.enable(gl.DEPTH_TEST);                         // hidden-surface removal

var cBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, cBuffer);
gl.bufferData(gl.ARRAY_BUFFER, flatten(colors), gl.STATIC_DRAW);
var colorLoc = gl.getAttribLocation(program, "aColor");
gl.vertexAttribPointer(colorLoc, 3, gl.FLOAT, false, 0, 0);
gl.enableVertexAttribArray(colorLoc);

var vBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
gl.bufferData(gl.ARRAY_BUFFER, flatten(positions), gl.STATIC_DRAW);
var positionLoc = gl.getAttribLocation(program, "aPosition");
gl.vertexAttribPointer(positionLoc, 3, gl.FLOAT, false, 0, 0);
gl.enableVertexAttribArray(positionLoc);

function render() {
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, positions.length);
}

/* vertex shader                      fragment shader
   #version 300 es                    #version 300 es
   in vec4 aPosition;                 precision mediump float;
   in vec4 aColor;                    in vec4 vColor;
   out vec4 vColor;                   out vec4 fColor;
   void main() {                      void main() {
     vColor = aColor;                   fColor = vColor;
     gl_Position = aPosition;         }
   }                                                         */`,
      explain: 'Each face of each final tetrahedron is pushed as three vertices with the same base color, so the colors array always has exactly one color per position. divideTetra splits a tetrahedron by its six edge midpoints into four corner tetrahedra and recurses; three levels give 64 tetrahedra, 256 triangles and 768 vertices. The four starting vertices lie on the unit sphere, inside the default view cube. Two separate buffers are used: each is bound, filled and then described by its own vertexAttribPointer call while it is bound, which is what ties a buffer to an attribute. The colors are sent as 3 floats but the shader declares vec4, so alpha is filled in as 1. gl.enable(gl.DEPTH_TEST) turns on the z-buffer once, and render clears both the color and the depth buffer every time it draws.',
    },
    {
      title: 'An interleaved buffer, a uniform and drawElements', lang: 'javascript',
      code: String.raw`// x, y, r, g, b for the 4 corners of a square
var data = new Float32Array([
  -0.5, -0.5,   1, 0, 0,
   0.5, -0.5,   0, 1, 0,
   0.5,  0.5,   0, 0, 1,
  -0.5,  0.5,   1, 1, 0 ]);
var buf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buf);
gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);  // no flatten needed

var STRIDE = 5 * 4;                                    // 20 bytes per vertex
gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, STRIDE, 0);
gl.vertexAttribPointer(colorLoc,    3, gl.FLOAT, false, STRIDE, 2 * 4);
gl.enableVertexAttribArray(positionLoc);
gl.enableVertexAttribArray(colorLoc);

var indices = new Uint16Array([0, 1, 2,  0, 2, 3]);    // two triangles
var iBuf = gl.createBuffer();
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuf);
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

// a uniform tint, the same for every fragment (shader: uniform vec4 uTint;)
var tintLoc = gl.getUniformLocation(program, "uTint");
gl.uniform4f(tintLoc, 1.0, 1.0, 1.0, 1.0);             // after useProgram

gl.clear(gl.COLOR_BUFFER_BIT);
gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
// same square without indices: gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);`,
      explain: 'The data are already a Float32Array, so they go straight into bufferData. Each vertex is 5 floats = 20 bytes, so both attributes use stride 20; the position starts at byte 0 and the color at byte 8, after the two position floats. The index buffer is bound to ELEMENT_ARRAY_BUFFER; drawElements reads 6 unsigned 16-bit indices from it and forms the triangles (0,1,2) and (0,2,3), reusing corners 0 and 2. The uniform is looked up with getUniformLocation and set with uniform4f; it must be set while the program is in use and stays the same for every vertex and fragment in the draw call. The last comment shows that the same four vertices in boundary order also draw the square as a fan.',
    },
  ],
  mistakes: [
    { wrong: 'gl.clearColor(1, 0, 0, 1) clears the canvas to red.', right: 'clearColor only sets the clear-color state. The canvas is cleared when gl.clear(gl.COLOR_BUFFER_BIT) is called.' },
    { wrong: 'gl.createBuffer or gl.bufferData makes a buffer current.', right: 'gl.bindBuffer makes a buffer current. createBuffer only creates it; bufferData fills whichever buffer is currently bound.' },
    { wrong: 'vertexAttribPointer can be called any time; it refers to the buffer by name.', right: 'It records the buffer bound to ARRAY_BUFFER at the moment of the call. With two buffers, bind each one before describing its attribute.' },
    { wrong: 'A strip with n vertices makes n/3 triangles (or n-1).', right: 'Strips and fans make n - 2 triangles; only gl.TRIANGLES makes floor(n/3).' },
    { wrong: 'Vertex colors are uniforms, because a whole triangle uses them.', right: 'A value that differs per vertex is an attribute (in in the vertex shader). A uniform is the same for every vertex in a draw call and cannot be changed inside a shader.' },
    { wrong: 'The fragment shader works without a precision statement, like the vertex shader.', right: 'Fragment shaders have no default float precision in GLSL ES; precision mediump float (or highp) is required.' },
    { wrong: 'gl.viewport(x, y, w, h) uses the top-left corner like HTML.', right: '(x, y) is the lower-left corner of the viewport, measured from the lower-left of the canvas. Mouse events, however, are measured from the top-left.' },
    { wrong: 'Enabling the depth test is enough for hidden-surface removal.', right: 'You must also clear the depth buffer every frame: gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT).' },
    { wrong: 'WebGL has functions for the camera and for mouse input.', right: 'WebGL has no viewing or input functions. Views come from transformation matrices; input comes from browser events.' },
    { wrong: 'Any four points make a quad that WebGL can fill.', right: 'WebGL fills only triangles. Four points may not be flat, simple or convex; split the shape into triangles.' },
  ],
  exam: [
    { point: 'The pipeline order is vertex shader, primitive assembly and clipping, rasterizer, fragment shader.', source: 'Week 4 Quiz; Exam 1; Practice Exam 2' },
    { point: 'Only the vertex and fragment processors are programmable in the course pipeline; the rasterizer is fixed function.', source: 'Week 3 Quiz' },
    { point: 'A WebGL application sends data to the GPU, and the GPU does the rendering.', source: 'Week 2 Quiz' },
    { point: 'Retained mode stores all vertices and moves them to the GPU as an array; it is faster and reduces bus traffic. Immediate mode is not "more advanced".', source: 'Week 2 Quiz; Exam 1; Practice Exam 1 Q11' },
    { point: 'gl.bindBuffer makes a buffer current; gl.bufferSubData replaces part of a buffer on the GPU.', source: 'Week 2 Quiz; Exam 1' },
    { point: 'gl.getAttribLocation returns the index of an in variable in the vertex shader.', source: 'Exam 1' },
    { point: 'A triangle strip with 6 vertices draws 4 triangles; a square needs 6 vertices with gl.TRIANGLES; a fan can draw a rectangle from its 4 corners.', source: 'Practice Exam 1 Q1-Q2; Week 3 Quiz' },
    { point: 'A sphere is modeled with triangle strips between latitudes and triangle fans at the poles.', source: 'Exam 1; Week 3 Quiz' },
    { point: 'Triangles are popular because they are always planar, simple and convex.', source: 'Exam 1' },
    { point: 'LINE_STRIP suits curves, LINE_LOOP suits polygon outlines, triangle strips suit surfaces.', source: 'Practice Exam 2' },
    { point: 'The 2x2x2 cube centered at the origin is the default view volume; the default camera is at the origin looking down -z.', source: 'Week 3 Quiz; Exam 1; Practice Exam 1 Q9' },
    { point: 'gl.viewport(x, y, w, h) specifies a rectangle of the canvas whose lower-left corner is (x, y).', source: 'Week 3 Quiz; Exam 1; Practice Exam 1 Q20' },
    { point: 'Per-vertex data use in, values to be interpolated use out, values constant for all vertices use uniform; uniforms cannot be changed in a shader.', source: 'Week 3 Quiz; Exam 1; Practice Exam 2' },
    { point: 'window.onload = init makes init run after the whole page is loaded; the target is the window and the callback is init.', source: 'Week 4 Quiz; Practice Exam 1 Q7-Q8' },
    { point: 'Hidden-surface removal needs gl.enable(gl.DEPTH_TEST) and clearing gl.DEPTH_BUFFER_BIT; without it the last object drawn wins.', source: 'Week 4 Quiz; Exam 1' },
  ],
  practice: [
    { q: String.raw`How many triangles does <code>gl.drawArrays(gl.TRIANGLE_FAN, 0, 7)</code> draw?`, opts: ['7', '6', '5', '2'], a: 2, topic: 'primitives',
      solution: String.raw`A fan makes $n - 2$ triangles: (0,1,2), (0,2,3), ..., (0,5,6), so $7 - 2 = 5$. Six would be the number of segments in a LINE_STRIP with 7 vertices, and 2 is $\lfloor 7/3 \rfloor$, the answer for gl.TRIANGLES.` },
    { q: 'Which call actually copies vertex data from JavaScript into GPU memory?', opts: ['gl.bufferData', 'gl.bindBuffer', 'gl.createBuffer', 'gl.vertexAttribPointer'], a: 0, topic: 'buffers',
      solution: 'bufferData copies the bytes into the currently bound buffer. createBuffer only makes an empty buffer object, bindBuffer only makes it current, and vertexAttribPointer only describes how the shader should read the bound buffer; none of them moves data.' },
    { q: String.raw`One interleaved buffer stores, per vertex, a <code>vec2</code> position followed by a <code>vec4</code> color (all floats). Which values of stride S and offset O are correct in <code>gl.vertexAttribPointer(colorLoc, 4, gl.FLOAT, false, S, O)</code>?`, opts: ['S = 16, O = 8', 'S = 6, O = 2', 'S = 24, O = 2', 'S = 24, O = 8'], a: 3, topic: 'buffers',
      solution: String.raw`Stride and offset are in <b>bytes</b>. A vertex is $2 + 4 = 6$ floats $= 24$ bytes; the color starts after 2 floats $= 8$ bytes. "6 and 2" counts floats instead of bytes, and 16 is the size of the color alone.` },
    { q: String.raw`A $512 \times 512$ canvas is clicked at browser coordinates $(384, 128)$ (origin top-left). What are the NDC coordinates of the click?`, opts: ['(−0.5, 0.5)', '(0.5, 0.5)', '(0.5, −0.5)', '(0.75, 0.25)'], a: 1, topic: 'viewing',
      solution: String.raw`$x = 2 \cdot 384/512 - 1 = 0.5$ and $y = 1 - 2 \cdot 128/512 = 0.5$. The click is right of center and near the top, so both are positive. $(0.5, -0.5)$ forgets to flip $y$; $(0.75, 0.25)$ divides by the size without rescaling to $[-1, 1]$.` },
    { q: 'An arrowhead-shaped quadrilateral (one vertex pushed inward) is drawn in a plane. Which property does it lack?', opts: ['Simple', 'Flat', 'Convex', 'It has no well-defined interior'], a: 2, topic: 'primitives',
      solution: 'The edges do not cross, so it is simple, and it lies in a plane, so it is flat. But a segment between the two "barbs" passes outside the shape, so it is not convex. It does have a well-defined interior; that would fail only for a nonsimple polygon. Split it into two triangles to draw it.' },
    { q: String.raw`In the recursive 2D gasket, <code>numTimesToSubdivide = 4</code>. What should the <code>count</code> argument of <code>gl.drawArrays(gl.TRIANGLES, 0, count)</code> be?`, opts: ['81', '243', '729', '12'], a: 1, topic: 'primitives',
      solution: String.raw`There are $3^4 = 81$ triangles, each stored with 3 vertices, so $3^5 = 243$ vertices. 81 counts triangles, not vertices; 729 is the answer for 5 subdivisions.` },
    { q: 'A WebGL 2 fragment shader fails to compile with a message that no precision is specified for float. What fixes it?', opts: ['Add #version 300 es after main()', 'Change out vec4 fColor to in vec4 fColor', 'Write to gl_FragColor instead', 'Add precision mediump float; near the top'], a: 3, topic: 'shaders',
      solution: 'GLSL ES gives the vertex shader a default float precision but not the fragment shader, so it must be declared. #version must be first, not after main; the color output must be out; gl_FragColor is the older GLSL ES 1.00 syntax and is not available with #version 300 es.' },
    { q: 'The 3D gasket shows back faces drawn over front faces. Which change fixes it?', opts: ['Call gl.enable(gl.DEPTH_TEST) once and clear with gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT in render', 'Draw with gl.TRIANGLE_STRIP instead of gl.TRIANGLES', 'Use requestAnimationFrame(render)', 'Set the alpha of the clear color to 0'], a: 0, topic: 'hsr',
      solution: 'Without the z-buffer each triangle overwrites earlier ones in program order. Enabling the depth test keeps the closest fragment, and clearing the depth buffer each frame resets the stored depths. The draw mode, animation and the clear alpha do not change visibility.' },
    { q: 'A system uses 6 bits per pixel as an index into a lookup table with 8 bits per color component. Which statement is correct?', opts: ['256 colors at once from 16.7 million', '64 colors at once from 262 144', '64 colors at once from about 16.7 million', 'about 16.7 million colors at once'], a: 2, topic: 'shaders',
      solution: String.raw`The index allows $2^6 = 64$ simultaneous colors. Each table entry has $3 \times 8 = 24$ bits, so the palette has $2^{24} \approx 16.7$ million colors. $262\,144 = 2^{18}$ would be the palette with 6 bits per component.` },
    { q: String.raw`After <code>gl.viewport(0, 0, 400, 400)</code>, at which window pixel (origin at the lower-left) does the NDC point $(-0.5, 0.5)$ appear?`, opts: ['(100, 100)', '(100, 300)', '(300, 100)', '(200, 300)'], a: 1, topic: 'viewing',
      solution: String.raw`$x_w = (-0.5 + 1) \cdot 400/2 = 100$ and $y_w = (0.5 + 1) \cdot 400/2 = 300$. The point is left of center and above center. $(100, 100)$ ignores the sign of $y$; $(300, 100)$ swaps the axes.` },
    { q: 'Which statement about the seven categories of graphics functions is true for WebGL?', opts: ['WebGL provides input functions for the mouse and keyboard', 'WebGL has a built-in camera function for viewing', 'Control functions are the ones that draw primitives', 'WebGL leaves input to the browser and builds views from transformations'], a: 3, topic: 'webgl',
      solution: 'WebGL concentrates on rendering. Input arrives as browser (HTML) events, and views are produced by transformation matrices such as those from lookAt and ortho in MV.js. Control functions set up the context, shaders and state; primitive functions (drawArrays, drawElements) draw.' },
    { q: String.raw`The vertex shader declares <code>in vec4 aPosition;</code> but the buffer is described with <code>vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)</code>. What are the $z$ and $w$ of <code>aPosition</code>?`, opts: ['z = 0, w = 1', 'z = 0, w = 0', 'undefined, so nothing is drawn', 'z = 1, w = 1'], a: 0, topic: 'shaders',
      solution: 'Missing components of a vertex attribute are filled with the defaults (0, 0, 0, 1): z becomes 0 and w becomes 1. That is why the 2D gasket can send vec2 data to a vec4 input and still get a valid point in the plane z = 0. w = 0 would describe a direction, not a point.' },
  ],
  takeaways: [
    'The Sierpinski gasket can be made randomly (move halfway toward a random vertex) or recursively (split, drop the middle, recurse); both depend on the triangle being convex.',
    'Modern WebGL is retained mode on the GPU: send the data once into a buffer, then draw what the GPU already holds.',
    'Graphics functions fall into primitive, attribute, viewing, transformation, input, control and query categories; WebGL itself has no viewing or input functions.',
    'Pipeline order: vertex shader, primitive assembly and clipping, rasterizer, fragment shader; only the shaders are programmable.',
    'Data path: createBuffer, bindBuffer, bufferData, getAttribLocation, vertexAttribPointer (describes the bound buffer), enableVertexAttribArray, drawArrays.',
    'Strips and fans make n - 2 triangles, TRIANGLES makes floor(n/3); triangles are always flat, simple and convex.',
    'Colors are floats in [0, 1]; additive RGB for displays, subtractive CMY for print; clearColor sets state and clear does the clearing.',
    'Default view: orthographic, 2x2x2 cube at the origin, camera looking down -z; the viewport maps NDC to a canvas rectangle whose origin is the lower-left corner.',
    'GLSL ES 3.00: #version 300 es, in/out/uniform, gl_Position, gl_PointSize, a required precision in fragment shaders and a declared out vec4 color.',
    'Hidden-surface removal: gl.enable(gl.DEPTH_TEST) once, clear DEPTH_BUFFER_BIT every frame.',
  ],
  refs: [
    { label: 'Textbook §2.1-2.2, The Sierpinski gasket; Programming two-dimensional applications' },
    { label: 'Textbook §2.3, The WebGL application programming interface' },
    { label: 'Textbook §2.4, Primitives and attributes (polygons, triangulation, text)' },
    { label: 'Textbook §2.5, Color (RGB, color tables, setting color attributes)' },
    { label: 'Textbook §2.6-2.7, Viewing and control functions' },
    { label: 'Textbook §2.8-2.10, The gasket program, polygons and recursion, the 3D gasket' },
    { label: 'Week 2, Week 3 and Week 4 quizzes' },
    { label: 'Practice Exam 1 and Exam 1' },
  ],
});
