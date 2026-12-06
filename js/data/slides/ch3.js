/* Chapter 3: Interaction and Animation (slides, narration, podcast). CS4550 Computer Graphics Study Hub. */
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


  window.SLIDES = window.SLIDES || {};
  window.SLIDES['ch3'] = {
    title: 'Chapter 3: Interaction and Animation', chapterLabel: 'Chapter 3 · Interaction and Animation',
    slides: [
      { layout: 'title', title: 'Interaction and Animation', topic: 'interaction',
        body: String.raw`Render loops, double buffering, input devices, browser events, mouse-to-clip conversion, picking, and building models with the mouse`,
        notes: 'Chapter 3 is where WebGL programs stop being still pictures. In Chapter 2 every program drew one image and quit. Here we make pictures change over time, which is animation, and change in response to the user, which is interaction. These ideas fill the week four and week five quizzes, and by the end you should be able to read and write a complete interactive WebGL page.' },

      { layout: 'bullets', title: 'Roadmap', topic: 'interaction',
        body: String.raw`<ol><li><b>Animation</b>: the rotating square, uniforms, the display process</li><li><b>Double buffering</b> and render loops: timers vs <code>requestAnimationFrame</code></li><li><b>Input devices</b>: physical, logical, input modes, the event queue</li><li><b>Browser events</b>: buttons, menus, keys, sliders, resizing</li><li><b>Position input</b>: window to clip coordinates</li><li><b>Picking</b> and <b>building models</b> with <code>bufferSubData</code></li></ol>`,
        notes: 'Here is the plan. We start with animation, using the textbook example of a rotating square, and see why the obvious code does not work. That leads to how the display really works, double buffering, and the right way to write a render loop. Then we switch to interaction. We look at input devices first as hardware and then as logical devices, and we compare request, sample and event modes. Next comes practical browser programming: buttons, menus, keyboard events, sliders and window resizing. Then the most calculation-heavy part, converting a mouse position from window pixels to clip coordinates. We finish with picking, meaning figuring out which object was clicked, and with building geometry interactively using buffer sub data.' },

      { layout: 'section', title: 'Part 1 · Animation', topic: 'webgl',
        body: String.raw`Send the geometry once. Change one number per frame.`,
        notes: 'Part one, animation. The key idea fits in one sentence: send the geometry to the GPU once, and then change just one small number every frame.' },

      { layout: 'diagram', title: 'The rotating square', topic: 'webgl',
        body: SVG.square,
        notes: 'Here is the object we will animate. The point cosine theta, sine theta is always on the unit circle. Four such points, a quarter turn apart, form a square centered at the origin. At theta equals zero the corners are zero one, one zero, zero minus one and minus one zero, a diamond with side length square root of two. We store them in the order zero one, minus one zero, one zero, zero minus one, so that a triangle strip draws the top triangle and then the bottom triangle. The orange outline shows the same square rotated by thirty degrees. The important design decision is that the buffer always holds the theta equals zero corners. The rotation is done in the vertex shader, so the data never has to be re-sent.' },

      { layout: 'code', title: 'A uniform carries the angle', topic: 'shaders',
        body: String.raw`<div class="cols wide-left"><div><pre class="code" data-lang="glsl">#version 300 es
in vec4 aPosition;
uniform float uTheta;

void main() {
  float s = sin(uTheta);
  float c = cos(uTheta);
  gl_Position = vec4(
      c*aPosition.x - s*aPosition.y,
      s*aPosition.x + c*aPosition.y,
      0.0, 1.0);
}</pre></div><div><ul><li class="step"><code>in</code>: different per vertex</li><li class="step"><code>uniform</code>: same for the whole draw, set by the app</li><li class="step">Standard 2D rotation, done on the GPU</li></ul></div></div>`,
        notes: [
          'This is the vertex shader in GLSL ES three hundred. Notice the two different qualifiers on its inputs.',
          'A position is declared with in. Every vertex gets its own value, read from a buffer.',
          'The angle is declared uniform. It has the same value for every vertex in a draw call, and the application sets it. The week four quiz showed a rotated square and asked what kind of variable should carry the new angle to the GPU. The answer is a uniform variable.',
          'The body is the standard two D rotation: x prime equals x cosine theta minus y sine theta, and y prime equals x sine theta plus y cosine theta. With this formula a growing theta turns the square counterclockwise. This trigonometry now runs in parallel on the GPU for every vertex, instead of on the CPU one vertex at a time.'
        ] },

      { layout: 'code', title: 'Sending the angle, and a loop that fails', topic: 'webgl',
        body: String.raw`<pre class="code" data-lang="javascript">var thetaLoc = gl.getUniformLocation(program, "uTheta");

function render() {
  gl.clear(gl.COLOR_BUFFER_BIT);
  theta += 0.1;
  gl.uniform1f(thetaLoc, theta);   // 1 float
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  render();                        // never returns!
}</pre><div class="box warn step">Shows at most one frame, then hangs: the stack overflows</div>`,
        notes: [
          'On the JavaScript side there are two steps, just like for attributes. Once, after linking, we ask for the location of the uniform with get uniform location. Then each frame we send the value with uniform one f, which means one value of type float. Only four bytes cross to the GPU per frame. The obvious render loop is shown here: clear, increase theta, send it, draw, and call render again.',
          'This does not animate. Each call starts another call before returning, so our JavaScript never finishes. As we will see next, the browser only shows a new frame after our code gives control back. So the screen never updates, and eventually the call stack overflows.'
        ] },

      { layout: 'bullets', title: 'The display process', topic: 'buffers',
        body: String.raw`<ul><li>The screen is <b>refreshed</b> about <b>60 times a second</b> from a buffer</li><li>The refresh is <b>not synchronized</b> with your program</li><li>The browser is <b>event driven</b>: it runs one callback at a time, to completion</li><li>A new frame appears only <b>after your callback returns</b></li></ul>`,
        notes: 'To understand the failure we need the display process. The monitor redraws itself from a buffer at a fixed rate, roughly sixty hertz. This refresh runs on its own clock, completely independent of our program. Meanwhile the browser is event driven. It takes one event, such as the page loading or a click, runs the attached JavaScript until that code returns, and only then moves on, which includes putting our latest drawing on screen. So the rule is simple: a frame becomes visible only after your callback returns. A render function must draw one frame and schedule the next call. It must never loop or recurse directly.' },

      { layout: 'diagram', title: 'Double buffering', topic: 'buffers',
        body: SVG.double,
        notes: 'With a single color buffer used for both drawing and display, the hardware may scan it out halfway through a frame, right after the clear or with half the square drawn. You see flicker and tearing. Double buffering uses two color buffers. The front buffer, on the right, is the one being displayed, and the program never touches it. The back buffer is where render draws, out of sight. When the frame is complete, the buffers swap: the finished back buffer becomes the new front, and the old front becomes the next back buffer. So the viewer only ever sees complete frames. Watch the quiz wording: the week four quiz claimed the display reads the back buffer, which is false. And WebGL has no swap function; the browser swaps after your callback returns. Double buffering hides incomplete frames, but it does not make drawing faster.' },

      { layout: 'code', title: 'The right loop: requestAnimationFrame', topic: 'interaction',
        body: String.raw`<pre class="code" data-lang="javascript">function render() {
  gl.clear(gl.COLOR_BUFFER_BIT);
  theta += 0.1;
  gl.uniform1f(thetaLoc, theta);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  requestAnimationFrame(render);   // schedule, return
}</pre><div class="cols c3"><div class="box step">Registers render for the <b>next repaint</b></div><div class="box step">Returns at once: the stack unwinds</div><div class="box acc step">Browser swaps and shows the frame: about 60 fps</div></div>`,
        notes: [
          'Here is the fix: replace the direct call with request animation frame of render.',
          'Request animation frame asks the browser to call render just before its next repaint, and to display the result at that repaint.',
          'Crucially, it only registers the callback. It returns immediately, so render finishes and the call stack unwinds. This is not real recursion.',
          'Then the browser swaps buffers and shows the frame, and at the next refresh calls render again. On a sixty hertz display that is a smooth sixty frames per second. Older textbook code calls it request anim frame; it is the same idea.'
        ] },

      { layout: 'compare', title: 'Three ways to schedule frames', topic: 'interaction',
        body: String.raw`<table><tr><th></th><th>Calls render</th><th>Synced to display?</th></tr><tr><td><code>setInterval(render, 16)</code></td><td>every 16 ms, repeatedly</td><td>No</td></tr><tr><td><code>setTimeout(render, d)</code></td><td>once after d ms</td><td>No</td></tr><tr><td><code>requestAnimationFrame(render)</code></td><td>once, before next repaint</td><td><b>Yes</b></td></tr></table>`,
        notes: 'There are three scheduling tools. Set interval with sixteen milliseconds calls render over and over, about sixty two times a second, so render must not schedule itself as well. Set timeout calls render once after a delay, so a render that ends with set timeout of render reschedules itself each frame. Neither timer knows anything about the display, so a sixteen millisecond timer drifts against a sixteen point seven millisecond refresh: some refreshes get two renders, one wasted, and some get none, which shows up as stutter. Request animation frame is synchronized with the repaint, which is why it gives the smoothest result. In the course convention, both are said to provide a buffer swap.' },

      { layout: 'diagram', title: 'Slowing down on purpose', topic: 'interaction',
        body: SVG.timeline,
        notes: 'This timeline shows one hundred milliseconds. The vertical lines are display refreshes, every sixteen point seven milliseconds. In the top row, request animation frame renders once before every refresh, about sixty frames per second. In the bottom row the render body is wrapped in set timeout with one hundred milliseconds, and the timeout then calls request animation frame. Now each frame waits a hundred milliseconds, so we get about ten frames per second. The week four quiz asked why set timeout appears in that render function. The answer is simply to make the animation slower. The week five quiz asked which function makes the browser display the data efficiently at its next refresh. That is still request animation frame.' },

      { layout: 'example', title: 'Frame timing in numbers', topic: 'interaction',
        body: String.raw`<p>Square adds <b>0.1 rad per frame</b>.</p><ul><li class="step">60 fps: $T = 1000/60 \approx 16.7$ ms per frame</li><li class="step">$\omega = 0.1 \times 60 = 6$ rad/s, so a full turn takes $2\pi/6 \approx 1.05$ s</li><li class="step">With a 100 ms timeout: about 10 fps, $\omega \approx 1$ rad/s, a turn takes about 6.3 s</li><li class="step">Fix for any frame rate: $\theta \mathrel{+}= \omega\,\Delta t$ using rAF's timestamp</li></ul>`,
        notes: [
          'The square adds zero point one radians every frame.',
          'At sixty frames per second, each frame lasts one thousand divided by sixty, about sixteen point seven milliseconds.',
          'The angular speed is the increment times the frame rate: zero point one times sixty, which is six radians per second. A full turn is two pi, about six point two eight radians, so it takes about one point zero five seconds.',
          'Wrap the body in a one hundred millisecond timeout and we get about ten frames per second. Now the speed is one radian per second and a full turn takes about six point three seconds, six times slower.',
          'On a one hundred twenty hertz monitor the original code spins twice as fast. The fix uses the timestamp the browser passes to the callback: add omega times the elapsed seconds.'
        ] },

      { layout: 'quiz', title: 'Check yourself: why setTimeout?', topic: 'interaction',
        body: String.raw`<pre class="code" data-lang="javascript">function render() {
  setTimeout(function() {
    requestAnimationFrame(render);
    /* clear, update theta, uniform1f, drawArrays */
  }, 100);
}</pre><p>Why is <code>setTimeout</code> used here? (a) to swap buffers (b) to avoid partial display (c) to slow the animation (d) to render only once</p>`,
        notes: 'Pause and decide before I answer. Why does this render function use set timeout? Is it to swap buffers, to avoid a partial display, to slow the animation, or to render only once? The answer is c, to slow the animation down. Without the timeout, request animation frame alone would run at about sixty frames per second. The timeout makes each frame wait one hundred milliseconds, giving roughly ten frames per second. Options a and b describe what double buffering and request animation frame already take care of. And d is wrong because the function keeps rescheduling itself: inside the timeout, request animation frame registers render for the next repaint, so the loop continues forever.' },

      { layout: 'section', title: 'Part 2 · Input devices', topic: 'interaction',
        body: String.raw`Physical devices, logical devices, and how input reaches the program`,
        notes: 'Part two, input devices. WebGL has no input functions at all. It only renders. So first we need a vocabulary for input devices, both as hardware and as seen by the program.' },

      { layout: 'two', title: 'Relative vs absolute positioning', topic: 'interaction',
        body: String.raw`<div class="cols"><div class="box"><b>Relative</b>: reports <b>motion</b><ul><li>Mouse, trackball</li><li>Lift and move: cursor stays put</li><li>Motion can be scaled (variable sensitivity)</li></ul></div><div class="box acc"><b>Absolute</b>: reports <b>location</b><ul><li><b>Data tablet</b> (stylus over a wire grid)</li><li>Good for tracing drawings</li><li>Touch screens act like tablets</li></ul></div></div>`,
        notes: 'Physically, most devices are either pointing devices or keyboards, and pointing devices split into two families. A mouse or a trackball measures motion. Encoders report how far the ball or sensor moved in two directions, and the system adds those changes up to move the cursor. Lift the mouse, put it down somewhere else, and the cursor does not move. These are relative positioning devices. A data tablet senses where the stylus actually is, through a grid of wires under its surface. It reports location, so it is absolute. That is what you want for tracing a drawing. The week four quiz asked which device returns absolute position: the data tablet. And by the course key, the data tablet is also the predecessor of touch screens, not the light pen.' },

      { layout: 'bullets', title: 'More physical devices', topic: 'interaction',
        body: String.raw`<ul><li><b>Joystick</b>: tilt read as velocity, integrated; springs give feel</li><li><b>Spaceball</b>: does not move; 3 forces + 3 twists = <b>6 DOF</b></li><li><b>Light pen</b>: Sketchpad's device; timing of the CRT beam gives position</li><li><b>Touch pads, touch screens</b>: multi-finger gestures</li><li><b>Keyboard</b>: ASCII, Latin-1, Unicode; "1" is code <b>49</b></li></ul>`,
        notes: 'A few more devices to know. A joystick reads its tilt as a velocity and integrates it. Leave the stick centered and the cursor stays still. Push it farther and the cursor moves faster. Springs and dampers give it a mechanical feel, which is why flight simulators and games use it. A spaceball looks like a joystick with a ball on top, but it does not move. Pressure sensors read three forces and three twists, six degrees of freedom, enough to position and orient a camera. The light pen was the device of Sutherland\'s Sketchpad. It detects the moment the CRT beam passes under it, and the timing gives the screen position. Keyboards send character codes, and in ASCII and Unicode the digit one is code forty nine. Remember that number.' },

      { layout: 'bullets', title: 'Logical devices: defined by what they return', topic: 'interaction',
        body: String.raw`<table><tr><th>Class</th><th>Returns</th><th>Today</th></tr><tr><td>String</td><td>characters</td><td>keyboard, text box</td></tr><tr><td>Locator</td><td>a position</td><td>mouse click</td></tr><tr><td>Pick</td><td>an object id</td><td>click on a shape</td></tr><tr><td>Choice</td><td>one option</td><td>menu, buttons</td></tr><tr><td>Valuator</td><td>a number in a range</td><td>slider, dial</td></tr><tr><td>Stroke</td><td>a list of positions</td><td>dragging a path</td></tr></table>`,
        notes: 'The programmer should not care whether a position came from a mouse or a tablet. A logical device is defined by its interface to the program: what it returns and when. Older standards such as GKS listed six classes. A string device returns characters. A locator returns a position. A pick returns the identifier of an object. A choice returns one of a set of options, like a menu. A valuator returns a number in a range, like a slider or dial. A stroke returns a sequence of positions, like dragging out a path. Modern systems deliver these through widgets, but the vocabulary is still used. Here is the classic exam statement: an on-screen keyboard whose letters you click with the mouse is still a logical keyboard, because it returns a string. That was true on Exam 1.' },

      { layout: 'diagram', title: 'Measure, trigger and input modes', topic: 'interaction',
        body: SVG.modes + String.raw`<p class="small"><b>Request</b>: wait for trigger · <b>Sample</b>: read now, no trigger · <b>Event</b>: queue + callbacks</p>`,
        notes: 'Every logical device has a measure, the data it returns, and a trigger, the action that signals the data is ready, such as pressing Enter or clicking. In request mode, on the left, the program names one device and waits until it is triggered, like scanf in C or cin in C plus plus. Everything else is ignored while it waits. In sample mode the program reads the current measure immediately, with no trigger, whenever it chooses to look. In event mode, on the right, any device can be triggered at any time, each trigger puts an event into a queue, and callbacks process the events. The current textbook edition focuses on request and event mode; sample mode comes from the same framework in earlier editions and the course notes.' },

      { layout: 'diagram', title: 'The event queue', topic: 'interaction',
        body: SVG.queue,
        notes: 'This is the model every browser uses. Devices such as the mouse, the keyboard, a slider, and even the request for the next animation frame add events to the back of a queue. The event loop takes the oldest event from the front and runs the callback registered for it. That callback runs to completion before the next event is handled. Two consequences. First, event mode scales: a program with a joystick, dials and many buttons simply receives events from whichever device is used, and idle devices cost nothing. Request mode cannot do that, because it would be stuck waiting on one device. Second, callbacks must be short. A slow callback blocks the queue, and with it the display.' },

      { layout: 'quiz', title: 'Check yourself: Exam 1 style', topic: 'interaction',
        body: String.raw`<ol><li>A virtual on-screen keyboard, with letters selected by the mouse, can be considered a <b>logical keyboard</b>.</li><li>With many input devices, most of them quiet most of the time, <b>request mode</b> scales up better.</li></ol><p>(a) T, T (b) T, F (c) F, T (d) F, F</p>`,
        notes: 'Try this one; it is the style used on Exam 1. Statement one says a virtual keyboard selected with the mouse is a logical keyboard. Statement two says that with many mostly quiet devices, request mode scales up better. Decide each. The answer is b, true and false. Statement one is true because logical devices are defined by what they return, and the on-screen keyboard returns characters, exactly like a physical one. Statement two is false. Request mode makes the program wait on one specific device, so it cannot respond to whichever device the user picks. Event mode is the one that scales, because every device simply drops events into the queue when it is used.' },

      { layout: 'section', title: 'Part 3 · Programming events', topic: 'interaction',
        body: String.raw`Handlers change state. Render draws the state.`,
        notes: 'Part three, programming events in the browser. Keep one pattern in mind for this whole part: event handlers change state variables, and the render function draws whatever the state currently is.' },

      { layout: 'code', title: 'Load event and a button', topic: 'interaction',
        body: String.raw`<pre class="code" data-lang="javascript">window.onload = init;   // type: load, target: window

// HTML: &lt;button id="Direction"&gt;Change Direction&lt;/button&gt;
var direction = true;
document.getElementById("Direction").onclick =
  function() { direction = !direction; };

// in render():
theta += (direction ? 0.1 : -0.1);</pre>`,
        notes: 'An event has a type and a target, and the function we attach is called a listener or handler. The first line of every course program is window dot onload equals init. The event type is load, the target is the window, and the callback is init. It makes init wait until the whole page, including the shader code, has loaded. Practice Exam 1 asked for exactly that target and callback. Adding a button takes one line of HTML with an id, then get element by id to find it and an onclick handler. Notice the handler does almost nothing. It flips a boolean called direction. The render function reads direction every frame and adds either plus zero point one or minus zero point one to theta. Handlers change state, render draws.' },

      { layout: 'code', title: 'A menu and the keyboard', topic: 'interaction',
        body: String.raw`<pre class="code" data-lang="javascript">// HTML: &lt;select id="mymenu" size="3"&gt; + 3 &lt;option&gt;s
var m = document.getElementById("mymenu");
m.addEventListener("click", function() {
  switch (m.selectedIndex) {
    case 0: direction = !direction; break;
    case 1: delay /= 2.0; break;      // faster
    case 2: delay *= 2.0; break;      // slower
  }
});
window.onkeydown = function(event) {   // no HTML id
  var key = String.fromCharCode(event.keyCode);
  if (key == "1") direction = !direction;
};</pre>`,
        notes: 'A menu is an HTML select element containing option elements, each with a value. In JavaScript we find the menu by its id and, on a click, read selected index to decide what to do: toggle the direction, halve the delay to spin faster, or double it to spin slower. For the keyboard there is no HTML element at all. We attach the handler to the window. The week five quiz said both of these are true: menus use select with options, and the keyboard needs no identifier while buttons and menus do. Look carefully at the key handler. It converts key code, which is a number, into a character with string from char code before comparing. That conversion matters, as the next slides show.' },

      { layout: 'code', title: 'A slider controls the speed', topic: 'interaction',
        body: String.raw`<pre class="code" data-lang="javascript">// &lt;input id="slider" type="range"
//        min="0" max="100" step="10" value="50"&gt;
document.getElementById("slider").oninput =
  function(event) {
    delay = 100 - Number(event.target.value);
  };</pre><ul><li class="step">Range input = a <b>valuator</b> (min, max, step, value)</li><li class="step">Slider right means bigger value, smaller delay, faster spin</li><li class="step"><code>value</code> is a <b>string</b>: convert with <code>Number()</code></li></ul>`,
        notes: [
          'A slider is an HTML input of type range, with a minimum, a maximum, a step size and an initial value. Its handler reads event dot target dot value.',
          'In logical-device terms a slider is a valuator: it returns a number within a range.',
          'Here we map it to the delay as one hundred minus the value. Moving the slider right raises the value, lowers the delay, so frames come sooner and the square spins faster. This is the same mapping as the course rotating square program.',
          'One trap. The value is a string, not a number. Subtraction happens to convert it automatically, but addition does not: theta plus equals value would glue text together. Always convert with Number or parse float. Also, the input event fires continuously while you drag; the change event fires only when you let go.'
        ] },

      { layout: 'mistake', title: 'The keyCode trap', topic: 'interaction',
        body: String.raw`<pre class="code" data-lang="javascript">window.onkeydown = function(event) {
  switch (event.keyCode) {
    case '1': direction = !direction; break;   // never!
  }
};</pre><div class="box warn"><code>keyCode</code> is the <b>number 49</b>, and <code>switch</code> uses strict equality. Fix: <code>String.fromCharCode(event.keyCode)</code>, compare with 49, or use <code>event.key</code>.</div>`,
        notes: 'This is a favorite quiz question. What is wrong with this handler? The switch compares event dot key code against the character one. But key code returns the numeric Unicode value, forty nine for the one key. JavaScript switch statements use strict equality, so forty nine never equals the string one, and the case never runs. The week five quiz answer was that key code does not return the actual character; it returns the code. There are three fixes: convert with string from char code, compare against forty nine, fifty and fifty one, or use the modern event dot key property, which already holds the string one. Key code is deprecated, but it is still widely supported, which is why it appears in course code.' },

      { layout: 'diagram', title: 'Window coordinates vs clip coordinates', topic: 'interaction',
        body: SVG.coords,
        notes: 'Now position input. A mouse event tells us where it happened in client X and client Y. Those are window coordinates: pixels, origin at the top left, y growing downward. On the left, a six hundred by four hundred canvas with a click at one fifty, one hundred. WebGL clip coordinates, on the right, put the origin at the center, run from minus one to one in both directions, and point y up. The same physical spot is minus zero point five, zero point five. The week five quiz had a true or false on this: in WebGL the y axis is up, true; in the HTML canvas y is down and the origin is at the top right, false, because the origin is the top left. The formulas at the bottom do the conversion; the next slide derives them with numbers.' },

      { layout: 'example', title: 'Worked example: click to clip', topic: 'interaction',
        body: String.raw`<p>Canvas $w = 600$, $h = 400$. Click at $(x_w, y_w) = (150, 100)$.</p><ul><li class="step">$x = -1 + \dfrac{2 \cdot 150}{600} = -1 + 0.5 = -0.5$</li><li class="step">Flip: $h - y_w = 400 - 100 = 300$ pixels up from the bottom</li><li class="step">$y = -1 + \dfrac{2 \cdot 300}{400} = -1 + 1.5 = 0.5$</li><li class="step">Check: a quarter across, a quarter down: upper-left quadrant. ✓</li></ul>`,
        notes: [
          'Let us convert this click step by step. The canvas is six hundred wide and four hundred tall, and the click is at one fifty, one hundred.',
          'For x: divide by the width to get a fraction, one fifty over six hundred is a quarter. Double it, a half, and subtract one. x equals minus zero point five.',
          'For y we must flip first, because window y grows downward. Four hundred minus one hundred is three hundred: the click is three hundred pixels up from the bottom.',
          'Now scale and shift the same way: two times three hundred over four hundred is one point five, minus one gives zero point five.',
          'Sanity check: a quarter across and a quarter down should be upper left, and it is. Forgetting the flip gives the lower left, the most common error.'
        ] },

      { layout: 'code', title: 'Robust conversion with getBoundingClientRect', topic: 'interaction',
        body: String.raw`<pre class="code" data-lang="javascript">function toClip(event, canvas) {
  var r = canvas.getBoundingClientRect();
  var x = event.clientX - r.left;
  var y = event.clientY - r.top;
  return vec2(-1 + 2*x/r.width,
              -1 + 2*(r.height - y)/r.height);
}</pre><ul><li>Subtract <code>left</code>, <code>top</code>: removes the page offset</li><li>Divide by displayed size: correct under CSS scaling</li></ul>`,
        notes: 'The textbook formula uses client X and client Y directly with canvas dot width and height. That silently assumes the canvas sits at the very top left of the page at its natural size. Client coordinates are really measured from the top left of the browser viewport. On a real page with a heading above the canvas, every click would be off. The robust version asks the canvas where it is with get bounding client rect. Subtracting the rectangle\'s left and top gives the position inside the canvas. Dividing by the rectangle\'s displayed width and height, rather than the drawing buffer size, keeps it correct even when CSS stretches the canvas, because clip coordinates are just fractions of the canvas. The explainer on window to clip conversion works a full numeric example of this.' },

      { layout: 'diagram', title: 'Window events: resizing', topic: 'interaction',
        body: SVG.viewport,
        notes: 'Resizing the browser is a window event, and it raises design questions: redraw the old content, keep or change the aspect ratio, and resize new primitives or not. For a real scene we usually avoid distortion. The textbook handler finds the smaller of inner width and inner height. If that is less than the canvas size, part of the canvas is cut off by the window, so it sets a square viewport of that size. Here the canvas is five twelve square and the window is only four fifty tall, so the call is g l viewport of zero, sixty two, four fifty, four fifty. Viewport y is measured from the bottom, so sixty two lifts the square against the top edge, inside the visible part.' },

      { layout: 'section', title: 'Part 4 · Picking and building models', topic: 'interaction',
        body: String.raw`Which object was clicked? How do clicks become geometry?`,
        notes: 'Part four. Two last questions: how can the program tell which object the user clicked, and how do mouse clicks turn into new geometry on the GPU?' },

      { layout: 'bullets', title: 'Picking: four approaches', topic: 'interaction',
        body: String.raw`<ul><li>Hard: the pipeline only runs <b>forward</b>; a pixel forgets its object</li><li><b>Selection</b>: tiny clip region, hit list (deprecated)</li><li><b>Ray casting</b>: ray from the eye through the mouse</li><li><b>Bounding boxes</b>: fast, approximate</li><li><b>Color</b>: hidden buffer + <code>gl.readPixels</code></li></ul>`,
        notes: 'Picking is the logical operation that returns an object, not a position. It is surprisingly hard on modern hardware. Primitives flow forward through vertex processing, clipping, rasterization and fragment processing, and a finished pixel has no memory of which primitive made it. There are four classic approaches. Selection shrinks the clipping region to a tiny area around the cursor, re-renders, and records which primitives survive in a hit list. Ray casting shoots a ray from the center of projection through the mouse and finds the closest object it hits. Bounding boxes test the click against each object\'s axis-aligned extent: fast but approximate. And picking with color, which is the practical WebGL method, shown next.' },

      { layout: 'diagram', title: 'Picking with color', topic: 'interaction',
        body: SVG.pick,
        notes: 'On the left is what the user sees: shaded, possibly lit and textured objects. In the middle is a second rendering into a color buffer that is never displayed, where each object gets a unique flat color: object one red, object two green, object three blue. When the user clicks, we read the single pixel under the cursor from the hidden buffer with g l read pixels. Here it returns zero, two fifty five, zero, two fifty five, which is green, and a lookup table says green is object two, the triangle. Then we render the normal scene for display. This is exactly the pair of images in the week five quiz, and the answer was picking with color.' },

      { layout: 'code', title: 'Color picking in code', topic: 'interaction',
        body: String.raw`<pre class="code" data-lang="javascript">gl.bindFramebuffer(gl.FRAMEBUFFER, pickFB);  // off-screen
gl.clear(gl.COLOR_BUFFER_BIT);               // black = none
for (var i = 0; i &lt; objects.length; i++) {
  gl.uniform4fv(colorLoc, flatten(vec4((i+1)/255, 0, 0, 1)));
  drawObject(objects[i]);                    // flat color
}
var px = new Uint8Array(4);
gl.readPixels(x, canvas.height - 1 - y, 1, 1,
              gl.RGBA, gl.UNSIGNED_BYTE, px);
gl.bindFramebuffer(gl.FRAMEBUFFER, null);
picked = px[0] - 1;                          // -1: background</pre><div class="box step">Flat colors only: no lighting, blending or antialiasing</div><div class="box warn step"><code>readPixels</code>: y from the <b>bottom</b>, and <b>slow</b></div>`,
        notes: [
          'In WebGL two the hidden buffer is a framebuffer object with a texture attached. On a click we bind it, clear it to black, which means nothing, and draw each object with a color whose red byte is its id plus one. Read pixels copies one pixel back, and we unbind.',
          'The colors must come back exactly, because we match them against a table. So the pick pass uses flat colors only: no lighting, no blending, no antialiasing.',
          'Two details about read pixels. Its y coordinate counts from the bottom of the framebuffer, so we flip the mouse y: height minus one minus y. And reading data back from the GPU goes against the direction of the pipeline, so it is slow. The week ten quiz said exactly that. Once per click is fine; every frame is not.'
        ] },

      { layout: 'code', title: 'Building models: bufferSubData', topic: 'buffers',
        body: String.raw`<pre class="code" data-lang="javascript">// init: reserve bytes, no data yet
gl.bufferData(gl.ARRAY_BUFFER, 8*maxNumVertices, gl.STATIC_DRAW);

canvas.addEventListener("mousedown", function(event) {
  gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
  gl.bufferSubData(gl.ARRAY_BUFFER, 8*index,
                   flatten(toClip(event, canvas)));
  index++;
});
// render: gl.drawArrays(gl.POINTS, 0, index);</pre><div class="cols c3"><div class="box step">Allocate once: 8 bytes per vec2</div><div class="box step">Bind, then write at byte offset <code>8*index</code></div><div class="box acc step">Draw only <code>index</code> vertices</div></div>`,
        notes: [
          'A drawing program does not know in advance how many vertices the user will create, but a GPU buffer has a fixed size. The textbook solution: allocate a big buffer once, then fill it piece by piece.',
          'Passing a number instead of an array to buffer data reserves that many bytes. A vec two of floats is eight bytes, so eight times max num vertices.',
          'On each click we bind the buffer, because buffer sub data acts on whatever is bound, and overwrite eight bytes at byte offset eight times index with the new clip-coordinate point. Exam 1 asked what buffer sub data does: it adds or replaces part of an existing buffer on the GPU.',
          'Finally render draws index vertices, not the maximum, so the unused zeros are never drawn.'
        ] },

      { layout: 'example', title: 'Byte offsets in numbers', topic: 'buffers',
        body: String.raw`<p>Positions <code>vec2</code> (8 B), colors <code>vec4</code> (16 B), <code>maxNumVertices = 200</code></p><ul><li class="step">Reserve $8 \times 200 = 1600$ B and $16 \times 200 = 3200$ B</li><li class="step">6th point is vertex 5: offsets $8 \times 5 = 40$ and $16 \times 5 = 80$</li><li class="step">Rectangle at <code>index = 8</code>: offsets 64, 72, 80, 88; then index = 12</li><li class="step">Offset 5 instead of 40 corrupts vertex 0</li></ul>`,
        notes: [
          'Let us practice offsets. Positions are vec twos at eight bytes each, colors are vec fours at sixteen bytes, and we allow two hundred vertices.',
          'The buffers need eight times two hundred, sixteen hundred bytes, and sixteen times two hundred, thirty two hundred bytes.',
          'Five points are already stored, in vertices zero to four. The sixth point is vertex five. Its position goes at byte forty, its color at byte eighty.',
          'In the textbook rectangle program, two clicks produce four corners. If index is eight when they are written, the offsets are sixty four, seventy two, eighty and eighty eight, and index becomes twelve. Each group of four is drawn as a triangle fan.',
          'The classic bug is passing the vertex number as the offset. Writing at byte five lands in the middle of vertex zero\'s x value and corrupts it. Offsets are always in bytes.'
        ] },

      { layout: 'quiz', title: 'Check yourself: convert and store', topic: 'interaction',
        body: String.raw`<p>Canvas 800 × 400 at the page's top-left. Click at <code>clientX = 600</code>, <code>clientY = 300</code>. Seven <code>vec2</code> points are stored already.</p><ol><li>Clip coordinates of the click?</li><li>Byte offset for <code>bufferSubData</code>?</li></ol>`,
        notes: 'Two quick calculations. Pause and work them out. First the clip coordinates. x is minus one plus two times six hundred over eight hundred, which is minus one plus one point five, so zero point five. For y, flip: four hundred minus three hundred is one hundred pixels from the bottom. Minus one plus two times one hundred over four hundred is minus zero point five. So the click is at zero point five, minus zero point five, the lower right, which matches a click three quarters across and three quarters down. Second, seven points occupy vertices zero through six, so the new one is vertex seven, and each vec two is eight bytes: the offset is fifty six bytes.' },

      { layout: 'mistake', title: 'Common mistakes', topic: 'interaction',
        body: String.raw`<div class="cols"><ul><li>Recursive <code>render()</code> call</li><li>Display reads the <b>back</b> buffer</li><li><code>clientX</code> is clip space</li><li>Forgetting to flip y</li></ul><ul><li><code>keyCode</code> compared with '1'</li><li>Slider value used as a number</li><li>bufferSubData offset in vertices</li><li><code>readPixels</code> y from the top</li></ul></div>`,
        notes: 'Here are the mistakes that cost points. Left column. A render function that calls itself directly never lets the browser show a frame. In double buffering the display reads the front buffer, not the back. Client X and client Y are window coordinates, not clip coordinates. And forgetting the y flip puts every click upside down. Right column. Key code is a number, so comparing it with the character one never matches. A slider value is a string, so adding it concatenates text. Buffer sub data offsets are in bytes, not vertices. And read pixels counts rows from the bottom, so the mouse y needs flipping there too.' },

      { layout: 'tip', title: 'Exam tips', topic: 'interaction',
        body: String.raw`<ul><li>New angle each frame: <b>uniform</b> + <code>uniform1f</code></li><li><code>requestAnimationFrame</code>: display at next refresh; <code>setTimeout</code>: slower</li><li>Absolute device: <b>data tablet</b>; touch screen predecessor: <b>data tablet</b></li><li>Many quiet devices: <b>event mode</b></li><li><code>window.onload = init</code>: target window, callback init</li><li>Read whole programs: count elements and handlers</li></ul>`,
        notes: 'Some patterns from the course assessments. If a value is the same for every vertex and changes each frame, like the rotation angle, it is a uniform, sent with uniform one f. Request animation frame means display at the next refresh and call render again; a set timeout around it means slower. The absolute positioning device is the data tablet, and by the course key it is also the predecessor of touch screens. With many mostly quiet devices, event mode scales better. Window onload equals init has target window and callback init. And practice reading whole programs: the Exam 1 rotating square page had four HTML elements and four handlers.' },

      { layout: 'summary', title: 'Summary', topic: 'interaction',
        body: String.raw`<ul><li>Send geometry once; update a <b>uniform</b> per frame</li><li>Double buffering + <code>requestAnimationFrame</code> = smooth, complete frames</li><li>Logical devices, measure and trigger; <b>event mode</b> with a queue</li><li>Handlers change state, render draws it</li><li>$x = -1 + 2x_w/w$, $y = -1 + 2(h - y_w)/h$</li><li>Color picking with <code>readPixels</code>; models with <code>bufferSubData</code></li></ul>`,
        notes: 'To wrap up. Animate by sending geometry to the GPU once and updating a uniform every frame. Double buffering plus a request animation frame loop gives smooth animation with only complete frames, as long as your callback returns. Input is described with logical devices, measure and trigger, and browsers use event mode with a queue and callbacks. In code, handlers change state and the render function draws it. A mouse click becomes clip coordinates with x equals minus one plus two x over w, and y equals minus one plus two times h minus y, over h. Finally, picking with color uses a hidden buffer and read pixels, and interactive models are built by writing into a preallocated buffer with buffer sub data at byte offsets. Next chapter: geometric objects and transformations.' }
    ],

    review: { title: 'Chapter 3 quick review', slides: [
      { layout: 'title', title: 'Interaction and Animation: quick review', topic: 'interaction',
        body: String.raw`The formulas, the traps, and the quiz favorites`,
        notes: 'This is the quick review of Chapter 3, interaction and animation. We will go through the key formulas, the points that are easy to confuse, and the traps that have appeared in the weekly quizzes and exams.' },
      { layout: 'bullets', title: 'Animation essentials', topic: 'webgl',
        body: String.raw`<ul><li>Geometry in a buffer <b>once</b></li><li>Angle as a <b>uniform</b>: <code>gl.uniform1f(thetaLoc, theta)</code></li><li>Location once: <code>gl.getUniformLocation(program, "uTheta")</code></li><li>Render ends with <code>requestAnimationFrame(render)</code></li></ul>`,
        notes: 'Animation in one breath. Put the geometry in a buffer once. Carry the changing parameter, such as the angle, in a uniform variable, because it is the same for every vertex. Look up its location once with get uniform location, and send the value every frame with uniform one f. And end the render function with request animation frame of render, never with a direct call to render.' },
      { layout: 'compare', title: 'Front vs back buffer', topic: 'buffers',
        body: String.raw`<div class="cols"><div class="box acc"><b>Front</b><br>displayed<br>never drawn into</div><div class="box"><b>Back</b><br>drawn into<br>hidden until the swap</div></div><p>WebGL: the browser swaps after your callback returns.</p>`,
        notes: 'Double buffering. The front buffer is displayed and the program never draws into it. The back buffer is where the program draws, hidden until the swap. The quiz trap reverses these, so read carefully. In WebGL there is no swap function: the browser swaps after your callback returns. Double buffering prevents partial frames and flicker; it does not make rendering faster.' },
      { layout: 'compare', title: 'Scheduling frames', topic: 'interaction',
        body: String.raw`<ul><li><code>requestAnimationFrame</code>: before the next repaint, synced, about 60 fps</li><li><code>setInterval(render, 16)</code>: repeated, not synced</li><li><code>setTimeout(f, 100)</code> around rAF: about 10 fps, <b>slower</b></li><li>$T = 1000/f$ ms; $\omega = \Delta\theta \cdot f$</li></ul>`,
        notes: 'Request animation frame runs your callback before the next repaint, synchronized with the display, about sixty frames per second. Set interval calls render repeatedly on a timer that is not synchronized. A set timeout of one hundred milliseconds wrapped around request animation frame slows the animation to about ten frames per second; that is the quiz answer for why set timeout is there. For numbers: frame time is one thousand over the frame rate in milliseconds, and the spin speed is the per frame increment times the frame rate.' },
      { layout: 'bullets', title: 'Devices and modes', topic: 'interaction',
        body: String.raw`<ul><li>Relative: mouse, trackball. Absolute: <b>data tablet</b></li><li>Logical: string, locator, pick, choice, valuator, stroke</li><li>Measure = data; trigger = signal</li><li>Request (wait) · Sample (now) · Event (queue)</li></ul>`,
        notes: 'Devices. Mouse and trackball are relative, the data tablet is absolute, and the course key also calls the data tablet the predecessor of touch screens. The six logical classes are string, locator, pick, choice, valuator and stroke; a slider is a valuator, and an on-screen keyboard is still a logical keyboard. Every device has a measure, the data, and a trigger, the signal. Request mode waits for one trigger, sample mode reads immediately, and event mode queues events and calls callbacks. Event mode scales to many quiet devices.' },
      { layout: 'bullets', title: 'Browser events', topic: 'interaction',
        body: String.raw`<ul><li><code>window.onload = init</code>: target window, callback init</li><li>Buttons and menus need an <b>id</b>; keyboard listens on <code>window</code></li><li>Menu: <code>select</code> + <code>option</code>, read <code>selectedIndex</code></li><li><code>keyCode</code> is a <b>number</b> (49 for "1")</li><li>Slider <code>value</code> is a <b>string</b></li></ul>`,
        notes: 'Browser events. Window onload equals init runs init after the page loads; target window, callback init. Buttons and menus need an id so get element by id can find them, while the keyboard handler is attached to the window with no id. A menu is a select element with options, and you read selected index. Key code is a number, forty nine for the one key, so compare numbers or use event dot key. A slider\'s value is a string, so convert it before doing arithmetic.' },
      { layout: 'math', title: 'Window to clip', topic: 'interaction',
        body: String.raw`$$x = -1 + \frac{2\,x_w}{w} \qquad y = -1 + \frac{2\,(h - y_w)}{h}$$<p class="small">Window: origin top-left, y down. Clip: origin center, y up. Offset canvas: subtract <code>getBoundingClientRect()</code> left and top first.</p>`,
        notes: 'The one formula to memorize. x equals minus one plus two x w over w. y equals minus one plus two times h minus y w, over h. Window coordinates have their origin at the top left with y down; clip coordinates have their origin at the center with y up, which is why y needs the h minus y flip. If the canvas is not at the corner of the page, subtract the bounding rectangle\'s left and top first, and divide by its displayed size. Quick check: the canvas center always maps to zero, zero.' },
      { layout: 'bullets', title: 'Picking and buffers', topic: 'buffers',
        body: String.raw`<ul><li>Picking with color: unique flat colors, hidden buffer, <code>gl.readPixels</code></li><li><code>readPixels</code>: y from the bottom; slow</li><li><code>bufferData(target, bytes, usage)</code> reserves space</li><li><code>bufferSubData(target, byteOffset, data)</code> updates part</li><li>vec2 = 8 bytes, vec4 = 16 bytes</li></ul>`,
        notes: 'Picking with color draws each object in a unique flat color into a hidden buffer, then reads the pixel under the mouse with read pixels and looks the color up. Read pixels counts y from the bottom and is slow because it runs against the pipeline. For interactive models, buffer data with a byte count reserves space, and buffer sub data with a byte offset updates part of the existing buffer. A vec two is eight bytes, a vec four sixteen, so vertex i sits at eight i or sixteen i.' },
      { layout: 'quiz', title: 'Rapid fire', topic: 'interaction',
        body: String.raw`<ol><li>T/F: the display reads the back buffer.</li><li>Device returning absolute position?</li><li>Click (300, 300) on a 600 × 600 canvas: clip?</li><li>Offset of vertex 3 in a vec2 buffer?</li></ol>`,
        notes: 'Rapid fire. Answer each before I do. One: the display reads the back buffer. False, it reads the front buffer. Two: which device returns absolute position? The data tablet. Three: a click at three hundred, three hundred on a six hundred by six hundred canvas. That is the center, so zero, zero. Four: the offset of vertex three in a vec two buffer is three times eight, twenty four bytes. If you missed any of these, revisit the matching section of the lecture before the exam.' },
      { layout: 'summary', title: 'Remember', topic: 'interaction',
        body: String.raw`<ul><li>Uniform per frame, geometry once</li><li>Front shown, back drawn, swap on return</li><li>Event mode scales; keyCode is numeric</li><li>Flip y: $h - y_w$</li><li>Offsets in bytes</li></ul>`,
        notes: 'Five things to remember. Send geometry once and a uniform per frame. The front buffer is shown, the back buffer is drawn, and the browser swaps when your callback returns. Event mode scales, and key code is numeric. Flip y with h minus y when converting a click. And buffer offsets are in bytes. Good luck.' }
    ] },

    explainers: [
      { id: 'ch3-window-to-clip', title: 'From a mouse click to clip coordinates', topic: 'interaction', slides: [
        { layout: 'bullets', title: 'Two coordinate systems', topic: 'interaction',
          body: String.raw`<table><tr><th></th><th>Window (mouse)</th><th>Clip (WebGL)</th></tr><tr><td>Units</td><td>pixels</td><td>fractions, $-1$ to $1$</td></tr><tr><td>Origin</td><td>top-left</td><td>center</td></tr><tr><td>y axis</td><td><b>down</b></td><td><b>up</b></td></tr></table>`,
          notes: 'When the user clicks, the browser reports the position in window coordinates, but WebGL wants clip coordinates. They differ in three ways. Window coordinates are measured in pixels, clip coordinates are fractions running from minus one to one across the canvas. The window origin is the top left corner, the clip origin is the center. And window y points down while clip y points up. Our conversion has to fix all three: change units, move the origin, and flip the y direction.' },
        { layout: 'diagram', title: 'The same point, two names', topic: 'interaction',
          body: SVG.coords,
          notes: 'Here is a six hundred by four hundred canvas. On the left, a click at pixel one fifty, one hundred: a quarter of the way across and a quarter of the way down. On the right the very same spot in clip coordinates is minus zero point five, zero point five. Notice that the clip square is stretched to fill the whole canvas, even though the canvas is wider than it is tall. Minus one is always the left edge and plus one the right edge, whatever the pixel width. That is why each axis can be converted on its own, with its own size.' },
        { layout: 'math', title: 'Building the x formula', topic: 'interaction',
          body: String.raw`<p class="step">Fraction across: $\dfrac{x_w}{w} \in [0, 1]$</p><p class="step">Double it: $\dfrac{2x_w}{w} \in [0, 2]$</p><p class="step">Shift: $x = -1 + \dfrac{2x_w}{w} \in [-1, 1]$</p>`,
          notes: [
            'Let us build the x formula in three moves.',
            'First, divide by the width. x w over w is the fraction of the way across the canvas, between zero at the left edge and one at the right edge.',
            'Second, multiply by two. The range becomes zero to two, which is the width of the clip interval.',
            'Third, subtract one, which slides the range to minus one through one. So x equals minus one plus two x w over w. Check: x w equals zero gives minus one, x w equals w gives plus one, and the middle gives zero.'
          ] },
        { layout: 'math', title: 'Building the y formula', topic: 'interaction',
          body: String.raw`<p class="step">Flip: $h - y_w$ = pixels up from the <b>bottom</b></p><p class="step">Same scale and shift: $y = -1 + \dfrac{2\,(h - y_w)}{h}$</p><p class="step">Check: $y_w = 0 \to 1$ (top), $y_w = h \to -1$ (bottom)</p>`,
          notes: [
            'For y, the direction is reversed, so we need one extra move at the start.',
            'h minus y w measures the distance up from the bottom edge instead of down from the top. A click at the very top, y w zero, is h pixels up; a click at the bottom is zero pixels up.',
            'Then we apply exactly the same scale and shift as for x, using the height: y equals minus one plus two times h minus y w, over h. Be careful, the textbook prints w in this formula, but its code uses canvas dot height, which is right.',
            'Check the edges. The top, y w equals zero, gives plus one. The bottom, y w equals h, gives minus one. Up is positive, as WebGL expects.'
          ] },
        { layout: 'example', title: 'Worked example: square canvas', topic: 'interaction',
          body: String.raw`<p>Canvas $512 \times 512$, click at $(128, 384)$</p><ul><li class="step">$x = -1 + 2(128)/512 = -1 + 0.5 = -0.5$</li><li class="step">$h - y_w = 512 - 384 = 128$</li><li class="step">$y = -1 + 2(128)/512 = -0.5$</li><li class="step">Lower-left quadrant: a quarter across, three quarters <b>down</b> ✓</li></ul>`,
          notes: [
            'A new example. The canvas is five twelve by five twelve, and the click is at one twenty eight, three eighty four.',
            'x: two times one twenty eight is two fifty six, over five twelve is a half, minus one is minus zero point five.',
            'For y, flip first: five twelve minus three eighty four is one twenty eight pixels up from the bottom.',
            'Then two times one twenty eight over five twelve is a half, minus one gives minus zero point five.',
            'So the click is at minus zero point five, minus zero point five. Does that make sense? The click was a quarter of the way across and three quarters of the way down, so it should be left of center and below center. Lower left. Correct.'
          ] },
        { layout: 'example', title: 'An offset, scaled canvas', topic: 'interaction',
          body: String.raw`<p>Rect: left 50, top 100, width 400, height 300 (buffer 800 × 600). Click (350, 175).</p><ul><li class="step">Inside the canvas: $x = 350 - 50 = 300$, $y = 175 - 100 = 75$</li><li class="step">$x_{clip} = -1 + 2(300)/400 = 0.5$</li><li class="step">$y_{clip} = -1 + 2(300 - 75)/300 = 0.5$</li></ul><div class="box warn step">Naive formula gives about $(-0.125, 0.417)$: wrong</div>`,
          notes: [
            'Real pages are messier. This canvas has a drawing buffer of eight hundred by six hundred, but CSS shows it at four hundred by three hundred, starting fifty pixels from the left and one hundred from the top. The click is at client three fifty, one seventy five.',
            'Subtract the rectangle\'s left and top: the click is three hundred pixels from the canvas left and seventy five from its top.',
            'Divide by the displayed width, four hundred: two times three hundred over four hundred is one point five, minus one is zero point five.',
            'For y, flip within the displayed height: three hundred minus seventy five is two twenty five, times two over three hundred is one point five, minus one is zero point five.',
            'If we had used the naive textbook formula with client coordinates and the buffer size, we would get about minus zero point one two five, zero point four one seven, nowhere near the click. So use get bounding client rect.'
          ] },
        { layout: 'summary', title: 'Conversion checklist', topic: 'interaction',
          body: String.raw`<ul><li>Position inside the canvas: subtract <code>rect.left</code>, <code>rect.top</code></li><li>Divide by the size: fraction 0 to 1</li><li>× 2, − 1</li><li><b>Flip y</b>: use $h - y$</li><li>Check: center → (0, 0); inverse $x_w = (x+1)w/2$</li></ul>`,
          notes: 'Here is the checklist. Get the position inside the canvas by subtracting the bounding rectangle\'s left and top. Divide by the size to get a fraction from zero to one. Multiply by two and subtract one. Flip y by using height minus y. And check your answer: the center must map to zero, zero, and you can always convert back with x w equals x plus one times w over two. Quiz statements often hinge on this: client X and client Y are window coordinates, not clip coordinates.' }
      ] },

      { id: 'ch3-render-loop', title: 'Double buffering and the render loop', topic: 'buffers', slides: [
        { layout: 'bullets', title: 'Two clocks that never agree', topic: 'buffers',
          body: String.raw`<ul><li>Display: refreshes about every <b>16.7 ms</b>, on its own</li><li>Program: draws whenever its code runs</li><li>Browser: one callback at a time; shows the frame <b>after it returns</b></li></ul>`,
          notes: 'Animation problems come from two clocks that are not synchronized. The display refreshes itself from a buffer about every sixteen point seven milliseconds, no matter what. Our program draws whenever its code happens to run. And the browser sits between them: it runs one callback at a time, and only after a callback returns does it put the new drawing on screen. Keep these three facts in mind; everything else in this explainer follows from them.' },
        { layout: 'diagram', title: 'Two buffers hide the drawing', topic: 'buffers',
          body: SVG.double,
          notes: 'If we drew directly into the buffer being displayed, a refresh could catch the image half finished: blank right after the clear, or half a square. Double buffering keeps two color buffers. Render draws into the back buffer, which nobody sees. The display reads only the front buffer, which always holds a finished frame. When drawing is done, the two swap roles. In desktop OpenGL you call a swap function. In WebGL the browser performs the swap for you, after your callback has returned. So returning control is what makes a frame appear.' },
        { layout: 'code', title: 'Why recursion fails and rAF works', topic: 'buffers',
          body: String.raw`<div class="cols"><div><pre class="code" data-lang="javascript">function render() {
  draw();
  render();   // stack grows
}</pre><div class="box warn step">Never returns: no swap, no frame, stack overflow</div></div><div><pre class="code" data-lang="javascript">function render() {
  draw();
  requestAnimationFrame(render);
}</pre><div class="box acc step">Returns: swap, show, call again next refresh</div></div></div>`,
          notes: [
            'Compare the two loops side by side. Both draw a frame and then arrange for render to run again. The difference is whether render returns.',
            'On the left, render calls itself directly. The first call never finishes, so the browser never gets control back, never swaps, and never displays anything. Each call adds a stack frame until the stack overflows.',
            'On the right, request animation frame only registers render for the next repaint and returns immediately. Render finishes, the browser swaps and shows the frame, and just before the next refresh it calls render again. One frame per refresh, smooth and complete.'
          ] },
        { layout: 'diagram', title: 'Timing the loop', topic: 'interaction',
          body: SVG.timeline,
          notes: 'On a timeline, request animation frame produces one render before each refresh, sixty frames per second on a sixty hertz display. If you want it slower, wrap the body in set timeout with a delay: with one hundred milliseconds you wait, then render at the next refresh, about ten frames per second. Timers alone, like set interval with sixteen milliseconds, also work, but they drift against the refresh, so some refreshes get two renders and some none.' },
        { layout: 'quiz', title: 'Check yourself', topic: 'buffers',
          body: String.raw`<ol><li>T/F: In double buffering, the display reads the back buffer and the program writes the front buffer.</li><li>Which call hands the frame to the browser at its next refresh: <code>setTimeout</code> or <code>requestAnimationFrame</code>?</li><li>Does double buffering make a slow scene faster?</li></ol>`,
          notes: 'Three questions. Pause and answer. One: false. The display reads the front buffer and the program writes the back buffer, then they swap. Two: request animation frame. Set timeout only adds a delay. Three: no. Double buffering never speeds anything up; a fifty millisecond scene still gives about twenty frames per second. It only guarantees that each frame you see is complete.' },
        { layout: 'summary', title: 'Render loop rules', topic: 'buffers',
          body: String.raw`<ul><li>Draw <b>one</b> frame, then schedule the next and <b>return</b></li><li>Back buffer drawn, front buffer shown, browser swaps</li><li><code>requestAnimationFrame</code> for smooth; <code>setTimeout</code> to slow</li><li>Use elapsed time for frame-rate-independent speed</li></ul>`,
          notes: 'The rules. A render function draws one frame, schedules the next one and returns. The back buffer is drawn into, the front buffer is shown, and the browser swaps when you return. Use request animation frame for smooth animation, and add set timeout only when you want it slower. And if speed must not depend on the display\'s refresh rate, use the elapsed time from the timestamp instead of a fixed step per frame.' }
      ] },

      { id: 'ch3-color-picking', title: 'Picking with color', topic: 'interaction', slides: [
        { layout: 'bullets', title: 'Why picking is hard', topic: 'interaction',
          body: String.raw`<ul><li>Goal: return an <b>object</b>, not a position</li><li>The pipeline runs one way: vertices → fragments → pixels</li><li>A pixel does not remember its primitive</li><li>Overlaps: several objects may cover one pixel</li></ul>`,
          notes: 'Picking means the user points at something and the program learns which object it was. The answer we want is an object, not a position. That is hard because the rendering pipeline is a one way street. Vertices become primitives, primitives become fragments, fragments become pixels, and the hardware cannot run that backwards. A finished pixel has no memory of which primitive produced it. And the answer may not even be unique, since several objects can cover the same pixel. Long ago, light pens made picking easy because the display list was drawn at precise times. Today we need a trick.' },
        { layout: 'compare', title: 'Four approaches', topic: 'interaction',
          body: String.raw`<table><tr><th>Method</th><th>Idea</th><th>Catch</th></tr><tr><td>Selection</td><td>tiny clip region, hit list</td><td>deprecated</td></tr><tr><td>Ray casting</td><td>ray through the mouse</td><td>extra CPU math</td></tr><tr><td>Bounding boxes</td><td>test click vs extents</td><td>approximate</td></tr><tr><td><b>Color</b></td><td>ID colors + <code>readPixels</code></td><td>extra render pass</td></tr></table>`,
          notes: 'There are four classic approaches. Selection shrinks the clipping region around the cursor and records which primitives survive into a hit list. It existed in old OpenGL and is deprecated now. Ray casting shoots a ray from the center of projection through the mouse position and finds the nearest intersection: natural for ray tracers, extra work for a pipeline. Bounding boxes test the click against each object\'s axis-aligned extent; it is fast, but a click in the empty corner of a box still counts as a hit. Picking with color costs one extra render pass, but it is exact to the pixel and uses only what WebGL already offers.' },
        { layout: 'diagram', title: 'The idea', topic: 'interaction',
          body: SVG.pick,
          notes: 'The idea in one picture. Render the scene a second time into a color buffer that is never displayed. In that pass, every object is drawn in its own unique flat color, which acts as its ID. When the user clicks, read the one pixel under the cursor from the hidden buffer. Here it is pure green, and the table says green is object two, the triangle. Then render the real scene as usual. The user never sees the strange flat colors.' },
        { layout: 'example', title: 'Reading the pixel', topic: 'interaction',
          body: String.raw`<p>Canvas 400 × 300; mouse at pixel (120, 50) from the top-left; IDs in red: $r = \text{id}/255$</p><ul><li class="step">readPixels counts from the <b>bottom</b>: row $300 - 1 - 50 = 249$</li><li class="step"><code>gl.readPixels(120, 249, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)</code></li><li class="step"><code>px = [2, 0, 0, 255]</code> → object 2; <code>[0, 0, 0, 255]</code> → nothing</li></ul>`,
          notes: [
            'Let us do the read with numbers. The canvas is four hundred by three hundred, the mouse is at pixel one twenty, fifty measured from the top left, and each object\'s id is stored in the red channel as id over two fifty five.',
            'Read pixels uses WebGL\'s convention, with rows counted from the bottom. Row fifty from the top is row three hundred minus one minus fifty, which is two forty nine, from the bottom.',
            'So we call read pixels at one twenty, two forty nine, for a one by one block, in RGBA unsigned bytes, into a four byte array.',
            'If it returns two, zero, zero, two fifty five, the red byte is two, so the user clicked object two. All zeros in red means the black background: nothing was picked.'
          ] },
        { layout: 'code', title: 'The pick pass', topic: 'interaction',
          body: String.raw`<pre class="code" data-lang="javascript">gl.bindFramebuffer(gl.FRAMEBUFFER, pickFB);
gl.clear(gl.COLOR_BUFFER_BIT);           // black = none
objects.forEach(function(obj, i) {
  gl.uniform4fv(colorLoc,
      flatten(vec4((i + 1) / 255, 0, 0, 1)));
  drawObject(obj);
});
gl.readPixels(x, canvas.height - 1 - y, 1, 1,
              gl.RGBA, gl.UNSIGNED_BYTE, px);
gl.bindFramebuffer(gl.FRAMEBUFFER, null);</pre><div class="box step">An off-screen framebuffer object (Chapter 7) is the hidden buffer</div>`,
          notes: [
            'Here is the pick pass. Bind the off-screen framebuffer, clear it to black, and draw every object with a uniform color whose red byte is its index plus one. Then read the pixel under the mouse, flipping y, and unbind the framebuffer so normal rendering goes back to the visible canvas.',
            'The hidden buffer is a framebuffer object with a texture or renderbuffer attached as its color attachment. Chapter 7 covers framebuffer objects in detail, and it is where the textbook finishes developing this method.'
          ] },
        { layout: 'tip', title: 'Pitfalls', topic: 'interaction',
          body: String.raw`<ul><li>Flat colors only: no lighting, blending, antialiasing</li><li>Depth test on, so the <b>front</b> object wins</li><li>Flip y for <code>readPixels</code></li><li><code>readPixels</code> is <b>slow</b>: once per click</li><li>Reserve black (0) for "nothing"</li></ul>`,
          notes: 'Pitfalls to avoid. Use flat colors only: lighting, blending or antialiasing would change the stored color and break the lookup. Keep the depth test on so that where objects overlap, the front one wins. Flip y, because read pixels counts from the bottom. Remember that read pixels is slow, since it pulls data back against the pipeline; call it once per click, not every frame. And reserve black, id zero, for the background, so that clicking empty space returns nothing.' }
      ] }
    ],

    audio: { title: 'Chapter 3 podcast: Interaction and Animation', script: [
      { speaker: 'A', text: 'Today we are on Chapter 3, interaction and animation. Up to now, every WebGL program we wrote drew one picture and stopped. This chapter is about making pictures move, and making them respond to the user.' },
      { speaker: 'B', text: 'So animation and interaction are two different things?' },
      { speaker: 'A', text: 'Related, but different. Animation means the picture changes over time even if nobody touches anything, like a square that keeps spinning. Interaction means the picture changes because the user did something, like clicking a button or dragging a slider. Most real programs do both.' },
      { speaker: 'B', text: 'Let us start with the spinning square then. If I wanted a square to rotate, my first idea would be to compute the new corners every frame in JavaScript and send them to the GPU.' },
      { speaker: 'A', text: 'It works, but think about the cost. Every frame you push the whole vertex array across the bus from the CPU to the GPU, and you do all the trigonometry on the CPU, one vertex after another. For four vertices, fine. For a model with a hundred thousand vertices, that becomes the bottleneck. The better way is to send the four corners once, and then each frame send just one number: the angle.' },
      { speaker: 'B', text: 'And the shader does the rotating.' },
      { speaker: 'A', text: 'Exactly. The vertex shader runs on every vertex in parallel. It takes the original corner and the angle, and computes x prime equals x times cosine theta minus y times sine theta, and y prime equals x times sine theta plus y times cosine theta. That is the standard two dimensional rotation.' },
      { speaker: 'B', text: 'What kind of variable is the angle in the shader? It is not an attribute, right, because it is not different per vertex.' },
      { speaker: 'A', text: 'Right, and that is a question the week four quiz asked almost word for word. The angle is the same for every vertex in the draw, and the application sets it, so it is a uniform. In the application you get its location once, with get uniform location, and then every frame you call uniform one f with that location and the new angle. One f means one floating point value. It is four bytes per frame instead of the whole model.' },
      { speaker: 'B', text: 'Where do the corners of the square come from?' },
      { speaker: 'A', text: 'Picture the unit circle. The point cosine theta, sine theta is always on it. Take four points a quarter turn apart and you get a square centered at the origin. At angle zero, the corners are zero one at the top, one zero on the right, zero minus one at the bottom, and minus one zero on the left. It looks like a diamond, and each side has length square root of two. We store them in the order top, left, right, bottom, so that a triangle strip draws the top triangle and then the bottom one.' },
      { speaker: 'B', text: 'OK. So then the render function adds a little to theta, sends it, draws, and calls itself again?' },
      { speaker: 'A', text: 'That is the trap. If render calls render directly, you see one frame at most, and then the page hangs, and eventually the stack overflows. To see why, you need to know how the display actually works.' },
      { speaker: 'B', text: 'Go on.' },
      { speaker: 'A', text: 'The monitor redraws itself from a buffer at a fixed rate, about sixty times a second. That refresh runs on its own clock and has nothing to do with your program. Meanwhile the browser is event driven. It takes an event, like the page finishing loading, runs your code until your code returns, and only then does it do other work, including showing what you drew. So a new frame only appears after your callback returns. A render function that calls itself never returns, so the browser never gets the chance to show anything.' },
      { speaker: 'B', text: 'So how do we keep drawing without calling ourselves?' },
      { speaker: 'A', text: 'We schedule the next call instead of making it. The best tool is request animation frame. At the end of render you write request animation frame, with render as the argument. That call does not run render. It just registers it, asking the browser to call render right before the next repaint, and then it returns immediately. So render finishes, the browser shows the frame, and at the next refresh it calls render again. On a sixty hertz display that is sixty smooth frames per second.' },
      { speaker: 'B', text: 'You said the browser shows the frame. Is that where double buffering comes in?' },
      { speaker: 'A', text: 'Yes. Imagine there was only one color buffer, used both for drawing and for display. Because the refresh is not synchronized with your drawing, the display might grab the buffer right after you cleared it, so you see a flash of blank screen, or with only half the square drawn. That is flicker. Double buffering uses two color buffers. The front buffer is the one being displayed. The back buffer is the one you draw into, out of sight. When you finish a frame, they swap: the back becomes the front and the old front becomes the new back.' },
      { speaker: 'B', text: 'And I have definitely seen a quiz question that mixed those up.' },
      { speaker: 'A', text: 'The week four quiz said the display reads from the back buffer while the application writes to the front buffer, then they swap. That is false. It is the other way round. The display reads the front, you draw into the back. And in WebGL you never call a swap function. WebGL requires double buffering, and the browser does the swap after your callback returns.' },
      { speaker: 'B', text: 'Does double buffering make things faster?' },
      { speaker: 'A', text: 'No, and that is a common misconception. If your scene takes fifty milliseconds to draw, you get about twenty frames per second either way. Double buffering only guarantees that every frame you see is complete. The textbook even says that with double buffering, ten to twenty frames per second can look fine.' },
      { speaker: 'B', text: 'What about timers? I have seen set interval and set timeout in the textbook code.' },
      { speaker: 'A', text: 'Set interval with render and sixteen milliseconds calls render over and over, roughly sixty times a second. Set timeout calls a function once after a delay. Both work, but neither knows when the display refreshes, so they drift: some refreshes get two renders, some get none, and you see stutter. Request animation frame is synchronized with the repaint, which is why it is smoother. You wrap the body of render in a set timeout with one hundred milliseconds, and inside it you call request animation frame and draw.' },
      { speaker: 'B', text: 'Why would you want that?' },
      { speaker: 'A', text: 'To slow the animation down. That was literally the quiz answer. Each frame now waits a hundred milliseconds, so you get around ten frames per second instead of sixty. And the week five quiz asked, in that same code, which function makes the browser display the data efficiently at its next refresh. The answer there is request animation frame, not set timeout.' },
      { speaker: 'B', text: 'Can you give me numbers for how fast the square spins?' },
      { speaker: 'A', text: 'Sure. Say theta increases by zero point one radians per frame. At sixty frames per second that is zero point one times sixty, six radians per second. A full turn is two pi, about six point two eight radians, so one rotation takes about one point zero five seconds. With the hundred millisecond timeout you get about ten frames per second, so one radian per second, and a full turn takes about six point three seconds. On a one hundred twenty hertz monitor the first version spins twice as fast, so serious code uses the elapsed time instead.' },
      { speaker: 'B', text: 'Let us switch to interaction. WebGL has functions for the mouse, right?' },
      { speaker: 'A', text: 'Actually, no. WebGL has no input functions at all. It only renders. The designers left input out on purpose so the renderer would be portable across window systems. In a browser, all input comes from ordinary HTML and JavaScript events. But before the code, the textbook gives us two ways to think about devices: physically, as hardware, and logically, by what they return to the program.' },
      { speaker: 'B', text: 'Start with physical.' },
      { speaker: 'A', text: 'The big distinction is relative versus absolute positioning. A mouse or a trackball measures motion. Sensors report how far it moved, and the system adds up those movements to place the cursor. If you lift the mouse and put it down somewhere else, the cursor does not move. That is relative positioning. A data tablet has a grid of wires under its surface and senses exactly where the stylus is. It reports location, so it is absolute. If you are tracing a drawing, absolute is what you want.' },
      { speaker: 'B', text: 'And joysticks?' },
      { speaker: 'A', text: 'A joystick reads how far it is tilted and treats that as a velocity. Leave it centered and nothing moves; push it farther and the cursor moves faster. One course-specific point: the week four quiz asked for the predecessor of touch screens, and the course key says data tablet, not light pen. A touch screen behaves like a tablet laid over the display.' },
      { speaker: 'B', text: 'Now logical devices.' },
      { speaker: 'A', text: 'A logical device is defined by what it gives the program, not by the hardware. The classic six are string, which returns characters, locator, which returns a position, pick, which returns an object identifier, choice, which returns one option from a set, like a menu, valuator, which returns a number in a range, like a slider, and stroke, which returns a sequence of positions. Here is the test of whether you really get it: is an on-screen keyboard, where you click letters with the mouse, a logical keyboard?' },
      { speaker: 'B', text: 'I would say yes, because it still returns characters.' },
      { speaker: 'A', text: 'Exactly right, and that was true on Exam 1. The physical device is a mouse, but logically it is a string device.' },
      { speaker: 'B', text: 'And input modes? Request, sample and event?' },
      { speaker: 'A', text: 'First two terms: measure and trigger. The measure is the data the device returns, a character or a position. The trigger is the action that says the data is ready, like pressing Enter or clicking. In request mode, the program asks one device for input and waits until it is triggered, like scanf in C. In sample mode, the program reads the current value right away, no trigger needed. In event mode, every trigger from any device puts an event into a queue, and callbacks handle the events one at a time.' },
      { speaker: 'B', text: 'Which one does the browser use?' },
      { speaker: 'A', text: 'Event mode. And it is the one that scales. Picture a flight simulator with a joystick, dials and dozens of switches, most of them idle most of the time. In request mode, which one would you wait on? You cannot know. In event mode, whatever the pilot touches just drops an event in the queue. So when Exam 1 said request mode scales up better with many mostly quiet devices, the answer was false.' },
      { speaker: 'B', text: 'OK, now the actual code. How do I hook up a button?' },
      { speaker: 'A', text: 'In the HTML you add a button element with an id. In JavaScript you find it with get element by id and assign a function to its onclick property. And here is the pattern for the whole chapter: the handler should only change state. For example it flips a boolean called direction. The render function reads direction every frame and adds either plus zero point one or minus zero point one to theta. Handlers change state; render draws the state.' },
      { speaker: 'B', text: 'And the very first handler we ever wrote was window onload equals init.' },
      { speaker: 'A', text: 'Right. Event type load, target the window, callback init. It makes init wait until the whole page, including the shader source, has loaded. Practice Exam 1 asked for exactly that target and callback. Menus are select elements with option entries, and in the click handler you read selected index. And keyboard handlers are attached to the window itself, so they need no id in the HTML.' },
      { speaker: 'B', text: 'There was a keyboard question on the week five quiz that tricked a lot of people.' },
      { speaker: 'A', text: 'The key code one. The code switched on event dot key code and had case one, with the character one in quotes. It never fires. Key code is a number, forty nine for the one key, and a switch compares with strict equality, so forty nine never equals the string one. You fix it by converting with string from char code, by comparing against forty nine, or by using event dot key, which already gives you the string. There is a similar trap with sliders: event dot target dot value is a string too. If you add it to theta, JavaScript glues text together instead of adding. Convert it with Number first.' },
      { speaker: 'B', text: 'Now the part I find hardest: turning a click into a position WebGL understands.' },
      { speaker: 'A', text: 'Let us do it slowly. The mouse event gives client X and client Y. Those are window coordinates: pixels, with the origin at the top left corner and y growing downward. WebGL clip coordinates put the origin at the center of the canvas, run from minus one to one in both directions, and y grows upward. So we change units, move the origin, and flip y.' },
      { speaker: 'B', text: 'Walk me through x first.' },
      { speaker: 'A', text: 'Divide the pixel x by the canvas width. That gives the fraction of the way across, from zero to one. Multiply by two, now zero to two. Subtract one, now minus one to one. So x equals minus one plus two times x w over w. For y, first flip it by measuring from the bottom: h minus y w. Then the same steps: y equals minus one plus two times h minus y w, all over h.' },
      { speaker: 'B', text: 'Give me an example with numbers.' },
      { speaker: 'A', text: 'A canvas six hundred wide and four hundred tall. The click is at one fifty, one hundred. For x: one fifty over six hundred is a quarter, times two is a half, minus one is minus zero point five. For y: four hundred minus one hundred is three hundred pixels from the bottom. Three hundred over four hundred is three quarters, times two is one point five, minus one is zero point five. So the click is at minus zero point five, zero point five, upper left. Which makes sense, because the click was a quarter of the way across and a quarter of the way down.' },
      { speaker: 'B', text: 'And if I forget the flip?' },
      { speaker: 'A', text: 'You get minus zero point five, minus zero point five, the lower left, a mirror image. That is the most common error. The other subtle point: client X and client Y are measured from the top left of the browser page, not the canvas. The textbook formula assumes the canvas sits in the very corner. On a real page, call get bounding client rect on the canvas, subtract its left and top, and divide by its displayed width and height. That also handles CSS scaling.' },
      { speaker: 'B', text: 'Once I have the point in clip coordinates, how does it get to the GPU?' },
      { speaker: 'A', text: 'With buffer sub data. In init you allocate a big buffer once: you call buffer data with a number instead of an array, say eight times max num vertices, which reserves that many bytes. Eight because a vec two of floats is two times four bytes. In the click handler you bind the buffer, call buffer sub data at byte offset eight times index, and increase index. Exam 1 asked what buffer sub data does, and the answer is that it adds or replaces part of an existing buffer on the GPU.' },
      { speaker: 'B', text: 'Quick check: if five points are stored, where does the sixth go?' },
      { speaker: 'A', text: 'It is vertex number five, counting from zero, so byte offset eight times five, forty. For a vec four color buffer it would be sixteen times five, eighty. The classic bug is passing five as the offset. Offsets are in bytes.' },
      { speaker: 'B', text: 'Last topic: picking.' },
      { speaker: 'A', text: 'Picking means figuring out which object the user clicked. It is hard because the pipeline only runs forward, and a pixel does not remember which triangle made it. The practical WebGL method is picking with color. In color picking you render the scene a second time into a hidden buffer, drawing each object in its own unique flat color. Then you read the one pixel under the mouse with read pixels and look up which object owns that color. The week five quiz showed exactly those two images, the normal scene and the flat colored one, and the answer was picking with color.' },
      { speaker: 'B', text: 'Anything to watch out for?' },
      { speaker: 'A', text: 'Three things. Use flat colors with no lighting or blending, or the colors will not match your table. Read pixels counts y from the bottom, so flip the mouse y. And read pixels is slow, because it pulls data back against the direction of the pipeline. Once per click is fine.' },
      { speaker: 'B', text: 'Can you sum up what to know for the exam?' },
      { speaker: 'A', text: 'Here is the list. The rotation angle is a uniform, sent with uniform one f. Request animation frame asks the browser to display at its next refresh and call render again; a set timeout around it slows the animation. Double buffering: display reads the front, program draws the back, then swap, and it prevents partial frames but does not speed anything up. Data tablet is absolute, mouse and trackball are relative. Logical devices are defined by what they return, so an on-screen keyboard is a logical keyboard, and event mode scales better than request mode. Window onload equals init: target window, callback init. Key code is a number. Client X and client Y are window coordinates; convert with x equals minus one plus two x over w, and y equals minus one plus two times h minus y over h. Buffer sub data updates part of a GPU buffer at a byte offset. And picking with color uses read pixels.' },
      { speaker: 'B', text: 'That is a lot, but it fits together better than I expected.' },
      { speaker: 'A', text: 'It does. Handlers change state, render draws state, and the browser shows each frame when you return. Keep that picture in mind and the details fall into place.' }
    ] }
  };
})();
