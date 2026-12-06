/* Chapter 3: Interaction and Animation (lecture). CS4550 Computer Graphics Study Hub. */
(function () {
  'use strict';
  /* ---- SVG helpers (palette classes only, so light and dark themes both work) ---- */
  var FILL = { 'sv-line': 'sv-dot', 'sv-thin': 'sv-dot', 'sv-muted': 'sv-dot', 'sv-acc': 'sv-accf', 'sv-acc2': 'sv-acc2f', 'sv-x': 'sv-xf', 'sv-y': 'sv-yf', 'sv-z': 'sv-zf' };
  function r1(v) { return Math.round(v * 10) / 10; }
  function head(x2, y2, ang, cls, L) {
    L = L || 14; var W = L / 2;
    var bx = x2 - L * Math.cos(ang), by = y2 - L * Math.sin(ang);
    var px = -Math.sin(ang) * W, py = Math.cos(ang) * W;
    return '<polygon class="' + (FILL[cls] || 'sv-dot') + '" points="' + r1(x2) + ',' + r1(y2) + ' ' + r1(bx + px) + ',' + r1(by + py) + ' ' + r1(bx - px) + ',' + r1(by - py) + '"/>';
  }
  function arrow(x1, y1, x2, y2, cls, L) {
    cls = cls || 'sv-line'; L = L || 14;
    var a = Math.atan2(y2 - y1, x2 - x1);
    var bx = x2 - (L - 2) * Math.cos(a), by = y2 - (L - 2) * Math.sin(a);
    return '<line class="' + cls + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + r1(bx) + '" y2="' + r1(by) + '"/>' + head(x2, y2, a, cls, L);
  }
  function dblArrow(x1, y1, x2, y2, cls, L) {
    cls = cls || 'sv-line'; L = L || 12;
    var a = Math.atan2(y2 - y1, x2 - x1);
    return '<line class="' + cls + '" x1="' + r1(x1 + (L - 2) * Math.cos(a)) + '" y1="' + r1(y1 + (L - 2) * Math.sin(a)) + '" x2="' + r1(x2 - (L - 2) * Math.cos(a)) + '" y2="' + r1(y2 - (L - 2) * Math.sin(a)) + '"/>' + head(x2, y2, a, cls, L) + head(x1, y1, a + Math.PI, cls, L);
  }
  function txt(x, y, s, cls, anchor) {
    return '<text class="' + (cls || 'sv-small') + '" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>';
  }
  function svg(w, h, inner, label) {
    return '<svg class="diagram" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '">' + inner + '</svg>';
  }
  function sub(s) { return '<tspan dy="6" font-size="0.7em">' + s + '</tspan><tspan dy="-6"></tspan>'; }

  var SVG = {};

  /* Rotating square: four points on the unit circle, at theta = 0 and theta = 30 degrees */
  SVG.square = svg(800, 340,
    '<circle class="sv-thin" cx="200" cy="170" r="120"/>' +
    arrow(60, 170, 345, 170, 'sv-x') + arrow(200, 305, 200, 35, 'sv-y') +
    txt(350, 192, 'x', 'sv-label', 'start') + txt(188, 44, 'y', 'sv-label', 'end') +
    '<polygon class="sv-soft" points="200,50 320,170 200,290 80,170"/>' +
    '<polygon class="sv-acc2" points="140,66.1 303.9,110 260,273.9 96.1,230"/>' +
    '<path class="sv-thin" d="M 200 110 A 60 60 0 0 0 170 118"/>' + txt(176, 102, 'θ', 'sv-label') +
    '<circle class="sv-dot" cx="200" cy="50" r="6"/><circle class="sv-dot" cx="320" cy="170" r="6"/><circle class="sv-dot" cx="200" cy="290" r="6"/><circle class="sv-dot" cx="80" cy="170" r="6"/>' +
    txt(214, 48, '(0, 1)', 'sv-small', 'start') + txt(72, 158, '(−1, 0)', 'sv-small', 'end') +
    txt(328, 158, '(1, 0)', 'sv-small', 'start') + txt(212, 312, '(0, −1)', 'sv-small', 'start') +
    txt(430, 70, 'TRIANGLE_STRIP order', 'sv-label', 'start') +
    txt(430, 108, 'v0 = (0, 1)     v1 = (−1, 0)', 'sv-small', 'start') +
    txt(430, 140, 'v2 = (1, 0)     v3 = (0, −1)', 'sv-small', 'start') +
    txt(430, 178, 'triangles: (v0, v1, v2), (v1, v2, v3)', 'sv-small', 'start') +
    txt(430, 210, 'side length = √2', 'sv-small', 'start') +
    '<rect class="sv-soft" x="430" y="246" width="40" height="22"/>' + txt(482, 264, 'θ = 0 (data in the buffer)', 'sv-small', 'start') +
    '<line class="sv-acc2" x1="430" y1="300" x2="470" y2="300"/>' + txt(482, 307, 'θ = 30° (rotated in the shader)', 'sv-small', 'start'),
    'Square with vertices on the unit circle, shown at theta 0 and rotated by 30 degrees');

  /* Double buffering */
  SVG.double = svg(800, 340,
    '<rect class="sv-thin" x="15" y="140" width="150" height="80" rx="10"/>' + txt(90, 176, 'render()', 'sv-label') + txt(90, 204, 'draws', 'sv-small') +
    arrow(165, 180, 222, 180, 'sv-acc2') +
    '<rect class="sv-soft2" x="225" y="100" width="160" height="160"/>' +
    '<polygon class="sv-acc2f" points="305,120 245,180 365,180"/>' +
    '<polyline class="sv-muted" points="245,180 305,240 365,180"/>' +
    txt(305, 292, 'Back buffer', 'sv-label') + txt(305, 320, 'being drawn, hidden', 'sv-small') +
    '<rect class="sv-soft" x="445" y="100" width="160" height="160"/>' +
    '<polygon class="sv-accf" points="525,120 465,180 525,240 585,180"/>' +
    txt(525, 292, 'Front buffer', 'sv-label') + txt(525, 320, 'finished, on screen', 'sv-small') +
    arrow(605, 180, 652, 180, 'sv-acc') +
    '<rect class="sv-line" x="655" y="125" width="130" height="95" rx="8"/>' +
    '<polygon class="sv-accf" points="720,147 695,172 720,197 745,172"/>' +
    '<line class="sv-line" x1="720" y1="220" x2="720" y2="245"/><line class="sv-line" x1="690" y1="245" x2="750" y2="245"/>' +
    txt(720, 292, 'Display', 'sv-label') + txt(720, 320, 'refresh ≈ 60 Hz', 'sv-small') +
    '<path class="sv-line" d="M 345 98 Q 415 30 485 98"/>' +
    head(485, 98, Math.atan2(98 - 30, 485 - 415), 'sv-line', 14) + head(345, 98, Math.atan2(98 - 30, 345 - 415), 'sv-line', 14) +
    txt(415, 40, 'swap after render() returns', 'sv-small'),
    'Double buffering: the application draws into the back buffer while the display shows the front buffer; then they swap');

  /* Frame timing: requestAnimationFrame vs setTimeout(…,100) */
  (function () {
    var s = '', i, x;
    var X = function (t) { return 60 + 6.8 * t; };
    for (i = 0; i <= 6; i++) {
      x = r1(X(i * 100 / 6));
      s += '<line class="sv-grid" x1="' + x + '" y1="56" x2="' + x + '" y2="98"/>';
      s += '<line class="sv-grid" x1="' + x + '" y1="144" x2="' + x + '" y2="186"/>';
      s += '<line class="sv-line" x1="' + x + '" y1="200" x2="' + x + '" y2="212"/>';
      s += txt(x, 232, ['0', '16.7', '33.3', '50', '66.7', '83.3', '100'][i], 'sv-small');
    }
    s += arrow(50, 206, 775, 206, 'sv-line') + txt(775, 262, 'time (ms)', 'sv-small', 'end');
    s += txt(60, 44, 'requestAnimationFrame: one render before every refresh (≈ 60 fps)', 'sv-small', 'start');
    for (i = 1; i <= 6; i++) { x = r1(X(i * 100 / 6) - 36); s += '<rect class="sv-soft" x="' + x + '" y="62" width="30" height="30"/>'; }
    s += txt(60, 134, 'setTimeout(…, 100) then rAF: one render per 100 ms (≈ 10 fps)', 'sv-small', 'start');
    s += '<rect class="sv-soft2" x="63" y="150" width="30" height="30"/>';
    s += arrow(98, 165, 698, 165, 'sv-muted');
    s += '<rect class="sv-soft2" x="704" y="150" width="30" height="30"/>';
    s += txt(457, 193, 'waiting', 'sv-small');
    SVG.timeline = svg(800, 270, s, 'Timeline: requestAnimationFrame renders once per 16.7 ms refresh; a 100 ms timeout renders about ten times per second');
  })();

  /* Event queue */
  SVG.queue = svg(800, 340,
    '<rect class="sv-thin" x="15" y="30" width="140" height="46" rx="8"/>' + txt(85, 60, 'mouse') +
    '<rect class="sv-thin" x="15" y="95" width="140" height="46" rx="8"/>' + txt(85, 125, 'keyboard') +
    '<rect class="sv-thin" x="15" y="160" width="140" height="46" rx="8"/>' + txt(85, 190, 'slider') +
    '<rect class="sv-thin" x="15" y="225" width="140" height="46" rx="8"/>' + txt(85, 255, 'next frame') +
    arrow(155, 53, 266, 132) + arrow(155, 118, 266, 140) + arrow(155, 183, 266, 150) + arrow(155, 248, 266, 158) +
    txt(414, 98, 'event queue', 'sv-label') +
    '<rect class="sv-thin" x="270" y="115" width="72" height="60"/><rect class="sv-thin" x="342" y="115" width="72" height="60"/>' +
    '<rect class="sv-thin" x="414" y="115" width="72" height="60"/><rect class="sv-soft" x="486" y="115" width="72" height="60"/>' +
    txt(306, 151, 'frame') + txt(378, 151, 'input') + txt(450, 151, 'key') + txt(522, 151, 'click') +
    txt(306, 200, 'newest') + txt(522, 200, 'oldest') +
    arrow(558, 145, 600, 145) +
    '<rect class="sv-soft" x="600" y="110" width="185" height="70" rx="10"/>' + txt(692, 140, 'event loop', 'sv-label') + txt(692, 166, 'takes oldest') +
    arrow(692, 180, 692, 246, 'sv-acc2') +
    '<rect class="sv-soft2" x="560" y="250" width="225" height="70" rx="10"/>' + txt(672, 280, 'your callback', 'sv-label') + txt(672, 306, 'runs to completion') +
    txt(15, 315, 'One callback runs at a time.', 'sv-small', 'start'),
    'Event queue: devices add events at the back, the event loop removes the oldest and runs its callback');

  /* Window coordinates vs clip coordinates */
  SVG.coords = svg(800, 400,
    txt(210, 26, 'Window (canvas) pixels', 'sv-label') +
    '<rect class="sv-thin" x="70" y="60" width="280" height="186.7"/>' +
    arrow(70, 60, 396, 60, 'sv-x') + txt(403, 68, 'x', 'sv-label', 'start') +
    arrow(70, 60, 70, 286, 'sv-y') + txt(80, 302, 'y (down)', 'sv-small', 'start') +
    '<circle class="sv-dot" cx="70" cy="60" r="6"/>' + txt(62, 50, '(0, 0)', 'sv-small', 'end') +
    '<circle class="sv-dot" cx="350" cy="246.7" r="6"/>' + txt(350, 274, '(600, 400)', 'sv-small') +
    '<circle class="sv-accf" cx="140" cy="106.7" r="8"/>' + txt(152, 114, '(150, 100)', 'sv-small', 'start') +
    arrow(362, 200, 462, 200, 'sv-acc') +
    txt(610, 26, 'Clip coordinates', 'sv-label') +
    '<rect class="sv-thin" x="470" y="60" width="280" height="186.7"/>' +
    arrow(455, 153.3, 770, 153.3, 'sv-x') + txt(776, 161, 'x', 'sv-label', 'start') +
    arrow(610, 264, 610, 44, 'sv-y') + txt(620, 50, 'y (up)', 'sv-small', 'start') +
    txt(744, 178, '1', 'sv-small', 'end') + txt(476, 178, '−1', 'sv-small', 'start') +
    txt(602, 80, '1', 'sv-small', 'end') + txt(602, 240, '−1', 'sv-small', 'end') +
    '<circle class="sv-accf" cx="540" cy="106.7" r="8"/>' + txt(540, 136, '(−0.5, 0.5)', 'sv-small') +
    txt(400, 340, 'x = −1 + 2·x' + sub('w') + ' / w', 'sv-label') +
    txt(400, 380, 'y = −1 + 2·(h − y' + sub('w') + ') / h', 'sv-label'),
    'A click at pixel (150, 100) on a 600 by 400 canvas lands at clip coordinates (-0.5, 0.5)');

  /* Picking with color */
  (function () {
    var shapes = function (ox, oy, c1, c2, c3) {
      return '<circle class="' + c1 + '" cx="' + (ox + 65) + '" cy="' + (oy + 70) + '" r="40"/>' +
        '<polygon class="' + c2 + '" points="' + (ox + 150) + ',' + (oy + 40) + ' ' + (ox + 205) + ',' + (oy + 130) + ' ' + (ox + 95) + ',' + (oy + 130) + '"/>' +
        '<rect class="' + c3 + '" x="' + (ox + 60) + '" y="' + (oy + 150) + '" width="110" height="60"/>';
    };
    var cursor = function (x, y) {
      return '<polygon class="sv-dot" points="' + x + ',' + y + ' ' + x + ',' + (y + 26) + ' ' + (x + 7) + ',' + (y + 19) + ' ' + (x + 12) + ',' + (y + 30) + ' ' + (x + 17) + ',' + (y + 28) + ' ' + (x + 12) + ',' + (y + 17) + ' ' + (x + 21) + ',' + (y + 17) + '"/>';
    };
    SVG.pick = svg(800, 340,
      txt(135, 36, 'What the user sees', 'sv-small') + '<rect class="sv-thin" x="20" y="50" width="230" height="230"/>' +
      shapes(20, 50, 'sv-soft', 'sv-soft2', 'sv-soft') + cursor(170, 150) +
      txt(400, 36, 'Hidden pick buffer', 'sv-small') + '<rect class="sv-thin" x="285" y="50" width="230" height="230"/>' +
      shapes(285, 50, 'sv-xf', 'sv-yf', 'sv-zf') + cursor(435, 150) +
      txt(400, 306, '1 red · 2 green · 3 blue', 'sv-small') + txt(135, 306, 'shaded, lit, textured', 'sv-small') +
      arrow(462, 166, 556, 166, 'sv-acc') +
      txt(670, 84, '1. gl.readPixels', 'sv-small') + txt(670, 110, 'under the cursor', 'sv-small') +
      '<rect class="sv-soft" x="560" y="134" width="220" height="56" rx="8"/>' + txt(670, 170, '[0, 255, 0, 255]', 'sv-small') +
      arrow(670, 192, 670, 230) +
      txt(670, 256, '2. look up the color', 'sv-small') + txt(670, 286, 'green → object 2', 'sv-label'),
      'Picking with color: each object is drawn in a unique flat color into a hidden buffer; the pixel under the cursor identifies the object');
  })();

  /* Resize: keep a square viewport inside the visible part of the canvas */
  SVG.viewport = svg(800, 330,
    '<rect class="sv-thin" x="60" y="40" width="256" height="256"/>' +
    '<rect class="sv-soft" x="60" y="40" width="225" height="225"/>' +
    '<rect class="sv-muted" x="60" y="40" width="256" height="225"/>' +
    '<polygon class="sv-accf" points="172.5,72 117,152 228,152"/>' + txt(172, 210, 'viewport', 'sv-label') + txt(172, 238, '450 × 450', 'sv-small') +
    dblArrow(300, 265, 300, 296, 'sv-acc2', 9) + txt(330, 290, '62 px below the window edge (hidden)', 'sv-small', 'start') +
    txt(330, 64, 'canvas: 512 × 512', 'sv-small', 'start') +
    txt(330, 100, 'dashed: visible part (450 rows)', 'sv-small', 'start') +
    txt(330, 150, 'gl.viewport(0, 512 − 450, 450, 450)', 'sv-label', 'start') +
    txt(330, 186, 'x, y are measured from the canvas', 'sv-small', 'start') +
    txt(330, 214, 'LOWER-left corner, so y = 62 puts the', 'sv-small', 'start') +
    txt(330, 242, 'viewport against the top edge', 'sv-small', 'start'),
    'After a resize, a 450 by 450 viewport placed at the top-left of a 512 by 512 canvas stays visible');

  /* Request mode vs event mode (measure and trigger) */
  SVG.modes = svg(800, 300,
    txt(200, 30, 'Request mode', 'sv-label') +
    '<rect class="sv-thin" x="20" y="60" width="150" height="60" rx="8"/>' + txt(95, 96, 'measure') +
    '<rect class="sv-thin" x="20" y="170" width="150" height="60" rx="8"/>' + txt(95, 206, 'trigger') +
    '<rect class="sv-soft" x="250" y="110" width="140" height="70" rx="8"/>' + txt(320, 140, 'program', 'sv-small') + txt(320, 166, 'waits here', 'sv-small') +
    arrow(170, 90, 248, 130) + arrow(170, 200, 248, 162, 'sv-acc2') +
    txt(200, 270, 'one device, program blocks', 'sv-small') +
    '<line class="sv-grid" x1="410" y1="20" x2="410" y2="285"/>' +
    txt(605, 30, 'Event mode', 'sv-label') +
    '<rect class="sv-thin" x="430" y="60" width="110" height="40" rx="8"/>' + txt(485, 87, 'device 1') +
    '<rect class="sv-thin" x="430" y="125" width="110" height="40" rx="8"/>' + txt(485, 152, 'device 2') +
    '<rect class="sv-thin" x="430" y="190" width="110" height="40" rx="8"/>' + txt(485, 217, 'device 3') +
    arrow(540, 80, 588, 130) + arrow(540, 145, 588, 145) + arrow(540, 210, 588, 160) +
    '<rect class="sv-soft2" x="590" y="115" width="80" height="60"/>' + txt(630, 151, 'queue') +
    arrow(670, 145, 708, 145) +
    '<rect class="sv-soft" x="710" y="110" width="80" height="70" rx="8"/>' + txt(750, 140, 'call-', 'sv-small') + txt(750, 166, 'backs', 'sv-small') +
    txt(605, 270, 'any device, any time', 'sv-small'),
    'Request mode waits for one device trigger; event mode queues events from many devices and dispatches callbacks');

  window.LECTURES = window.LECTURES || [];
  window.LECTURES.push({
    id: 'ch3', num: 3, title: 'Interaction and Animation', weeks: 'Weeks 4-5', exam: 'midterm',
    topics: ['interaction', 'webgl', 'buffers'],
    summary: 'Make WebGL programs move and respond: render loops with uniforms and requestAnimationFrame, double buffering, input devices and modes, browser events, mouse-to-clip conversion, picking, and building models with bufferSubData.',
    objectives: [
      'Animate an object by updating a uniform in the render function instead of re-sending vertex data, and explain why that is faster.',
      'Explain double buffering (front and back buffers, the swap) and why a plain recursive render call does not animate.',
      'Compare setInterval, setTimeout and requestAnimationFrame, and compute frame periods and rotation speeds from frame rates.',
      'Classify input devices as physical or logical, relative or absolute, and describe request, sample and event input modes using measure and trigger.',
      'Write browser event listeners for buttons, menus, keys and sliders, and avoid the keyCode and string-value traps.',
      'Convert a mouse position in window coordinates to clip coordinates, including canvases that are offset or scaled on the page.',
      'Describe picking methods (selection, ray casting, bounding boxes, color picking with gl.readPixels) and their trade-offs.',
      'Build geometry interactively by writing into a preallocated GPU buffer with gl.bufferSubData at the correct byte offsets.'
    ],
    prereqs: [
      { text: 'Clip coordinates and the canvas (Chapter 2)', link: '#/lectures/ch2' },
      { text: 'Buffers, attributes and gl.drawArrays (Chapter 2)', link: '#/lectures/ch2' },
      { text: 'Shader qualifiers: in, out, uniform (Chapter 2)', link: '#/lectures/ch2' }
    ],
    intro: String.raw`<p>Every program in Chapter 2 drew one picture and stopped. Real graphics applications almost never work that way. A game redraws its world sixty times a second, a CAD tool adds a vertex each time you click, and a data viewer rotates a model while you drag the mouse. This chapter covers the two ingredients that turn a still picture into a living program: <b>animation</b> (the picture changes over time, even with no user input) and <b>interaction</b> (the picture changes because the user did something).</p>
<p>Animation forces us to understand how the browser actually puts pixels on the screen: the display refreshes at a fixed rate, the framebuffer is <b>double buffered</b>, and the browser only shows a new frame when our JavaScript gives control back. We will build the classic <b>rotating square</b> and see why the obvious approach (a function that calls itself) fails, and why <code>requestAnimationFrame</code> fixes it.</p>
<p>Interaction raises a different question: how does input reach a program? WebGL itself has no input functions at all. It only renders. Input comes from the browser through <b>events</b>: mouse clicks, key presses, slider moves, window resizes. We will look at input devices in two ways, as physical hardware and as logical devices defined by what they return to the program, then write event listeners for buttons, menus, keys and sliders. Finally we will turn mouse clicks into geometry: converting a click from window pixels to clip coordinates, writing new vertices into a GPU buffer, and identifying which object the user clicked (picking). These ideas show up repeatedly in the Week 4 and Week 5 quizzes and on the midterm material.</p>`,

    sections: [
      { id: 'rotating-square', title: 'Animation: the rotating square', topic: 'webgl',
        html: String.raw`<p>Suppose we want a square that spins at a steady rate. The most obvious plan is: compute new vertex positions for the current angle on the CPU, send them to the GPU with <code>gl.bufferData</code>, draw, and repeat. It works, but it throws away the main advantage of the GPU. Every frame we would push the whole vertex array across the CPU-to-GPU bus, and we would do the trigonometry on the CPU, one vertex at a time. For four vertices nobody would notice. For a model with a hundred thousand vertices this becomes the bottleneck.</p>
<p>The better plan is to send the geometry <b>once</b> and change only a tiny piece of information each frame: the angle. The vertex shader, which runs in parallel on the GPU for every vertex, does the rotation.</p>
<h3>The geometry</h3>
<p>The point $(\cos\theta, \sin\theta)$ lies on the unit circle for every $\theta$. So do the three points you get by turning it a further 90°, 180° and 270°. Four points spaced a quarter turn apart on a circle are the corners of a square centered at the origin. At $\theta = 0$ the corners are $(0,1)$, $(1,0)$, $(0,-1)$ and $(-1,0)$: a "diamond" whose sides have length $\sqrt{2}$ (the distance from $(1,0)$ to $(0,1)$).</p>
` + SVG.square + String.raw`
<p>We store the corners in the order $(0,1), (-1,0), (1,0), (0,-1)$ so that <code>gl.TRIANGLE_STRIP</code> draws two triangles, $(v_0, v_1, v_2)$ for the top half and $(v_1, v_2, v_3)$ for the bottom half. These four positions go into a buffer once, in <code>init</code>, with <code>gl.STATIC_DRAW</code>.</p>
<h3>A uniform carries the angle</h3>
<p>The angle is the same for every vertex in a draw call. Values like that are declared with the <b>uniform</b> qualifier. Recall the three kinds of shader variables: an <code>in</code> attribute has a different value per vertex (it comes from a buffer), an <code>out</code> variable is produced by the vertex shader and interpolated by the rasterizer, and a <code>uniform</code> is set by the application and stays constant for the whole draw. The Week 4 quiz asked exactly this: to send a new rotation angle to the GPU, declare a uniform variable.</p>
<pre class="code" data-lang="glsl">#version 300 es
in vec4 aPosition;
uniform float uTheta;          // set by the application

void main()
{
    float s = sin(uTheta);
    float c = cos(uTheta);
    gl_Position.x = c * aPosition.x - s * aPosition.y;
    gl_Position.y = s * aPosition.x + c * aPosition.y;
    gl_Position.z = 0.0;
    gl_Position.w = 1.0;
}</pre>
<p>This is the standard 2D rotation: $x' = x\cos\theta - y\sin\theta$, $y' = x\sin\theta + y\cos\theta$. With this formula, increasing $\theta$ turns the square counterclockwise. (The textbook prints a slightly different pair of expressions that also produce a spinning square; the idea is identical.)</p>
<p>Connecting the application to the uniform takes two steps, just like attributes. First, after the program is linked, ask for the uniform's <b>location</b>. Second, send a value to that location whenever it changes:</p>
<pre class="code" data-lang="javascript">var theta = 0.0;
var thetaLoc = gl.getUniformLocation(program, "uTheta");   // once, in init
gl.uniform1f(thetaLoc, theta);                              // each frame</pre>
<p><code>uniform1f</code> means <b>1</b> <b>f</b>loat; later chapters use <code>uniform3fv</code> and <code>uniformMatrix4fv</code>.</p>
<h3>The first (broken) render loop</h3>
<p>A natural first attempt is a render function that updates the angle, draws, and calls itself:</p>
<pre class="code" data-lang="javascript">function render()
{
    gl.clear(gl.COLOR_BUFFER_BIT);
    theta += 0.1;
    gl.uniform1f(thetaLoc, theta);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    render();                 // does NOT animate
}</pre>
<div class="callout warn">This shows at most the first square and then hangs or crashes. Each call starts another call before returning, so the JavaScript never finishes, the browser never gets a chance to put the new frame on screen, and the call stack eventually overflows. To understand the fix we need to look at how the display actually works.</div>` },

      { id: 'display-process', title: 'The display process: who decides when pixels appear', topic: 'buffers',
        html: String.raw`<p>A monitor does not show an image once and leave it. The window system keeps the screen image in a buffer and the hardware <b>refreshes</b> (redraws) the physical display from that buffer at a fixed rate, typically about <b>60 times per second</b> (60 Hz). Historically this followed the 60 Hz power line (50 Hz in Europe), because CRT phosphors faded quickly; every display still needs a minimum rate to avoid <b>flicker</b>.</p>
<p>Two clocks are therefore running: the display's refresh clock and our program. They are <b>not synchronized</b>. The refresh happens on its own schedule whether or not we have finished drawing.</p>
<h3>The browser is event driven</h3>
<p>Inside a browser window, the pixels of our canvas change only when some <b>event</b> causes code to run that changes them. Events include the page finishing loading, a mouse click, a key press, a timer expiring, or the browser announcing that it is about to repaint. The browser runs <b>one piece of JavaScript at a time</b>: it picks an event, runs the code attached to it until that code returns, then picks the next event. While our code is running, nothing else happens in that page, including updating the screen.</p>
<p>That is the real reason the self-calling render function fails. Our program starts when the <code>load</code> event calls <code>init</code>. In the static programs of Chapter 2, <code>init</code> called <code>render</code> once, <code>render</code> returned, <code>init</code> returned, and the browser then displayed what we had drawn. The recursive render never returns, so the browser never reaches the point where it shows the frame. We need a way to say "draw one frame, give control back, and call me again later." Timers and <code>requestAnimationFrame</code> do exactly this.</p>
<div class="callout">Rule of thumb: in a browser, a frame becomes visible only <b>after</b> your callback returns. A render function should draw one frame and then schedule the next call, never loop or recurse directly.</div>` },

      { id: 'double-buffering', title: 'Double buffering', topic: 'buffers',
        html: String.raw`<p>The image our program draws lives in the <b>framebuffer</b>, specifically its color buffer. Imagine there is only one color buffer, used both for drawing and for display (<b>single buffering</b>). Each frame we clear it and redraw the square. Because the display refresh is not synchronized with our drawing, the hardware may scan out the buffer halfway through: right after the clear (a blank screen), or with only part of the square drawn. The viewer sees flashes, partial objects and tearing. This is the <b>flicker</b> problem.</p>
<p><b>Double buffering</b> solves it with two color buffers:</p>
<ul>
<li>The <b>front buffer</b> is the one being displayed. The program never draws into it.</li>
<li>The <b>back buffer</b> is the one the program draws into. It is never displayed while drawing is in progress.</li>
<li>When a frame is complete, the two are <b>swapped</b>: the finished back buffer becomes the new front buffer, and the old front buffer becomes the new back buffer for the next frame.</li>
</ul>
` + SVG.double + String.raw`
<p>Because the display only ever shows complete frames, a partly drawn image is never visible. A typical frame is therefore: clear the back buffer, draw into it, swap.</p>
<div class="callout warn">Week 4 quiz trap: "the display reads from the back buffer while the application writes to the front buffer" is <b>false</b>. It is the other way round. The display reads the <b>front</b>; the application writes the <b>back</b>.</div>
<h3>Who swaps in WebGL?</h3>
<p>Desktop OpenGL programs call a function such as <code>swapBuffers</code> explicitly. WebGL <b>requires</b> double buffering but gives you no swap function. The browser does the swap for you: it presents the canvas contents at its next repaint <b>after your JavaScript callback returns</b>. That is why returning control matters so much. In the course's convention, both <code>requestAnimationFrame</code> and a timer such as <code>setInterval</code> "provide a buffer swap", because each one ends your callback and lets the browser present the frame (Practice Exam 1 counted that statement as true).</p>
<p>Double buffering does <b>not</b> make drawing faster. If a scene takes 50 ms to draw, you still get only about 20 new frames per second; double buffering just guarantees that each of those frames appears complete. The textbook notes that with double buffering, even 10 to 20 frames per second can look acceptable, because the viewer never sees half-drawn images.</p>` },

      { id: 'timers-raf', title: 'Timers, requestAnimationFrame and frame rate', topic: 'interaction',
        html: String.raw`<h3>Using a timer</h3>
<p>JavaScript's <code>setInterval(f, ms)</code> calls <code>f</code> repeatedly, every <code>ms</code> milliseconds. Replacing the last line of <code>init</code> with</p>
<pre class="code" data-lang="javascript">setInterval(render, 16);     // about 1000/16 = 62.5 calls per second</pre>
<p>calls <code>render</code> roughly 60 times a second (and <code>render</code> no longer calls itself). Each call draws one frame and returns, so the browser can display it. <code>setTimeout(f, ms)</code> is the one-shot version: it calls <code>f</code> once after the delay, so a render function that ends with <code>setTimeout(render, delay)</code> schedules itself again each time.</p>
<p>The weakness of timers is that they know nothing about the display. A 16 ms timer and a 16.7 ms refresh drift in and out of step, so some refresh periods get two renders (one wasted) and some get none (a visible stutter). </p>
<h3>requestAnimationFrame</h3>
<p><code>requestAnimationFrame(render)</code> asks the browser to call <code>render</code> just before its <b>next repaint</b>, and to display the result at that repaint. Putting it at the end of the render function creates a loop that runs exactly once per display refresh:</p>
<pre class="code" data-lang="javascript">function render()
{
    gl.clear(gl.COLOR_BUFFER_BIT);
    theta += 0.1;
    gl.uniform1f(thetaLoc, theta);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(render);    // schedule, then return
}</pre>
<p>This is not real recursion: <code>requestAnimationFrame</code> only <b>registers</b> the callback and returns immediately, so <code>render</code> finishes, the stack unwinds, and the browser swaps and displays the frame. On a 60 Hz display you get a smooth 60 frames per second. Browsers also pause these callbacks in hidden tabs. Older textbook code calls <code>requestAnimFrame</code>, a helper from the book's utility file that wraps the browser's function; quizzes use both names for the same idea.</p>
` + SVG.timeline + String.raw`
<h3>Slowing down: setTimeout around requestAnimationFrame</h3>
<p>To run at a lower, chosen rate, wrap the body in a timeout:</p>
<pre class="code" data-lang="javascript">function render()
{
    setTimeout(function() {
        requestAnimationFrame(render);
        gl.clear(gl.COLOR_BUFFER_BIT);
        theta += 0.1;
        gl.uniform1f(thetaLoc, theta);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }, 100);
}</pre>
<p>Now each frame waits 100 ms before drawing, giving roughly 10 frames per second. The purpose of the <code>setTimeout</code> here is simply to <b>make the animation slower</b> (Week 4 quiz). The part that hands the frame to the browser efficiently at its next refresh is still <code>requestAnimationFrame</code> (Week 5 quiz). Replacing 100 with a variable <code>delay</code> lets buttons, menus or a slider control the speed.</p>
<h3>Frame rate arithmetic</h3>
<p>The time per frame is the reciprocal of the rate: $T = 1000/f$ milliseconds. At 60 fps, $T \approx 16.7$ ms. If the angle grows by a fixed $\Delta\theta$ per frame, the angular speed is $\omega = \Delta\theta \cdot f$. With $\Delta\theta = 0.1$ rad at 60 fps, $\omega = 6$ rad/s, so one full turn ($2\pi$ rad) takes about 1.05 s. The same code on a 120 Hz monitor spins twice as fast, which is a real problem for games. The fix is to make the change depend on <b>elapsed time</b> instead of frame count. The browser passes a timestamp in milliseconds to every <code>requestAnimationFrame</code> callback:</p>
<pre class="code" data-lang="javascript">var last = null, omega = 2.0;           // radians per second
function render(now) {
    if (last !== null) theta += omega * (now - last) / 1000;
    last = now;
    /* clear, uniform1f, drawArrays as before */
    requestAnimationFrame(render);
}
requestAnimationFrame(render);</pre>
<p>To measure frame times, the textbook prints differences of <code>new Date().getTime()</code> (milliseconds); <code>performance.now()</code> is finer.</p>` },

      { id: 'input-devices', title: 'Input devices: physical devices', topic: 'interaction',
        html: String.raw`<p>Interactive graphics began with Ivan Sutherland's <b>Sketchpad</b> (1963): the user sees an image, reacts with an input device, the image changes, the user reacts again, and so on. That loop still describes every interactive program. OpenGL and WebGL deliberately leave input out of the API so that the renderer stays portable across window systems; in WebGL, input comes from the browser through HTML and JavaScript.</p>
<p>We can describe an input device in two ways: as <b>physical</b> hardware (how it works) or as a <b>logical</b> device (what it returns to the program). This section covers the physical view. Most physical devices are either <b>pointing devices</b> (indicate a position, usually with buttons) or <b>keyboard devices</b> (return character codes).</p>
<h3>Relative versus absolute positioning</h3>
<p>A <b>mouse</b> and a <b>trackball</b> measure <b>motion</b>, not location. Encoders (mechanical or optical) report how far the device moved in two perpendicular directions; the system adds up (integrates) these changes to move a cursor. If you lift a mouse and put it down elsewhere, the cursor does not jump, because nothing was measured. These are <b>relative-positioning</b> devices. Treating the motion as a velocity also allows variable sensitivity.</p>
<p>A <b>data tablet</b> has a grid of wires under its surface and senses where the stylus is through electromagnetic coupling. It reports <b>where</b> the stylus is, so it is an <b>absolute-positioning</b> device. Absolute positioning is what you need for tracing a drawing: lift the stylus, put it back on the same spot, and you are at the same place on the curve. With a mouse, lifting loses your place. The Week 4 quiz asked which device returns absolute position: the data tablet.</p>
<p><b>Touch pads</b> on laptops can be configured as relative or absolute, and many detect several fingers. <b>Touch screens</b> combine display and input: the user touches the displayed object directly, and multi-touch allows gestures such as pinch. Touch screens behave like data tablets laid over the display, which is why the course key names the <b>data tablet</b> as the predecessor of touch screens (Week 4 quiz; the light pen was marked wrong there).</p>
<h3>Other devices</h3>
<ul>
<li><b>Joystick</b>: tilt is read as a <b>velocity</b> and integrated: at rest the cursor stays still, pushed farther it moves faster. Springs give mechanical feel (flight simulators, games).</li>
<li><b>Spaceball</b>: a ball on a stick that does not move; pressure sensors measure three forces and three twists, giving <b>six degrees of freedom</b>, enough to position and orient a camera.</li>
<li><b>Light pen</b>: Sketchpad's device. A photocell detects when the CRT beam passes under it, and the timing gives the position. Historical now.</li>
<li><b>3D input</b>: laser scanners, VR trackers, data gloves, motion capture.</li>
</ul>
<h3>Keyboard codes</h3>
<p>Keys are delivered as character codes. <b>ASCII</b> uses 7 bits (codes 0 to 127); <b>Latin-1</b> extends it to 8 bits for European languages; <b>Unicode</b> covers virtually all writing systems and is what browsers use. Because each is a superset of the previous one, the digit "1" has code <b>49</b> in all of them, "2" is 50 and "3" is 51, and "A" is 65. Those numbers matter when we read key events.</p>` },

      { id: 'logical-devices-modes', title: 'Logical devices and input modes', topic: 'interaction',
        html: String.raw`<p>An application programmer should not care whether a position came from a mouse, a trackball, a tablet or a finger. A <b>logical device</b> is defined by its interface to the program: <b>what</b> it returns (its measure) and <b>when</b> it returns it. The same physical mouse can act as several logical devices: clicking a location returns a position, while clicking an item in a menu returns a choice. Conversely, swapping the mouse for a tablet should not require changing the program.</p>
<h3>The six classic logical device classes</h3>
<p>Older graphics standards (GKS and PHIGS) defined six classes. Modern window systems no longer enforce this split, because input arrives through <b>widgets</b> (buttons, menus, sliders) tied to areas of the screen, but the vocabulary is still used:</p>
<table>
<tr><th>Logical device</th><th>Returns to the program</th><th>Typical modern form</th></tr>
<tr><td>String</td><td>a string of characters</td><td>keyboard, text box, on-screen keyboard</td></tr>
<tr><td>Locator</td><td>a position</td><td>mouse click location</td></tr>
<tr><td>Pick</td><td>the identifier of an object</td><td>clicking on a shape (see Picking)</td></tr>
<tr><td>Choice</td><td>one of a discrete set of options</td><td>menu, set of buttons</td></tr>
<tr><td>Valuator</td><td>a real number in a range</td><td>slider, dial</td></tr>
<tr><td>Stroke</td><td>a sequence of positions</td><td>dragging the mouse to draw a path</td></tr>
</table>
<p>Because the class is defined by what is returned, an on-screen keyboard whose letters you click with the mouse is still a <b>logical keyboard</b> (a string device). That statement was true on Exam 1 (Q18).</p>
<h3>Measure and trigger</h3>
<p>Every logical device has a <b>measure</b> (the data it returns: a character, a position, a menu index) and a <b>trigger</b> (a physical action that signals the computer: pressing Enter, clicking a button). The measure is tracked continuously in the background (the system always knows where the mouse is, which is how it draws the cursor), but when the program receives it depends on the input mode.</p>
` + SVG.modes + String.raw`
<ul>
<li><b>Request mode</b>: the measure is returned only when the device is <b>triggered</b>, and the program <b>waits</b>, like <code>scanf</code> in C waiting for Enter. The program names one device and ignores all others.</li>
<li><b>Sample mode</b>: the measure is returned <b>immediately</b>, with no trigger. The program reads the device's current value whenever it chooses (for example, polling where the mouse is right now). The program must decide when to look, and input that happens between samples is missed.</li>
<li><b>Event mode</b>: every time any device is triggered, an <b>event</b> (the device's identity plus its measure) is placed in an <b>event queue</b>. The program, or the system on its behalf, takes events from the queue and runs the <b>callback</b> registered for each event type.</li>
</ul>
<p>Request mode suits programs that guide the user. It fails when the user controls the flow: in a flight simulator any of many devices may be used at any moment, so which one should the program wait on? Event mode <b>scales</b> to many mostly quiet devices, because idle devices produce no events. "Request mode scales up better" was the false half of Exam 1 Q18.</p>
<p>(The current textbook edition stresses request and event mode; sample mode comes from earlier editions and the course notes.)</p>
<h3>The event queue and callbacks</h3>
` + SVG.queue + String.raw`
<p>Event categories include <b>mouse</b>, <b>keyboard</b>, <b>window</b> (resize, minimize) and system events (page loaded, timer expired). Callbacks run one at a time, so a long callback freezes everything, including the display.</p>
<h3>Clients and servers</h3>
<p>In the X Window System model, a workstation with display, keyboard and mouse is a <b>graphics server</b> and applications are <b>clients</b>, possibly across a network. Inside one machine the GPU serves the CPU; on the web, the browser is a client of web servers.</p>` },

      { id: 'browser-events', title: 'Event-driven programming in the browser', topic: 'interaction',
        html: String.raw`<p>Because WebGL only renders, every piece of input uses ordinary JavaScript and HTML events. An event has a <b>type</b> (such as <code>click</code>, <code>mousedown</code>, <code>keydown</code>, <code>load</code>) and a <b>target</b> (the object it happened to: a button, the canvas, the window). The function we attach is called an <b>event listener</b> or <b>event handler</b>, and it is a callback: we do not call it; the browser does, when the event occurs.</p>
<h3>Two ways to attach a listener</h3>
<pre class="code" data-lang="javascript">// 1. assign the on-property (one handler per event type)
window.onload = init;

// 2. addEventListener (several handlers may coexist)
canvas.addEventListener("mousedown", function(event) { /* ... */ });</pre>
<p><code>window.onload = init;</code> is the line that starts every program in this course. The event type is <code>load</code>, the target is the <b>window</b>, and the callback is <code>init</code>. Its purpose is to make sure the whole page (HTML, shader source, script files) has been loaded before <code>init</code> runs; JavaScript in the browser is asynchronous, so without it <code>init</code> might look for a canvas or a shader script that does not exist yet (Week 4 quiz Q10; Practice Exam 1 Q7 and Q8).</p>
<h3>A button</h3>
<p>Add an element with an <code>id</code> in the HTML, then find it in JavaScript and attach a handler:</p>
<pre class="code" data-lang="javascript">// HTML:  &lt;button id="DirectionButton"&gt;Change Rotation Direction&lt;/button&gt;
var direction = true;
document.getElementById("DirectionButton").onclick =
    function() { direction = !direction; };

// in render:
theta += (direction ? 0.1 : -0.1);</pre>
<p>The handler only flips a variable; the render loop reads that variable on the next frame. This separation (handlers change <b>state</b>, the render function <b>draws</b> the state) is the core pattern of interactive programs. The <code>event</code> object carries more of the measure: <code>event.button</code> (0 left, 1 middle, 2 right) and <code>event.shiftKey</code>. <code>mousedown</code> fires when the button goes down; <code>click</code> after it is released.</p>
<h3>A menu</h3>
<p>A menu is an HTML <code>select</code> element whose <code>option</code> entries each carry a value:</p>
<pre class="code" data-lang="javascript">// HTML:
// &lt;select id="mymenu" size="3"&gt;
//   &lt;option value="0"&gt;Toggle Rotation Direction&lt;/option&gt;
//   &lt;option value="1"&gt;Spin Faster&lt;/option&gt;
//   &lt;option value="2"&gt;Spin Slower&lt;/option&gt;
// &lt;/select&gt;
var m = document.getElementById("mymenu");
m.addEventListener("click", function() {
    switch (m.selectedIndex) {
        case 0: direction = !direction; break;
        case 1: delay /= 2.0;           break;   // shorter wait = faster
        case 2: delay *= 2.0;           break;
    }
});</pre>
<p>Buttons and menus need an <code>id</code> so <code>getElementById</code> can find them. The keyboard needs no HTML element at all: we attach the key listener to <code>window</code> (Week 5 quiz Q2 counted both statements true).</p>
<h3>Keys: keyCode is a number</h3>
<pre class="code" data-lang="javascript">window.onkeydown = function(event) {
    var key = String.fromCharCode(event.keyCode);   // 49 becomes "1"
    switch (key) {
        case "1": direction = !direction; break;
        case "2": delay /= 2.0;           break;
        case "3": delay *= 2.0;           break;
    }
};</pre>
<div class="callout warn"><code>event.keyCode</code> is a <b>number</b> (49 for the "1" key), not the character. A <code>switch (event.keyCode)</code> with <code>case '1':</code> never matches, because JavaScript's <code>switch</code> uses strict equality and 49 is not "1". Fix it by comparing with 49, 50, 51, by converting with <code>String.fromCharCode</code>, or by using the modern <code>event.key</code>, which already is the string "1". (Week 5 quiz Q6; <code>keyCode</code> is deprecated but still widely supported.)</div>
<h3>Sliders: a valuator</h3>
<p>An HTML range input gives a slider whose value runs from <code>min</code> to <code>max</code> in increments of <code>step</code>:</p>
<pre class="code" data-lang="javascript">// HTML:  speed 0 &lt;input id="slider" type="range"
//            min="0" max="100" step="10" value="50" /&gt; 100
document.getElementById("slider").onchange = function(event) {
    delay = 100 - Number(event.target.value);   // right = faster
};</pre>
<p><code>event.target.value</code> is a <b>string</b>: subtraction converts it, but <code>theta += event.target.value</code> would concatenate text, so use <code>Number()</code>. Also, <code>change</code> fires on release; <code>input</code> fires continuously while dragging.</p>
<p>Exam 1 analyzed a complete rotating-square page with four HTML elements (a slider, a direction button, a select menu, and the canvas) and <b>four</b> handlers (slider change, button click, menu click, and key down), so "three event listeners" was false (Exam 1 Q30 and Q31).</p>` },

      { id: 'position-input', title: 'Position input: from window coordinates to clip coordinates', topic: 'interaction',
        html: String.raw`<p>So far we used only the fact that an event happened. A mouse event also tells us <b>where</b> it happened, in <code>event.clientX</code> and <code>event.clientY</code>. These are <b>window coordinates</b>: pixels, with the origin at the <b>top-left</b> corner and <b>y increasing downward</b>. WebGL clip coordinates are completely different: the canvas spans $-1$ to $1$ in both $x$ and $y$, the origin is the <b>center</b>, and <b>y increases upward</b>. Before a click can become a vertex, we must convert.</p>
` + SVG.coords + String.raw`
<h3>Deriving the formula</h3>
<p>Treat each axis separately. For $x$, the pixel range $[0, w]$ must map linearly onto $[-1, 1]$. Divide by $w$ to get a fraction $x_w/w$ in $[0, 1]$, multiply by 2 to get $[0, 2]$, subtract 1 to get $[-1, 1]$:</p>
$$x = -1 + \frac{2\,x_w}{w}$$
<p>For $y$, the direction is reversed: window $y_w = 0$ (top) must become $+1$ and $y_w = h$ (bottom) must become $-1$. First flip by measuring from the bottom instead: $h - y_w$ is the distance up from the bottom edge. Then apply the same scale and shift:</p>
$$y = -1 + \frac{2\,(h - y_w)}{h}$$
<p>Check the corners: top-left $(0,0) \to (-1, 1)$; bottom-right $(w,h) \to (1,-1)$; center $(w/2, h/2) \to (0,0)$. (The textbook prints $w$ in the $y$ formula; it should be the height $h$, as in its own code, which uses <code>canvas.height</code>. The two only agree for a square canvas.)</p>
<pre class="code" data-lang="javascript">canvas.addEventListener("click", function(event) {
    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
    var t = vec2(-1 + 2*event.clientX/canvas.width,
                 -1 + 2*(canvas.height - event.clientY)/canvas.height);
    gl.bufferSubData(gl.ARRAY_BUFFER, 8*index, flatten(t));
    index++;
});</pre>
<p>This is the listener from the Week 5 quiz and Practice Exam 1 Q3: the two coordinate lines convert window coordinates to clip coordinates (subtracting <code>clientY</code> from the canvas height flips y), <code>bindBuffer</code> makes <code>vBuffer</code> the current buffer, and <code>bufferSubData</code> overwrites part of that existing GPU buffer with the new point.</p>
<h3>When the canvas is not at the corner of the page</h3>
<p>Strictly, <code>clientX</code> and <code>clientY</code> are measured from the top-left of the browser's <b>viewport</b> (the visible page area), not from the canvas. The textbook formula silently assumes the canvas sits at the very top-left of the page and is displayed at its natural size. Real pages have headings, margins and CSS scaling. The robust version asks the canvas where it is:</p>
<pre class="code" data-lang="javascript">function toClip(event, canvas) {
    var rect = canvas.getBoundingClientRect();   // on-screen box, CSS pixels
    var x = event.clientX - rect.left;           // pixels from canvas left
    var y = event.clientY - rect.top;            // pixels from canvas top
    return vec2(-1 + 2*x/rect.width,
                -1 + 2*(rect.height - y)/rect.height);
}</pre>
<p>Subtracting <code>rect.left</code> and <code>rect.top</code> removes the page offset. Dividing by <code>rect.width</code> and <code>rect.height</code> (the displayed size) instead of <code>canvas.width</code> and <code>canvas.height</code> (the drawing-buffer size) makes it correct even when CSS stretches or shrinks the canvas, because clip coordinates are fractions of the canvas, and the fraction is the same in either unit. (This assumes the canvas has no border or padding.)</p>
<h3>Going the other way</h3>
<p>Solving for the window coordinates gives the inverse: $x_w = (x+1)\,w/2$ and $y_w = h - (y+1)\,h/2$ (the viewport transformation does this, but measures $y$ from the bottom).</p>
<p>To draw clicked points larger than one pixel, set <code>gl_PointSize</code> in the vertex shader (for example <code>gl_PointSize = 10.0;</code>) and draw with <code>gl.POINTS</code>.</p>` },

      { id: 'window-events', title: 'Window events and resizing', topic: 'interaction',
        html: String.raw`<p>Resizing the browser window, uncovering a hidden part of it, minimizing and restoring are <b>window events</b>. The resize event is the one that matters most for graphics, because it raises three design questions with no single right answer:</p>
<ol>
<li>Should everything that was drawn before be redrawn? (If yes, the program must remember it: with WebGL the vertex data are already in GPU buffers, so a redraw is just another render.)</li>
<li>What should happen if the new window has a different <b>aspect ratio</b> (width divided by height)? Stretching the image to fill the window distorts shapes: circles become ellipses. Keeping proportions may leave part of the window unused or cut off part of the scene.</li>
<li>Should new primitives change size or other attributes to match the new window?</li>
</ol>
<p>For a picture of a real-world scene we usually refuse to distort it. The tool for that is the <b>viewport</b>, set with <code>gl.viewport(x, y, width, height)</code>: the rectangle of the canvas, in pixels, into which clip coordinates $[-1,1]^2$ are mapped. Its $(x, y)$ is the <b>lower-left</b> corner measured from the canvas's lower-left corner, because WebGL's y axis points up.</p>
<p>The textbook's resize handler keeps a square drawing visible when the browser window becomes smaller than the canvas:</p>
<pre class="code" data-lang="javascript">window.onresize = function() {
    var min = innerWidth;
    if (innerHeight &lt; min) min = innerHeight;
    if (min &lt; canvas.width || min &lt; canvas.height) {
        gl.viewport(0, canvas.height - min, min, min);
    }
};</pre>
<p><code>innerWidth</code> and <code>innerHeight</code> are the browser window's inner size. If the smaller of the two is less than the canvas size, part of the canvas is cut off by the window edge (the bottom or right, since the page is anchored at the top-left). The handler shrinks the viewport to a <code>min</code> × <code>min</code> square, which keeps the aspect ratio at 1, and places it with $y = $ <code>canvas.height - min</code>, which pushes it up against the <b>top</b> of the canvas, inside the part that is still visible.</p>
` + SVG.viewport + String.raw`
<p>A modern alternative resizes the canvas itself, calls <code>gl.viewport(0, 0, canvas.width, canvas.height)</code>, and puts the new aspect ratio into the projection (Chapter 5).</p>` },

      { id: 'picking', title: 'Picking: which object did the user click?', topic: 'interaction',
        html: String.raw`<p><b>Picking</b> is the logical input operation that identifies an <b>object</b> on the display. The user points with the mouse, but what the program wants back is not a position; it is "the user clicked the red cube". A pick device is much harder to build than a locator.</p>
<p>Light pens on old vector displays made it easy: the timing of the pen's signal identified the display-list entry being drawn. Modern pipelines run one way, from primitives to fragments to pixels, and a pixel does not remember which primitive produced it. Mapping a location back to an object is not a direct calculation and may not be unique (objects overlap; a 2D point does not fix a 3D point). There are four classic approaches.</p>
<h3>1. Selection</h3>
<p>Shrink the clipping region to a tiny area around the cursor, re-render, and record the primitives that survive in a <b>hit list</b>. Deprecated; not in WebGL.</p>
<h3>2. Ray casting</h3>
<p>Cast a ray from the center of projection through the mouse position; the closest object hit is picked. Natural for ray tracers, extra work for a pipeline.</p>
<h3>3. Bounding boxes (extents)</h3>
<p>The <b>extent</b> of an object is the smallest axis-aligned rectangle containing it (a box, or right parallelepiped, in 3D). The application stores a table relating objects to their boxes and tests whether the click falls inside each box. It is simple and fast, but only approximate: a click in the empty corner of a triangle's box still "hits" the triangle.</p>
<h3>4. Picking with color</h3>
<p>Render the scene a second time into an <b>extra color buffer that is never displayed</b>, giving every object its own unique flat color (its ID). Then read the color of the single pixel under the mouse with <code>gl.readPixels</code> and look it up in a table. The four steps are: draw the objects into the hidden buffer in their pick colors; get the mouse position from the mouse callback; read the pixel there with <code>gl.readPixels</code>; find the object whose color matches. Then render normally for display. This is the method shown in the Week 5 quiz images.</p>
` + SVG.pick + String.raw`
<p>In WebGL 2 the hidden buffer is usually an off-screen <b>framebuffer object</b> (Chapter 7 develops these fully): a framebuffer with a texture or renderbuffer attached as its color attachment. Because the pick colors must survive exactly, the pick pass must use flat colors with no lighting, no blending and no antialiasing, and should keep depth testing on so that the <b>front</b> object wins where objects overlap. Two more details:</p>
<ul>
<li><code>gl.readPixels(x, y, width, height, format, type, array)</code> uses WebGL's convention of <b>y measured from the bottom</b>, so flip the mouse's y: row $= h - 1 - y_{\text{pixel}}$.</li>
<li>Reading from the GPU back to the CPU works against the direction of the pipeline, so <code>readPixels</code> forces the GPU to finish and is <b>slow</b>. That is fine for one pixel per click, but not something to do every frame (Week 10 quiz Q8 and Q9).</li>
</ul>
<p>One 8-bit channel gives 255 IDs (0 = background); all three give over 16 million.</p>` },

      { id: 'building-models', title: 'Building models interactively with bufferSubData', topic: 'buffers',
        html: String.raw`<p>A drawing or CAD program adds geometry while it runs. The number of vertices is not known in advance, but GPU buffers have a fixed size once created. The textbook's solution: <b>allocate a large buffer once</b>, then <b>fill it piece by piece</b> as the user clicks.</p>
<h3>Preallocate</h3>
<pre class="code" data-lang="javascript">var maxNumVertices = 200;
var index = 0;                      // number of vertices stored so far

var vBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
gl.bufferData(gl.ARRAY_BUFFER, 8*maxNumVertices, gl.STATIC_DRAW);   // bytes, no data yet</pre>
<p>When the second argument of <code>bufferData</code> is a number instead of an array, WebGL reserves that many <b>bytes</b> (filled with zeros). A <code>vec2</code> of 32-bit floats occupies 2 × 4 = <b>8 bytes</b>, a <code>vec3</code> 12, a <code>vec4</code> 16. The textbook's MV.js provides a <code>sizeof</code> dictionary for this, so <code>sizeof['vec2']</code> is 8. (<code>gl.DYNAMIC_DRAW</code> is the more accurate usage hint for data that will change, but either works.)</p>
<h3>Fill with bufferSubData</h3>
<p><code>gl.bufferSubData(target, offset, data)</code> overwrites part of the buffer currently bound to <code>target</code>, starting <code>offset</code> <b>bytes</b> from the beginning. It does not allocate or resize anything. Vertex number <code>index</code> starts at byte <code>8*index</code> in a <code>vec2</code> buffer and <code>16*index</code> in a <code>vec4</code> color buffer:</p>
<pre class="code" data-lang="javascript">canvas.addEventListener("mousedown", function(event) {
    if (index &gt;= maxNumVertices) return;          // buffer is full
    var p = toClip(event, canvas);
    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 8*index, flatten(p));
    gl.bindBuffer(gl.ARRAY_BUFFER, cBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 16*index, flatten(colors[index % 7]));
    index++;
});

function render() {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, index);           // draw only what exists
    requestAnimationFrame(render);
}</pre>
<p>Note that the listener must <b>bind</b> the right buffer before each <code>bufferSubData</code>, because that call acts on whatever is bound. Rebinding does not disturb drawing: <code>gl.vertexAttribPointer</code>, called once in <code>init</code>, already recorded which buffer each attribute reads from. And the count passed to <code>drawArrays</code> is <code>index</code>, not <code>maxNumVertices</code>, so the unused zeros at the end are never drawn. This is the "add or replace part of the buffer in the GPU" answer from Exam 1 Q20.</p>
<h3>From points to shapes</h3>
<ul>
<li>Changing <code>gl.POINTS</code> to <code>gl.TRIANGLE_STRIP</code> makes the first three clicks a triangle and every later click add another triangle; per-vertex colors are interpolated across each triangle by the rasterizer.</li>
<li><b>Rectangles from two clicks</b> (the textbook's cad1): the first click stores one corner; the second click supplies the opposite corner, the program computes the other two corners, writes all four vertices at offsets <code>8*(index+i)</code>, adds 4 to <code>index</code>, and the render loop draws each group of four with <code>gl.drawArrays(gl.TRIANGLE_FAN, i, 4)</code>. A fan is used so the vertices can be stored in order around the rectangle.</li>
<li><b>Polygons with any number of vertices</b> (cad2): an "End Polygon" button starts a new polygon. The program keeps <code>numPolygons</code>, an array <code>start[]</code> (first vertex of each polygon) and an array <code>numIndices[]</code> (vertex count of each polygon), and renders each with <code>gl.drawArrays(gl.TRIANGLE_FAN, start[i], numIndices[i])</code>. The shaders cannot know where one polygon ends; that bookkeeping must live in the application. (A fan triangulation is only correct for convex polygons.)</li>
</ul>
<p>Per-vertex colors in a buffer allow blends; one uniform color per polygon keeps each polygon solid.</p>` },

      { id: 'design', title: 'Gestures, touch, and the design of interactive programs', topic: 'interaction',
        html: String.raw`<h3>Touch and gestures</h3>
<p>Touch devices deliver <code>touchstart</code>, <code>touchmove</code> and <code>touchend</code> events whose measure lists all current touch positions. One-finger drawing is easy; <b>gestures</b> (tap, swipe, pinch, spread, rotate) are built from these raw events, usually with libraries. CSS and libraries such as jQuery improve widgets and event handling.</p>
<h3>What makes a good interactive program?</h3>
<p>The textbook lists the qualities users notice, even if they could not name them:</p>
<ul>
<li>A <b>smooth display</b>, with no flicker or refresh artifacts (double buffering and a proper render loop).</li>
<li>A <b>variety of interactive devices</b> and of ways to enter and display information.</li>
<li>An <b>easy-to-learn</b> interface.</li>
<li><b>Feedback</b>: every action visibly does something (highlight the picked object, show the slider's value).</li>
<li><b>Tolerance for errors</b>: undo, confirmation, ignoring clicks outside the canvas or past the buffer's capacity.</li>
<li>Respect for <b>human visual and motor capabilities</b>: targets large enough to hit, response fast enough to feel direct.</li>
</ul>
<p>In code, these goals lead to a simple architecture: <b>event handlers update state</b> (variables such as <code>direction</code>, <code>delay</code>, <code>index</code>, the selected object), and <b>one render function draws the current state</b> every frame. Short handlers keep the event queue moving and the display smooth.</p>` }
    ],

    definitions: [
      { term: 'Animation', def: 'A display that changes over time, even without user input, by redrawing frames with updated parameters.' },
      { term: 'Uniform variable', def: 'A shader variable set by the application that has the same value for every vertex (or fragment) in a draw call, such as a rotation angle.' },
      { term: 'Refresh rate', def: 'How many times per second the display hardware redraws the screen from its buffer, typically about 60 Hz.' },
      { term: 'Frame rate', def: 'How many new images the program produces per second (fps); it can be lower than the refresh rate.' },
      { term: 'Single buffering', def: 'Drawing into the same color buffer that is being displayed, which can show partial frames and flicker.' },
      { term: 'Double buffering', def: 'Using a front buffer (displayed) and a back buffer (drawn into) and swapping them when a frame is complete.' },
      { term: 'requestAnimationFrame', def: 'A browser function that schedules a callback just before the next display repaint and presents the result at that repaint.' },
      { term: 'Relative-positioning device', def: 'A device such as a mouse or trackball that reports motion, which the system integrates into a cursor position.' },
      { term: 'Absolute-positioning device', def: 'A device such as a data tablet that reports the actual location of the stylus or finger.' },
      { term: 'Logical device', def: 'An input device described by what it returns to the program (string, locator, pick, choice, valuator, stroke), not by its hardware.' },
      { term: 'Measure', def: 'The data an input device returns to the program, such as a character, a position or a menu index.' },
      { term: 'Trigger', def: 'The physical action (Enter key, mouse button) with which the user signals that input is ready.' },
      { term: 'Request mode', def: 'Input mode in which the program waits until a specific device is triggered and then receives its measure.' },
      { term: 'Sample mode', def: 'Input mode in which the program reads a device\'s current measure immediately, without waiting for a trigger.' },
      { term: 'Event mode', def: 'Input mode in which triggered devices place events in a queue and callbacks process them.' },
      { term: 'Event listener (callback)', def: 'A function registered for an event type and target; the browser calls it when that event occurs.' },
      { term: 'Window coordinates', def: 'Pixel coordinates with the origin at the top-left and y pointing down, as in event.clientX and event.clientY.' },
      { term: 'Viewport', def: 'The rectangle of the canvas, set by gl.viewport(x, y, w, h) from the lower-left corner, into which clip coordinates are mapped.' },
      { term: 'Picking', def: 'The logical input operation that identifies which object the user pointed to.' },
      { term: 'Extent (bounding box)', def: 'The smallest axis-aligned rectangle or box that contains an object, used for fast approximate picking.' }
    ],

    math: [
      { title: 'Window to clip coordinates', tex: String.raw`x = -1 + \frac{2\,x_w}{w}, \qquad y = -1 + \frac{2\,(h - y_w)}{h}`,
        explain: String.raw`$(x_w, y_w)$ is the mouse position in pixels measured from the canvas top-left, $w$ and $h$ the canvas width and height. Dividing makes a fraction in [0, 1], doubling and subtracting 1 stretches it to [-1, 1], and $h - y_w$ flips y so that up is positive.` },
      { title: 'Robust version with getBoundingClientRect', tex: String.raw`x = -1 + \frac{2\,(c_x - r_{\text{left}})}{r_{\text{width}}}, \qquad y = -1 + \frac{2\,(r_{\text{height}} - (c_y - r_{\text{top}}))}{r_{\text{height}}}`,
        explain: String.raw`$c_x, c_y$ are event.clientX and event.clientY; $r$ is the rectangle returned by canvas.getBoundingClientRect(). Subtracting the left and top edges removes the page offset; dividing by the displayed size handles CSS scaling.` },
      { title: 'Clip back to window coordinates', tex: String.raw`x_w = \frac{(x + 1)\,w}{2}, \qquad y_w = h - \frac{(y + 1)\,h}{2}`,
        explain: 'The inverse of the conversion above: shift [-1, 1] to [0, 2], halve, scale by the size, and flip y back to top-down.' },
      { title: 'Byte offset of vertex i in a buffer', tex: String.raw`\text{offset} = i \times (\text{components} \times 4\ \text{bytes})`,
        explain: 'Each 32-bit float takes 4 bytes, so a vec2 vertex is 8 bytes and a vec4 color is 16 bytes. gl.bufferSubData takes this offset in bytes, not in vertices.' },
      { title: 'Frame period and rotation speed', tex: String.raw`T = \frac{1000}{f}\ \text{ms}, \qquad \omega = \Delta\theta \cdot f, \qquad \theta \mathrel{+}= \omega\,\Delta t`,
        explain: String.raw`At frame rate $f$ each frame lasts $T$ milliseconds. A fixed per-frame increment $\Delta\theta$ gives angular speed $\omega$ that depends on the frame rate; adding $\omega\,\Delta t$ with the elapsed time $\Delta t$ in seconds makes the speed independent of the frame rate.` }
    ],

    examples: [
      { id: 'ex-mouse-to-clip', title: 'Mouse click to clip coordinates', topic: 'interaction',
        problem: String.raw`A canvas is 600 pixels wide and 400 pixels high and sits at the top-left corner of the page. The user clicks at <code>clientX = 150</code>, <code>clientY = 100</code>. Where is the click in clip coordinates? Check the answer by converting back.`,
        steps: [
          String.raw`Identify the values: $x_w = 150$, $y_w = 100$, $w = 600$, $h = 400$.`,
          String.raw`x: $x = -1 + 2(150)/600 = -1 + 300/600 = -1 + 0.5 = -0.5$.`,
          String.raw`y: first flip, $h - y_w = 400 - 100 = 300$ pixels up from the bottom. Then $y = -1 + 2(300)/400 = -1 + 1.5 = 0.5$.`,
          String.raw`Sanity check: the click is a quarter of the way across and a quarter of the way down, so it should be left of center and above center. $(-0.5, 0.5)$ is in the upper-left quadrant. Correct.`,
          String.raw`Inverse: $x_w = (-0.5 + 1)(600)/2 = 150$ and $y_w = 400 - (0.5 + 1)(400)/2 = 400 - 300 = 100$. We recover the original pixel.`
        ],
        answer: String.raw`$(x, y) = (-0.5,\ 0.5)$` },
      { id: 'ex-offset-canvas', title: 'An offset, CSS-scaled canvas', topic: 'interaction',
        problem: String.raw`A canvas has <code>canvas.width = 800</code> and <code>canvas.height = 600</code>, but CSS displays it at 400 × 300 pixels, and <code>getBoundingClientRect()</code> returns <code>left = 50</code>, <code>top = 100</code>, <code>width = 400</code>, <code>height = 300</code>. The user clicks at <code>clientX = 350</code>, <code>clientY = 175</code>. Find the clip coordinates, and find what the naive textbook formula would give.`,
        steps: [
          String.raw`Position inside the canvas, in CSS pixels: $x = 350 - 50 = 300$, $y = 175 - 100 = 75$.`,
          String.raw`Use the displayed size: $x_{clip} = -1 + 2(300)/400 = -1 + 1.5 = 0.5$.`,
          String.raw`$y_{clip} = -1 + 2(300 - 75)/300 = -1 + 450/300 = -1 + 1.5 = 0.5$.`,
          String.raw`Naive formula with clientX/clientY and canvas.width/height: $x = -1 + 2(350)/800 = -0.125$ and $y = -1 + 2(600 - 175)/600 \approx 0.417$.`,
          String.raw`The naive point is far from where the user clicked: it ignored both the 50 and 100 pixel offset and the factor-of-two CSS scaling.`
        ],
        answer: String.raw`Correct: $(0.5,\ 0.5)$. Naive (wrong): about $(-0.125,\ 0.417)$.` },
      { id: 'ex-buffer-offsets', title: 'bufferSubData byte offsets', topic: 'buffers',
        problem: String.raw`A drawing program stores positions as <code>vec2</code> and colors as <code>vec4</code> (32-bit floats) with <code>maxNumVertices = 200</code>. (a) How many bytes must each buffer reserve? (b) The user has already placed 5 points. At what byte offsets is the 6th point written? (c) In the rectangle program, a rectangle's four corners are written when <code>index = 8</code>. Give the four position offsets.`,
        steps: [
          String.raw`Sizes: a vec2 is $2 \times 4 = 8$ bytes; a vec4 is $4 \times 4 = 16$ bytes.`,
          String.raw`(a) Positions: $8 \times 200 = 1600$ bytes. Colors: $16 \times 200 = 3200$ bytes. These are the numbers passed to <code>gl.bufferData</code>.`,
          String.raw`(b) Five points occupy vertices 0 to 4, so the new point is vertex <code>index = 5</code>. Position offset $8 \times 5 = 40$ bytes; color offset $16 \times 5 = 80$ bytes.`,
          String.raw`(c) The corners go to vertices 8, 9, 10, 11, at offsets $8 \times 8 = 64$, $72$, $80$, $88$ bytes. Afterwards <code>index</code> becomes 12.`,
          String.raw`A common bug is passing the vertex number (5) as the offset: that writes at byte 5, in the middle of vertex 0's x value, corrupting it.`
        ],
        answer: String.raw`(a) 1600 and 3200 bytes. (b) 40 and 80 bytes. (c) 64, 72, 80, 88 bytes.` },
      { id: 'ex-frame-timing', title: 'Frame timing and rotation speed', topic: 'interaction',
        problem: String.raw`The rotating square adds 0.1 radians per frame. (a) How long is one frame at 60 fps, and how long does a full turn take? (b) The render body is wrapped in <code>setTimeout(…, 100)</code> before calling <code>requestAnimationFrame</code>. Estimate the new frame rate and turn time. (c) The square looks identical after a quarter turn. How often does it "repeat" visually at 60 fps?`,
        steps: [
          String.raw`(a) $T = 1000/60 \approx 16.7$ ms. Angular speed $\omega = 0.1 \times 60 = 6$ rad/s. A full turn is $2\pi \approx 6.283$ rad, so it takes $6.283/6 \approx 1.05$ s.`,
          String.raw`(b) Each frame now waits about 100 ms plus up to one refresh period for the next repaint, so the period is roughly 100 to 117 ms: about 9 to 10 fps. Using 10 fps: $\omega = 0.1 \times 10 = 1$ rad/s and a turn takes about $6.3$ s, six times slower.`,
          String.raw`(c) A quarter turn is $\pi/2 \approx 1.571$ rad; at 6 rad/s that takes about $0.26$ s, which is about 16 frames.`,
          String.raw`On a 120 Hz display the version in (a) would spin twice as fast (12 rad/s). Using the timestamp, $\theta \mathrel{+}= \omega\,\Delta t$, fixes the speed regardless of frame rate.`
        ],
        answer: String.raw`(a) 16.7 ms per frame, about 1.05 s per turn. (b) About 10 fps, about 6.3 s per turn. (c) Every 0.26 s.` },
      { id: 'ex-resize-viewport', title: 'Viewport after a resize', topic: 'interaction',
        problem: String.raw`A 512 × 512 canvas sits at the top-left of the page. The user resizes the browser so that <code>innerWidth = 900</code> and <code>innerHeight = 450</code>. What does the textbook's <code>onresize</code> handler do?`,
        steps: [
          String.raw`<code>min</code> starts as innerWidth = 900; innerHeight = 450 is smaller, so <code>min = 450</code>.`,
          String.raw`Test: 450 is less than canvas.width (512), so the viewport is changed.`,
          String.raw`Call: <code>gl.viewport(0, 512 - 450, 450, 450)</code>, that is <code>gl.viewport(0, 62, 450, 450)</code>.`,
          String.raw`Interpretation: the viewport is a 450 × 450 square (aspect ratio 1, no distortion). Its lower-left corner is 62 pixels above the canvas bottom, so its top edge is at $62 + 450 = 512$, the top of the canvas. The bottom 62 rows of the canvas are below the window edge and hidden, and the drawing avoids them.`
        ],
        answer: String.raw`<code>gl.viewport(0, 62, 450, 450)</code>: a square viewport against the top of the canvas, inside the visible region.` },
      { id: 'ex-color-pick', title: 'Reading a pick color', topic: 'interaction',
        problem: String.raw`A 400 × 300 canvas (displayed at its natural size) contains three objects drawn in the pick pass with red values 1, 2 and 3 (that is, <code>vec4(id/255, 0, 0, 1)</code>) on a black background. The mouse is at pixel $(120, 50)$ measured from the canvas top-left. Which arguments go to <code>gl.readPixels</code>, and what does the result <code>[2, 0, 0, 255]</code> mean?`,
        steps: [
          String.raw`readPixels counts rows from the <b>bottom</b>. Pixel row 50 from the top is row $300 - 1 - 50 = 249$ from the bottom.`,
          String.raw`Call: <code>gl.readPixels(120, 249, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)</code> with <code>pixel = new Uint8Array(4)</code>, while the pick framebuffer is bound.`,
          String.raw`The result's red byte is 2. The color $2/255$ was stored as the byte 2 exactly because the pick pass used a flat color with no lighting or blending.`,
          String.raw`Lookup: red 2 means object 2. A result of $[0, 0, 0, 255]$ would mean the background (nothing picked).`
        ],
        answer: String.raw`<code>gl.readPixels(120, 249, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)</code>; red = 2 identifies object 2.` }
    ],

    code: [
      { title: 'Rotating square with requestAnimationFrame', lang: 'javascript',
        code: `// Vertex shader (in the HTML page or a string):
// #version 300 es
// in vec4 aPosition;
// uniform float uTheta;
// void main() {
//     float s = sin(uTheta), c = cos(uTheta);
//     gl_Position = vec4(c*aPosition.x - s*aPosition.y,
//                        s*aPosition.x + c*aPosition.y, 0.0, 1.0);
// }
var gl, thetaLoc;
var theta = 0.0;

window.onload = function init() {
    var canvas = document.getElementById("gl-canvas");
    gl = canvas.getContext("webgl2");
    if (!gl) { alert("WebGL 2.0 isn't available"); return; }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(1.0, 1.0, 1.0, 1.0);
    var program = initShaders(gl, "vertex-shader", "fragment-shader");
    gl.useProgram(program);

    var vertices = [vec2(0, 1), vec2(-1, 0), vec2(1, 0), vec2(0, -1)];
    var bufferId = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufferId);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(vertices), gl.STATIC_DRAW);

    var positionLoc = gl.getAttribLocation(program, "aPosition");
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(positionLoc);

    thetaLoc = gl.getUniformLocation(program, "uTheta");
    render();
};

function render() {
    gl.clear(gl.COLOR_BUFFER_BIT);
    theta += 0.1;                       // update the state
    gl.uniform1f(thetaLoc, theta);      // send one float to the GPU
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(render);      // schedule the next frame, then return
}`,
        explain: 'init runs once when the page has loaded: it creates the WebGL 2 context, compiles the shaders, sends the four corners to a buffer exactly once, links the aPosition attribute to that buffer, and looks up the location of the uniform uTheta. render runs once per display refresh: it clears, increases theta, sends the single float with uniform1f, draws the two-triangle strip, and asks the browser to call it again before the next repaint. Because render returns after scheduling, the browser can swap buffers and show each frame. Only 4 bytes cross to the GPU per frame; the rotation itself happens in the vertex shader.' },
      { title: 'Mouse click to clip coordinates (robust)', lang: 'javascript',
        code: `function toClip(event, canvas) {
    var rect = canvas.getBoundingClientRect();
    var x = event.clientX - rect.left;     // CSS pixels from the canvas's left edge
    var y = event.clientY - rect.top;      // CSS pixels from the canvas's top edge
    return vec2(-1 + 2 * x / rect.width,
                -1 + 2 * (rect.height - y) / rect.height);
}

canvas.addEventListener("mousedown", function(event) {
    var p = toClip(event, canvas);
    console.log("clip:", p[0].toFixed(3), p[1].toFixed(3));
});`,
        explain: 'clientX and clientY are window (viewport) coordinates: origin at the top-left of the visible page, y down. getBoundingClientRect returns where the canvas is on screen and how big it is displayed. Subtracting left and top gives the position inside the canvas; dividing by the displayed width and height turns it into a fraction that is correct even if CSS scales the canvas. The x line maps [0, width] to [-1, 1]; the y line first measures from the bottom (height minus y) so that up is positive, then maps to [-1, 1].' },
      { title: 'Slider and keys controlling the rotation speed', lang: 'javascript',
        code: `// HTML: <input id="slider" type="range" min="0" max="100" step="10" value="50">
//       <button id="Direction">Change direction</button>
var delay = 50, direction = true;

document.getElementById("slider").oninput = function(event) {
    delay = 100 - Number(event.target.value);   // value is a string: convert it
};
document.getElementById("Direction").onclick = function() {
    direction = !direction;
};
window.addEventListener("keydown", function(event) {
    if (event.key === "2") delay /= 2;            // event.key is "2", keyCode is 50
    if (event.key === "3") delay *= 2;
});

function render() {
    setTimeout(function() {
        requestAnimationFrame(render);
        gl.clear(gl.COLOR_BUFFER_BIT);
        theta += (direction ? 0.1 : -0.1);
        gl.uniform1f(thetaLoc, theta);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }, delay);
}`,
        explain: 'Each handler only changes a state variable; render reads the state every frame. The slider is a valuator: moving it right increases its value, which lowers delay, which makes frames come sooner, so the square turns faster. Number() converts the string value. The input event fires continuously while dragging (change would fire only on release). The key listener is attached to window, so no HTML id is needed, and it compares event.key with the character instead of comparing keyCode, which is a number. The setTimeout wait controls the speed; requestAnimationFrame presents each frame at the next refresh.' },
      { title: 'Picking with color using an off-screen framebuffer', lang: 'javascript',
        code: `// Setup, once (WebGL 2): a texture to receive the pick colors
var pickTex = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, pickTex);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0,
              gl.RGBA, gl.UNSIGNED_BYTE, null);
var pickFB = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, pickFB);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0,
                        gl.TEXTURE_2D, pickTex, 0);
// (attach a depth renderbuffer too if objects can overlap in 3D)
gl.bindFramebuffer(gl.FRAMEBUFFER, null);

canvas.addEventListener("mousedown", function(event) {
    var rect = canvas.getBoundingClientRect();
    var x = Math.floor((event.clientX - rect.left) * canvas.width / rect.width);
    var y = Math.floor((event.clientY - rect.top) * canvas.height / rect.height);

    gl.bindFramebuffer(gl.FRAMEBUFFER, pickFB);       // draw off-screen
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);                    // black = id 0 = nothing
    for (var i = 0; i < objects.length; i++) {
        gl.uniform4fv(colorLoc, flatten(vec4((i + 1) / 255, 0, 0, 1)));
        drawObject(objects[i]);                       // flat color, no lighting
    }
    var pixel = new Uint8Array(4);
    gl.readPixels(x, canvas.height - 1 - y, 1, 1,     // y counted from the bottom
                  gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);         // back to the visible canvas

    picked = pixel[0] - 1;                            // -1 means background
});`,
        explain: 'A framebuffer object with a texture as its color attachment is a color buffer that is never displayed. On a click, the program converts the mouse position to canvas pixels, binds the pick framebuffer, clears it to black (reserved for nothing), and draws every object with a unique flat color whose red byte equals its id plus one. gl.readPixels copies the one pixel under the cursor back to the CPU; its y argument counts from the bottom, hence canvas.height - 1 - y. Unbinding returns rendering to the visible canvas, and the normal render loop draws the real scene. Pick colors must be exact, so the pick pass uses no lighting, blending or antialiasing. readPixels stalls the pipeline, which is acceptable once per click.' },
      { title: 'Drawing points with the mouse into a preallocated buffer', lang: 'javascript',
        code: `var maxNumVertices = 200, index = 0;
var colors = [vec4(0,0,0,1), vec4(1,0,0,1), vec4(1,1,0,1), vec4(0,1,0,1),
              vec4(0,0,1,1), vec4(1,0,1,1), vec4(0,1,1,1)];

// in init:
var vBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
gl.bufferData(gl.ARRAY_BUFFER, 8 * maxNumVertices, gl.DYNAMIC_DRAW);
gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);
gl.enableVertexAttribArray(positionLoc);

var cBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, cBuffer);
gl.bufferData(gl.ARRAY_BUFFER, 16 * maxNumVertices, gl.DYNAMIC_DRAW);
gl.vertexAttribPointer(colorLoc, 4, gl.FLOAT, false, 0, 0);
gl.enableVertexAttribArray(colorLoc);

canvas.addEventListener("mousedown", function(event) {
    if (index >= maxNumVertices) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 8 * index, flatten(toClip(event, canvas)));
    gl.bindBuffer(gl.ARRAY_BUFFER, cBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 16 * index, flatten(colors[index % 7]));
    index++;
});

function render() {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, index);   // set gl_PointSize in the vertex shader
    requestAnimationFrame(render);
}`,
        explain: 'bufferData with a byte count reserves space for 200 vertices without sending data: 1600 bytes for vec2 positions and 3200 bytes for vec4 colors. vertexAttribPointer, called while each buffer is bound, permanently links the attribute to that buffer. Each click converts the mouse position to clip coordinates and writes 8 bytes of position at byte offset 8 times index and 16 bytes of color at 16 times index, binding the matching buffer first because bufferSubData acts on the bound buffer. index counts the vertices stored, so drawArrays draws only those. Changing POINTS to TRIANGLE_STRIP turns the clicks into a strip of triangles.' }
    ],

    mistakes: [
      { wrong: 'A render function that ends by calling render() directly will animate.', right: 'It never returns, so the browser never displays a frame, and the stack eventually overflows. End with requestAnimationFrame(render) (or use a timer), which schedules the next call and returns.' },
      { wrong: 'In double buffering the display shows the back buffer and the program draws into the front buffer.', right: 'Reversed. The front buffer is displayed; the program draws into the back buffer; they swap when the frame is done (Week 4 quiz).' },
      { wrong: 'Double buffering makes rendering faster.', right: 'It only hides incomplete frames. A slow scene is still slow; it just never appears half-drawn.' },
      { wrong: 'To rotate an object, recompute its vertices in JavaScript and call bufferData every frame.', right: 'Send the vertices once and send only the angle (a uniform) each frame; the vertex shader rotates every vertex in parallel on the GPU.' },
      { wrong: 'event.clientX and event.clientY are clip coordinates.', right: 'They are window coordinates in pixels, origin at the top-left and y down. They must be converted to clip coordinates, flipping y (Week 5 quiz).' },
      { wrong: 'The HTML canvas origin is at the top right (or the center).', right: 'The canvas (window) origin is the top-left with y down; WebGL clip space has its origin at the center with y up (Week 5 quiz Q8).' },
      { wrong: 'switch (event.keyCode) { case \'1\': ... } detects the 1 key.', right: 'keyCode is the number 49, and switch uses strict equality, so it never matches. Use String.fromCharCode(event.keyCode), compare with 49, or use event.key.' },
      { wrong: 'The offset in gl.bufferSubData counts vertices.', right: 'It counts bytes. Vertex i of a vec2 buffer starts at 8 times i; of a vec4 buffer at 16 times i.' },
      { wrong: 'Request mode is the best choice when there are many input devices.', right: 'Event mode scales better: idle devices produce no events, and any device can be used at any time (Exam 1 Q18).' },
      { wrong: 'gl.readPixels uses the same y direction as the mouse.', right: 'readPixels counts rows from the bottom of the framebuffer, so the mouse y must be flipped. It is also slow, so use it once per click, not every frame.' }
    ],

    exam: [
      { point: 'To send a new rotation angle (the same for every vertex) to the shader, declare it as a uniform and set it with gl.uniform1f(thetaLoc, theta).', source: 'Week 4 Quiz Q4; Exam 1 Q4' },
      { point: 'requestAnimationFrame asks the browser to display the rendering the next time it refreshes and then calls render again; it is the efficient way to hand frames to the browser.', source: 'Week 4 Quiz Q5; Week 5 Quiz Q1' },
      { point: 'Wrapping the render body in setTimeout(..., 100) makes the animation slower (about 10 fps); requestAnimationFrame still presents each frame.', source: 'Week 4 Quiz Q9' },
      { point: 'Course convention: all four statements were counted true: requestAnimFrame and setInterval both provide a buffer swap, rAF displays at the next refresh, avoids partial display, and gives smooth animation.', source: 'Practice Exam 1 Q10' },
      { point: 'Double buffering: the display reads the FRONT buffer, the application draws into the BACK buffer, then they swap. Its purpose is to avoid partial displays and flicker.', source: 'Week 4 Quiz Q8; Week 2 Quiz Q4' },
      { point: 'window.onload = init; waits until the page has loaded and then runs init. The event target is the window; the callback is init.', source: 'Week 4 Quiz Q10; Practice Exam 1 Q7-Q8' },
      { point: 'The data tablet returns absolute position; mouse and trackball are relative. Course key: the data tablet is the predecessor of touch screens (not the light pen).', source: 'Week 4 Quiz Q6-Q7' },
      { point: 'A virtual on-screen keyboard is still a logical keyboard; with many mostly idle devices, event mode (not request mode) scales better.', source: 'Exam 1 Q18; Practice Exam 1 Q18' },
      { point: 'Menus use the HTML select element with option entries; buttons and menus need ids, the keyboard listener (window.onkeydown) does not.', source: 'Week 5 Quiz Q2' },
      { point: 'event.keyCode returns a numeric code (49 for "1"), not the character, so comparing it with \'1\' fails.', source: 'Week 5 Quiz Q6' },
      { point: 'clientX and clientY give the mouse position in window coordinates (origin top-left, y down); WebGL clip coordinates have y up. Convert with x = -1 + 2x/w, y = -1 + 2(h - y)/h.', source: 'Week 5 Quiz Q3, Q7, Q8; Practice Exam 1 Q3' },
      { point: 'gl.bindBuffer makes a buffer current; gl.bufferSubData adds or replaces part of an existing buffer on the GPU (offset in bytes).', source: 'Exam 1 Q20; Practice Exam 1 Q3' },
      { point: 'Picking with color: draw each object in a unique color into a hidden buffer and read the pixel under the mouse with gl.readPixels. readPixels is slow because it goes against the pipeline.', source: 'Week 5 Quiz Q4; Week 10 Quiz Q8-Q9' },
      { point: 'Read a whole interactive program: count its HTML elements (slider, button, select, canvas) and its event handlers (four in the course example).', source: 'Exam 1 Q30-Q31' }
    ],

    practice: [
      { q: String.raw`A canvas 800 pixels wide and 400 pixels high is at the top-left of the page. A click arrives with <code>clientX = 600</code>, <code>clientY = 300</code>. What are the clip coordinates?`,
        opts: [String.raw`$(0.5, 0.5)$`, String.raw`$(0.5, -0.5)$`, String.raw`$(-0.5, -0.5)$`, String.raw`$(1.5, -0.5)$`], a: 1, topic: 'interaction',
        solution: String.raw`$x = -1 + 2(600)/800 = 0.5$. For y, flip first: $400 - 300 = 100$ pixels up from the bottom, so $y = -1 + 2(100)/400 = -0.5$. The click is in the lower-right quadrant, so $(0.5, -0.5)$. Choosing $(0.5, 0.5)$ forgets the flip (window y grows downward). $(1.5, -0.5)$ comes from dividing by the height instead of the width for x.` },
      { q: String.raw`Which statement about double buffering in WebGL is correct?`,
        opts: [String.raw`The program draws into the front buffer while the display shows the back buffer.`, String.raw`It makes each frame render faster because two buffers are filled in parallel.`, String.raw`The program must call a swapBuffers function at the end of render.`, String.raw`The browser presents the back buffer after the JavaScript callback returns, so partial frames are never shown.`], a: 3, topic: 'buffers',
        solution: String.raw`WebGL requires double buffering and the browser performs the swap when your callback has finished. The first option reverses the roles of the buffers (the display reads the front). Double buffering does not speed drawing up; it only hides incomplete frames. Desktop OpenGL has an explicit swap call; WebGL does not.` },
      { q: String.raw`Why does this render function fail to animate? <code>function render() { gl.clear(gl.COLOR_BUFFER_BIT); theta += 0.1; gl.uniform1f(thetaLoc, theta); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); render(); }</code>`,
        opts: [String.raw`It never returns, so the browser never gets to display a frame, and the call stack eventually overflows.`, String.raw`theta must be declared as an in attribute, not a uniform.`, String.raw`gl.clear erases the square before it can be displayed each time, but the animation is otherwise correct.`, String.raw`uniform1f only works inside init.`], a: 0, topic: 'interaction',
        solution: String.raw`Frames become visible only after the JavaScript callback returns. Direct recursion never returns, so nothing new is shown and the stack grows until it overflows. The angle really is a uniform (same for every vertex), and uniform1f can be called any time after the program is in use. Clearing is normal: the clear happens in the back buffer, which is not displayed.` },
      { q: String.raw`A program needs input from a joystick, three dials and several buttons, any of which the user may operate at any moment. Which input mode fits best?`,
        opts: [String.raw`Request mode, waiting on the joystick`, String.raw`Event mode, with an event queue and callbacks`, String.raw`Request mode, waiting on each device in turn`, String.raw`No input mode is needed if the program uses requestAnimationFrame`], a: 1, topic: 'interaction',
        solution: String.raw`In request mode the program blocks on one named device and ignores the rest, so it cannot respond to whichever device the user happens to touch. Event mode queues events from all devices as they are triggered and dispatches a callback for each, and idle devices cost nothing. requestAnimationFrame schedules drawing; it does not deliver input.` },
      { q: String.raw`A drawing program stores clicked points as <code>vec4</code> colors (32-bit floats). Seven points have already been stored. What offset should <code>gl.bufferSubData</code> use for the color of the next point?`,
        opts: [String.raw`7`, String.raw`28`, String.raw`56`, String.raw`112`], a: 3, topic: 'buffers',
        solution: String.raw`The next point is vertex 7 (vertices 0 to 6 are used). A vec4 occupies $4 \times 4 = 16$ bytes, and the offset is in bytes: $16 \times 7 = 112$. 7 is a vertex count, not bytes. 28 counts floats ($4 \times 7$), not bytes. 56 is the offset for a vec2 position buffer ($8 \times 7$).` },
      { q: String.raw`Which device is an absolute-positioning device?`,
        opts: [String.raw`Mouse`, String.raw`Trackball`, String.raw`Data tablet`, String.raw`Joystick`], a: 2, topic: 'interaction',
        solution: String.raw`A data tablet senses where the stylus is on its surface, so lifting and replacing the stylus returns the same position. A mouse and a trackball report motion that is integrated into a cursor position (relative). A joystick reports a displacement that is treated as a velocity and integrated, so it is also not absolute.` },
      { q: String.raw`What is wrong with this key handler? <code>window.onkeydown = function(event) { switch (event.keyCode) { case '1': direction = !direction; break; } };</code>`,
        opts: [String.raw`Key handlers must be attached to the canvas, not the window.`, String.raw`The break statement prevents the case from running.`, String.raw`onkeydown needs an id in the HTML file.`, String.raw`event.keyCode is a number (49), so it never equals the string '1'.`], a: 3, topic: 'interaction',
        solution: String.raw`keyCode returns the numeric Unicode value, and switch compares with strict equality, so 49 never matches '1'. Use String.fromCharCode(event.keyCode), compare with 49, or use event.key. Keyboard listeners are normally attached to window, with no HTML id; break simply ends the case after it runs.` },
      { q: String.raw`In color picking, why must the pick pass draw objects with flat colors and no lighting or blending?`,
        opts: [String.raw`Because the color read back must exactly equal an object's ID color to be found in the lookup table.`, String.raw`Because gl.readPixels cannot read shaded pixels.`, String.raw`Because the pick buffer is displayed on screen and must look simple.`, String.raw`Because lighting is not allowed in off-screen framebuffers.`], a: 0, topic: 'interaction',
        solution: String.raw`The method identifies an object by matching the read color against a table of ID colors. Lighting, blending or antialiasing would change the stored values (a lit red becomes a darker red), so the lookup would fail. readPixels can read any pixel, the pick buffer is never displayed, and lighting is technically possible off-screen; it is just wrong for this purpose.` },
      { q: String.raw`A slider is defined with <code>min="0" max="100" value="50"</code>, and its handler runs <code>speed = event.target.value;</code> followed later by <code>theta += speed;</code>. What goes wrong?`,
        opts: [String.raw`Nothing; the slider value is already a number.`, String.raw`event.target.value is a string, so theta += speed concatenates text instead of adding.`, String.raw`Sliders can only be read in request mode.`, String.raw`The handler must be attached with window.onkeydown.`], a: 1, topic: 'interaction',
        solution: String.raw`Input element values are strings. The + operator with a string performs concatenation, so theta becomes text like "0.150" and the animation breaks. Convert with Number() or parseFloat(). (Subtraction, as in delay = 100 - value, happens to convert automatically, which hides the problem in some programs.)` },
      { q: String.raw`The browser window shrinks to <code>innerWidth = 700</code>, <code>innerHeight = 400</code>, and the canvas is 600 × 600. What viewport does the textbook's square-preserving resize handler set?`,
        opts: [String.raw`gl.viewport(0, 0, 400, 400)`, String.raw`gl.viewport(0, 200, 400, 400)`, String.raw`gl.viewport(0, 0, 700, 400)`, String.raw`gl.viewport(200, 0, 400, 400)`], a: 1, topic: 'interaction',
        solution: String.raw`min is the smaller of 700 and 400, so 400, which is less than 600, so the handler calls gl.viewport(0, canvas.height - min, min, min) = gl.viewport(0, 200, 400, 400). The viewport's lower-left corner is 200 pixels up, so the square touches the top of the canvas, in the visible part of the window. (0, 0, 400, 400) would sit at the bottom, which is cut off. (0, 0, 700, 400) distorts the aspect ratio and is wider than the canvas.` },
      { q: String.raw`Which logical device does an HTML range slider implement?`,
        opts: [String.raw`Locator`, String.raw`Pick`, String.raw`Valuator`, String.raw`Stroke`], a: 2, topic: 'interaction',
        solution: String.raw`A valuator returns a real number within a range, exactly what a slider or dial provides. A locator returns a position, a pick returns an object identifier, and a stroke returns a sequence of positions.` },
      { q: String.raw`A square spins by adding 0.05 radians per frame using requestAnimationFrame on a 60 Hz display. Roughly how long does one full turn take?`,
        opts: [String.raw`About 0.5 s`, String.raw`About 1 s`, String.raw`About 6.3 s`, String.raw`About 2.1 s`], a: 3, topic: 'interaction',
        solution: String.raw`Angular speed is $0.05 \times 60 = 3$ rad/s. A full turn is $2\pi \approx 6.28$ rad, so it takes $6.28/3 \approx 2.1$ s. 6.3 s would be the result at 1 rad/s; about 1 s would require 6 rad/s (0.1 per frame).` }
    ],

    takeaways: [
      'Animate by sending geometry once and updating a uniform (such as the angle) each frame; the vertex shader does the per-vertex work on the GPU.',
      'A frame becomes visible only after your callback returns; end render with requestAnimationFrame(render), never with a direct recursive call.',
      'Double buffering: draw into the back buffer, display the front buffer, swap. It prevents partial frames and flicker but does not speed up drawing.',
      'requestAnimationFrame syncs with the display refresh (about 60 fps); setTimeout or setInterval add a fixed delay, for example to slow an animation.',
      'Input devices: relative (mouse, trackball) versus absolute (data tablet); logical classes string, locator, pick, choice, valuator, stroke; modes request, sample, event.',
      'Event mode with an event queue and callbacks is the model used by browsers, and it scales to many devices.',
      'Handlers change state, render draws state. keyCode is numeric; slider values are strings.',
      'Mouse to clip: x = -1 + 2x/w, y = -1 + 2(h - y)/h; use getBoundingClientRect when the canvas is offset or scaled.',
      'Picking is hard because the pipeline only runs forward; color picking with an off-screen buffer and gl.readPixels is the practical WebGL method.',
      'Interactive models: preallocate a buffer with bufferData(byteSize), add vertices with bufferSubData at byte offsets, and draw only the vertices stored so far.'
    ],

    refs: [
      { label: 'Textbook §3.1, Animation (rotating square, display process, double buffering, timers, requestAnimationFrame)' },
      { label: 'Textbook §3.2-3.4, Interaction, input devices, logical devices, input modes, clients and servers' },
      { label: 'Textbook §3.5, Programming event-driven input (buttons, menus, key codes, sliders)' },
      { label: 'Textbook §3.6-3.7, Position input and window events' },
      { label: 'Textbook §3.9-3.11, Picking, building models interactively, design of interactive programs' },
      { label: 'Week 4 and Week 5 quizzes' },
      { label: 'Practice Exam 1 and Exam 1 (interaction and buffer questions)' }
    ]
  });
})();
