/* CS4550 Computer Graphics Study Hub: Final Exam center data.
   window.FINAL holds the coverage map, the study guide, the formula sheet, the WebGL/GLSL reference,
   true/false traps, multiple-choice strategies and a 7-day plan. Three extra drill sets are appended to
   window.GENERATED at the end of this file (this file loads after js/data/finals.js and before js/app.js).
   Coverage evidence counts only real assessments: the weekly Canvas quizzes, Exam 1 (Oct 8),
   Practice Exam 1 and Practice Exam 2. A topic that appeared often is a good bet to study, not a promise. */
(function () {
  'use strict';

  /* ================================================================== COVERAGE */
  const coverage = [
    { topic: 'texture', chapter: 7, weight: 'high', label: 'Texture mapping: pipeline, API, sampling',
      evidence: 'PE2 Q1, Q2, Q4, Q19, Q20, Q21, Q22, Q34, Q38 (9 of 39); Week 10 Q6, Q7, Q11; Week 11 Q1-Q8, Q12, Q13; Week 14 Q6. 23 real items, the most of any topic after transformations.',
      note: 'Recurring sub-items: where the pixel pipeline merges (Rasterizer on this course key: Week 10 Q6, PE2 Q34, Week 14 Q6), texImage2D parameters, minification and mipmapping, moire, two-step mapping and the parametric cylinder/sphere, and the qualifier error count in the diffusion shader (PE2 Q21-Q22).' },
    { topic: 'lighting', chapter: 6, weight: 'high', label: 'Phong / Blinn-Phong lighting',
      evidence: 'PE2 Q7, Q9, Q10, Q16, Q17, Q18, Q37 (7); Week 9 Q3-Q8, Q10, Q11; Week 10 Q4. 16 real items.',
      note: 'The specular angle (r and v) was asked 3 times (Week 9 Q3, Week 10 Q4, PE2 Q37 part 2), the reflection formula twice (Week 9 Q4, PE2 Q16), shininess twice (Week 9 Q6, PE2 Q18), and "the halfway vector belongs to the specular term" twice (Week 9 Q8, PE2 Q10). Expect formula recognition, color reasoning (Week 9 Q5) and the brightest-diffuse-point puzzle (PE2 Q7).' },
    { topic: 'shading', chapter: 6, weight: 'high', label: 'Flat, Gouraud and Phong shading; normals',
      evidence: 'PE2 Q13, Q14, Q15; Week 10 Q3, Q5. 5 real items, 3 of them on the final-style practice exam.',
      note: 'What each method interpolates (Gouraud: colors, Phong: normals), which is cheapest (flat) and which is best for highlights (Phong), true normals of a sphere (Week 10 Q3, PE2 Q25).' },
    { topic: 'bump', chapter: 7, weight: 'high', label: 'Bump mapping',
      evidence: 'PE2 Q3, Q5, Q36, Q39 (Q5 and Q39 are the same statement pair); Week 14 Q1-Q5; Week 10 Q10. 10 real items.',
      note: 'Per-fragment normal perturbation, needs programmable shaders, the orange example, image identification. Week 14 (the last quiz before the final) was all bump mapping.' },
    { topic: 'transforms', chapter: 4, weight: 'high', label: 'Affine transformations and matrices (cumulative)',
      evidence: 'PE2 Q12, Q32, Q33, Q35; Exam 1 Q5, Q12, Q15, Q19, Q21, Q25, Q28, Q29; PE1 Q4, Q5, Q12, Q13, Q14, Q23, Q25, Q26; Week 6 Q1-Q4, Q6, Q7, Q9, Q11, Q12. 29 real items.',
      note: 'The final-style practice exam reused midterm items word for word (PE2 Q12 = Exam 1 Q25 style, PE2 Q35 = Exam 1 Q12). Matrix identification, order of composition, rigid body vs affine, vectors ignore translation.' },
    { topic: 'viewing', chapter: 5, weight: 'high', label: 'Camera frames and lookAt',
      evidence: 'PE2 Q6 (camera basis calculation), Q9 (lookAt); Week 8 Q2, Q4, Q5, Q6, Q9; Exam 1 Q1, Q2, Q24; PE1 Q9, Q20; Week 3 Q3, Q10; Week 2 Q9. 14 real items.',
      note: 'Camera-basis multiple choice (PE2 Q6) uses the n = normalize(at - eye) convention in its options; the textbook uses n = normalize(eye - at). Work out which one the options use before choosing. Order of frames and the matrix order in gl_Position are frequent.' },
    { topic: 'pipeline', chapter: 1, weight: 'high', label: 'Pipeline order and stage jobs (cumulative)',
      evidence: 'PE2 Q23, Q24; Exam 1 Q9, Q16, Q17; PE1 Q11, Q21; Week 4 Q3; Week 3 Q11; Week 2 Q5, Q8; Week 1 Q11. 12 real items.',
      note: 'The stage-order question appeared on Week 4, Exam 1 and PE2. Also: what is interpolated by the rasterizer, how many stages are programmable (2), immediate vs retained mode.' },
    { topic: 'shaders', chapter: 2, weight: 'high', label: 'GLSL qualifiers and shader code',
      evidence: 'PE2 Q21, Q22 (tagged texture), Q31; Exam 1 Q4, Q10, Q11, Q22, Q26; PE1 Q15, Q16, Q17, Q19; Week 3 Q1, Q2, Q7, Q8, Q9; Week 4 Q4; Week 1 Q6. 17 real items plus the 2 PE2 code items.',
      note: 'in / out / uniform from the vertex shader point of view (PE2 Q31), samplers are uniforms, uniforms are read-only, "how many errors" code reading.' },
    { topic: 'projection', chapter: 5, weight: 'medium', label: 'Projections and normalization',
      evidence: 'PE2 Q8, Q10 (II), Q37 (1); Week 8 Q1, Q3, Q7, Q8, Q10, Q11; Exam 1 Q5 (B); PE1 Q23. 7 tagged items plus 4 statement halves.',
      note: 'Projection normalization (translate + scale), perspective is not affine but keeps lines, clip coordinates are not the normalized system (NDC is), perspective vs frustum, isometric/dimetric/trimetric.' },
    { topic: 'hsr', chapter: 5, weight: 'medium', label: 'Hidden-surface removal and polygon offset',
      evidence: 'PE2 Q11; Week 9 Q1, Q2, Q9; Week 4 Q11; Exam 1 Q3. 6 real items.',
      note: 'Enable DEPTH_TEST and clear DEPTH_BUFFER_BIT every frame, z-buffer stores depth not color, last-drawn wins without HSR, broken mesh lines from numerical depth errors fixed by polygon offset.' },
    { topic: 'buffers', chapter: 7, weight: 'medium', label: 'Framebuffer, buffers, readPixels',
      evidence: 'Week 10 Q1, Q2, Q8, Q9; PE2 Q27; Week 2 Q1, Q4; Week 4 Q8. 8 real items.',
      note: 'Framebuffer depth k decides precision and can reach hundreds of bits, 32-bit RGBA = 8 bits per channel, readPixels reads from the framebuffer and is slow, GPUs have their own memory, double buffering.' },
    { topic: 'envmap', chapter: 7, weight: 'medium', label: 'Environment (cube) maps',
      evidence: 'Week 11 Q9, Q10, Q11. 3 real items; none on PE2, but generated finals drill it 11 times.',
      note: 'Pick the cube face from the largest-magnitude component and its sign, in vec3 + uniform samplerCube, the four standard limitations.' },
    { topic: 'primitives', chapter: 2, weight: 'medium', label: 'Primitive types and counts',
      evidence: 'PE2 Q28, Q29, Q30; Exam 1 Q13, Q23; PE1 Q1, Q2; Week 3 Q5, Q6; Week 4 Q12; Week 6 Q10. 11 real items.',
      note: 'LINE_STRIP for curves, TRIANGLE_STRIP for surfaces, LINE_LOOP for outlines (PE2 Q28-Q30), strip/fan count n - 2, sphere = strips + fans at the poles, why triangles.' },
    { topic: 'geometry', chapter: 4, weight: 'medium', label: 'Points, vectors, frames, meshes',
      evidence: 'PE2 Q25, Q26; Exam 1 Q8; PE1 Q6; Week 6 Q5, Q8; Week 5 Q5, Q9, Q10, Q11. 10 real items.',
      note: 'Angle from the dot product, normal from a cross product, geometry vs topology, frames vs coordinate systems, convex hull and affine sums.' },
    { topic: 'webgl', chapter: 2, weight: 'medium', label: 'WebGL application code',
      evidence: 'PE2 Q27; Exam 1 Q20, Q27; PE1 Q7, Q8, Q22; Week 4 Q2, Q10; Week 3 Q4; Week 2 Q7, Q10; Week 1 Q4, Q7. 13 real items.',
      note: 'bindBuffer makes a buffer current, bufferSubData updates part of it, getAttribLocation returns an attribute index, what is done before drawing (readPixels is not), window.onload = init.' },
    { topic: 'interaction', chapter: 3, weight: 'low', label: 'Events, input devices, animation',
      evidence: 'Exam 1 Q18, Q30, Q31; PE1 Q3, Q10, Q18; Week 5 Q1-Q4, Q6-Q8; Week 4 Q5-Q7, Q9. 17 real items, but none on PE2.',
      note: 'Heavily tested before the midterm, absent from the final-style practice exam. Review window-to-clip conversion, event vs request mode, requestAnimationFrame and double buffering in case a cumulative item returns.' },
    { topic: 'intro', chapter: 1, weight: 'low', label: 'Applications, systems, cameras, color',
      evidence: 'Exam 1 Q6, Q7, Q14; PE1 Q24; Week 1 Q1-Q3, Q5, Q8-Q10; Week 2 Q2, Q3, Q6; Week 4 Q1. 15 real items, none on PE2.',
      note: 'Framebuffer definition, rasterization vs shading images, pinhole projection (x/z, y/z), additive vs subtractive color. Low priority for the final, quick to review.' },
  ];

  /* ================================================================== STUDY GUIDE */
  const guide = [
    { id: 'g-pipeline', title: 'The graphics pipeline and the two pipelines', chapter: 1, topics: ['pipeline', 'intro'],
      html: String.raw`<p>WebGL renders by streaming vertices through a fixed sequence of stages. Know the order, what each stage does, and which stages you program.</p>
<ol>
<li><b>Vertex shader</b> (programmable, once per vertex): transforms the vertex to clip coordinates (writes <code>gl_Position</code>) and computes per-vertex values such as colors, normals, texture coordinates.</li>
<li><b>Primitive assembly and clipping</b>: groups vertices into points, lines and triangles, and clips them against the view volume ($-w \le x,y,z \le w$).</li>
<li><b>Perspective division and viewport</b> (fixed): $(x,y,z,w) \mapsto (x/w, y/w, z/w)$ gives normalized device coordinates (NDC), then the viewport maps NDC to window pixels.</li>
<li><b>Rasterizer</b> (fixed): finds the pixels each primitive covers, creates one <b>fragment</b> per pixel, and <b>interpolates</b> every <code>out</code> variable of the vertex shader.</li>
<li><b>Fragment shader</b> (programmable, once per fragment): computes the fragment color, often with texture lookups.</li>
<li><b>Per-fragment tests and the framebuffer</b>: depth test, blending, then the color is written to the framebuffer.</li>
</ol>
<div class="callout">Exam order: Vertex shader &rarr; Primitive assembly (and clipping) &rarr; Rasterizer &rarr; Fragment shader. Asked on Week 4 Q3, Exam 1 Q16 and PE2 Q23. "In the context of the course" exactly <b>2</b> stages are programmable (Week 3 Q11).</div>
<h4>Fragments</h4>
<p>A fragment is a potential pixel. It carries a location, a color and a depth (Week 2 Q5), plus any interpolated values such as normals and texture coordinates (PE2 Q24). Uniforms (light position, shininess, rotation angle) are not interpolated.</p>
<h4>Immediate vs retained mode</h4>
<p>Immediate mode sends each vertex to the GPU as soon as it is generated. Retained mode stores all vertices in an array, sends the array to a GPU buffer once, and reuses it. Retained mode is much faster and uses far less CPU-GPU bus traffic (Exam 1 Q17, PE1 Q11). Immediate mode is the older approach, not the more advanced one (Week 2 Q8).</p>
<h4>Geometry pipeline and pixel (texel) pipeline</h4>
<p>Vertices and texture coordinates travel down the <b>geometry</b> pipeline. Images go down a separate <b>pixel</b> pipeline into texture memory (Week 11 Q3). The two meet where texels are applied to fragments.</p>
<div class="callout warn">Instructor key: the pixel pipeline merges with the geometry pipeline at the <b>Rasterizer</b> (Week 10 Q6, PE2 Q34, Week 14 Q6). The current textbook text says the merge happens with fragment processing after rasterization; on this professor's exams answer <b>Rasterizer</b>.</div>
<h4>CPU and GPU roles</h4>
<p>The JavaScript application runs on the CPU and sends data (buffers, uniforms, textures) <b>to the GPU</b>; the GPU does all the rendering (Week 2 Q7). Shaders run on the GPU, which has its own memory (Week 10 Q9).</p>` },

    { id: 'g-webgl', title: 'A WebGL 2 program, step by step', chapter: 2, topics: ['webgl', 'primitives', 'buffers'],
      html: String.raw`<p>Every program in the course follows the same skeleton. Learn it as a sequence so you can spot a missing or misplaced call.</p>
<pre class="code" data-lang="javascript">window.onload = function init() {
  const canvas = document.getElementById("gl-canvas");
  gl = canvas.getContext("webgl2");
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(1.0, 1.0, 1.0, 1.0);
  gl.enable(gl.DEPTH_TEST);

  const program = initShaders(gl, "vertex-shader", "fragment-shader");
  gl.useProgram(program);

  const vBuffer = gl.createBuffer();               // 1. create
  gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);         // 2. make current
  gl.bufferData(gl.ARRAY_BUFFER, flatten(positions), gl.STATIC_DRAW); // 3. fill

  const aPosition = gl.getAttribLocation(program, "aPosition");
  gl.vertexAttribPointer(aPosition, 4, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(aPosition);

  modelViewLoc = gl.getUniformLocation(program, "uModelViewMatrix");
  render();
};

function render() {
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(modelViewLoc, false, flatten(modelViewMatrix));
  gl.drawArrays(gl.TRIANGLES, 0, positions.length);
  requestAnimationFrame(render);
}</pre>
<ul>
<li><code>window.onload = init</code> waits until the whole page (HTML, shaders, scripts) is loaded; the target is the window and the callback is <code>init</code> (PE1 Q7-Q8).</li>
<li>The canvas size is set in the HTML (<code>width</code>/<code>height</code> attributes); <code>clearColor</code> only sets state, <code>clear</code> does the clearing (Week 1 Q4).</li>
<li><code>bindBuffer</code> makes a buffer current (Week 2 Q10); <code>bufferSubData</code> replaces part of it, with a <b>byte</b> offset (Exam 1 Q20).</li>
<li><code>getAttribLocation</code> returns the index of an <code>in</code> variable of the vertex shader (Exam 1 Q27).</li>
<li>Setup before drawing: viewport, clear color, clear, enable depth test. <code>readPixels</code> is not setup; it reads results back afterwards (PE2 Q27).</li>
</ul>
<h4>Primitive counts for n vertices</h4>
<p>POINTS: $n$ points. LINES: $n/2$ segments. LINE_STRIP: $n-1$. LINE_LOOP: $n$ (closes the loop). TRIANGLES: $n/3$. TRIANGLE_STRIP and TRIANGLE_FAN: $n-2$.</p>
<p>Best uses (PE2 Q28-Q30): LINE_STRIP for curves, LINE_LOOP for polygon outlines, TRIANGLE_STRIP for surfaces. A sphere uses strips for the bands and fans at the poles (Exam 1 Q13). Triangles are popular because they are always planar, simple and convex (Exam 1 Q23).</p>
<h4>drawArrays vs drawElements</h4>
<p>A cube with <code>drawArrays(gl.TRIANGLES)</code> needs $6 \times 2 \times 3 = 36$ vertices. With <code>drawElements</code> each of the 8 corners is stored once and an index (element) array of 36 indices describes the triangles. drawElements separates geometry (positions) from topology (which vertices form each face), which is why it is preferred for complex meshes (Week 6 Q4, PE2 Q12 II).</p>
<h4>Double buffering and animation</h4>
<p>The display reads the <b>front</b> buffer while the program draws into the <b>back</b> buffer; then they swap (Week 4 Q8). <code>requestAnimationFrame(render)</code> asks the browser to show the frame at its next refresh and calls render again; wrap it in <code>setTimeout</code> to slow an animation down (Week 4 Q9).</p>` },

    { id: 'g-shaders', title: 'GLSL ES 3.00 shaders and qualifiers', chapter: 2, topics: ['shaders'],
      html: String.raw`<p>Shaders are small GPU programs. The vertex shader runs once per vertex, the fragment shader once per fragment.</p>
<pre class="code" data-lang="glsl">#version 300 es
in vec4 aPosition;            // per-vertex data from a buffer
in vec4 aColor;
uniform mat4 uModelView;      // same for every vertex of the draw call
uniform mat4 uProjection;
out vec4 vColor;              // interpolated by the rasterizer
void main() {
    gl_Position = uProjection * uModelView * aPosition;
    vColor = aColor;
}</pre>
<pre class="code" data-lang="glsl">#version 300 es
precision mediump float;      // required: fragment shaders have no default float precision
in vec4 vColor;               // arrives interpolated
out vec4 fColor;              // user-declared output color
void main() {
    fColor = vColor;
}</pre>
<h4>Qualifiers (vertex shader point of view, PE2 Q31)</h4>
<ul>
<li><code>uniform</code>: the same for all vertices (matrices, light data, angle, samplers). Read-only in shaders; only the application changes it (Week 3 Q2).</li>
<li><code>out</code>: values that will be interpolated (vertex shader output).</li>
<li><code>in</code>: different for each vertex (attributes). In the fragment shader, <code>in</code> receives the interpolated values.</li>
</ul>
<div class="callout">A sampler (<code>sampler2D</code>, <code>samplerCube</code>) is always a <code>uniform</code>. Texture coordinates arriving in a fragment shader are always <code>in</code> (PE2 Q21-Q22, Week 11 Q10).</div>
<h4>Old syntax vs WebGL 2</h4>
<p>GLSL ES 1.00 (WebGL 1): <code>attribute</code>, <code>varying</code>, <code>gl_FragColor</code>, <code>texture2D</code>, <code>textureCube</code>. GLSL ES 3.00 (WebGL 2): <code>#version 300 es</code> on the first line, <code>in</code>/<code>out</code>, a declared <code>out vec4 fColor</code>, and the single overloaded <code>texture()</code>. Some course questions still show the old functions; PE2 Q21 counted only the two qualifier errors.</p>
<h4>Course naming convention</h4>
<p><code>a</code> = attribute (application to vertex shader), <code>u</code> = uniform, <code>v</code> = vertex output that is interpolated, <code>f</code> = fragment output (Week 3 Q8).</p>
<h4>Precision</h4>
<p><code>mediump</code> is guaranteed on every WebGL implementation; most devices support <code>highp</code>, but the course states that requesting <code>highp</code> may fail on older mobile hardware (PE2 Q22).</p>
<h4>Efficiency rule</h4>
<p>To change every vertex by a value the user picks, send the value once as a uniform and do the math in the vertex shader (Exam 1 Q11). A uniform color gives no interpolation at all (Week 3 Q9).</p>` },

    { id: 'g-interaction', title: 'Interaction and animation (cumulative review)', chapter: 3, topics: ['interaction'],
      html: String.raw`<p>This was midterm material and did not appear on PE2, so review it quickly.</p>
<ul>
<li><b>Window to clip coordinates.</b> Mouse positions are in window coordinates (origin top-left, y down). Convert with
$x_{clip} = -1 + \dfrac{2x_w}{W}$, $y_{clip} = -1 + \dfrac{2(H - y_w)}{H}$. The $H - y_w$ flips y because WebGL's y points up (Week 5 Q3, Q7, Q8).</li>
<li><b>Events.</b> Buttons and menus need an HTML id; the keyboard handler attaches to <code>window.onkeydown</code> with no id (Week 5 Q2). <code>event.keyCode</code> is a number, not a character (Week 5 Q6).</li>
<li><b>Devices.</b> Data tablet: absolute position, the predecessor of touch screens (course key, Week 4 Q6-Q7). Mouse and trackball: relative motion.</li>
<li><b>Logical devices and modes.</b> A device is defined by what it returns, so an on-screen keyboard is a logical keyboard. Event mode (event queue plus callbacks) scales better than request mode when there are many mostly quiet devices (Exam 1 Q18).</li>
<li><b>Picking with color.</b> Draw each object off-screen in a unique flat color, then <code>readPixels</code> under the mouse (Week 5 Q4).</li>
</ul>` },

    { id: 'g-geometry', title: 'Points, vectors, frames and homogeneous coordinates', chapter: 4, topics: ['geometry'],
      html: String.raw`<ul>
<li>Point minus point = vector; point plus vector = point. A sum of points is only meaningful as an <b>affine sum</b> $\alpha_1P_1 + \dots + \alpha_nP_n$ with $\sum\alpha_i = 1$. With all $\alpha_i \ge 0$ it is a convex combination; all such combinations form the <b>convex hull</b> (Week 5 Q9-Q10).</li>
<li>Homogeneous coordinates: a point has $w = 1$, a vector has $w = 0$. Translation therefore leaves vectors unchanged (PE2 Q32).</li>
<li>Angle: $\cos\theta = \dfrac{u\cdot v}{|u||v|}$. Example: $(2,2,1)\cdot(0,1,1) = 3$, $|u| = 3$, $|v| = \sqrt2$, so $\theta = 45^\circ$ (Exam 1 Q8).</li>
<li>Normal to the plane through $p, q, r$: $(q-p)\times(r-p)$ (PE1 Q6). Counter-clockwise order seen from outside gives an outward normal (Week 6 Q9).</li>
<li>A <b>frame</b> is basis vectors plus an origin; a coordinate system (basis) alone cannot locate points (Week 5 Q11).</li>
<li><b>Geometry</b> = vertex positions; <b>topology</b> = how vertices connect. Topology holds even if geometry changes (Week 6 Q8, PE2 Q26).</li>
<li>Sphere of radius 1 at the origin: the normal at $p$ is $p$ itself, e.g. $(0,0,1)$ at the north pole (PE2 Q25).</li>
</ul>` },

    { id: 'g-transforms', title: 'Affine transformations', chapter: 4, topics: ['transforms'],
      html: String.raw`<p>All affine transformations are 4&times;4 matrices acting on column vectors. That is the main advantage of homogeneous coordinates (Week 6 Q6, Exam 1 Q5, PE2 Q12).</p>
$$T(d)=\begin{bmatrix}1&0&0&d_x\\0&1&0&d_y\\0&0&1&d_z\\0&0&0&1\end{bmatrix}\quad S(s)=\begin{bmatrix}s_x&0&0&0\\0&s_y&0&0\\0&0&s_z&0\\0&0&0&1\end{bmatrix}$$
$$R_z(\theta)=\begin{bmatrix}\cos\theta&-\sin\theta&0&0\\\sin\theta&\cos\theta&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}\quad R_y(\theta)=\begin{bmatrix}\cos\theta&0&\sin\theta&0\\0&1&0&0\\-\sin\theta&0&\cos\theta&0\\0&0&0&1\end{bmatrix}$$
<h4>Recognizing a matrix</h4>
<ul>
<li>The axis whose row and column are untouched is the rotation axis. $R_y$ has $+\sin$ in the top-right, the opposite sign pattern from $R_x$ and $R_z$ (Exam 1 Q12, PE2 Q35).</li>
<li>A single off-diagonal 1 is a shear: a 1 in row 3, column 2 means $z' = z + y$, a shear of z by y with $\cot\theta = 1$, so $45^\circ$ (Exam 1 Q28, PE1 Q13).</li>
<li>Last column = translation. Diagonal with a $-1$ = reflection (a scaling with a negative factor; Week 6 Q1, Exam 1 Q21).</li>
<li>Decompose $M = T\,S\,R$: read T from the last column, then factor the scales out of the rows of the upper block (Exam 1 Q29).</li>
</ul>
<h4>Order</h4>
<p>The matrix nearest the point acts first: in $p' = ABCp$, C is first (Week 6 Q12). "Translate, then scale" is $STP$ (Exam 1 Q15). Rotation about a fixed point $p_f$: $M = T(p_f)\,R(\theta)\,T(-p_f)$. Instance transformation: $M = T\,R\,S$.</p>
<h4>Inverses and commuting</h4>
<p>$T^{-1}(d) = T(-d)$, $S^{-1}(s) = S(1/s)$, $R^{-1}(\theta) = R(-\theta) = R^T(\theta)$, $H^{-1}(\theta) = H(-\theta)$ (PE1 Q12). Two scalings commute; two translations commute; rotations about the same axis commute; general 3-D rotations and rotation-translation pairs do not (PE1 Q4, Week 8 Q5).</p>
<h4>Properties</h4>
<p>Affine maps preserve lines and parallelism. Rigid-body maps (rotation, translation) also preserve distances and angles (Exam 1 Q19, PE2 Q33). Any shear can be built from rotations and a scaling (Exam 1 Q25). GLSL expects column-major data; MV.js <code>flatten</code> transposes for you, and the transpose argument of <code>uniformMatrix4fv</code> is <code>false</code> (Week 6 Q11).</p>` },

    { id: 'g-viewing', title: 'Camera frames and lookAt', chapter: 5, topics: ['viewing'],
      html: String.raw`<p>Frames in order: object (model) &rarr; world &rarr; eye (camera) &rarr; clip &rarr; normalized device &rarr; window (Exam 1 Q1). The model-view matrix covers the first two steps, the projection matrix makes clip coordinates, the divide by w makes NDC, the viewport makes window coordinates.</p>
<p>Default camera: at the origin, looking down $-z$, y up; default view volume is the cube $[-1,1]^3$ (Week 3 Q3, PE1 Q9).</p>
<h4>lookAt(eye, at, up), textbook convention</h4>
$$n = \frac{eye - at}{|eye - at|},\qquad u = \frac{up \times n}{|up \times n|},\qquad v = n \times u$$
<p>The camera looks along $-n$. The view matrix is a rotation (rows $u, v, n$) times a translation by $-eye$, so it is a <b>rigid-body</b> transformation (Week 8 Q2). <code>up</code> must not be parallel to the viewing direction, or $up \times n = 0$.</p>
<h4>Worked example (PE2 Q6 data)</h4>
<p>$eye = (3,2,2)$, $at = (2,1,1)$, $up = (0,1,0)$.</p>
<ul>
<li>Textbook: $n = (1,1,1)/\sqrt3$, $u = (0,1,0)\times(1,1,1) = (1,0,-1)/\sqrt2$, $v = n \times u = (-1,2,-1)/\sqrt6$.</li>
<li>Options that define n from eye toward at: $n = (-1,-1,-1)/\sqrt3$, $u = (-1,0,1)/\sqrt2$, $v = (-1,2,-1)/\sqrt6$. That is option A on PE2. Note $v$ is the same either way.</li>
</ul>
<div class="callout">Elimination test: n must be parallel to $eye - at$, u must be perpendicular to up (its y component is 0 when up is the y axis), and all three must be unit length and mutually perpendicular.</div>
<p>Spinning about the line of sight with eye and at fixed changes only <code>up</code> (Week 8 Q4, Q9). With lookAt we give eye, at and up instead of rotation angles; R and T do not commute (Week 8 Q5).</p>
<pre class="code" data-lang="glsl">gl_Position = uProjectionMatrix * uModelViewMatrix * aPosition;   // model-view acts first</pre>` },

    { id: 'g-projection', title: 'Projections, normalization and NDC', chapter: 5, topics: ['projection'],
      html: String.raw`<h4>Classical views</h4>
<p>Parallel: orthographic (multiview), axonometric (isometric: 3 equal angles, dimetric: 2, trimetric: none; Week 8 Q8), oblique. Perspective: one, two or three vanishing points. Parallel lines stay parallel under orthographic projection; perspective is neither linear in z nor affine, and parallel lines converge (Week 8 Q3). Perspective still maps lines to lines (PE2 Q10).</p>
<h4>Orthographic</h4>
<p><code>ortho(l, r, b, t, n, f)</code> maps the box to the cube $[-1,1]^3$ with $N = S\,T$: translate the center to the origin, then scale to size 2 (PE2 Q8: projection normalization = translation + scaling). Near and far are distances, so $z_e = -n \mapsto -1$ and $z_e = -f \mapsto +1$.</p>
<h4>Perspective</h4>
<p>Simple projection onto $z = d$: $x_p = \dfrac{x}{z/d}$, $y_p = \dfrac{y}{z/d}$, done with a matrix that sets $w = z/d$ followed by the divide.</p>
<p><code>perspective(fovy, aspect, near, far)</code> is the simplified, symmetric version of <code>frustum(l, r, b, t, near, far)</code> (Week 8 Q7, Q10). With $f = \cot(\text{fovy}/2)$:</p>
$$P=\begin{bmatrix}f/\text{aspect}&0&0&0\\0&f&0&0\\0&0&-\frac{far+near}{far-near}&-\frac{2\,far\cdot near}{far-near}\\0&0&-1&0\end{bmatrix}$$
<p>So $w_{clip} = -z_e$ and $z_{ndc} = \dfrac{far+near}{far-near} + \dfrac{2\,far\cdot near}{(far-near)\,z_e}$. Depth is non-linear: most NDC depth range is used near the near plane. Example: near 1, far 9, the point with $z_{ndc} = 0$ is at $z_e = -1.8$, not $-5$. Keep near as large as possible; near = 0 breaks the depth buffer.</p>
<h4>Normalization</h4>
<p>Every projection is turned into an orthographic projection of the default view volume, so one pipeline handles both (Week 8 Q11). Clip coordinates come before the divide and are <b>not</b> normalized; NDC is the normalized system (Exam 1 Q5, PE1 Q23, PE2 Q37).</p>
<h4>Viewport</h4>
<p><code>gl.viewport(x, y, w, h)</code>: $(x, y)$ is the <b>lower-left</b> corner (Exam 1 Q2). Window position: $x_w = x + \frac{(x_{ndc}+1)}{2}w$, $y_w = y + \frac{(y_{ndc}+1)}{2}h$. Match the aspect ratio of the projection to the viewport to avoid stretching.</p>` },

    { id: 'g-hsr', title: 'Hidden-surface removal, culling and meshes', chapter: 5, topics: ['hsr'],
      html: String.raw`<ul>
<li><b>Z-buffer</b> (image space): keeps the smallest depth seen so far at every pixel and stores <b>depth</b>, not color (Week 9 Q2). Polygons can be drawn in any order.</li>
<li>In WebGL: <code>gl.enable(gl.DEPTH_TEST)</code> once, and <code>gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)</code> every frame. Leaving out the depth bit is wrong (Week 4 Q11, Week 9 Q9).</li>
<li>Without HSR the <b>last</b> object drawn wins a pixel (Exam 1 Q3).</li>
<li><b>Back-face culling</b>: <code>gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);</code> Front faces are counter-clockwise by default. Enough by itself only for a single convex closed object.</li>
<li><b>Painter's algorithm</b> (object space): sort by depth and draw back to front; fails for cyclic overlap and piercing polygons.</li>
<li><b>Polygon offset</b>: <code>gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.0, 2.0);</code> pushes filled polygons slightly away so outlines drawn at the same depth are not broken up. Broken mesh lines are caused by numerical depth errors (course key, Week 9 Q1; PE2 Q11).</li>
</ul>` },

    { id: 'g-lighting', title: 'Light sources and the Phong reflection model', chapter: 6, topics: ['lighting'],
      html: String.raw`<h4>Light sources</h4>
<ul>
<li><b>Ambient</b>: uniform light everywhere; it still depends on the color of the sources (a red light makes red ambient; Week 9 Q7).</li>
<li><b>Point source</b>: intensity falls with the inverse square of distance (PE2 Q9).</li>
<li><b>Spotlight</b>: a point source limited to a cone, often with falloff $\cos^e\phi$ (Week 9 Q7).</li>
<li><b>Distant source</b>: <code>vec4(x, y, z, 0.0)</code>; the light direction is the same everywhere, so it is <b>cheaper</b> than a near source (PE2 Q11).</li>
<li>General area sources are hard because we would integrate over the whole source (Week 9 Q10).</li>
</ul>
<h4>The four vectors</h4>
<p>At a surface point: $n$ (normal), $l$ (toward the light), $v$ (toward the viewer), $r$ (mirror direction of $l$). All unit length.</p>
$$r = 2(l\cdot n)\,n - l$$
<h4>Phong reflection model</h4>
$$I = k_aL_a + \frac{1}{a+bd+cd^2}\Big(k_dL_d\max(l\cdot n,0) + k_sL_s\max(r\cdot v,0)^{\alpha}\Big)$$
<ul>
<li>Diffuse (Lambert) depends on $l\cdot n$ only, so it is <b>view-independent</b>. Brightest diffuse point = where $l$ is parallel to $n$ (PE2 Q7: light straight above the north pole, at $(0,0,z)$ with $z > 2$).</li>
<li>Specular depends on the angle between $r$ and $v$ (Week 9 Q3, Week 10 Q4); it is view-dependent (PE2 Q37).</li>
<li>$\alpha$ (shininess) sets the size of the highlight: larger $\alpha$ = smaller, sharper (Week 9 Q6, PE2 Q18).</li>
<li>Distance attenuation is quadratic and multiplies diffuse and specular, not ambient (Week 9 Q11).</li>
<li>Each term is computed separately for R, G and B: light color times material color component by component. Example: material diffuse (1, 0.8, 0) under white light gives mostly red and green (Week 9 Q5).</li>
</ul>
<h4>Blinn-Phong (modified Phong)</h4>
<p>Replace $r\cdot v$ by $n\cdot h$ in the <b>specular</b> term, with $h = \dfrac{l+v}{|l+v|}$: $I_s = k_sL_s\max(n\cdot h,0)^{\beta}$. A smaller angle between $n$ and $h$ means a brighter, shinier spot (Week 9 Q8). Using h in the diffuse term is <b>not</b> Blinn-Phong (PE2 Q10).</p>
<pre class="code" data-lang="glsl">vec3 L = normalize(uLightPosition.xyz - pos);   // toward light
vec3 E = normalize(-pos);                         // toward eye (eye at origin)
vec3 H = normalize(L + E);
float Kd = max(dot(L, N), 0.0);
float Ks = pow(max(dot(N, H), 0.0), uShininess);
vec4 specular = Ks * uSpecularProduct;
if (dot(L, N) &lt; 0.0) specular = vec4(0.0, 0.0, 0.0, 1.0);
vColor = uAmbientProduct + Kd * uDiffuseProduct + specular;</pre>` },

    { id: 'g-shading', title: 'Polygonal shading and normals', chapter: 6, topics: ['shading', 'lighting'],
      html: String.raw`<table><tr><th>Method</th><th>Lighting computed</th><th>Interpolates</th><th>Notes</th></tr>
<tr><td>Flat</td><td>once per polygon</td><td>nothing</td><td>cheapest; Mach bands on curved models</td></tr>
<tr><td>Gouraud (smooth)</td><td>at each vertex (vertex shader)</td><td>colors</td><td>misses highlights inside large polygons (PE2 Q14)</td></tr>
<tr><td>Phong</td><td>at each fragment (fragment shader)</td><td>normals</td><td>best highlights, most expensive (PE2 Q13, Q15)</td></tr></table>
<ul>
<li>The <b>Phong reflection model</b> (the equation) is not the same as <b>Phong shading</b> (interpolate normals, light every fragment).</li>
<li>Smooth shading needs a normal at every vertex, usually the normalized average of the face normals that meet there (Week 10 Q5, course key TT).</li>
<li>For a sphere built by subdividing a tetrahedron, the true vertex normal is the vertex position itself, <code>vec4(a[0], a[1], a[2], 0.0)</code>; a cross product of two edges gives one flat face normal (Week 10 Q3). Each subdivision multiplies the triangle count by 4.</li>
<li>Normals transform with the <b>normal matrix</b>, the inverse transpose of the upper-left 3&times;3 of the model-view matrix. If the model-view has only rotations and translations (or uniform scale), its own 3&times;3 part works.</li>
<li>Interpolated normals must be renormalized in the fragment shader.</li>
</ul>
<pre class="code" data-lang="glsl">// Phong shading: vertex shader passes vectors, fragment shader lights
in vec3 N, L, E;                         // interpolated
void main() {
    vec3 n = normalize(N);               // renormalize after interpolation
    vec3 l = normalize(L), e = normalize(E);
    vec3 h = normalize(l + e);
    float Kd = max(dot(l, n), 0.0);
    float Ks = pow(max(dot(n, h), 0.0), uShininess);
    fColor = uAmbientProduct + Kd * uDiffuseProduct + Ks * uSpecularProduct;
    fColor.a = 1.0;
}</pre>` },

    { id: 'g-buffers', title: 'Buffers, the framebuffer and digital images', chapter: 7, topics: ['buffers'],
      html: String.raw`<ul>
<li>A buffer is an $n \times m$ array of $k$-bit elements. $n \times m$ matches the spatial resolution of the display; the <b>depth</b> $k$ sets the precision and can exceed a few hundred bits (Week 10 Q1-Q2).</li>
<li>The framebuffer is the set of buffers used for rendering: color buffers (front and back), depth buffer, stencil buffer. 32 bits of RGBA color = 8 bits per component.</li>
<li><code>gl.readPixels(x, y, w, h, format, type, array)</code> copies pixels <b>from the framebuffer</b> back to the CPU (Week 10 Q8). It is slow because it goes against the direction of the pipeline (Week 10 Q9).</li>
<li>GPUs have their own memory, including texture memory (Week 10 Q9 II is false).</li>
<li>WebGL reaches the framebuffer indirectly through texture maps and off-screen framebuffer objects (render to texture; Week 2 Q1).</li>
<li>Memory of one color buffer: $n \cdot m \cdot k / 8$ bytes; double buffering doubles the color part.</li>
</ul>` },

    { id: 'g-texture', title: 'Texture mapping', chapter: 7, topics: ['texture'],
      html: String.raw`<h4>Three mapping methods</h4>
<p><b>Texture mapping</b> (an image sets the color), <b>bump mapping</b> (perturbed normals change the shading), <b>environment/reflection mapping</b> (an image of the surroundings is reflected). All three keep geometric complexity low while looking complex (PE2 Q38). Textures are applied during <b>fragment processing</b> by a <b>sampler</b> (Week 11 Q12).</p>
<h4>Coordinates</h4>
<p>Texture coordinates $(s, t)$ usually run from 0 to 1 across the image; a texture element is a <b>texel</b>. They are vertex attributes, interpolated by the <b>rasterizer</b>, and one $(s,t)$ gives one (possibly filtered) texture value (Week 11 Q2). The vertex shader passes texture coordinates on, but never the image (Week 11 Q13).</p>
<h4>Two-step mapping</h4>
<p>Step 1 maps the texture onto a simple intermediate surface (cylinder, sphere, box). Step 2 maps that surface to the object along (a) normals from the intermediate surface, (b) normals from the object, or (c) rays from the object's center (Week 11 Q1 key: intermediate-surface normals). Best-supported PE2 Q1 answer: it helps with texture discontinuity.</p>
$$\text{cylinder: } x = r\cos 2\pi u,\ y = r\sin 2\pi u,\ z = v/h \qquad \text{sphere: } x = r\cos 2\pi u,\ y = r\sin 2\pi u\cos 2\pi v,\ z = r\sin 2\pi u\sin 2\pi v$$
<p>The cylinder form is the textbook's (PE2 Q19 option D); strictly, $z = v\,h$ would cover the full height $h$. Check a sphere option by verifying $x^2+y^2+z^2 = r^2$ (PE2 Q20 option F).</p>
<h4>WebGL texture setup</h4>
<pre class="code" data-lang="javascript">const texture = gl.createTexture();
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, texture);
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
gl.generateMipmap(gl.TEXTURE_2D);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.uniform1i(gl.getUniformLocation(program, "uTexMap"), 0);   // unit number, not gl.TEXTURE0</pre>
<p><code>texImage2D(target, level, internalFormat, width, height, border, format, type, data)</code>: the target can also be a cube-map face, and the internal format (3rd) and source format (7th) are separate parameters (Week 11 Q4, course key FF).</p>
<h4>Sampling and aliasing</h4>
<ul>
<li><b>Magnification</b>: one texel covers many pixels (blocky with NEAREST). <b>Minification</b>: many texels fall in one pixel, causing aliasing and moire; fix it with <b>mipmapping</b> (Week 11 Q6, Q8).</li>
<li>Smoother values (a weighted average of 4 texels) come from <code>gl.texParameteri(..., gl.LINEAR)</code> (PE2 Q2).</li>
<li>Mipmaps are pre-filtered smaller copies: faster sampling, fewer interpolation errors, less moire (Week 11 Q7). A full chain adds about 1/3 more memory. Only the MIN filter can use mipmaps.</li>
<li>Default MIN filter is NEAREST_MIPMAP_LINEAR: without mipmaps (or a non-mipmap MIN filter) the texture is incomplete and samples black.</li>
</ul>
<h4>Combining with color and multitexturing</h4>
<p><code>fColor = vColor * texture(uTexMap, vTexCoord);</code> modulates one texture by the vertex colors (Week 11 Q5: one texture combined with underlying colors). Several textures use different texture units, one sampler uniform per unit.</p>
<pre class="code" data-lang="glsl">#version 300 es
precision mediump float;
in vec2 vTexCoord;
in vec4 vColor;
uniform sampler2D uTexMap;
out vec4 fColor;
void main() { fColor = vColor * texture(uTexMap, vTexCoord); }</pre>` },

    { id: 'g-envmap', title: 'Environment (cube) maps', chapter: 7, topics: ['envmap'],
      html: String.raw`<ul>
<li>A cube map is six square images, one per face ($\pm x, \pm y, \pm z$), bound to <code>gl.TEXTURE_CUBE_MAP</code> and filled with <code>texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X, ...)</code> and so on.</li>
<li>The lookup direction is the reflection of the view vector: <code>R = reflect(eyePos, N)</code>, where $\text{reflect}(I, N) = I - 2(N\cdot I)N$.</li>
<li>The face is chosen by the component of R with the <b>largest magnitude</b>, and its sign: $r = (4, 1, -8) \Rightarrow -Z$ (Week 11 Q9).</li>
<li>Fragment shader: <code>in vec3 vR;</code> and <code>uniform samplerCube uTexMap;</code> then <code>texture(uTexMap, vR)</code> (Week 11 Q10 used the older <code>textureCube</code>).</li>
<li>Limitations: the environment must be far away, no self-reflections, no multiple reflections, and one map per object (Week 11 Q11: all 4).</li>
<li>Environment mapping can be done without programmable shaders; bump mapping cannot (Week 14 Q5).</li>
</ul>` },

    { id: 'g-bump', title: 'Bump mapping', chapter: 7, topics: ['bump'],
      html: String.raw`<p>Bump mapping makes a smooth surface look rough by <b>perturbing the normal</b> during shading, without changing geometry (PE2 Q3). Because lighting is recomputed with the new normals, the bumps respond correctly when the light or viewer moves. A photo of an orange cannot do this: its baked-in shading is fixed (Week 14 Q2).</p>
<ul>
<li>The perturbation varies inside each triangle, so it is done <b>per fragment</b>, in the fragment shader (Week 14 Q4; PE2 Q5/Q39 statement 1 is false). Real-time bump mapping needs programmable shaders (Week 14 Q5).</li>
<li>Samplers are used in shaders, not in the rasterizer (PE2 Q5/Q39 statement 2 is false).</li>
<li>Rough surfaces have normals that change rapidly (Week 14 Q3). Good uses: orange peel, stone, brick, the textbook square with a raised ridge (PE2 Q36).</li>
<li>Displacement mapping moves the actual geometry; bump mapping does not change the silhouette.</li>
</ul>
<h4>The math</h4>
<p>For a surface $p(u,v)$ with $n = \dfrac{p_u \times p_v}{|p_u \times p_v|}$ and a small displacement $d(u,v)$ along $n$, the perturbed normal is approximately</p>
$$n' \approx n + \frac{\partial d}{\partial u}\,(n \times p_v) + \frac{\partial d}{\partial v}\,(n \times p_u)$$
<p>Work is done in <b>tangent space</b> with basis $t$ (tangent), $b$ (binormal) and $n$; the textbook forms $b = n \times t$ (using the normalized perturbed normal). A <b>normal map</b> stores the perturbed normals as colors: $c = (n' + 1)/2$, decoded with $n' = 2c - 1$.</p>
<pre class="code" data-lang="glsl">vec3 N = normalize(2.0 * texture(uNormalMap, vTexCoord).rgb - 1.0);  // tangent space
float Kd = max(dot(N, normalize(vL)), 0.0);   // vL: light vector already in tangent space
fColor = vec4(Kd * uDiffuse.rgb, 1.0);</pre>` },

    { id: 'g-blending', title: 'Blending and compositing (lower emphasis)', chapter: 7, topics: ['buffers'],
      html: String.raw`<p>The course chapter text on texture mapping mentions alpha blending only in passing and no real assessment asked about it. Know the basics.</p>
<ul>
<li>Enable with <code>gl.enable(gl.BLEND)</code> and choose factors with <code>gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)</code>.</li>
<li>Result: $C = \alpha_s C_s + (1-\alpha_s) C_d$ (source = incoming fragment, destination = framebuffer). Example: red with $\alpha = 0.25$ over blue gives $(0.25, 0, 0.75)$.</li>
<li>This "over" operation is order dependent: draw opaque objects first, then translucent ones back to front, often with <code>gl.depthMask(false)</code> while drawing the translucent ones.</li>
</ul>` },
  ];

  /* ================================================================== FORMULA SHEET */
  const formulas = [
    // Geometry
    { group: 'Geometry', title: 'Dot product and angle', tex: String.raw`u\cdot v = |u||v|\cos\theta \;\Rightarrow\; \theta = \cos^{-1}\frac{u\cdot v}{|u||v|}`, note: 'Use w = 0 vectors. Exam 1 Q8 and Week 6 Q5 both give 45 degrees.' },
    { group: 'Geometry', title: 'Cross product', tex: String.raw`u\times v = (u_yv_z - u_zv_y,\; u_zv_x - u_xv_z,\; u_xv_y - u_yv_x)`, note: 'Perpendicular to both u and v; right-hand rule gives the direction.' },
    { group: 'Geometry', title: 'Plane normal from three points', tex: String.raw`n = (q - p)\times(r - p)`, note: 'Counter-clockwise order seen from outside gives an outward normal.' },
    { group: 'Geometry', title: 'Affine sum and convex combination', tex: String.raw`P = \sum_i \alpha_i P_i,\quad \sum_i\alpha_i = 1\;(\alpha_i\ge 0 \text{ for convex})`, note: 'All convex combinations of a point set = its convex hull.' },
    { group: 'Geometry', title: 'Parametric line and segment', tex: String.raw`P(\alpha) = (1-\alpha)Q + \alpha R,\quad 0\le\alpha\le1 \text{ for the segment}`, note: 'Same as P(alpha) = Q + alpha (R - Q).' },
    { group: 'Geometry', title: 'Homogeneous point and vector', tex: String.raw`p = (x, y, z, 1)^T,\qquad v = (x, y, z, 0)^T`, note: 'Translation changes points but not vectors (PE2 Q32).' },
    // Transformations
    { group: 'Transformations', title: 'Translation', tex: String.raw`T(d_x,d_y,d_z)=\begin{bmatrix}1&0&0&d_x\\0&1&0&d_y\\0&0&1&d_z\\0&0&0&1\end{bmatrix}`, note: 'Inverse: T(-d).' },
    { group: 'Transformations', title: 'Scaling', tex: String.raw`S(s_x,s_y,s_z)=\operatorname{diag}(s_x,s_y,s_z,1)`, note: 'Inverse: S(1/s). A negative factor is a reflection, e.g. S(-1,1,1) reflects about the yz-plane.' },
    { group: 'Transformations', title: 'Rotation about z', tex: String.raw`R_z(\theta)=\begin{bmatrix}\cos\theta&-\sin\theta&0&0\\\sin\theta&\cos\theta&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}`, note: 'z row and column untouched. Inverse: R(-theta) = R transposed.' },
    { group: 'Transformations', title: 'Rotation about x', tex: String.raw`R_x(\theta)=\begin{bmatrix}1&0&0&0\\0&\cos\theta&-\sin\theta&0\\0&\sin\theta&\cos\theta&0\\0&0&0&1\end{bmatrix}`, note: 'x row and column untouched.' },
    { group: 'Transformations', title: 'Rotation about y (sign flip)', tex: String.raw`R_y(\theta)=\begin{bmatrix}\cos\theta&0&\sin\theta&0\\0&1&0&0\\-\sin\theta&0&\cos\theta&0\\0&0&0&1\end{bmatrix}`, note: '+sin in the top-right: the opposite pattern to Rx and Rz (Exam 1 Q12, PE2 Q35).' },
    { group: 'Transformations', title: 'Shear of x by y', tex: String.raw`H_x(\theta):\; x' = x + y\cot\theta,\quad y'=y,\; z'=z`, note: 'Matrix entry (row 1, column 2) = cot theta; cot 45 = 1. Inverse: H(-theta).' },
    { group: 'Transformations', title: 'Order of composition', tex: String.raw`p' = ABC\,p \;\Rightarrow\; C \text{ first, then } B, \text{ then } A`, note: 'Translate then scale = S T p (Exam 1 Q15).' },
    { group: 'Transformations', title: 'Rotation about a fixed point', tex: String.raw`M = T(p_f)\,R(\theta)\,T(-p_f)`, note: 'Move the fixed point to the origin, rotate, move back.' },
    { group: 'Transformations', title: 'Instance transformation', tex: String.raw`M = T\,R\,S`, note: 'Scale, then orient, then place a symbol defined in its own coordinates.' },
    { group: 'Transformations', title: 'Inverse of a rotation', tex: String.raw`R^{-1}(\theta) = R(-\theta) = R^T(\theta)`, note: 'Rotation matrices are orthogonal; determinant 1.' },
    // Viewing
    { group: 'Viewing', title: 'lookAt camera frame (textbook)', tex: String.raw`n = \frac{eye-at}{|eye-at|},\quad u = \frac{up\times n}{|up\times n|},\quad v = n\times u`, note: 'Camera looks along -n. Some exam options define n from eye toward at, which flips n and u but not v.' },
    { group: 'Viewing', title: 'View (model-view) matrix from lookAt', tex: String.raw`V = \begin{bmatrix}u_x&u_y&u_z&-u\cdot eye\\v_x&v_y&v_z&-v\cdot eye\\n_x&n_y&n_z&-n\cdot eye\\0&0&0&1\end{bmatrix} = R\,T(-eye)`, note: 'Rotation times translation: a rigid-body transform (Week 8 Q2).' },
    { group: 'Viewing', title: 'Frame chain', tex: String.raw`\text{object}\to\text{world}\to\text{eye}\to\text{clip}\to\text{NDC}\to\text{window}`, note: 'Model, view, projection, divide by w, viewport (Exam 1 Q1).' },
    { group: 'Viewing', title: 'Vertex position in the shader', tex: String.raw`p_{clip} = P\,V\,M\,p_{object}`, note: 'gl_Position = uProjection * uModelView * aPosition (Week 8 Q6).' },
    // Projection
    { group: 'Projection', title: 'Simple perspective onto z = d', tex: String.raw`x_p = \frac{x}{z/d},\quad y_p = \frac{y}{z/d},\quad z_p = d`, note: 'Matrix sets w = z/d; the divide finishes it. Pinhole with d = 1: (x/z, y/z) (Week 2 Q2).' },
    { group: 'Projection', title: 'Perspective division', tex: String.raw`(x, y, z, w)_{clip}\mapsto\left(\frac{x}{w},\frac{y}{w},\frac{z}{w}\right)_{ndc}`, note: 'Clip coordinates are not normalized; NDC is the cube [-1,1]^3.' },
    { group: 'Projection', title: 'Orthographic matrix ortho(l,r,b,t,n,f)', tex: String.raw`\begin{bmatrix}\frac{2}{r-l}&0&0&-\frac{r+l}{r-l}\\0&\frac{2}{t-b}&0&-\frac{t+b}{t-b}\\0&0&-\frac{2}{f-n}&-\frac{f+n}{f-n}\\0&0&0&1\end{bmatrix}`, note: 'Translate the box center to the origin, then scale to size 2 (PE2 Q8).' },
    { group: 'Projection', title: 'perspective(fovy, aspect, n, f)', tex: String.raw`\begin{bmatrix}\frac{c}{\text{aspect}}&0&0&0\\0&c&0&0\\0&0&-\frac{f+n}{f-n}&-\frac{2fn}{f-n}\\0&0&-1&0\end{bmatrix},\quad c = \cot\frac{\text{fovy}}{2}`, note: 'w_clip = -z_eye. MV.js takes fovy in degrees.' },
    { group: 'Projection', title: 'Depth after perspective', tex: String.raw`z_{ndc} = \frac{f+n}{f-n} + \frac{2fn}{(f-n)\,z_e}`, note: 'z_e = -n gives -1, z_e = -f gives +1. Non-linear: precision is concentrated near the near plane.' },
    { group: 'Projection', title: 'Near-plane size from fovy', tex: String.raw`top = n\tan\frac{\text{fovy}}{2},\quad right = top\cdot\text{aspect}`, note: 'Links perspective() to frustum(-right, right, -top, top, n, f).' },
    { group: 'Projection', title: 'Viewport transformation', tex: String.raw`x_w = x_0 + \frac{x_{ndc}+1}{2}\,w,\qquad y_w = y_0 + \frac{y_{ndc}+1}{2}\,h`, note: 'gl.viewport(x0, y0, w, h): (x0, y0) is the lower-left corner (Exam 1 Q2).' },
    { group: 'Projection', title: 'Window (mouse) to clip coordinates', tex: String.raw`x = -1 + \frac{2x_w}{W},\qquad y = -1 + \frac{2(H - y_w)}{H}`, note: 'H - y_w flips the downward window y axis (Week 5 Q3).' },
    // Lighting
    { group: 'Lighting', title: 'Phong reflection model', tex: String.raw`I = k_aL_a + k_dL_d\max(l\cdot n,0) + k_sL_s\max(r\cdot v,0)^{\alpha}`, note: 'Computed per color channel. PE2 Q17 option A.' },
    { group: 'Lighting', title: 'Ambient term', tex: String.raw`I_a = k_aL_a`, note: 'No geometry involved; not attenuated by distance.' },
    { group: 'Lighting', title: 'Diffuse (Lambert) term', tex: String.raw`I_d = k_dL_d\max(l\cdot n, 0) = k_dL_d\max(\cos\theta, 0)`, note: 'View-independent. Brightest where l is parallel to n.' },
    { group: 'Lighting', title: 'Specular term', tex: String.raw`I_s = k_sL_s\max(r\cdot v, 0)^{\alpha}`, note: 'Angle between r and v (Week 9 Q3). Larger alpha = smaller highlight.' },
    { group: 'Lighting', title: 'Reflection vector', tex: String.raw`r = 2(l\cdot n)\,n - l`, note: 'l and n unit length (Week 9 Q4, PE2 Q16).' },
    { group: 'Lighting', title: 'Halfway vector', tex: String.raw`h = \frac{l + v}{|l + v|}`, note: 'Used only in the specular term.' },
    { group: 'Lighting', title: 'Blinn-Phong specular', tex: String.raw`I_s = k_sL_s\max(n\cdot h, 0)^{\beta}`, note: 'Replaces r dot v (Week 9 Q8). beta is chosen so the highlight matches Phong.' },
    { group: 'Lighting', title: 'Distance attenuation', tex: String.raw`f_{att}(d) = \frac{1}{a + bd + cd^2}`, note: 'Quadratic, applied to diffuse and specular only (Week 9 Q11). Pure inverse square: a = b = 0.' },
    { group: 'Lighting', title: 'Spotlight falloff', tex: String.raw`I = L\,\max(\cos\phi, 0)^{e} \text{ inside the cone } \phi \le \theta_c`, note: 'phi = angle from the spot direction. cos 60 squared = 0.25.' },
    { group: 'Lighting', title: 'Light-material products', tex: String.raw`\text{product}_c = L_c\,k_c \quad (c = R, G, B)`, note: 'ambientProduct = mult(lightAmbient, materialAmbient), computed once in the application.' },
    { group: 'Lighting', title: 'Light vector', tex: String.raw`l = \frac{p_{light} - p}{|p_{light} - p|}\;(w=1),\qquad l = \frac{d}{|d|}\;(w=0,\ \text{distant})`, note: 'A distant light has the same l everywhere, which is cheaper (PE2 Q11).' },
    // Shading
    { group: 'Shading', title: 'Vertex normal by averaging', tex: String.raw`n_v = \frac{n_1 + n_2 + \dots + n_k}{|n_1 + n_2 + \dots + n_k|}`, note: 'Average of the face normals that share the vertex; used by Gouraud and Phong shading.' },
    { group: 'Shading', title: 'Normal matrix', tex: String.raw`N = \left(M_{3\times3}^{-1}\right)^T`, note: 'Needed when the model-view has non-uniform scaling; equals M for pure rotations.' },
    { group: 'Shading', title: 'Interpolation along an edge (Gouraud / Phong)', tex: String.raw`c(\alpha) = (1-\alpha)\,c_1 + \alpha\,c_2`, note: 'Gouraud interpolates colors, Phong shading interpolates normals (then renormalizes).' },
    { group: 'Shading', title: 'Sphere normal', tex: String.raw`n(p) = \frac{p - c}{|p - c|}`, note: 'Unit sphere at the origin: n = p (PE2 Q25, Week 10 Q3).' },
    { group: 'Shading', title: 'Subdivided tetrahedron size', tex: String.raw`\#\text{triangles} = 4\cdot 4^{k},\qquad \#\text{vertices pushed} = 3\cdot 4\cdot 4^{k}`, note: 'k = number of subdivision levels, drawn with gl.TRIANGLES.' },
    // Texture
    { group: 'Texture', title: 'Texel from texture coordinates', tex: String.raw`(i, j) = (\lfloor s\,W\rfloor,\ \lfloor t\,H\rfloor)`, note: 'Nearest sampling on a W x H texture; s, t in [0, 1).' },
    { group: 'Texture', title: 'REPEAT and CLAMP_TO_EDGE', tex: String.raw`s_{repeat} = s - \lfloor s\rfloor,\qquad s_{clamp} = \min(\max(s, 0), 1)`, note: 's = 1.3 repeats to 0.3; t = -0.25 repeats to 0.75.' },
    { group: 'Texture', title: 'Bilinear (LINEAR) filter', tex: String.raw`c = (1-a)(1-b)\,c_{00} + a(1-b)\,c_{10} + (1-a)b\,c_{01} + ab\,c_{11}`, note: 'Weighted average of the four nearest texels (PE2 Q2).' },
    { group: 'Texture', title: 'Number of mipmap levels', tex: String.raw`L = \lfloor\log_2\max(W, H)\rfloor + 1`, note: 'Level k has size max(1, W/2^k) x max(1, H/2^k).' },
    { group: 'Texture', title: 'Mipmap memory', tex: String.raw`1 + \tfrac14 + \tfrac1{16} + \cdots = \tfrac43`, note: 'A full chain adds about one third.' },
    { group: 'Texture', title: 'Mipmap level selection', tex: String.raw`\lambda \approx \log_2\rho,\quad \rho = \text{texels per pixel}`, note: '1024 texels across 128 pixels: rho = 8, level 3.' },
    { group: 'Texture', title: 'Cylinder (textbook two-step form)', tex: String.raw`x = r\cos 2\pi u,\quad y = r\sin 2\pi u,\quad z = v/h`, note: 'PE2 Q19 option D follows the book; z = v h would span the full height.' },
    { group: 'Texture', title: 'Sphere parametric form', tex: String.raw`x = r\cos 2\pi u,\quad y = r\sin 2\pi u\cos 2\pi v,\quad z = r\sin 2\pi u\sin 2\pi v`, note: 'Check x^2 + y^2 + z^2 = r^2 (PE2 Q20 option F).' },
    { group: 'Texture', title: 'Reflection lookup (GLSL reflect)', tex: String.raw`R = I - 2\,(N\cdot I)\,N`, note: 'I = incident (eye to surface), N unit normal.' },
    { group: 'Texture', title: 'Cube-map face selection', tex: String.raw`\text{face} = \operatorname{sign}(R_k)\,k,\quad k = \arg\max_i |R_i|`, note: 'r = (4, 1, -8): |z| largest and negative, so -Z (Week 11 Q9).' },
    { group: 'Texture', title: 'Normal-map encoding', tex: String.raw`c = \frac{n + 1}{2},\qquad n = 2c - 1`, note: 'Flat normal (0, 0, 1) is stored as (0.5, 0.5, 1), about (128, 128, 255).' },
    { group: 'Texture', title: 'Bump-mapped normal', tex: String.raw`n' \approx n + \frac{\partial d}{\partial u}(n\times p_v) + \frac{\partial d}{\partial v}(n\times p_u)`, note: 'Textbook form; d(u, v) is the small displacement along n.' },
    { group: 'Texture', title: 'Tangent-space basis', tex: String.raw`m = \frac{n'}{|n'|},\quad t = \frac{p'_u}{|p'_u|},\quad b = m\times t,\quad M = [\,t\;b\;m\,]^T`, note: 'M converts vectors into tangent space.' },
    // Buffers and blending
    { group: 'Buffers', title: 'Framebuffer memory', tex: String.raw`\text{bytes} = \frac{n\cdot m\cdot k}{8}`, note: 'n x m pixels, k bits each. Double buffering doubles the color buffer.' },
    { group: 'Buffers', title: 'Bits per channel and colors', tex: String.raw`\text{bits/channel} = \frac{k}{4}\;(\text{RGBA}),\qquad \#\text{colors} = 2^{k}`, note: '32-bit RGBA = 8 bits per channel (Week 10 Q2). 24-bit RGB = 16,777,216 colors.' },
    { group: 'Buffers', title: 'Alpha blending (over)', tex: String.raw`C = \alpha_s C_s + (1-\alpha_s)\,C_d`, note: 'gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA). Order dependent.' },
    // Primitives
    { group: 'Primitives', title: 'Primitive counts for n vertices', tex: String.raw`\text{STRIP/FAN}: n-2,\quad \text{TRIANGLES}: \tfrac n3,\quad \text{LINE\_STRIP}: n-1,\quad \text{LINE\_LOOP}: n`, note: 'LINES: n/2 segments. Cube with TRIANGLES: 36 vertices.' },
  ];

  /* ================================================================== WEBGL / GLSL / MV.js REFERENCE */
  const W = (group, name, what, params, example, gotcha) => ({ name, group, what, params, example, gotcha });
  const webgl = [
    // Context and setup
    W('Context', 'canvas.getContext("webgl2")', 'Returns the WebGL 2 rendering context for a canvas element.', 'contextType: "webgl2" (WebGL 2) or "webgl" (WebGL 1).', 'gl = canvas.getContext("webgl2");', 'Returns null if WebGL 2 is not supported; check it before use.'),
    W('Context', 'window.onload = init', 'Runs init after the whole page, including shaders and scripts, has loaded.', 'Target: the window. Callback: init.', 'window.onload = function init() { ... };', 'Without it, code may run before the canvas or shader text exists (PE1 Q7-Q8).'),
    W('Context', 'gl.viewport(x, y, width, height)', 'Maps NDC to a rectangle of the canvas.', '(x, y) = lower-left corner in pixels; width, height in pixels.', 'gl.viewport(0, 0, canvas.width, canvas.height);', 'Lower-left, not upper-left (Exam 1 Q2). Keep the projection aspect equal to width/height.'),
    W('Context', 'gl.clearColor(r, g, b, a)', 'Sets the color used by later gl.clear calls.', 'Four floats in [0, 1].', 'gl.clearColor(1.0, 1.0, 1.0, 1.0);', 'Only sets state; nothing is cleared until gl.clear (Week 1 Q4).'),
    W('Context', 'gl.clear(mask)', 'Clears the selected buffers.', 'mask: gl.COLOR_BUFFER_BIT, gl.DEPTH_BUFFER_BIT, gl.STENCIL_BUFFER_BIT combined with |.', 'gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);', 'With the depth test on, forgetting DEPTH_BUFFER_BIT leaves old depths that hide the new frame (Week 9 Q9).'),
    W('Context', 'gl.enable(cap) / gl.disable(cap)', 'Turns a fixed-function feature on or off.', 'cap: gl.DEPTH_TEST, gl.CULL_FACE, gl.BLEND, gl.POLYGON_OFFSET_FILL, ...', 'gl.enable(gl.DEPTH_TEST);', 'Enabling is done once in init; clearing the depth buffer is needed every frame.'),
    // Shaders and programs
    W('Shaders & programs', 'initShaders(gl, vertexId, fragmentId)', 'Textbook helper: reads both shader sources, compiles, attaches, links and returns the program.', 'Ids of the script elements (or file names with initShadersFromFiles).', 'program = initShaders(gl, "vertex-shader", "fragment-shader");', 'Still need gl.useProgram(program) before setting uniforms or drawing.'),
    W('Shaders & programs', 'gl.createShader(type)', 'Creates an empty shader object.', 'type: gl.VERTEX_SHADER or gl.FRAGMENT_SHADER.', 'const vs = gl.createShader(gl.VERTEX_SHADER);', 'Followed by shaderSource and compileShader.'),
    W('Shaders & programs', 'gl.shaderSource(shader, source) / gl.compileShader(shader)', 'Loads GLSL text into a shader and compiles it.', 'source: the GLSL string, with #version 300 es as the first line for WebGL 2.', 'gl.shaderSource(vs, src); gl.compileShader(vs);', 'Check gl.getShaderParameter(vs, gl.COMPILE_STATUS) and print gl.getShaderInfoLog(vs) on failure.'),
    W('Shaders & programs', 'gl.createProgram() / gl.attachShader(p, s) / gl.linkProgram(p)', 'Builds a program from a vertex and a fragment shader.', 'p: program, s: compiled shader.', 'gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);', 'Linking checks that fragment-shader in variables match vertex-shader out variables.'),
    W('Shaders & programs', 'gl.useProgram(program)', 'Makes a linked program current for later uniform calls and draws.', 'program: a linked program object.', 'gl.useProgram(program);', 'gl.uniform* calls apply to the current program; calling them before useProgram fails. There is no bindProgram.'),
    // Buffers and attributes
    W('Buffers & attributes', 'gl.createBuffer()', 'Creates a buffer object on the GPU.', 'None.', 'const vBuffer = gl.createBuffer();', 'Creating does not make it current; bind it first.'),
    W('Buffers & attributes', 'gl.bindBuffer(target, buffer)', 'Makes a buffer the current one for its target.', 'target: gl.ARRAY_BUFFER (vertex data) or gl.ELEMENT_ARRAY_BUFFER (indices).', 'gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);', 'bufferData, bufferSubData and vertexAttribPointer all act on the currently bound buffer (Week 2 Q10).'),
    W('Buffers & attributes', 'gl.bufferData(target, data, usage)', 'Allocates the bound buffer and copies data into it.', 'data: typed array (flatten(...)); usage: gl.STATIC_DRAW, gl.DYNAMIC_DRAW, gl.STREAM_DRAW.', 'gl.bufferData(gl.ARRAY_BUFFER, flatten(positions), gl.STATIC_DRAW);', 'Usage is a hint: STATIC = set once, drawn many times. Pass a size in bytes instead of data to reserve space for later bufferSubData.'),
    W('Buffers & attributes', 'gl.bufferSubData(target, byteOffset, data)', 'Replaces part of the bound buffer.', 'byteOffset in bytes, e.g. 8 * index for vec2 data.', 'gl.bufferSubData(gl.ARRAY_BUFFER, 8 * index, flatten(t));', 'Offset is in bytes, not in vertices (Exam 1 Q20, Week 5 Q3).'),
    W('Buffers & attributes', 'gl.getAttribLocation(program, name)', 'Returns the index of an in variable of the vertex shader.', 'name: the GLSL variable name as a string.', 'const aPosition = gl.getAttribLocation(program, "aPosition");', 'Returns -1 if the attribute does not exist or was optimized away. The JS variable name is irrelevant (Exam 1 Q27).'),
    W('Buffers & attributes', 'gl.vertexAttribPointer(index, size, type, normalized, stride, offset)', 'Describes how to read an attribute from the bound ARRAY_BUFFER.', 'size: components per vertex (1-4); type: gl.FLOAT; stride and offset in bytes (0 stride = tightly packed).', 'gl.vertexAttribPointer(aPosition, 4, gl.FLOAT, false, 0, 0);', 'size must match the data (vec2 = 2, vec3 = 3). Missing components default to 0 for y, z and 1 for w. Interleaved vec3 + vec2: stride 20, offsets 0 and 12.'),
    W('Buffers & attributes', 'gl.enableVertexAttribArray(index)', 'Turns on reading the attribute from its buffer.', 'index from getAttribLocation.', 'gl.enableVertexAttribArray(aPosition);', 'If forgotten, the shader gets one constant value, (0, 0, 0, 1) by default, for every vertex.'),
    W('Buffers & attributes', 'gl.createVertexArray() / gl.bindVertexArray(vao)', 'WebGL 2 vertex array objects remember attribute setup and the element buffer binding.', 'vao: vertex array object.', 'const vao = gl.createVertexArray(); gl.bindVertexArray(vao);', 'Optional in the textbook programs, which use the default vertex array.'),
    // Uniforms
    W('Uniforms', 'gl.getUniformLocation(program, name)', 'Returns a handle for a uniform variable.', 'name: GLSL uniform name.', 'const thetaLoc = gl.getUniformLocation(program, "uTheta");', 'Returns null for an unknown or unused uniform; calls with null are silently ignored.'),
    W('Uniforms', 'gl.uniform1f(loc, x)', 'Sets a float uniform.', 'loc, one float.', 'gl.uniform1f(thetaLoc, theta);', 'The rotating-square angle is sent this way each frame (Week 4 Q4).'),
    W('Uniforms', 'gl.uniform[1234][fi][v](loc, ...)', 'Family of calls that send scalars and vectors from the CPU to the GPU.', 'f = float, i = int, v = from an array.', 'gl.uniform3fv(thetaLoc, theta); gl.uniform4fv(colorLoc, flatten(color));', 'Week 3 Q4: these move data from the application to the shaders.'),
    W('Uniforms', 'gl.uniform1i(samplerLoc, unit)', 'Tells a sampler uniform which texture unit to read.', 'unit: 0, 1, 2, ... (an integer, not gl.TEXTURE0).', 'gl.uniform1i(gl.getUniformLocation(program, "uTexMap"), 0);', 'Passing gl.TEXTURE1 (a large enum value) is an error.'),
    W('Uniforms', 'gl.uniformMatrix4fv(loc, transpose, data)', 'Sends a 4x4 matrix.', 'transpose: false; data: flatten(M) (column-major).', 'gl.uniformMatrix4fv(modelViewLoc, false, flatten(modelViewMatrix));', 'MV.js flatten already transposes to column-major (Week 6 Q11). Use uniformMatrix3fv for a normal matrix.'),
    // Drawing
    W('Drawing', 'gl.drawArrays(mode, first, count)', 'Draws count vertices in order from the enabled arrays.', 'mode: gl.POINTS, gl.LINES, gl.LINE_STRIP, gl.LINE_LOOP, gl.TRIANGLES, gl.TRIANGLE_STRIP, gl.TRIANGLE_FAN.', 'gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);', 'count is in vertices, not primitives. No index array is involved (PE2 Q26).'),
    W('Drawing', 'gl.drawElements(mode, count, type, offset)', 'Draws using indices from the bound ELEMENT_ARRAY_BUFFER.', 'type: gl.UNSIGNED_BYTE (Uint8Array), gl.UNSIGNED_SHORT (Uint16Array), gl.UNSIGNED_INT (Uint32Array); offset in bytes.', 'gl.drawElements(gl.TRIANGLES, numElements, gl.UNSIGNED_BYTE, 0);', 'type must match the typed array. Separates geometry from topology (Week 6 Q4).'),
    W('Drawing', 'gl.TRIANGLE_STRIP / gl.TRIANGLE_FAN', 'Triangle primitives that share vertices.', 'n vertices give n - 2 triangles.', 'Square: strip or fan with 4 vertices.', 'Strip: each new vertex with the previous two. Fan: every triangle shares the first vertex (Week 3 Q6).'),
    W('Drawing', 'gl.LINE_STRIP / gl.LINE_LOOP', 'Connected line segments; the loop closes back to the first vertex.', 'n vertices: n - 1 segments (strip) or n (loop).', 'gl.drawArrays(gl.LINE_LOOP, 0, 4);', 'Curves: LINE_STRIP. Polygon outlines: LINE_LOOP (PE2 Q28, Q30).'),
    // Depth, culling, offset
    W('Depth & culling', 'gl.depthFunc(func)', 'Chooses the depth comparison.', 'func: gl.LESS (default), gl.LEQUAL, gl.GREATER, gl.ALWAYS, ...', 'gl.depthFunc(gl.LEQUAL);', 'With GREATER and the depth buffer cleared to 1.0 nothing can pass.'),
    W('Depth & culling', 'gl.clearDepth(depth)', 'Value written by clearing the depth buffer.', 'Float in [0, 1], default 1.0 (farthest).', 'gl.clearDepth(1.0);', 'Pairs with LESS: everything nearer than the far plane passes the first time.'),
    W('Depth & culling', 'gl.depthMask(flag)', 'Enables or disables writing to the depth buffer.', 'flag: true or false.', 'gl.depthMask(false);   // while drawing translucent objects', 'Testing still happens when writing is off.'),
    W('Depth & culling', 'gl.cullFace(mode) / gl.frontFace(dir)', 'Selects which faces are discarded and which winding is the front.', 'mode: gl.BACK (default), gl.FRONT; dir: gl.CCW (default) or gl.CW.', 'gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);', 'Needs consistent counter-clockwise (outward) vertex order (Week 6 Q9).'),
    W('Depth & culling', 'gl.polygonOffset(factor, units)', 'Shifts the depth of filled polygons.', 'factor scales with slope, units adds a constant offset.', 'gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.0, 2.0);', 'Fixes broken mesh lines caused by numerical depth errors (Week 9 Q1, PE2 Q11).'),
    // Textures
    W('Textures', 'gl.createTexture()', 'Creates a texture object.', 'None.', 'const texture = gl.createTexture();', 'Bind it before configuring it.'),
    W('Textures', 'gl.activeTexture(unit)', 'Selects the texture unit that later bindTexture calls affect.', 'unit: gl.TEXTURE0, gl.TEXTURE1, ...', 'gl.activeTexture(gl.TEXTURE1);', 'The sampler uniform gets the number 1, not gl.TEXTURE1.'),
    W('Textures', 'gl.bindTexture(target, texture)', 'Binds a texture object to the active unit.', 'target: gl.TEXTURE_2D, gl.TEXTURE_CUBE_MAP, gl.TEXTURE_3D.', 'gl.bindTexture(gl.TEXTURE_2D, texture);', 'texImage2D and texParameteri act on the bound texture.'),
    W('Textures', 'gl.texImage2D(target, level, internalFormat, width, height, border, format, type, pixels)', 'Uploads an image (texel array) into the bound texture.', 'target: gl.TEXTURE_2D or a cube face such as gl.TEXTURE_CUBE_MAP_POSITIVE_X; level 0 = base; border must be 0. Short form: texImage2D(target, level, internalFormat, format, type, image).', 'gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, texSize, texSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, myTexels);', 'Course key Week 11 Q4: the target is not only TEXTURE_2D and the 3rd (internal) and 7th (source) formats are separate parameters.'),
    W('Textures', 'gl.texParameteri(target, pname, param)', 'Sets filtering and wrapping for the bound texture.', 'pname: gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER, gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T.', 'gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);', 'This is the call that gives smoother (averaged) texture values (PE2 Q2). There is no gl.texFilter.'),
    W('Textures', 'gl.TEXTURE_MAG_FILTER values', 'Filter used when a texel covers several pixels (magnification).', 'gl.NEAREST (blocky) or gl.LINEAR (bilinear average of 4 texels).', 'gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);', 'Mipmap modes are not allowed for MAG_FILTER.'),
    W('Textures', 'gl.TEXTURE_MIN_FILTER values', 'Filter used when many texels fall in one pixel (minification).', 'gl.NEAREST, gl.LINEAR, gl.NEAREST_MIPMAP_NEAREST, gl.LINEAR_MIPMAP_NEAREST, gl.NEAREST_MIPMAP_LINEAR (default), gl.LINEAR_MIPMAP_LINEAR (trilinear).', 'gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);', 'The default needs mipmaps; without generateMipmap the texture is incomplete and reads black.'),
    W('Textures', 'gl.TEXTURE_WRAP_S / gl.TEXTURE_WRAP_T', 'What happens for coordinates outside [0, 1].', 'gl.REPEAT (default), gl.CLAMP_TO_EDGE, gl.MIRRORED_REPEAT.', 'gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);', 'REPEAT: s = 1.3 acts like 0.3. CLAMP: the edge texel is stretched.'),
    W('Textures', 'gl.generateMipmap(target)', 'Builds all smaller mipmap levels from level 0.', 'target: gl.TEXTURE_2D, gl.TEXTURE_CUBE_MAP, gl.TEXTURE_3D.', 'gl.generateMipmap(gl.TEXTURE_2D);', 'Call it after texImage2D. WebGL 1 required power-of-two sizes; WebGL 2 does not.'),
    W('Textures', 'gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)', 'Flips images vertically during upload.', 'pname, value.', 'gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);', 'Image rows start at the top; texture t = 0 is at the bottom. Without it textures look upside down.'),
    W('Textures', 'image.onload', 'Runs texture setup only after an image file has finished loading.', 'Callback function.', 'image.onload = function () { configureTexture(image); };', 'Calling texImage2D before the image loads uploads nothing useful.'),
    W('Textures', 'gl.texImage3D(...) / gl.TEXTURE_3D', 'WebGL 2 three-dimensional textures (s, t, r).', 'Like texImage2D with a depth parameter.', 'gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, w, h, d, 0, gl.RED, gl.UNSIGNED_BYTE, data);', 'Sampled with sampler3D and a vec3 coordinate; textbook Section 7.5.6.'),
    W('Textures', 'Cube map setup', 'Six images on one texture object.', 'gl.bindTexture(gl.TEXTURE_CUBE_MAP, t) then texImage2D for each face POSITIVE_X ... NEGATIVE_Z.', 'gl.texImage2D(gl.TEXTURE_CUBE_MAP_NEGATIVE_Z, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);', 'Faces must be square and the same size. Sampled with samplerCube.'),
    // Framebuffer and readback
    W('Framebuffer', 'gl.readPixels(x, y, w, h, format, type, array)', 'Copies pixels from the framebuffer to CPU memory.', 'format: gl.RGBA; type: gl.UNSIGNED_BYTE; array: Uint8Array(w * h * 4).', 'gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, color);', 'Slow, against the direction of the pipeline (Week 10 Q8-Q9). Used in color picking; not a pre-draw step (PE2 Q27).'),
    W('Framebuffer', 'gl.createFramebuffer() / gl.bindFramebuffer(target, fb)', 'Off-screen framebuffer objects for render to texture.', 'target: gl.FRAMEBUFFER; fb = null returns to the canvas.', 'gl.bindFramebuffer(gl.FRAMEBUFFER, fb);', 'Remember to switch back with bindFramebuffer(gl.FRAMEBUFFER, null).'),
    W('Framebuffer', 'gl.framebufferTexture2D(target, attachment, texTarget, texture, level)', 'Attaches a texture as the color buffer of a framebuffer object.', 'attachment: gl.COLOR_ATTACHMENT0.', 'gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);', 'Not a filtering function (PE2 Q2 distractor).'),
    // Blending
    W('Blending', 'gl.blendFunc(sfactor, dfactor)', 'Chooses the weights for combining a fragment with the framebuffer.', 'Typical: gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA.', 'gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);', 'Order dependent: draw translucent objects back to front after the opaque ones.'),
    // Events and animation
    W('Events & animation', 'requestAnimationFrame(render)', 'Asks the browser to call render before its next repaint.', 'callback.', 'function render() { ...; requestAnimationFrame(render); }', 'Smooth and synced with the display (Week 4 Q5, Week 5 Q1). Calling render() directly from render never yields to the browser.'),
    W('Events & animation', 'setTimeout(fn, ms)', 'Calls fn once after a delay.', 'fn, delay in milliseconds.', 'setTimeout(function () { requestAnimationFrame(render); }, 100);', 'Used to slow an animation down (Week 4 Q9).'),
    W('Events & animation', 'canvas.addEventListener("click", fn)', 'Registers a mouse handler on the canvas.', 'event.clientX, event.clientY are window coordinates (origin top-left).', 'canvas.addEventListener("mousedown", function (event) { ... });', 'Convert to clip coordinates and flip y (Week 5 Q3, Q7).'),
    W('Events & animation', 'window.onkeydown = fn', 'Keyboard handler; no HTML id needed.', 'event.key (string) or event.keyCode (number).', 'window.onkeydown = function (e) { if (e.key === "1") direction = !direction; };', 'keyCode is a number such as 49, not the character "1" (Week 5 Q6).'),
    W('Events & animation', 'document.getElementById(id).onclick / .onchange', 'Handlers for buttons, menus (select) and sliders (input type=range).', 'Menu: event.target.index; slider: event.target.value.', 'document.getElementById("slider").onchange = function (e) { speed = 100 - e.target.value; };', 'The Rotating Square has four handlers: slider, button, menu, keyboard (Exam 1 Q31).'),
    // MV.js
    W('MV.js', 'vec2 / vec3 / vec4 / mat4', 'Vector and matrix types used by the textbook code.', 'mat4() = identity.', 'const p = vec4(0.0, 1.0, 0.0, 1.0);', 'Points use w = 1, vectors w = 0.'),
    W('MV.js', 'flatten(x)', 'Converts MV.js vectors or matrices into one Float32Array.', 'An array of vecs, a vec, or a matrix.', 'gl.bufferData(gl.ARRAY_BUFFER, flatten(positions), gl.STATIC_DRAW);', 'Transposes matrices to the column-major order GLSL expects.'),
    W('MV.js', 'mult(A, B)', 'Matrix-matrix or matrix-vector product.', 'A, B: mat4 or mat4 and vec4.', 'modelView = mult(lookAt(eye, at, up), rotateY(theta));', 'Order matters: mult(T, R) applies R first.'),
    W('MV.js', 'translate(dx, dy, dz) / scale(sx, sy, sz)', 'Translation and scaling matrices.', 'Three numbers (or a vec3).', 'M = mult(translate(1, 0, 0), scale(2, 2, 2));', 'This M scales first, then translates.'),
    W('MV.js', 'rotate(angle, axis) / rotateX / rotateY / rotateZ', 'Rotation matrices; angles in degrees.', 'angle in degrees, axis as vec3.', 'R = rotate(45, vec3(0, 0, 1));   // same as rotateZ(45)', 'Degrees in MV.js; GLSL sin/cos use radians (use radians()).'),
    W('MV.js', 'lookAt(eye, at, up)', 'Builds the viewing (model-view) matrix.', 'eye: camera position, at: point looked at, up: up direction (vec3).', 'mv = lookAt(vec3(0, 0, 5), vec3(0, 0, 0), vec3(0, 1, 0));', 'up must not be parallel to at - eye. Result is a rigid-body matrix.'),
    W('MV.js', 'ortho(left, right, bottom, top, near, far)', 'Orthographic projection matrix.', 'near and far are distances along -z.', 'P = ortho(-2, 2, -2, 2, -10, 10);', 'Maps the box to the NDC cube with w = 1.'),
    W('MV.js', 'perspective(fovy, aspect, near, far)', 'Symmetric perspective projection matrix.', 'fovy in degrees, aspect = width/height, 0 < near < far.', 'P = perspective(45, canvas.width / canvas.height, 0.1, 100);', 'near = 0 destroys depth precision. It is a simplified frustum (Week 8 Q7).'),
    W('MV.js', 'frustum(left, right, bottom, top, near, far)', 'General (possibly asymmetric) perspective projection.', 'Near-plane window and the two plane distances.', 'P = frustum(-1, 1, -1, 1, 1, 10);', 'Harder to use than perspective (Week 8 Q10).'),
    W('MV.js', 'normalMatrix(m, true)', 'Inverse transpose of the upper 3x3 of m, for transforming normals.', 'm: model-view matrix; true returns a mat3.', 'gl.uniformMatrix3fv(nMatrixLoc, false, flatten(normalMatrix(modelView, true)));', 'Needed when the model-view includes non-uniform scaling.'),
    W('MV.js', 'normalize(v) / cross(u, v) / dot(u, v) / subtract(a, b)', 'Vector helpers used for normals and cameras.', 'vec3 arguments.', 'const n = normalize(cross(subtract(b, a), subtract(c, a)));', 'Normalize after the cross product if you need a unit normal.'),
    // GLSL ES 3.00
    W('GLSL ES 3.00', '#version 300 es', 'Selects GLSL ES 3.00 (WebGL 2).', 'Must be the first line of the shader source.', '#version 300 es', 'Without it the shader is compiled as GLSL ES 1.00 (attribute/varying syntax).'),
    W('GLSL ES 3.00', 'precision mediump float;', 'Default float precision in the fragment shader.', 'lowp, mediump, highp.', 'precision mediump float;', 'Required in fragment shaders; mediump runs everywhere (PE2 Q22).'),
    W('GLSL ES 3.00', 'in / out / uniform', 'Storage qualifiers.', 'Vertex shader: in = per-vertex attribute, out = interpolated output. Fragment shader: in = interpolated input, out = color output. uniform = constant per draw.', 'in vec4 aPosition; out vec4 vColor; uniform mat4 uModelView;', 'Uniforms are read-only. Samplers are uniforms (PE2 Q31).'),
    W('GLSL ES 3.00', 'gl_Position', 'Built-in vertex-shader output: clip-space position.', 'vec4.', 'gl_Position = uProjection * uModelView * aPosition;', 'Only the vertex shader writes it.'),
    W('GLSL ES 3.00', 'out vec4 fColor;', 'User-declared fragment color output in GLSL ES 3.00.', 'Any name; one vec4 output for the default framebuffer.', 'out vec4 fColor; void main() { fColor = vec4(1.0, 0.0, 0.0, 1.0); }', 'gl_FragColor is GLSL ES 1.00 only.'),
    W('GLSL ES 3.00', 'gl_PointSize', 'Vertex-shader output for the size of gl.POINTS in pixels.', 'float.', 'gl_PointSize = 3.0;', 'Ignored for lines and triangles.'),
    W('GLSL ES 3.00', 'texture(sampler, coord)', 'Samples a texture with its current filtering and wrapping.', 'sampler2D + vec2, samplerCube + vec3, sampler3D + vec3.', 'fColor = texture(uTexMap, vTexCoord);', 'texture2D and textureCube are the GLSL ES 1.00 names.'),
    W('GLSL ES 3.00', 'sampler2D / samplerCube', 'Opaque handles to a texture unit.', 'Declared as uniform; set with gl.uniform1i(loc, unit).', 'uniform samplerCube uTexMap;', 'A cube map needs samplerCube and a vec3 direction.'),
    W('GLSL ES 3.00', 'normalize / dot / cross / length', 'Vector built-ins.', 'genType arguments.', 'float Kd = max(dot(L, N), 0.0);', 'Interpolated normals are no longer unit length; normalize them in the fragment shader.'),
    W('GLSL ES 3.00', 'reflect(I, N)', 'Mirror reflection of the incident vector.', 'I: incident direction, N: unit normal. Returns I - 2 dot(N, I) N.', 'vec3 R = reflect(eyePos.xyz, N);', 'Note the argument order and that I points toward the surface.'),
    W('GLSL ES 3.00', 'pow / max / clamp / mix', 'Common math built-ins.', 'pow(x, y), max(x, y), clamp(x, lo, hi), mix(a, b, t).', 'float Ks = pow(max(dot(N, H), 0.0), uShininess);', 'pow with a negative base is undefined; clamp the dot product first.'),
    W('GLSL ES 3.00', 'radians(deg) / sin / cos', 'Angle conversion and trigonometry in shaders.', 'Angles in radians.', 'vec3 angles = radians(uTheta); vec3 c = cos(angles);', 'MV.js uses degrees; GLSL trig uses radians.'),
    W('GLSL ES 3.00', 'mat4(...) constructor', 'Builds matrices column by column.', 'Sixteen floats in column-major order, or four vec4 columns.', 'mat4 rz = mat4(c, s, 0, 0,  -s, c, 0, 0,  0, 0, 1, 0,  0, 0, 0, 1);', 'Written out it looks transposed compared with the math notation.'),
  ];

  /* ================================================================== TRUE / FALSE TRAPS */
  const X = (statement, verdict, why, source) => ({ statement, verdict, why, source });
  const traps = [
    X('Uniform variables can be changed inside the vertex shader.', false, 'Uniforms are read-only in every shader; only the application changes them with gl.uniform*.', 'Week 3 Q2 (I)'),
    X('Vertex colors are a common example of a uniform variable.', false, 'Vertex colors differ per vertex, so they are attributes (in). Uniforms are constant for the whole draw call.', 'Week 3 Q2 (II)'),
    X('gl.clearColor(1.0, 0.0, 0.0, 1.0) clears the canvas to red by itself.', false, 'clearColor only sets the color; gl.clear(gl.COLOR_BUFFER_BIT) does the clearing.', 'Week 1 Q4 (I)'),
    X('The size of the canvas is specified in the HTML file.', true, 'The width and height attributes of the canvas element set it.', 'Week 1 Q4 (II)'),
    X('In double buffering, the display reads the back buffer while the application draws into the front buffer.', false, 'Reversed: display reads the front buffer, drawing goes to the back buffer, then they swap.', 'Week 4 Q8'),
    X('The mouse position event.clientX, event.clientY is in clip coordinates.', false, 'It is in window coordinates (origin top-left, y down); the program converts it to clip coordinates.', 'Week 5 Q3 (I), Q7'),
    X('In the HTML canvas the origin is at the top right and y points down.', false, 'The origin is at the top left. WebGL clip space has y up.', 'Week 5 Q8 (II)'),
    X('Topology holds even if geometry changes.', true, 'Moving vertices (geometry) keeps the same connections (topology). The reverse statement in Week 6 Q8 is false.', 'PE2 Q26; Week 6 Q8'),
    X('gl.drawArrays needs an array for vertices and an array for indices.', false, 'drawArrays uses only vertex arrays; indices belong to drawElements.', 'PE2 Q26'),
    X('The most important advantage of homogeneous coordinates is that all affine transformations can be written as matrix multiplications.', true, 'Translation becomes a 4x4 matrix, so every affine map and every composition is a matrix product.', 'Week 6 Q6; Exam 1 Q5; PE2 Q12'),
    X('Clip coordinates are a normalized system that WebGL uses for its rendering.', false, 'Clip coordinates come before the divide by w. Normalized device coordinates are the normalized system.', 'PE1 Q23; PE2 Q37 (1); Exam 1 Q5 (B)'),
    X('Translation can be applied to vectors.', false, 'A vector has w = 0, so the translation column has no effect; vectors have no position.', 'PE2 Q32'),
    X('Translation and rotation are the rigid-body transformations.', true, 'They preserve distances and angles; scaling and shear do not.', 'PE2 Q33; Exam 1 Q19'),
    X('Shearing can be defined using rotations and a scaling.', true, 'A shear can be composed from a rotation, a non-uniform scaling and another rotation.', 'Exam 1 Q25 (A)'),
    X('Any two 3-D rotations can be applied in either order with the same result.', false, 'Only rotations about the same axis commute in general. Two scalings always commute.', 'PE1 Q4'),
    X('In p\' = ABCp, the transformation A is applied first.', false, 'The matrix next to the point acts first: C, then B, then A.', 'Week 6 Q12'),
    X('gl_Position = uModelViewMatrix * uProjectionMatrix * aPosition; is the correct order.', false, 'The model-view must act first: uProjectionMatrix * uModelViewMatrix * aPosition.', 'Week 8 Q6'),
    X('The camera (viewing) transformation is a rigid-body transformation.', true, 'lookAt builds only a rotation and a translation.', 'Week 8 Q2'),
    X('If an airplane spins about the line of sight while eye and at stay fixed, only the up parameter of lookAt changes.', true, 'Twisting around the viewing direction is exactly what up controls.', 'Week 8 Q4, Q9'),
    X('Perspective projection preserves parallel lines.', false, 'Parallel lines converge to vanishing points. Orthographic projection keeps them parallel.', 'Week 8 Q3 (II)'),
    X('The perspective transformation is not affine, but it preserves lines.', true, 'Lines map to lines even though the mapping is non-affine (course key for PE2 Q10 II, which also calls it non-reversible).', 'PE2 Q10 (II)'),
    X('Normalization converts every projection into an orthographic projection of the default view volume.', true, 'That is why one pipeline serves both parallel and perspective views.', 'Week 8 Q11'),
    X('perspective() is a simplified version of frustum().', true, 'perspective builds a symmetric frustum from fovy and aspect.', 'Week 8 Q7, Q10'),
    X('The z-buffer algorithm saves color information so that only the front objects appear.', false, 'It saves depth information; the color buffer is updated only when the depth test passes.', 'Week 9 Q2 (I)'),
    X('gl.enable(gl.DEPTH_TEST) together with gl.clear(gl.COLOR_BUFFER_BIT) gives correct hidden-surface removal every frame.', false, 'The depth buffer must also be cleared: gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT).', 'Week 9 Q9; Week 4 Q11'),
    X('Broken-up lines drawn over a filled mesh are caused by numerical errors in depth, and polygon offset fixes them.', true, 'Lines and fill have almost the same depth, so rounding makes parts of the lines lose the depth test.', 'Week 9 Q1; PE2 Q11 (I)'),
    X('The graphics system can compute lighting more efficiently for near light sources than for far ones.', false, 'Distant sources are cheaper: their light direction is constant over the scene.', 'PE2 Q11 (II)'),
    X('In the Phong model, the strength of the specular highlight depends on the angle between the reflected light vector and the view vector.', true, 'Specular term = ks Ls (r dot v) to the power alpha.', 'Week 9 Q3; Week 10 Q4'),
    X('Using the halfway vector h in the diffuse term is the Blinn-Phong model.', false, 'Blinn-Phong changes the specular term: n dot h replaces r dot v. Diffuse stays l dot n.', 'PE2 Q10 (I); Week 9 Q8'),
    X('The specular component of the Phong model is independent of the viewing position.', false, 'Specular depends on v. The diffuse term is the view-independent one.', 'PE2 Q37 (2)'),
    X('Ambient light does not depend on the color of the light sources.', false, 'A red light in a white room gives a red ambient component.', 'Week 9 Q7 (II)'),
    X('Spotlights are point sources whose emission is limited to a cone.', true, 'They are directional point sources, often with a cos-power falloff from the axis.', 'Week 9 Q7 (I)'),
    X('General (area) light sources are easy to work with because we integrate the light over the whole source.', false, 'That integration is exactly what makes them hard.', 'Week 9 Q10 (I)'),
    X('Distance attenuation is usually quadratic and multiplies only the diffuse and specular terms.', true, 'f = 1/(a + bd + cd^2) is applied to diffuse and specular; ambient is not attenuated.', 'Week 9 Q11'),
    X('The shininess exponent alpha controls the size of the specular highlight.', true, 'Large alpha gives a small, sharp highlight; small alpha a broad one.', 'Week 9 Q6; PE2 Q18'),
    X('Phong shading interpolates vertex colors across the polygon.', false, 'Phong shading interpolates normals; Gouraud shading interpolates colors.', 'PE2 Q13, Q14'),
    X('Gouraud shading can miss a specular highlight in the middle of a large polygon because it interpolates vertex colors.', true, 'Lighting is evaluated only at the vertices, so a highlight between them is never computed.', 'PE2 Q14'),
    X('Flat shading is the most efficient and Phong shading is the most suitable for specular effects.', true, 'Flat: one lighting computation per polygon. Phong: one per fragment.', 'PE2 Q15'),
    X('For given texture coordinates, we can find several texture values in the texture map.', false, 'One (s, t) gives one texture value (possibly a filtered average).', 'Week 11 Q2'),
    X('The first parameter of gl.texImage2D can only be gl.TEXTURE_2D.', false, 'It can also be a cube-map face such as gl.TEXTURE_CUBE_MAP_POSITIVE_X.', 'Week 11 Q4 (I)'),
    X('The third and seventh parameters of gl.texImage2D must be the same.', false, 'Course key: internal format (3rd) and source format (7th) are independent parameters.', 'Week 11 Q4 (II)'),
    X('Texture coordinates pass through the pixel pipeline and texture images through the geometry pipeline.', false, 'Reversed: coordinates are vertex attributes (geometry pipeline); images go through the texel pipeline.', 'Week 11 Q3'),
    X('The pixel pipeline merges with the geometry pipeline at the fragment shader.', false, 'Course key: they merge at the rasterizer. The newest textbook text says fragment processing; answer Rasterizer on this exam.', 'Week 10 Q6; PE2 Q34; Week 14 Q6'),
    X('With mipmapping, performance increases, interpolation errors drop and the moire effect is reduced.', true, 'Pre-filtered smaller levels are cheaper to sample and already averaged.', 'Week 11 Q7'),
    X('A vertex shader can send the texture image to the rasterizer.', false, 'The image goes through the texel pipeline into texture memory; the vertex shader passes texture coordinates.', 'Week 11 Q13 (IV)'),
    X('A sampler provides access to a texture object including all its parameters.', true, 'Sampling uses the texture with its filter and wrap settings.', 'PE2 Q4'),
    X('In two-step texture mapping, both the intermediate surface and the target surface must be parametric.', false, 'The method works for objects given in geometric or parametric form; the intermediate surface is the simple parametric one.', 'PE2 Q1 (I), best-supported reading'),
    X('Bump mapping processes each vertex independently, so it can be done in a vertex shader.', false, 'Bump mapping perturbs normals per fragment, in the fragment shader.', 'PE2 Q5 and Q39 (1); Week 14 Q4'),
    X('The sampler variable type is used within the rasterizer.', false, 'Samplers are used in shaders (normally the fragment shader). The rasterizer is fixed function.', 'PE2 Q5 and Q39 (2)'),
    X('Unlike environment mapping, bump mapping cannot be done in real time without programmable shaders.', true, 'It needs per-fragment lighting with modified normals.', 'Week 14 Q5'),
    X('Texture mapping a photo of an orange onto a sphere shows the dimples correctly when the light moves.', false, 'The photo has fixed, baked-in shading; bump mapping is needed for dimples that respond to light.', 'Week 14 Q2 (I) (the original states the true version)'),
    X('Self reflections are not possible with cube-map environment mapping.', true, 'The map is an image of the surroundings only; self and multiple reflections are standard limitations.', 'Week 11 Q11'),
    X('For the reflection vector r = (4, 1, -8), the cube-map face hit first is +X.', false, 'Use the component with the largest magnitude and its sign: -8, so -Z.', 'Week 11 Q9'),
    X('Texture, bump and environment mapping all keep geometric complexity low while giving the illusion of complex geometry.', true, 'All three work on images during fragment processing instead of adding polygons.', 'PE2 Q38 (2)'),
    X('Execution of readPixels can be slow because it goes against the direction of the pipeline.', true, 'Data must flow back from GPU memory to the CPU, which stalls the pipeline.', 'Week 10 Q9 (I)'),
    X('GPUs do not have their own memory.', false, 'GPUs have their own memory, including texture memory.', 'Week 10 Q9 (II)'),
    X('A 32-bit RGBA color buffer stores each component with 8 bits.', true, '32 bits / 4 components = 8 bits each.', 'Week 10 Q2 (I)'),
    X('Using highp precision in a fragment shader may prevent it from running on older mobile hardware.', true, 'Course key (PE2 Q22): only mediump is guaranteed everywhere.', 'PE2 Q22 (I)'),
    X('requestAnimationFrame asks the browser to display the rendering the next time it refreshes the display.', true, 'It syncs drawing with the display refresh and schedules the next render call.', 'Week 4 Q5; PE1 Q10'),
    X('Smooth shading requires a normal at every vertex, formed by interpolating (averaging) the face normals there.', true, 'Course key TT for Week 10 Q5: without vertex normals the result stays flat.', 'Week 10 Q5 (II)'),
  ];

  /* ================================================================== STRATEGIES */
  const strategies = [
    { title: 'Statement pairs: "The following two statements are ___ and ___"', html: String.raw`<ul>
<li>Judge each statement alone, write T or F next to it, and only then look at the options. The options come in a different order every time (TT first on one question, FF first on the next), so match letters carefully.</li>
<li>Most false statements in this course are a correct fact with one part swapped: front/back buffer, color/depth, diffuse/specular, rasterizer/fragment shader, geometry/topology, window/clip coordinates. Look for the swapped word.</li>
<li>Absolute words such as "always", "only", "must", "cannot" are often the false part (Week 1 Q5 "GPUs are always faster", Week 11 Q4 "can only be").</li>
<li>Statements are reused: the same pair appeared as PE2 Q5 and Q39, and Exam 1 items returned on PE1 and PE2. If you recognize a statement from a quiz, trust the quiz answer.</li>
<li>Know the instructor-key items that differ from a literal reading: pipelines merge at the Rasterizer; Week 10 Q5 is TT; Week 2 Q1 is TT; Week 11 Q4 is FF.</li>
</ul>` },
    { title: '"How many errors" and "how many are true"', html: String.raw`<ul>
<li>Go line by line with a fixed checklist: (1) qualifier of each variable (in, out, uniform), (2) samplers must be uniform, (3) interpolated inputs must be in, (4) matrix order in gl_Position, (5) required declarations (precision in the fragment shader, out vec4 for the color), (6) types (vec3 vs vec4, sampler2D vs samplerCube).</li>
<li>Count only what the question means by "error". PE2 Q21 (key 2) counted the two qualifier errors and did not count <code>texture2D</code>; under a strict GLSL ES 3.00 compiler it would also fail. If the question says "compile errors under GLSL ES 3.00", count the old names too.</li>
<li>For "how many statements are true", mark each Roman numeral T/F first and count at the end; the answer "all of them" is common in this course (Week 11 Q11: 4, PE2 Q22: 3, PE1 Q10: 4).</li>
</ul>` },
    { title: 'Matrix identification', html: String.raw`<ul>
<li>Find the identity row/column first: the untouched axis of a rotation, or the only changed entry of a shear.</li>
<li>Rotation sign check: $R_x$ and $R_z$ have $-\sin$ above the diagonal; $R_y$ has $+\sin$ in row 1, column 3.</li>
<li>Shear: the off-diagonal entry is $\cot\theta$; 1 means $45^\circ$. The row tells which coordinate changes (row 3 = z changes), the column tells what it is proportional to.</li>
<li>Translation lives in the last column, scale on the diagonal, a $-1$ on the diagonal is a reflection.</li>
<li>For a full affine matrix, read $T$ from the last column, then divide each row of the 3&times;3 block by its scale so that the rest is a rotation (Exam 1 Q29: $T(0,1,2)\,S(3,5,7)\,R(45)$).</li>
<li>Test with a point: multiply $(1,0,0,1)$ by the matrix and see where it goes.</li>
</ul>` },
    { title: 'Camera-basis options (lookAt)', html: String.raw`<ul>
<li>Compute $d = at - eye$ first. Check which convention the options use: the textbook has $n = -d/|d|$; PE2 Q6's options used $n = d/|d|$.</li>
<li>Eliminate: n must be parallel to $d$; u must be perpendicular to up (with up = y, u has a zero y component); v must be perpendicular to both and usually has a positive y component when up is y.</li>
<li>Check the normalization constants: $\sqrt2$, $\sqrt3$, $\sqrt6$ in PE2 Q6 are the lengths of $(-1,0,1)$, $(-1,-1,-1)$ and $(-1,2,-1)$. Mismatched constants signal a wrong option.</li>
<li>Check orthogonality with two quick dot products; this alone often leaves one option.</li>
</ul>` },
    { title: 'Image identification questions', html: String.raw`<ul>
<li>Pixel staircase on a triangle = rasterization; smooth light-to-dark on a curved object = shading; a photo-like pattern on a surface = texture mapping; bumps that react to light on a flat or simple object = bump mapping; a mirror-like object showing the room = environment/reflection mapping.</li>
<li>Converging edges = perspective; parallel edges and equal sizes = orthographic/axonometric (Week 8 Q1). Three equal angles between projected cube edges = isometric.</li>
<li>Shimmering stripes or interference patterns on a distant texture = minification aliasing / moire, cured by mipmapping (Week 11 Q6, Q8).</li>
<li>A part of the scene cut off by the frame = clipping (Week 2 Q9). Flat unique colors per object = picking with color (Week 5 Q4).</li>
<li>Pipeline diagrams: check the order VS, PA, rasterizer, FS; on this course the pixel path joins at the rasterizer.</li>
</ul>` },
    { title: 'Lighting and texture calculations', html: String.raw`<ul>
<li>Normalize every vector before taking dot products. Use $\max(\cdot, 0)$ before raising to a power.</li>
<li>Write the three terms separately (ambient, diffuse, specular) and add at the end. Do the arithmetic per channel when colors are given.</li>
<li>Color questions (Week 9 Q5): multiply light by material per channel; the dominant products (usually diffuse and specular) decide the answer.</li>
<li>Cube-map face: largest absolute component, keep its sign. Reflect first if the question gives an incident vector: $R = I - 2(N\cdot I)N$.</li>
<li>Texel: wrap first (REPEAT keeps the fractional part), then multiply by width and height.</li>
</ul>` },
    { title: 'Ordering and code-reading questions', html: String.raw`<ul>
<li>Pipeline: Vertex shader, Primitive assembly, Rasterizer, Fragment shader. Frames: object, world, eye, clip, NDC, window.</li>
<li>Buffer setup: createBuffer, bindBuffer, bufferData, getAttribLocation, vertexAttribPointer, enableVertexAttribArray. Texture setup: createTexture, (activeTexture), bindTexture, texImage2D, generateMipmap / texParameteri, uniform1i.</li>
<li>Read the code for what it writes: writes <code>gl_Position</code> = vertex shader; writes a color output = fragment shader; computes lighting in the vertex shader and passes a color = Gouraud; passes N, L, E = Phong shading.</li>
<li>Efficiency questions favor: retained mode, uniforms with GPU work, drawElements with strips, distant lights, mipmaps.</li>
</ul>` },
    { title: 'Time and answer management', html: String.raw`<ul>
<li>First pass: answer every recognition item (definitions, repeats of quiz questions) quickly and flag calculations.</li>
<li>Second pass: do calculations with a written sketch (vectors, matrices). Re-check signs and normalization.</li>
<li>Never leave an item blank. Between two remaining options, prefer the one that matches a known course key or a textbook definition word for word.</li>
</ul>` },
  ];

  /* ================================================================== 7-DAY PLAN */
  const plan = [
    { day: 'Day 1', focus: 'Baseline and the final-style exam',
      tasks: ['Take Practice Exam 2 in exam mode (#/set/pe2) without notes; note every miss.', 'Read the coverage map and the high-priority guide sections on this page.', 'Open #/mistakes and redo every quiz item you missed during the term.', 'Skim the formula sheet once, top to bottom.'] },
    { day: 'Day 2', focus: 'Lighting and shading (Chapter 6)',
      tasks: ['Study #/lectures/ch6 and the guide sections on lighting and shading.', 'Play with #/lab/lighting (move l, v and alpha) and #/lab/shading (flat vs Gouraud vs Phong).', 'Redo Week 9 and Week 10 quizzes (#/set/w9, #/set/w10).', 'Do #/set/drillCalc questions on Phong, Blinn-Phong, attenuation and the normal matrix.'] },
    { day: 'Day 3', focus: 'Texture mapping, buffers and environment maps (Chapter 7)',
      tasks: ['Study #/lectures/ch7 (buffers, mapping methods, WebGL texture API, sampling, cube maps).', 'Use #/lab/texture (filters, wrap modes), #/lab/multitex and #/lab/cubemap.', 'Redo Week 11 (#/set/w11) and the PE2 texture items (Q1, Q2, Q4, Q19-Q22, Q34, Q38).', 'Memorize the texImage2D parameter list and the instructor key: pipelines merge at the Rasterizer.'] },
    { day: 'Day 4', focus: 'Bump mapping and code reading',
      tasks: ['Read the bump-mapping guide section and use #/lab/bump; redo Week 14 (#/set/w14).', 'Work through #/set/drillCode, then the shader-error items of PE2 (Q21, Q22).', 'Use #/lab/shader-editor to break and fix qualifiers (in/out/uniform, samplerCube).', 'Review the WebGL reference table on this page, especially Textures and GLSL ES 3.00.'] },
    { day: 'Day 5', focus: 'Viewing, projection and hidden surfaces (Chapter 5)',
      tasks: ['Study #/lectures/ch5; practice camera bases in #/lab/camera and projections in #/lab/projection.', 'Compute two lookAt bases by hand (both n conventions) and check them in the lab.', 'Use #/lab/zbuffer for depth precision and polygon offset; redo Week 8 (#/set/w8).', 'Take #/set/genFinC in exam mode.'] },
    { day: 'Day 6', focus: 'Cumulative midterm material (Chapters 1-4)',
      tasks: ['Retake Exam 1 (#/set/exam1) and Practice Exam 1 (#/set/pe1); PE2 reused several of these items.', 'Review #/lectures/ch4 with #/lab/transforms and #/lab/composite (matrix order, fixed-point rotation).', 'Skim #/lectures/ch1-ch3 and #/lab/pipeline for the stage order and the fragment definition.', 'Do #/set/drillTF and the trap list on this page; explain every false statement out loud.'] },
    { day: 'Day 7', focus: 'Full rehearsal and light review',
      tasks: ['Take one more generated final under time (#/set/genFinD or #/set/genFinE).', 'Retake Practice Exam 2 (#/set/pe2) and compare with Day 1.', 'Reread the strategies and the instructor-key items; skim the formula sheet.', 'Stop early and rest; no new topics on the last evening.'] },
  ];

  window.FINAL = { coverage, guide, formulas, webgl, traps, strategies, plan };

  /* ================================================================== DRILL SETS */
  const TF = ['True, True', 'True, False', 'False, True', 'False, False'];
  const pair = (s1, s2) => `The following two statements are ___ and ___, respectively.<br>(I) ${s1}<br>(II) ${s2}`;
  const tf = (topic, s1, s2, a, exp) => ({ topic, q: pair(s1, s2), opts: TF, a, fixed: true, exp });

  /* ---------------------------------------------------------- code interpretation */
  const drillCodeQs = [
    { topic: 'shaders', q: 'This WebGL 2 vertex shader compiles. What is wrong with it?',
      code: '#version 300 es\nin vec4 aPosition;\nuniform mat4 uModelView;\nuniform mat4 uProjection;\n\nvoid main() {\n    gl_Position = aPosition * uModelView * uProjection;\n}',
      opts: ['Writing the vector on the left multiplies by the transposed matrices, and the order is reversed; it should be uProjection * uModelView * aPosition.', 'It does not compile: GLSL cannot multiply a vec4 by a mat4 from the left.', 'Nothing: matrix products in GLSL do not depend on order.', 'Only the order is wrong; transposition has no effect on the result.'], a: 0,
      exp: 'GLSL accepts <code>v * M</code>: it treats v as a row vector, which equals <code>transpose(M) * v</code>. So the shader compiles but applies transposed matrices in the wrong order. With column vectors the matrix closest to the vertex acts first, so the model-view must be next to <code>aPosition</code>. The "does not compile" option is the tempting one, but row-vector multiplication is legal GLSL.' },
    { topic: 'shaders', q: 'How many GLSL ES 1.00 constructs in this fragment shader are rejected by a strict GLSL ES 3.00 compiler?',
      code: '#version 300 es\nprecision mediump float;\nvarying vec2 vTexCoord;\nuniform sampler2D uTex;\n\nvoid main() {\n    gl_FragColor = texture2D(uTex, vTexCoord);\n}',
      opts: ['2', '3', '1', '0', '4'], a: 1,
      exp: 'Three: <code>varying</code> (write <code>in</code>), <code>gl_FragColor</code> (declare <code>out vec4 fColor;</code> and assign to it) and <code>texture2D</code> (use <code>texture</code>). The tempting answer 2 forgets that texture2D was removed in GLSL ES 3.00. PE2 Q21 did not count texture2D because it asked only about the qualifiers; this question asks about a strict compiler.' },
    { topic: 'shaders', q: 'Fill in the four qualifiers of this WebGL 2 fragment shader, in order.',
      code: '#version 300 es\nprecision mediump float;\n___ vec2 vTexCoord;\n___ vec4 vColor;\n___ sampler2D uTexMap;\n___ vec4 fColor;\n\nvoid main() {\n    fColor = vColor * texture(uTexMap, vTexCoord);\n}',
      opts: ['in, in, uniform, out', 'out, out, uniform, in', 'in, uniform, uniform, out', 'uniform, in, in, out', 'in, in, in, out'], a: 0,
      exp: 'vTexCoord and vColor arrive interpolated from the rasterizer, so they are <code>in</code>. A sampler is always a <code>uniform</code>. The color the shader produces is the <code>out</code> variable. Making vColor a uniform would give the whole object one color and lose the per-vertex tint.' },
    { topic: 'webgl', q: 'The positions are 2-D points stored as vec3. What is the bug?',
      code: 'var positions = [vec3(-1, -1, 0), vec3(1, -1, 0), vec3(0, 1, 0)];\ngl.bufferData(gl.ARRAY_BUFFER, flatten(positions), gl.STATIC_DRAW);\ngl.vertexAttribPointer(aPosition, 4, gl.FLOAT, false, 0, 0);\ngl.enableVertexAttribArray(aPosition);\ngl.drawArrays(gl.TRIANGLES, 0, 3);',
      opts: ['The size argument should be 3; with 4, WebGL takes the floats in groups of four, so the vertices are read with the wrong values.', 'The type should be gl.UNSIGNED_BYTE.', 'drawArrays should use a count of 9 because there are 9 floats.', 'There is no bug: the missing w component is filled with 1.'], a: 0,
      exp: 'Each vertex has 3 floats, so <code>size</code> must be 3. Then WebGL fills in w = 1 automatically. With size 4 the second vertex starts at the 5th float and the data is misaligned. The count in drawArrays is in vertices (3), not floats (9). "w is filled with 1" is only true when size is 3.' },
    { topic: 'webgl', q: 'The vertex shader sets <code>vColor = aColor;</code>, but the object appears black. What is missing?',
      code: 'var cBuffer = gl.createBuffer();\ngl.bindBuffer(gl.ARRAY_BUFFER, cBuffer);\ngl.bufferData(gl.ARRAY_BUFFER, flatten(colors), gl.STATIC_DRAW);\nvar aColor = gl.getAttribLocation(program, "aColor");\ngl.vertexAttribPointer(aColor, 4, gl.FLOAT, false, 0, 0);',
      opts: ['gl.enableVertexAttribArray(aColor); without it every vertex gets the constant value (0, 0, 0, 1).', 'gl.useProgram(cBuffer);', 'A uniform4fv call for the colors.', 'gl.bindBuffer must come after vertexAttribPointer.'], a: 0,
      exp: 'An attribute array that is not enabled is not read from the buffer; the shader receives the constant generic attribute, which defaults to (0, 0, 0, 1), i.e. opaque black. Colors that differ per vertex must stay attributes, so a uniform is the wrong fix, and bindBuffer must come <i>before</i> vertexAttribPointer.' },
    { topic: 'primitives', q: '<code>positions</code> holds the 36 vertices of a cube (2 triangles per face). What does this call draw?',
      code: 'gl.drawArrays(gl.TRIANGLES, 0, 12);',
      opts: ['4 triangles: the first two faces', 'All 12 triangles of the cube', '10 triangles', 'Nothing, because 12 is not a multiple of 36'], a: 0,
      exp: 'The count is in vertices: 12 vertices / 3 = 4 triangles, which are the first two faces. To draw the whole cube use 36. Reading 12 as "12 triangles" is the common slip.' },
    { topic: 'texture', q: 'The image has loaded, but the textured square samples as black. Why?',
      code: 'var tex = gl.createTexture();\ngl.bindTexture(gl.TEXTURE_2D, tex);\ngl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);\n// no texParameteri and no generateMipmap calls',
      opts: ['The default MIN filter (NEAREST_MIPMAP_LINEAR) needs mipmaps; with only level 0 the texture is incomplete. Call generateMipmap or set MIN_FILTER to LINEAR.', 'RGB textures are not allowed in WebGL 2.', 'texImage2D must be called before bindTexture.', 'The wrap mode must be set to CLAMP_TO_EDGE first.'], a: 0,
      exp: 'An incomplete texture reads as black. The default <code>TEXTURE_MIN_FILTER</code> uses mipmaps, and none were created. RGB is a valid format, the call order shown is correct, and the wrap mode does not matter for a complete texture in WebGL 2.' },
    { topic: 'texture', q: 'Two textures are combined in the fragment shader, but both samplers show the brick image. Which line is wrong?',
      code: '1  gl.activeTexture(gl.TEXTURE0);\n2  gl.bindTexture(gl.TEXTURE_2D, brickTex);\n3  gl.activeTexture(gl.TEXTURE1);\n4  gl.bindTexture(gl.TEXTURE_2D, dirtTex);\n5  gl.uniform1i(gl.getUniformLocation(program, "uTex0"), 0);\n6  gl.uniform1i(gl.getUniformLocation(program, "uTex1"), gl.TEXTURE1);',
      opts: ['Line 6: a sampler needs the unit number 1, not the enum gl.TEXTURE1; the call fails and uTex1 keeps unit 0.', 'Line 3: only one texture unit can be active.', 'Line 5: the first sampler must get gl.TEXTURE0.', 'Line 4: dirtTex must be bound to gl.TEXTURE_CUBE_MAP.'], a: 0,
      exp: '<code>gl.TEXTURE1</code> is a large enum value (33985), not 1. The uniform call is rejected (INVALID_VALUE), so uTex1 keeps its default value 0 and samples the brick texture too. activeTexture selects which unit later binds affect, and the samplers get plain integers 0 and 1.' },
    { topic: 'lighting', q: 'What goes wrong with this normal transformation in a lighting vertex shader?',
      code: 'vec3 N = normalize((uModelView * vec4(aNormal, 1.0)).xyz);',
      opts: ['Using w = 1 adds the model-view translation to the normal, so normals tilt once the object is moved; use w = 0 or the normal matrix.', 'normalize cannot be applied to a vec3.', 'Nothing: normals transform exactly like points.', 'The normal should be multiplied by the projection matrix too.'], a: 0,
      exp: 'A normal is a direction, so it needs w = 0 (translation must not affect it), and with non-uniform scaling it needs the inverse transpose (normal matrix). Lighting is done in eye coordinates, before projection, so adding the projection matrix would be wrong.' },
    { topic: 'lighting', q: 'The diffuse term is computed without max(). What do you see on the side of the object facing away from the light?',
      code: 'float Kd = dot(L, N);\nvec4 diffuse = Kd * uDiffuseProduct;\nfColor = uAmbientProduct + diffuse + specular;\nfColor.a = 1.0;',
      opts: ['It becomes darker than the ambient level (often black), because the negative diffuse term subtracts from ambient before the final clamp.', 'No difference: colors are clamped to [0, 1] anyway.', 'The back side becomes brighter than the lit side.', 'The shader fails to compile because dot can return a negative value.'], a: 0,
      exp: String.raw`When the surface faces away, l &middot; n &lt; 0, so the diffuse contribution is negative and is added to ambient <i>before</i> the output is clamped, removing the ambient light. That is why the model uses $\max(l\cdot n, 0)$. Clamping happens only at the end, so it does not hide the bug.` },
    { topic: 'lighting', q: 'Which model does this fragment-shader code use for its highlight, and what are L and E?',
      code: 'vec3 H = normalize(L + E);\nfloat Ks = pow(max(dot(N, H), 0.0), uShininess);\nvec4 specular = Ks * uSpecularProduct;',
      opts: ['Blinn-Phong specular; L points toward the light and E toward the eye.', 'Phong specular with the reflection vector; L and E are reflections.', 'The diffuse term of Blinn-Phong; L and E are normals.', 'Gouraud shading; L and E are vertex colors.'], a: 0,
      exp: String.raw`The halfway vector $h = (l+v)/|l+v|$ and $(n\cdot h)^\beta$ make the Blinn-Phong (modified Phong) specular term. The diffuse term never uses h (PE2 Q10 trap). Where the code runs (vertex or fragment shader) decides Gouraud vs Phong shading, not the use of H.` },
    { topic: 'shading', q: 'Which shading method does this shader pair implement?',
      code: '// vertex shader\nvec3 N = normalize(uNormalMatrix * aNormal);\nfloat Kd = max(dot(L, N), 0.0);\nfloat Ks = pow(max(dot(N, H), 0.0), uShininess);\nvColor = uAmbientProduct + Kd * uDiffuseProduct + Ks * uSpecularProduct;\n\n// fragment shader\nfColor = vColor;',
      opts: ['Gouraud (smooth) shading: lighting per vertex, colors interpolated.', 'Phong shading: normals interpolated, lighting per fragment.', 'Flat shading: one color per polygon.', 'Bump mapping: perturbed normals per fragment.'], a: 0,
      exp: 'All lighting is done in the vertex shader and the fragment shader just receives the interpolated color: that is Gouraud shading, which can miss highlights inside large triangles (PE2 Q14). Phong shading would pass N (and L, E) to the fragment shader and light there.' },
    { topic: 'interaction', q: 'What happens when this page runs?',
      code: 'function render() {\n    gl.clear(gl.COLOR_BUFFER_BIT);\n    theta += 0.01;\n    gl.uniform1f(thetaLoc, theta);\n    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);\n    render();\n}',
      opts: ['The browser never gets control back to display a frame; the page freezes and the recursion ends with a stack overflow.', 'The square rotates smoothly at 60 frames per second.', 'The square rotates, but too fast to see.', 'The square is drawn once and stops.'], a: 0,
      exp: 'Calling render() directly is plain recursion: the function never returns, so the browser never repaints and the call stack overflows. <code>requestAnimationFrame(render)</code> returns immediately and asks the browser to call render at the next refresh, which is what makes the animation visible.' },
    { topic: 'hsr', q: 'With these settings, what appears on the canvas?',
      code: 'gl.enable(gl.DEPTH_TEST);\ngl.depthFunc(gl.GREATER);\ngl.clearDepth(1.0);\n// every frame\ngl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);\ngl.drawArrays(gl.TRIANGLES, 0, numPositions);',
      opts: ['Only the clear color: no fragment depth can be greater than the cleared value 1.0.', 'The scene with the farthest surfaces in front.', 'The scene drawn normally.', 'The scene drawn without hidden-surface removal.'], a: 0,
      exp: 'The depth buffer starts at 1.0, the far plane. With GREATER, a fragment passes only if its depth is larger than the stored value, and window depths never exceed 1.0, so nothing passes. Clearing the depth to 0.0 instead would show the farthest surfaces in front.' },
    { topic: 'projection', q: 'A student sets the near plane to 0. What is the effect on the depth test?',
      code: 'var P = perspective(45, 1.0, 0.0, 100.0);',
      opts: ['Every visible point gets z_ndc = 1, so the z-buffer can no longer order surfaces; near must be greater than 0.', 'Nothing changes; near = 0 just means clipping at the eye.', 'The scene is drawn as an orthographic view.', 'perspective() throws an exception.'], a: 0,
      exp: 'With near = 0 the third row becomes $(0, 0, -1, 0)$, so $z_{clip} = -z_e = w$ and $z_{ndc} = 1$ for every point. All depths are equal, so hidden surfaces are not removed correctly. In general a small near value wastes depth precision; zero destroys it.' },
    { topic: 'envmap', q: 'This environment-mapping fragment shader fails to compile. Why?',
      code: '#version 300 es\nprecision mediump float;\nin vec3 vR;\nuniform sampler2D uEnvMap;\nout vec4 fColor;\n\nvoid main() {\n    fColor = texture(uEnvMap, vR);\n}',
      opts: ['A cube map needs uniform samplerCube; texture() has no sampler2D version that takes a vec3 direction.', 'vR must be declared uniform.', 'Samplers must be declared in, not uniform.', 'texture() cannot be used in a fragment shader.'], a: 0,
      exp: 'Cube maps are looked up with a 3-D direction through a <code>samplerCube</code>. A <code>sampler2D</code> expects 2-D coordinates, so there is no matching overload. The reflection vector arrives interpolated (in), and samplers are always uniforms.' },
    { topic: 'interaction', q: 'Points are added where the user clicks, but they appear mirrored top-to-bottom. Which fix is right?',
      code: 'var x = -1 + 2 * event.clientX / canvas.width;\nvar y = -1 + 2 * event.clientY / canvas.height;',
      opts: ['Use canvas.height - event.clientY in the y formula, because window y points down and clip y points up.', 'Swap clientX and clientY.', 'Divide by canvas.width in both formulas.', 'Add 1 instead of subtracting 1.'], a: 0,
      exp: 'Window coordinates have the origin at the top-left with y downward; clip coordinates have y upward. The textbook formula is $y = -1 + 2(H - y_w)/H$, which flips y. The x formula is already correct.' },
    { topic: 'webgl', q: 'Each click should append one vec2 to the buffer, but points are garbled. What is the bug?',
      code: 'canvas.addEventListener("click", function (event) {\n    var t = vec2(x, y);\n    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);\n    gl.bufferSubData(gl.ARRAY_BUFFER, index, flatten(t));\n    index++;\n});',
      opts: ['The offset must be in bytes: 8 * index (two 4-byte floats per vec2).', 'bufferSubData cannot be called inside an event listener.', 'bindBuffer should use gl.ELEMENT_ARRAY_BUFFER.', 'index++ must come before bufferSubData.'], a: 0,
      exp: 'The second argument of bufferSubData is a <b>byte</b> offset. A vec2 of floats is 8 bytes, so the textbook writes <code>sizeof[\'vec2\'] * index</code>. Using index alone overlaps the previous writes. Event listeners can update buffers, and the element array buffer is for indices.' },
    { topic: 'shaders', q: 'What happens with this vertex shader?',
      code: '#version 300 es\nin vec4 aPosition;\nuniform float uTheta;\n\nvoid main() {\n    uTheta = uTheta + 0.01;\n    gl_Position = vec4(cos(uTheta) * aPosition.x, aPosition.y, 0.0, 1.0);\n}',
      opts: ['Compile error: uniforms are read-only in shaders.', 'The angle grows by 0.01 for each vertex.', 'The angle grows by 0.01 each frame.', 'It works, but only on the first frame.'], a: 0,
      exp: 'Shaders cannot assign to uniforms (Week 3 Q2). The application must change the angle and send it with <code>gl.uniform1f(thetaLoc, theta)</code>. The "per vertex" and "per frame" options assume the assignment is legal.' },
    { topic: 'webgl', q: 'Each vertex stores x, y, z followed by s, t (five floats, interleaved). Which stride and offsets are correct?',
      code: 'gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, STRIDE, OFFSET_P);\ngl.vertexAttribPointer(aTexCoord, 2, gl.FLOAT, false, STRIDE, OFFSET_T);',
      opts: ['STRIDE = 20, OFFSET_P = 0, OFFSET_T = 12', 'STRIDE = 5, OFFSET_P = 0, OFFSET_T = 3', 'STRIDE = 20, OFFSET_P = 0, OFFSET_T = 3', 'STRIDE = 12, OFFSET_P = 0, OFFSET_T = 12'], a: 0,
      exp: 'Stride and offset are in bytes: 5 floats &times; 4 bytes = 20 bytes per vertex, and the texture coordinates start after 3 floats = 12 bytes. Counting in floats (5 and 3) is the classic mistake.' },
    { topic: 'texture', q: 'The textured cube shows up black on the first frames. What is the bug?',
      code: 'var image = new Image();\nimage.src = "brick.png";\nconfigureTexture(image);   // calls gl.texImage2D(..., image)\nrender();',
      opts: ['The image loads asynchronously; texImage2D runs before it has loaded. Call configureTexture inside image.onload.', 'image.src must be set after configureTexture.', 'PNG images cannot be used as textures.', 'render() must be called before configureTexture.'], a: 0,
      exp: 'Setting <code>src</code> starts a download and returns at once, so the upload happens with no pixel data. The textbook sets <code>image.onload = function () { configureTexture(image); }</code>. PNG is fine, and moving render earlier does not solve the timing problem.' },
    { topic: 'webgl', q: 'The uniform color is never set. Why?',
      code: 'var program = initShaders(gl, "vertex-shader", "fragment-shader");\nvar colorLoc = gl.getUniformLocation(program, "uColor");\ngl.uniform4fv(colorLoc, flatten(vec4(1.0, 0.0, 0.0, 1.0)));\ngl.useProgram(program);',
      opts: ['gl.uniform* sets values in the current program; no program is in use yet, so the call fails. Call useProgram first.', 'getUniformLocation must be called after useProgram.', 'flatten cannot be used on a vec4.', 'Colors must be sent with gl.bufferData.'], a: 0,
      exp: 'Uniform setters act on the program installed by <code>gl.useProgram</code>. Before that there is no current program, so the call generates INVALID_OPERATION and uColor keeps its default (0, 0, 0, 0). getUniformLocation itself works on any linked program, so it is not the problem.' },
    { topic: 'webgl', q: 'A square drawn with drawElements comes out wrong. What is the bug?',
      code: 'var indices = new Uint16Array([0, 1, 2,  0, 2, 3]);\ngl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuffer);\ngl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);\ngl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_BYTE, 0);',
      opts: ['The type must be gl.UNSIGNED_SHORT to match Uint16Array; with UNSIGNED_BYTE each 16-bit index is read as two bytes.', 'drawElements needs a count of 2 (triangles).', 'Index buffers must be bound to gl.ARRAY_BUFFER.', 'The indices must start at 1.'], a: 0,
      exp: 'With UNSIGNED_BYTE, the bytes of the 16-bit values (0, 0, 1, 0, 2, 0, ...) are read as separate indices, so the triangles use the wrong vertices. The textbook cube uses a Uint8Array together with UNSIGNED_BYTE; the two must match. The count is in indices (6).' },
    { topic: 'bump', q: 'A bump-mapping fragment shader reads its tangent-space normal like this. What is wrong?',
      code: 'vec3 N = normalize(texture(uNormalMap, vTexCoord).rgb);\nfloat Kd = max(dot(N, normalize(vL)), 0.0);',
      opts: ['The stored color in [0, 1] must be decoded to [-1, 1] with 2.0 * c - 1.0; otherwise every normal leans into the positive octant.', 'Normal maps must be sampled in the vertex shader.', 'texture() returns a normal that is already in eye coordinates.', 'Nothing: normalize removes the encoding.'], a: 0,
      exp: 'A normal map stores $c = (n+1)/2$ so that negative components fit in a color. Without $n = 2c - 1$ the flat normal (0, 0, 1) becomes (0.5, 0.5, 1) after normalization: tilted. Normalizing does not undo the offset, and the perturbation must be done per fragment.' },
    { topic: 'lighting', q: 'How many errors are in this lighting vertex shader? Assume the model-view matrix contains only rotations and translations.',
      code: '#version 300 es\nin vec4 aPosition;\nin vec3 aNormal;\nuniform mat4 uModelView, uProjection;\nuniform vec4 uLightPosition;   // in eye coordinates\nout vec3 N, L, E;\n\nvoid main() {\n    vec3 pos = (uModelView * aPosition).xyz;\n    L = normalize(uLightPosition.xyz - pos);\n    E = normalize(pos);\n    N = normalize(mat3(uModelView) * aNormal);\n    gl_Position = uModelView * uProjection * aPosition;\n}',
      opts: ['2', '1', '3', '0', '4'], a: 0,
      exp: 'Error 1: the eye is at the origin of eye coordinates, so the vector toward it is <code>E = normalize(-pos)</code>. Error 2: <code>gl_Position</code> must be <code>uProjection * uModelView * aPosition</code>. Using <code>mat3(uModelView)</code> for normals is fine here because there is no non-uniform scaling, and declaring two uniforms on one line is legal. Answer 2; 3 is tempting if you also flag the normal transform.' },
  ];

  /* ---------------------------------------------------------- calculations */
  const drillCalcQs = [
    { topic: 'transforms', q: 'M = T(2, 0, 0) R<sub>z</sub>(90&deg;). Where does M send the point (1, 0, 0)?', opts: ['(2, 1, 0)', '(0, 3, 0)', '(2, &minus;1, 0)', '(3, 0, 0)'], a: 0,
      exp: String.raw`The rotation (next to the point) acts first: $R_z(90^\circ)(1,0,0) = (0,1,0)$. Then translate by 2 in x: (2, 1, 0). Applying the translation first gives (3, 0, 0) and then (0, 3, 0), which is $R\,T$, not $T\,R$.` },
    { topic: 'transforms', q: 'Rotate the point (2, 0, 0) by 90&deg; about the z-axis around the fixed point (1, 0, 0). Where does it go?', opts: ['(1, 1, 0)', '(0, 2, 0)', '(1, &minus;1, 0)', '(0, 1, 0)'], a: 0,
      exp: String.raw`$M = T(1,0,0)\,R_z(90^\circ)\,T(-1,0,0)$: (2,0,0) &rarr; (1,0,0) &rarr; (0,1,0) &rarr; (1,1,0). Rotating about the origin instead gives (0, 2, 0); forgetting the last translation gives (0, 1, 0).` },
    { topic: 'viewing', q: 'lookAt with eye = (2, 2, 0), at = (0, 0, 0), up = (0, 1, 0). Using the textbook convention n = normalize(eye &minus; at), u = normalize(up &times; n), v = n &times; u, what is u?', opts: ['(0, 0, &minus;1)', '(0, 0, 1)', '(1, 1, 0)/&radic;2', '(&minus;1, 1, 0)/&radic;2'], a: 0,
      exp: String.raw`$n = (1,1,0)/\sqrt2$. $u = (0,1,0)\times(1,1,0) = (1\cdot0 - 0\cdot1,\ 0\cdot1 - 0\cdot0,\ 0\cdot1 - 1\cdot1) = (0,0,-1)$, already unit length. Then $v = n\times u = (-1,1,0)/\sqrt2$, which is the tempting wrong option (that is v, not u).` },
    { topic: 'viewing', q: 'lookAt with eye = (1, 3, 1), at = (1, 1, 1), up = (0, 1, 0). What happens when the camera frame is built?', opts: ['up &times; n is the zero vector, so u cannot be normalized: up is parallel to the viewing direction.', 'u = (1, 0, 0)', 'u = (0, 0, 1)', 'u = (0, 1, 0)'], a: 0,
      exp: 'eye &minus; at = (0, 2, 0), so n = (0, 1, 0), which is parallel to up. Their cross product is (0, 0, 0) and the frame is undefined. Choose an up vector that is not parallel to the line of sight, e.g. (0, 0, &minus;1).' },
    { topic: 'projection', q: 'P = perspective(90, 1, 1, 9) (MV.js, fovy in degrees). The eye-space point (1, 2, &minus;4) is transformed by P and divided by w. What are its NDC coordinates?', opts: ['(0.25, 0.5, 0.6875)', '(1, 2, 2.75)', '(&minus;0.25, &minus;0.5, 0.6875)', '(0.25, 0.5, &minus;0.6875)'], a: 0,
      exp: String.raw`$\cot 45^\circ = 1$, so $x_c = 1$, $y_c = 2$, $z_c = -\tfrac{10}{8}(-4) - \tfrac{18}{8} = 5 - 2.25 = 2.75$, $w_c = -z_e = 4$. Divide: (0.25, 0.5, 0.6875). (1, 2, 2.75) forgets the divide; dividing by $z_e = -4$ instead of $w = 4$ flips the signs.` },
    { topic: 'projection', q: 'Perspective projection with near = 1 and far = 9. At what eye-space z does a point get z<sub>ndc</sub> = 0?', opts: ['&minus;1.8', '&minus;5', '&minus;4.5', '&minus;3'], a: 0,
      exp: String.raw`$z_{ndc} = \frac{f+n}{f-n} + \frac{2fn}{(f-n)z_e} = 1.25 + \frac{2.25}{z_e} = 0 \Rightarrow z_e = -1.8$. In general $z_e = -\frac{2fn}{f+n}$. The midpoint &minus;5 actually maps to 0.8: depth is non-linear and most precision is near the near plane.` },
    { topic: 'projection', q: 'P = ortho(0, 4, 0, 2, 1, 3). Where does the eye-space point (1, 1.5, &minus;2) land in NDC?', opts: ['(&minus;0.5, 0.5, 0)', '(0.25, 0.75, 0)', '(&minus;0.5, 0.5, &minus;1)', '(0.5, &minus;0.5, 0)'], a: 0,
      exp: String.raw`$x = \frac{2\cdot1}{4} - 1 = -0.5$, $y = \frac{2\cdot1.5}{2} - 1 = 0.5$, $z = -\frac{2}{2}(-2) - \frac{4}{2} = 0$ (z = &minus;2 is halfway between the planes at distance 1 and 3, and ortho is linear in z). (0.25, 0.75, 0) only scales to [0,1] and forgets the shift.` },
    { topic: 'projection', q: 'gl.viewport(0, 0, 800, 600). A vertex has NDC (0.5, &minus;0.5). What are its window coordinates (WebGL convention)?', opts: ['(600, 150)', '(600, 450)', '(400, 300)', '(200, 150)'], a: 0,
      exp: String.raw`$x_w = \frac{0.5+1}{2}\cdot800 = 600$, $y_w = \frac{-0.5+1}{2}\cdot600 = 150$, measured from the <b>lower-left</b> corner. 450 is the same point measured from the top, which is the HTML convention, not WebGL's.` },
    { topic: 'lighting', q: 'Surface point at the origin with n = (0, 1, 0). Point light at (0, 4, 3), viewer at (0, 4, &minus;3). k<sub>a</sub> = 0.1, k<sub>d</sub> = 0.5, k<sub>s</sub> = 0.3, &alpha; = 50, all L = 1. What is the Phong intensity?', opts: ['0.8', '0.5', '0.9', '0.4'], a: 0,
      exp: String.raw`$l = (0, 0.8, 0.6)$, $v = (0, 0.8, -0.6)$, $l\cdot n = 0.8$. $r = 2(0.8)(0,1,0) - l = (0, 0.8, -0.6) = v$, so $r\cdot v = 1$ and $1^{50} = 1$. $I = 0.1 + 0.5(0.8) + 0.3(1) = 0.8$. Forgetting the specular term gives 0.5; using $l\cdot n = 1$ gives 0.9.` },
    { topic: 'lighting', q: 'n = (0, 0, 1), l = (0, 0, 1), v = (0, 1, 0), k<sub>s</sub> = L<sub>s</sub> = 1. What is the Blinn-Phong specular term with exponent &beta; = 4?', opts: ['0.25', '0', '0.707', '0.5'], a: 0,
      exp: String.raw`$h = (l+v)/|l+v| = (0,1,1)/\sqrt2$, $n\cdot h = 1/\sqrt2 \approx 0.707$, and $0.707^4 = 0.25$. The Phong term would be 0 here, because $r = l = (0,0,1)$ is perpendicular to v; that is the tempting answer if you use r instead of h.` },
    { topic: 'lighting', q: 'l = (1, 1, 0)/&radic;2 and n = (0, 1, 0). What is the reflection vector r = 2(l&middot;n)n &minus; l?', opts: ['(&minus;0.707, 0.707, 0)', '(0.707, 0.707, 0)', '(0.707, &minus;0.707, 0)', '(0, 1.414, 0)'], a: 0,
      exp: String.raw`$l\cdot n = 0.707$, so $2(l\cdot n)n = (0, 1.414, 0)$, and $r = (0, 1.414, 0) - (0.707, 0.707, 0) = (-0.707, 0.707, 0)$: same angle with n, on the other side. (0.707, 0.707, 0) is l itself; (0, 1.414, 0) forgets to subtract l.` },
    { topic: 'lighting', q: 'A diffuse term of 0.9 is attenuated by 1/(a + bd + cd&sup2;) with a = 1, b = 0.5, c = 0.25 at distance d = 2. What is the attenuated diffuse value?', opts: ['0.3', '0.45', '0.225', '0.9'], a: 0,
      exp: '$a + bd + cd^2 = 1 + 1 + 1 = 3$, so the factor is 1/3 and 0.9/3 = 0.3. Dropping the quadratic term gives 0.45; using only $1/d^2$ gives 0.225.' },
    { topic: 'lighting', q: 'At a point r&middot;v = 0.9. With shininess &alpha; = 10, the specular factor (r&middot;v)<sup>&alpha;</sup> is about:', opts: ['0.35', '0.9', '0.09', '9.0'], a: 0,
      exp: String.raw`$0.9^{10} \approx 0.349$. With $\alpha = 100$ it drops to about 0.00003: a larger exponent makes the highlight fall off faster, so it is smaller and sharper. 0.09 multiplies instead of raising to a power.` },
    { topic: 'lighting', q: 'lightAmbient = (0.2, 0.2, 0.2), materialAmbient = (1, 0, 0), lightDiffuse = (1, 1, 1), materialDiffuse = (0.2, 0.6, 1.0), l&middot;n = 0.5, no specular. What RGB color results?', opts: ['(0.3, 0.3, 0.5)', '(0.4, 0.6, 1.0)', '(0.1, 0.3, 0.5)', '(1.2, 0.6, 1.0)'], a: 0,
      exp: 'Ambient = (0.2, 0, 0). Diffuse = 0.5 &times; (0.2, 0.6, 1.0) = (0.1, 0.3, 0.5). Sum = (0.3, 0.3, 0.5), a bluish gray. (0.4, 0.6, 1.0) forgets the factor l&middot;n; (0.1, 0.3, 0.5) forgets the ambient term.' },
    { topic: 'lighting', q: 'A spotlight uses the falloff cos<sup>e</sup>&phi; with e = 2. What fraction of the axis intensity reaches a direction &phi; = 60&deg; from the axis (inside the cone)?', opts: ['0.25', '0.5', '0.75', '0.866'], a: 0,
      exp: String.raw`$\cos 60^\circ = 0.5$ and $0.5^2 = 0.25$. 0.5 forgets the exponent; 0.866 uses sine instead of cosine.` },
    { topic: 'shading', q: 'The model-view matrix is S(2, 1, 1). A surface has the unit normal (1, 1, 0)/&radic;2. What is the correctly transformed unit normal?', opts: ['(0.447, 0.894, 0)', '(0.894, 0.447, 0)', '(0.707, 0.707, 0)', '(1, 0, 0)'], a: 0,
      exp: 'Use the inverse transpose: diag(1/2, 1, 1) gives (0.5, 1, 0)/&radic;2, normalized (1, 2, 0)/&radic;5 = (0.447, 0.894, 0). Check: the tangent (1, &minus;1, 0) becomes (2, &minus;1, 0), and (1, 2, 0)&middot;(2, &minus;1, 0) = 0. Applying S itself gives (0.894, 0.447, 0), which is not perpendicular to the scaled surface.' },
    { topic: 'shading', q: 'A sphere is approximated by subdividing a tetrahedron 4 times (each triangle splits into 4) and drawn with gl.TRIANGLES. How many vertices are pushed into positionsArray?', opts: ['3072', '1024', '768', '256'], a: 0,
      exp: String.raw`Triangles: $4 \cdot 4^4 = 1024$. With gl.TRIANGLES each triangle pushes 3 vertices: 3072. 1024 is the triangle count, not the vertex count.` },
    { topic: 'geometry', q: 'A triangle has vertices p0 = (1, 0, 0), p1 = (0, 1, 0), p2 = (0, 0, 1), listed counter-clockwise when seen from outside. What is its unit outward normal?', opts: ['(0.577, 0.577, 0.577)', '(&minus;0.577, &minus;0.577, &minus;0.577)', '(1, 1, 1)', '(0, 0, 1)'], a: 0,
      exp: String.raw`$(p_1 - p_0)\times(p_2 - p_0) = (-1,1,0)\times(-1,0,1) = (1, 1, 1)$; normalized $(1,1,1)/\sqrt3$. The opposite vector comes from reversing the order; (1, 1, 1) is correct in direction but not unit length.` },
    { topic: 'texture', q: 'A 512 &times; 256 texture uses gl.REPEAT on both axes and gl.NEAREST. Which texel (column, row) is sampled at (s, t) = (2.25, &minus;0.25)?', opts: ['(128, 192)', '(128, 64)', '(1152, &minus;64)', '(384, 192)'], a: 0,
      exp: 'REPEAT keeps the fractional part: s = 0.25, t = &minus;0.25 &minus; (&minus;1) = 0.75. Column = 0.25 &times; 512 = 128, row = 0.75 &times; 256 = 192. (128, 64) drops the sign of t; (1152, &minus;64) ignores wrapping.' },
    { topic: 'texture', q: 'A 1024 &times; 256 texture gets a full mipmap chain. How many levels are there (including level 0), and what is the size of level 3?', opts: ['11 levels; 128 &times; 32', '9 levels; 128 &times; 32', '11 levels; 256 &times; 64', '10 levels; 128 &times; 32'], a: 0,
      exp: String.raw`Levels continue until the largest side reaches 1: $\lfloor\log_2 1024\rfloor + 1 = 11$ (the short side stays at 1 for the last levels). Level k halves both sides k times: 1024/8 = 128, 256/8 = 32. 256 &times; 64 is level 2.` },
    { topic: 'texture', q: 'A 1024 &times; 1024 texture covers a screen-aligned square of 128 &times; 128 pixels. Which mipmap level matches best?', opts: ['Level 3', 'Level 8', 'Level 7', 'Level 0'], a: 0,
      exp: String.raw`1024 texels across 128 pixels = 8 texels per pixel, and $\log_2 8 = 3$. Level 3 is 128 &times; 128, one texel per pixel. Level 0 would alias (minification); level 7 is only 8 &times; 8.` },
    { topic: 'envmap', q: 'An eye ray with direction I = (0.6, &minus;0.8, 0) hits a mirror surface with N = (0, 1, 0). Using R = reflect(I, N), which cube-map face is sampled?', opts: ['+Y', '&minus;Y', '+X', '&minus;Z'], a: 0,
      exp: String.raw`$R = I - 2(N\cdot I)N = (0.6, -0.8, 0) - 2(-0.8)(0,1,0) = (0.6, 0.8, 0)$. The largest magnitude is 0.8 in y, positive, so +Y. &minus;Y is the face the unreflected ray points to; +X picks the first component instead of the largest.` },
    { topic: 'buffers', q: 'Blending uses gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA). A red fragment (1, 0, 0) with &alpha; = 0.25 is drawn over a blue pixel (0, 0, 1). What color results?', opts: ['(0.25, 0, 0.75)', '(0.75, 0, 0.25)', '(1, 0, 1)', '(0.25, 0, 1)'], a: 0,
      exp: String.raw`$C = \alpha_s C_s + (1-\alpha_s)C_d = 0.25(1,0,0) + 0.75(0,0,1) = (0.25, 0, 0.75)$. (0.75, 0, 0.25) swaps the weights; (1, 0, 1) is additive blending.` },
    { topic: 'buffers', q: 'With the same blend function, a white background (1, 1, 1) is covered first by green (0, 1, 0) with &alpha; = 0.5, then by red (1, 0, 0) with &alpha; = 0.5. What is the final color?', opts: ['(0.75, 0.5, 0.25)', '(0.5, 0.75, 0.25)', '(0.5, 0.5, 0)', '(1, 1, 0)'], a: 0,
      exp: 'After green: 0.5(0,1,0) + 0.5(1,1,1) = (0.5, 1, 0.5). After red: 0.5(1,0,0) + 0.5(0.5,1,0.5) = (0.75, 0.5, 0.25). Drawing red first gives (0.5, 0.75, 0.25): this blending is order dependent.' },
    { topic: 'buffers', q: 'An 800 &times; 600 canvas uses double-buffered RGBA color with 8 bits per channel. How much memory do the two color buffers need?', opts: ['3,840,000 bytes', '1,920,000 bytes', '2,880,000 bytes', '7,680,000 bytes'], a: 0,
      exp: '4 bytes per pixel &times; 480,000 pixels = 1,920,000 bytes per buffer, and two buffers = 3,840,000 bytes. 1,920,000 counts only one buffer; 2,880,000 uses 3 bytes (RGB) for two buffers.' },
  ];

  /* ---------------------------------------------------------- statement pairs */
  const drillTFQs = [
    tf('pipeline', 'Primitive assembly takes place after rasterization.', 'The framebuffer is one of the programmable stages of the WebGL pipeline.', 3,
      '(I) False: vertices are assembled into primitives (and clipped) before the rasterizer turns them into fragments. (II) False: only the vertex and fragment shaders are programmable; the framebuffer is memory. A careless reader marks (II) true because the framebuffer appears in every pipeline figure.'),
    tf('texture', 'On this course\'s answer key, the pixel pipeline merges with the geometry pipeline at the rasterizer.', 'Texture coordinates travel through the pixel (texel) pipeline, while the texture image travels through the geometry pipeline.', 1,
      '(I) True by the instructor key (Week 10 Q6, PE2 Q34). (II) False: it is reversed. Texture coordinates are vertex attributes in the geometry pipeline; the image goes through the pixel pipeline into texture memory (Week 11 Q3).'),
    tf('shaders', 'In GLSL ES 3.00, a fragment shader may write to a uniform to pass a value to the next fragment.', 'A sampler variable must be declared with the uniform qualifier.', 2,
      '(I) False: uniforms are read-only in all shaders, and fragments cannot talk to each other. (II) True: samplers are always uniforms, set from the application with gl.uniform1i.'),
    tf('transforms', 'Two rotations about the same axis commute.', 'A uniform scaling commutes with any rotation about the origin.', 0,
      '(I) True: the angles simply add, in either order. (II) True: a uniform scaling is a multiple of the identity on x, y, z, so it commutes with every rotation about the origin. A non-uniform scaling would not commute in general.'),
    tf('transforms', 'Applying a translation to a homogeneous vector (w = 0) leaves it unchanged.', 'A reflection about the yz-plane is the scaling S(&minus;1, 1, 1).', 0,
      '(I) True: the translation column is multiplied by w = 0 (PE2 Q32). (II) True: the yz-plane is x = 0, so only x changes sign; a reflection is a scaling with a negative factor (Week 6 Q1, Exam 1 Q21).'),
    tf('geometry', 'The difference of two points is a point.', 'An affine sum &alpha;P + &beta;Q of two points is defined only when &alpha; + &beta; = 1.', 2,
      '(I) False: point minus point is a vector. (II) True: only weights that sum to 1 give a point independent of the frame; with 0 &le; &alpha;, &beta; we get the segment between P and Q.'),
    tf('viewing', 'With the textbook lookAt convention, the camera looks along +n.', 'The vector u = normalize(up &times; n) is perpendicular to both up and n.', 2,
      '(I) False: n = normalize(eye &minus; at) points from the scene back toward the eye, so the camera looks along &minus;n. (II) True: a cross product is perpendicular to both of its factors.'),
    tf('viewing', 'The matrix built by lookAt is a rigid-body transformation.', 'If up is parallel to at &minus; eye, lookAt still produces a valid camera frame.', 1,
      '(I) True: it is a rotation times a translation (Week 8 Q2). (II) False: up &times; n is then the zero vector and u cannot be normalized.'),
    tf('projection', 'After perspective division, depth values in NDC are spread evenly between the near and far planes.', 'Moving the near plane farther from the camera improves depth-buffer precision.', 2,
      '(I) False: z<sub>ndc</sub> is a non-linear (1/z) function of depth, crowded near the near plane. (II) True: precision depends on the ratio far/near, so a larger near value helps.'),
    tf('projection', 'perspective(fovy, aspect, near, far) can create an asymmetric (off-axis) frustum.', 'With ortho(), the w component of clip coordinates is generally different from 1.', 3,
      '(I) False: perspective always builds a frustum symmetric about the z-axis; frustum() is needed for off-axis volumes (Week 8 Q7). (II) False: the last row of the ortho matrix is (0, 0, 0, 1), so w stays 1 and the divide changes nothing.'),
    tf('hsr', 'Without the depth test, when two objects cover the same pixel the object drawn first stays visible.', 'Back-face culling alone removes all hidden surfaces in any scene made of closed objects.', 3,
      '(I) False: each new fragment overwrites the pixel, so the last object drawn wins (Exam 1 Q3). (II) False: culling is enough only for a single convex object; one object can still hide another.'),
    tf('hsr', 'Polygon offset helps when outlines drawn on filled polygons fight the fill in the depth test.', 'Back-face culling in WebGL is turned on with gl.enable(gl.CULL_FACE).', 0,
      '(I) True: it shifts the fill slightly in depth so the lines win (PE2 Q11). (II) True: then gl.cullFace(gl.BACK) (the default) chooses which faces to discard.'),
    tf('lighting', 'Diffuse reflection depends on the position of the viewer.', 'Specular reflection depends on the position of the viewer.', 2,
      '(I) False: Lambertian diffuse light scatters equally in all directions and uses only l and n. (II) True: the specular term uses v through r&middot;v (or n&middot;h).'),
    tf('lighting', 'A light defined as vec4(0.0, 0.0, 1.0, 0.0) is a distant (directional) light.', 'A distant light is more expensive to compute than a nearby point light because its direction changes from point to point.', 1,
      '(I) True: w = 0 means a direction, a source at infinity. (II) False: it is the other way around; the direction of a distant light is the same everywhere, which makes it cheaper (PE2 Q11).'),
    tf('lighting', 'In the Blinn-Phong model, n&middot;h replaces r&middot;v in the specular term.', 'A larger shininess exponent gives a larger, softer highlight.', 1,
      '(I) True (Week 9 Q8). (II) False: a larger exponent makes the cosine power fall off faster, so the highlight is smaller and sharper (Week 9 Q6).'),
    tf('lighting', 'The ambient term is normally attenuated with distance, like the diffuse and specular terms.', 'The material coefficients and the light terms are multiplied separately for the red, green and blue components.', 2,
      '(I) False: attenuation is applied to diffuse and specular only (Week 9 Q11). (II) True: each channel has its own product, which is how Week 9 Q5 decides the dominant colors.'),
    tf('shading', 'Gouraud shading computes lighting at the vertices and interpolates the resulting colors.', 'Phong shading interpolates vertex colors and then renormalizes them.', 1,
      '(I) True. (II) False: Phong shading interpolates normals, renormalizes them per fragment and evaluates the lighting there (PE2 Q13).'),
    tf('shading', 'Flat shading of a polygonal approximation of a curved surface can show Mach bands at the edges.', 'For a unit sphere centered at the origin, the exact normal at a surface point p is p itself.', 0,
      '(I) True: the eye exaggerates the intensity steps between flat faces. (II) True: the radius direction is the normal (PE2 Q25, Week 10 Q3).'),
    tf('shading', 'When the model-view matrix contains a non-uniform scaling, normals should be transformed by the inverse transpose of its upper-left 3&times;3 part.', 'Normals are multiplied by the projection matrix before lighting is computed.', 1,
      '(I) True: that is the normal matrix. (II) False: lighting is done in eye coordinates, before projection; the projection would distort angles.'),
    tf('texture', 'Minification happens when one texel covers many pixels.', 'Mipmapping is a remedy for aliasing under minification.', 2,
      '(I) False: that describes magnification. Minification is many texels per pixel. (II) True: pre-filtered smaller levels reduce aliasing and moire (Week 11 Q6-Q7).'),
    tf('texture', 'gl.TEXTURE_MAG_FILTER can be set to gl.LINEAR_MIPMAP_LINEAR.', 'gl.generateMipmap must be called before gl.texImage2D uploads level 0.', 3,
      '(I) False: mipmaps only help when shrinking, so MAG_FILTER accepts only NEAREST or LINEAR. (II) False: generateMipmap builds the smaller levels from level 0, so level 0 must be uploaded first.'),
    tf('texture', 'With gl.REPEAT, the coordinate s = 1.3 samples the same texel as s = 0.3.', 'In WebGL 2 the value stored in a sampler uniform is the texture object itself.', 1,
      '(I) True: REPEAT keeps the fractional part. (II) False: the sampler stores a texture unit number (0, 1, ...); the texture object is bound to that unit with activeTexture and bindTexture.'),
    tf('envmap', 'A cube map is made of six square images.', 'The cube-map face that is sampled is chosen by the largest-magnitude component of the lookup direction.', 0,
      '(I) True: one image per face, &plusmn;x, &plusmn;y, &plusmn;z. (II) True: e.g. (4, 1, &minus;8) selects &minus;Z (Week 11 Q9).'),
    tf('bump', 'Bump mapping creates bumps by moving the vertex positions of the mesh.', 'Bump mapping changes the silhouette of the object.', 3,
      '(I) False: only the normals used for shading are perturbed; the geometry stays the same (that is displacement mapping). (II) False: since geometry is unchanged, the outline stays smooth, which is a known limitation.'),
    tf('bump', 'A normal map can store a perturbed normal (x, y, z) in the RGB channels after mapping [&minus;1, 1] to [0, 1].', 'Real-time bump mapping needs per-fragment computation in a programmable fragment shader.', 0,
      '(I) True: store (n + 1)/2 and decode with 2c &minus; 1. (II) True: the normal changes inside each triangle (Week 14 Q4-Q5).'),
  ];

  window.GENERATED = window.GENERATED || [];
  window.GENERATED.push(
    { id: 'drillCode', title: 'Final drill: code interpretation', kind: 'final', generated: true,
      subtitle: 'Read WebGL 2 JavaScript and GLSL ES 3.00 snippets: find the bug, predict the output, count errors, fill qualifiers.', questions: drillCodeQs },
    { id: 'drillCalc', title: 'Final drill: calculations', kind: 'final', generated: true,
      subtitle: 'Matrices, lookAt bases, projection to NDC, depth, Phong and Blinn-Phong values, attenuation, texels, mipmaps, cube faces, blending.', questions: drillCalcQs },
    { id: 'drillTF', title: 'Final drill: true/false statement pairs', kind: 'final', generated: true,
      subtitle: 'Twenty-five "The following two statements are ___ and ___" items across Chapters 1-7.', questions: drillTFQs },
  );
})();
