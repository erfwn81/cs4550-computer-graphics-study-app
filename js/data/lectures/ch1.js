/* CS4550 Computer Graphics Study Hub: Chapter 1 lecture, Graphics Systems and Models (Weeks 1-2). */
(function () {
  'use strict';

  /* ---------- small SVG helpers (palette classes only, so light and dark themes both work) ---------- */
  var FILL = { 'sv-line': 'sv-dot', 'sv-thin': 'sv-dot', 'sv-muted': 'sv-dot', 'sv-acc': 'sv-accf', 'sv-acc2': 'sv-acc2f', 'sv-x': 'sv-xf', 'sv-y': 'sv-yf', 'sv-z': 'sv-zf' };
  function r(n) { return Math.round(n * 10) / 10; }
  function arrow(x1, y1, x2, y2, cls) {
    cls = cls || 'sv-line';
    var a = Math.atan2(y2 - y1, x2 - x1), L = 16, W = 8;
    var bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a), px = -Math.sin(a) * W, py = Math.cos(a) * W;
    return '<line class="' + cls + '" x1="' + r(x1) + '" y1="' + r(y1) + '" x2="' + r(bx) + '" y2="' + r(by) + '"/>' +
      '<polygon class="' + FILL[cls] + '" points="' + r(x2) + ',' + r(y2) + ' ' + r(bx + px) + ',' + r(by + py) + ' ' + r(bx - px) + ',' + r(by - py) + '"/>';
  }
  function text(x, y, s, cls, anchor) { return '<text class="' + (cls || 'sv-label') + '" x="' + r(x) + '" y="' + r(y) + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function line(x1, y1, x2, y2, cls) { return '<line class="' + (cls || 'sv-line') + '" x1="' + r(x1) + '" y1="' + r(y1) + '" x2="' + r(x2) + '" y2="' + r(y2) + '"/>'; }
  function box(x, y, w, h, lines, cls, tcls) {
    var s = '<rect class="' + (cls || 'sv-soft') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12"/>';
    var lh = (tcls === 'sv-small') ? 26 : 32, y0 = y + h / 2 - (lines.length - 1) * lh / 2 + 9;
    lines.forEach(function (t, i) { s += text(x + w / 2, y0 + i * lh, t, tcls || 'sv-label'); });
    return s;
  }
  function svg(vb, inner, label) { return '<svg class="diagram" viewBox="' + vb + '" role="img" aria-label="' + label + '">' + inner + '</svg>'; }

  /* Graphics system block diagram */
  var SYS = svg('0 0 1000 330',
    box(10, 40, 170, 90, ['Input', 'devices']) + box(210, 40, 170, 90, ['CPU']) + box(410, 40, 170, 90, ['GPU'], 'sv-soft2') +
    box(610, 40, 170, 90, ['Frame-', 'buffer']) + box(810, 40, 180, 90, ['Output', 'device']) +
    arrow(180, 85, 210, 85) + arrow(380, 85, 410, 85) + arrow(580, 85, 610, 85) + arrow(780, 85, 810, 85) +
    box(260, 220, 270, 80, ['Memory'], 'sv-grid') + arrow(295, 220, 295, 130) + arrow(295, 130, 295, 220) + arrow(495, 220, 495, 130) + arrow(495, 130, 495, 220) +
    text(700, 260, 'framebuffer: pixels the', 'sv-small') + text(700, 288, 'display reads every refresh', 'sv-small'),
    'Block diagram: input devices, CPU, GPU, framebuffer, output device, with memory shared by CPU and GPU');

  /* Raster grid with a rasterized triangle: cells whose centers lie inside the triangle are filled */
  function rasterSVG() {
    var C = 36, cols = 16, rows = 10, ox = 20, oy = 20, s = '';
    var P = [[1.3, 8.7], [14.6, 6.6], [6.2, 0.9]];
    function side(ax, ay, bx, by, px, py) { return (bx - ax) * (py - ay) - (by - ay) * (px - ax); }
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var cx = i + 0.5, cy = j + 0.5;
      var d1 = side(P[0][0], P[0][1], P[1][0], P[1][1], cx, cy), d2 = side(P[1][0], P[1][1], P[2][0], P[2][1], cx, cy), d3 = side(P[2][0], P[2][1], P[0][0], P[0][1], cx, cy);
      var inside = (d1 >= 0 && d2 >= 0 && d3 >= 0) || (d1 <= 0 && d2 <= 0 && d3 <= 0);
      if (inside) s += '<rect class="sv-soft" x="' + (ox + i * C) + '" y="' + (oy + j * C) + '" width="' + C + '" height="' + C + '"/>';
    }
    for (var k = 0; k <= cols; k++) s += line(ox + k * C, oy, ox + k * C, oy + rows * C, 'sv-grid');
    for (var m = 0; m <= rows; m++) s += line(ox, oy + m * C, ox + cols * C, oy + m * C, 'sv-grid');
    var pts = P.map(function (p) { return r(ox + p[0] * C) + ',' + r(oy + p[1] * C); }).join(' ');
    s += '<polygon class="sv-acc2" points="' + pts + '"/>';
    P.forEach(function (p) { s += '<circle class="sv-acc2f" cx="' + r(ox + p[0] * C) + '" cy="' + r(oy + p[1] * C) + '" r="7"/>'; });
    s += text(ox + cols * C + 20, oy + 60, 'continuous triangle', 'sv-small', 'start') + text(ox + cols * C + 20, oy + 88, '(3 vertices)', 'sv-small', 'start');
    s += '<rect class="sv-soft" x="' + (ox + cols * C + 20) + '" y="' + (oy + 150) + '" width="30" height="30"/>' + text(ox + cols * C + 62, oy + 174, 'pixel covered', 'sv-small', 'start');
    s += text(ox + cols * C + 20, oy + 230, 'each cell = one pixel', 'sv-small', 'start') + text(ox + cols * C + 20, oy + 258, 'of the framebuffer', 'sv-small', 'start');
    return svg('0 0 860 400', s, 'A triangle drawn over a pixel grid; the pixels whose centers lie inside the triangle are shaded');
  }
  var RASTER = rasterSVG();

  /* Raster scan versus vector (random-scan) beam path */
  function scanSVG() {
    var s = text(230, 34, 'Raster scan', 'sv-label') + text(730, 34, 'Vector (random scan)', 'sv-label');
    s += '<rect class="sv-grid" x="40" y="60" width="380" height="300"/><rect class="sv-grid" x="540" y="60" width="380" height="300"/>';
    for (var i = 0; i < 8; i++) {
      var y = 85 + i * 36;
      s += arrow(60, y, 400, y, 'sv-acc');
      if (i < 7) s += line(400, y, 60, y + 36, 'sv-muted');
    }
    s += text(230, 395, 'every row, top to bottom, each refresh', 'sv-small');
    s += line(600, 120, 640, 320, 'sv-muted') + arrow(640, 320, 860, 320, 'sv-acc') + arrow(860, 320, 750, 110, 'sv-acc') + arrow(750, 110, 640, 320, 'sv-acc');
    s += '<circle class="sv-dot" cx="600" cy="120" r="7"/>' + text(612, 108, 'beam off', 'sv-small', 'start');
    s += text(730, 395, 'beam traces the lines themselves', 'sv-small');
    return svg('0 0 960 410', s, 'Left: a raster display sweeps every scan line; right: a vector display moves the beam along the edges of a triangle');
  }
  var SCAN = scanSVG();

  /* Interlaced refresh */
  function interlaceSVG() {
    var s = '';
    for (var i = 0; i < 10; i++) {
      var y = 60 + i * 26, odd = (i % 2 === 0);
      s += line(60, y, 420, y, odd ? 'sv-acc' : 'sv-acc2');
      s += text(40, y + 8, String(i + 1), 'sv-small', 'end');
    }
    s += line(470, 90, 510, 90, 'sv-acc') + text(525, 98, 'field 1: rows 1, 3, 5, ... (1/60 s)', 'sv-small', 'start');
    s += line(470, 160, 510, 160, 'sv-acc2') + text(525, 168, 'field 2: rows 2, 4, 6, ... (1/60 s)', 'sv-small', 'start');
    s += text(470, 240, 'full frame = 2 fields = 1/30 s', 'sv-small', 'start');
    return svg('0 0 960 330', s, 'Interlaced display: odd rows are drawn in one field, even rows in the next');
  }
  var INTERLACE = interlaceSVG();

  /* Additive and subtractive color circles */
  function colorSVG() {
    function trio(bx, c1, c2, c3, l, title) {
      var t = text(bx, 34, title, 'sv-label');
      t += '<circle class="' + c1 + '" cx="' + (bx - 65) + '" cy="170" r="110"/><circle class="' + c2 + '" cx="' + (bx + 65) + '" cy="170" r="110"/><circle class="' + c3 + '" cx="' + bx + '" cy="282" r="110"/>';
      t += text(bx - 118, 150, l[0], 'sv-big') + text(bx + 118, 150, l[1], 'sv-big') + text(bx, 345, l[2], 'sv-big');
      t += text(bx, 128, l[3], 'sv-label') + text(bx - 58, 254, l[4], 'sv-label') + text(bx + 58, 254, l[5], 'sv-label') + text(bx, 215, l[6], 'sv-label');
      return t;
    }
    return svg('0 0 1000 410', trio(250, 'sv-x', 'sv-y', 'sv-z', ['R', 'G', 'B', 'Y', 'M', 'C', 'W'], 'Additive (light): RGB') +
      trio(750, 'sv-line', 'sv-acc', 'sv-acc2', ['C', 'M', 'Y', 'B', 'G', 'R', 'K'], 'Subtractive (ink): CMY'),
      'Additive mixing: red plus green gives yellow, all three give white. Subtractive mixing: cyan plus magenta gives blue, all three give black');
  }
  var COLOR = colorSVG();

  /* Pinhole camera side view: similar triangles. Pinhole at (500,200); 1 unit = 1 px; d = 200, object at z = 400, y = 150 */
  function pinholeSVG() {
    var cx = 500, cy = 200, s = '';
    s += line(300, 60, 500, 60, 'sv-thin') + line(300, 340, 500, 340, 'sv-thin') + line(300, 60, 300, 340, 'sv-line') + line(500, 60, 500, 188, 'sv-thin') + line(500, 212, 500, 340, 'sv-thin');
    s += arrow(160, cy, 960, cy, 'sv-z') + text(950, cy + 34, 'z', 'sv-label');
    s += '<polygon class="sv-soft" points="500,200 900,200 900,50"/><polygon class="sv-soft2" points="500,200 300,200 300,275"/>';
    s += line(900, 50, 300, 275, 'sv-acc');
    s += '<circle class="sv-dot" cx="900" cy="50" r="8"/><circle class="sv-acc2f" cx="300" cy="275" r="8"/><circle class="sv-dot" cx="500" cy="200" r="6"/>';
    s += text(900, 36, '(y, z)', 'sv-label') + text(285, 300, 'y<tspan dy="8" font-size="20">p</tspan>', 'sv-label', 'end');
    s += text(915, 130, 'y', 'sv-label', 'start') + text(700, 230, 'z', 'sv-label');
    s += text(400, 230, 'd', 'sv-label') + text(500, 375, 'pinhole (origin)', 'sv-small') + text(300, 375, 'film plane z = -d', 'sv-small');
    return svg('0 0 1000 390', s, 'Side view of a pinhole camera: a ray from a point at height y and depth z passes through the pinhole and lands on the film at height y_p, forming two similar triangles');
  }
  var PINHOLE = pinholeSVG();

  /* Field of view: film height h = 200 at distance d = 200 behind the pinhole */
  function fovSVG() {
    var s = '';
    s += line(300, 100, 300, 300, 'sv-line') + text(280, 275, 'h', 'sv-big', 'end');
    s += line(300, 100, 900, 400, 'sv-acc') + line(300, 300, 900, 0, 'sv-acc');
    s += arrow(160, 200, 960, 200, 'sv-z');
    s += '<circle class="sv-dot" cx="500" cy="200" r="6"/>';
    s += line(300, 330, 500, 330, 'sv-thin') + line(300, 320, 300, 340, 'sv-thin') + line(500, 320, 500, 340, 'sv-thin') + text(400, 365, 'd', 'sv-label');
    s += '<path class="sv-acc2" d="M 589.4 155.3 A 100 100 0 0 1 589.4 244.7"/>' + text(612, 188, '&#952;', 'sv-big', 'start');
    s += text(320, 90, 'top of film', 'sv-small', 'start') + text(960, 150, 'edge rays', 'sv-small', 'end');
    return svg('0 0 1000 400', s, 'Field of view: rays from the two edges of the film through the pinhole bound the visible region; the angle between them is theta');
  }
  var FOV = fovSVG();

  /* Synthetic camera: COP, projection plane in front, clipping window, frustum */
  function synthSVG() {
    var cy = 270, s = '';
    s += '<polygon class="sv-soft" points="150,' + cy + ' 950,' + (cy - 240) + ' 950,' + (cy + 240) + '"/>';
    s += line(450, cy - 150, 450, cy + 150, 'sv-thin') + line(450, cy - 90, 450, cy + 90, 'sv-acc2');
    s += line(850, cy, 850, cy - 130, 'sv-line') + '<polygon class="sv-dot" points="850,' + (cy - 145) + ' 838,' + (cy - 120) + ' 862,' + (cy - 120) + '"/>';
    s += line(850, cy - 130, 150, cy, 'sv-acc');
    s += '<circle class="sv-acc2f" cx="450" cy="' + r(cy - 55.7) + '" r="8"/><circle class="sv-dot" cx="150" cy="' + cy + '" r="9"/>';
    s += text(150, cy + 45, 'COP', 'sv-label') + text(450, cy + 185, 'projection plane', 'sv-small') + text(470, cy + 60, 'clipping', 'sv-small', 'start') + text(470, cy + 86, 'window', 'sv-small', 'start');
    s += text(870, cy - 60, 'object', 'sv-small', 'start') + text(640, cy - 40, 'projector', 'sv-small');
    s += '<circle class="sv-muted" cx="700" cy="' + (cy - 222) + '" r="22"/>' + text(668, cy - 215, 'outside: clipped', 'sv-small', 'end');
    return svg('0 0 1000 540', s, 'Synthetic camera: projectors from object points run to the center of projection; the image is where they cross the projection plane, inside the clipping window');
  }
  var SYNTH = synthSVG();

  /* Graphics pipeline block diagram */
  function pipeSVG() {
    var xs = [10, 208, 406, 604, 802, 1000], w = 170, s = '';
    var labels = [['Vertices'], ['Vertex', 'processor'], ['Clipper +', 'primitive', 'assembler'], ['Rasterizer'], ['Fragment', 'processor'], ['Frame-', 'buffer']];
    var caps = ['input data', 'transform, color', 'assemble, clip', 'make fragments', 'final color, depth', 'pixels'];
    var cls = ['sv-grid', 'sv-soft2', 'sv-soft', 'sv-soft', 'sv-soft2', 'sv-grid'];
    xs.forEach(function (x, i) {
      s += box(x, 60, w, 120, labels[i], cls[i], 'sv-small') + text(x + w / 2, 215, caps[i], 'sv-small');
      if (i < 5) s += arrow(x + w, 120, xs[i + 1], 120);
    });
    s += '<rect class="sv-soft2" x="10" y="12" width="26" height="22" rx="4"/>' + text(46, 31, 'programmable (shaders)', 'sv-small', 'start');
    s += '<rect class="sv-soft" x="340" y="12" width="26" height="22" rx="4"/>' + text(376, 31, 'fixed function', 'sv-small', 'start');
    return svg('0 0 1180 235', s, 'Graphics pipeline: vertices, vertex processor, clipper and primitive assembler, rasterizer, fragment processor, framebuffer');
  }
  var PIPE = pipeSVG();

  /* Arithmetic pipeline a + b*c */
  var ARITH = svg('0 0 1000 250',
    text(60, 98, 'b', 'sv-big') + text(60, 168, 'c', 'sv-big') + arrow(85, 88, 200, 110) + arrow(85, 158, 200, 140) +
    box(200, 70, 160, 110, ['&#215;'], 'sv-soft', 'sv-big') + arrow(360, 125, 520, 125) + text(440, 110, 'b&#183;c', 'sv-small') +
    box(520, 70, 160, 110, ['+'], 'sv-soft', 'sv-big') + text(600, 238, 'a', 'sv-big') + arrow(600, 215, 600, 180) +
    arrow(680, 125, 800, 125) + text(810, 135, 'a + b&#183;c', 'sv-label', 'start') +
    text(280, 40, 'stage 1', 'sv-small') + text(600, 40, 'stage 2', 'sv-small'),
    'Arithmetic pipeline: a multiplier computes b times c and passes it to an adder that adds a');

  window.LECTURES = window.LECTURES || [];
  window.LECTURES.push({
    id: 'ch1', num: 1, title: 'Graphics Systems and Models', weeks: 'Weeks 1-2', exam: 'midterm',
    topics: ['intro', 'pipeline', 'shaders'],
    summary: 'What a graphics system is made of, how displays and the framebuffer work, how cameras and eyes form images, and why the synthetic-camera model leads to the GPU pipeline.',
    objectives: [
      'Name the six parts of a graphics system and explain what the framebuffer, resolution and bit depth mean.',
      'Compute framebuffer memory, number of representable colors and pixel read rates for a display.',
      'Compare raster and vector displays, interlaced and noninterlaced refresh, CRTs and flat panels.',
      'Explain additive (RGB) and subtractive (CMY) color and why three primaries are enough for human vision.',
      'Derive the pinhole-camera projection equations and the field-of-view formula with similar triangles.',
      'Describe the synthetic-camera model: center of projection, projection plane and clipping window.',
      'List the four pipeline stages in order, say what each one does, and identify which stages are programmable.',
      'Contrast pipeline (local) rendering with ray tracing and other global methods.',
    ],
    prereqs: [],
    intro: String.raw`<p>Every image on your phone, laptop or game console was produced by the same basic machine: a program describes some geometry, a processor turns that geometry into colored dots, and a display shows the dots many times per second. This first chapter gives you the big picture of that machine before you write any WebGL code.</p>
<p>The chapter has three threads. The first is <b>hardware</b>: what a graphics system contains, how the <b>framebuffer</b> stores an image as a grid of pixels, and how displays such as CRTs and flat panels show it. The second is <b>image formation</b>: how light, objects and a viewer produce a picture, how a <b>pinhole camera</b> and the human eye work, and how the <b>synthetic-camera model</b> copies a real camera inside the computer. The third is <b>architecture</b>: how the synthetic camera turns naturally into a <b>pipeline</b> of stages (vertex processing, clipping and primitive assembly, rasterization, fragment processing) that a GPU can run in parallel on millions of vertices and pixels.</p>
<p>Why care? Almost everything later in the course plugs into this picture. Transformations (Chapter 4) live in the vertex stage. Viewing and projection (Chapter 5) are the synthetic camera made precise. Lighting, shading and texture (Chapters 6-7) happen in the vertex and fragment stages. If you can draw the pipeline from memory and say what flows between the boxes, the rest of the course has a place to hang.</p>`,
    sections: [
      {
        id: 'applications', title: 'What computer graphics is used for', topic: 'intro',
        html: String.raw`<p><b>Computer graphics</b> covers every part of producing pictures with a computer. The textbook groups its applications into four broad areas. Many real programs mix several of them.</p>
<ul>
<li><b>Display of information.</b> Maps and geographic information systems, statistical plots, scientific visualization of simulations (fluid flow, molecules), and medical imaging. CT, MRI, ultrasound and PET scanners collect 3D data; graphics turns those numbers into pictures a doctor can read, for example showing skin as transparent and bone as opaque (volume rendering).</li>
<li><b>Design.</b> Computer-aided design (CAD) for buildings, mechanical parts and VLSI chips. Design is iterative: propose, test, revise. Interactive graphics, starting with Ivan Sutherland's Sketchpad in the early 1960s, made that loop fast.</li>
<li><b>Simulation and animation.</b> Flight simulators (safer and cheaper pilot training), games, animated films, visual effects and virtual reality, where a headset shows a separate image to each eye and tracks the user's head.</li>
<li><b>User interfaces.</b> Windows, icons, menus and a pointer, and today the touch interfaces on phones and tablets.</li>
</ul>
<h3>Games versus movies: two different goals</h3>
<p>A game is <b>real time</b>. It must produce a new frame every 1/60 s or so while the player acts, so it cannot wait for any single frame. In games, <b>reducing computation time is the primary goal</b>, and realism is traded away when necessary. A movie is <b>pre-computed</b>. Its frames (at least 24 per second of film) are rendered offline, often on a <b>render farm</b>, a cluster of computers, and a single frame may take hours. In movies, <b>realism and detail come first</b> and computation time is secondary.</p>
<div class="callout warn">The course quizzes test exactly this contrast. "In video games, reducing computation time is not the primary goal" is <b>false</b>. "In movies, reducing computation time is not the primary goal, realism is" is <b>true</b>.</div>
<h3>What made modern graphics possible</h3>
<p>Three kinds of progress work together: <b>hardware</b> (faster CPUs and GPUs, cheap memory), <b>software and algorithms</b> (parallel and distributed computing, better rendering methods) and <b>new input devices</b> (multitouch screens, data gloves, motion trackers). Note the roles of companies: GPU makers such as NVIDIA build hardware, while special-effects and animation studios run the large render farms.</p>`,
      },
      {
        id: 'graphics-system', title: 'A graphics system: from CPU to pixels', topic: 'intro',
        html: String.raw`<p>A graphics system is an ordinary computer whose parts are specialized for making images. The textbook names six elements: <b>input devices</b>, the <b>CPU</b>, the <b>GPU</b>, <b>memory</b>, the <b>framebuffer</b> and <b>output devices</b>. On a phone or a laptop with integrated graphics, the CPU and GPU may share one chip and one memory, but the model still describes how the software is organized.</p>` + SYS + String.raw`
<h3>Pixels and the framebuffer</h3>
<p>Almost every modern system is <b>raster based</b>. The image is a rectangular array, the <b>raster</b>, of <b>picture elements</b> or <b>pixels</b>. Each pixel is a tiny area of the image with one color. The pixels are stored in a block of memory called the <b>framebuffer</b>, which is <i>the area of memory whose contents are ready to be displayed</i>. The display hardware reads the framebuffer over and over and lights up the screen accordingly.</p>
<p>Two numbers describe a framebuffer:</p>
<ul>
<li><b>Resolution</b>: how many pixels it has, for example 1920 &times; 1080. Resolution determines how much <b>detail</b> you can see.</li>
<li><b>Depth</b> (also called <b>precision</b>): how many bits are stored per pixel. Depth determines how many <b>colors</b> can be shown. With $k$ bits per pixel there are $2^k$ possible values: 1 bit gives 2 colors (black and white), 8 bits give 256, and 24 bits (8 each for red, green and blue) give $2^{24} = 16{,}777{,}216$, the familiar "16.7 million colors". High dynamic range (HDR) systems use 12 or more bits per component, often in floating point.</li>
</ul>
<p>In a 3D system the framebuffer actually holds several buffers of the same size: one or more <b>color buffers</b> (what you see) plus a <b>depth buffer</b> used to decide which surface is in front, and possibly others. When people say "framebuffer" casually they usually mean the color buffer.</p>
<h3>Rasterization</h3>
<p>An application does not describe pictures pixel by pixel. It describes <b>geometry</b>: a triangle is three vertices, a line segment is two. Somebody must decide which pixels best represent that geometry and what color each should get. That conversion of geometric entities to pixel colors and locations in the framebuffer is called <b>rasterization</b> or <b>scan conversion</b>.</p>` + RASTER + String.raw`
<p>In the picture, the exact triangle (orange outline) is continuous, but the screen can only light whole cells. The rasterizer colors the cells whose centers fall inside the triangle. The staircase you see along the edges is <b>aliasing</b>, a direct consequence of the discrete grid; antialiasing methods soften it later in the course.</p>
<h3>CPU and GPU</h3>
<p>In early systems a single CPU did both normal computing and rasterization, and the framebuffer was ordinary memory. Today almost every system has a <b>graphics processing unit (GPU)</b>, either on a separate card (with the framebuffer in its own memory) or integrated with the CPU. GPUs are highly parallel: they contain hundreds to thousands of small programmable processing units, because graphics applies the <i>same</i> operations to huge numbers of vertices and pixels. That parallelism is why GPUs are also used for general-purpose computing (GPGPU, machine learning).</p>
<div class="callout warn">"GPUs are always faster than CPUs" is <b>false</b>. A GPU wins on massively parallel, uniform work. A CPU is faster for serial, branch-heavy tasks. Likewise, "CPUs are single core" is false: modern CPUs have many cores, and GPUs have far more than 128.</div>
<p>In a WebGL program the division of labor is clear: the <b>JavaScript application runs on the CPU</b>, the <b>shaders run on the GPU</b>, and the application's job is to send data (vertices, colors, matrices, images) <b>to the GPU</b>, which then does the rendering.</p>`,
      },
      {
        id: 'framebuffer-math', title: 'Framebuffer arithmetic and double buffering', topic: 'intro',
        html: String.raw`<p>Because the framebuffer is just memory, you can reason about it with simple arithmetic. These calculations show up in homework, in exam reasoning and in real engineering decisions.</p>
<h3>Memory size</h3>
<p>Memory needed for one buffer is pixels times bits per pixel:</p>
$$\text{bytes} = \frac{W \times H \times k}{8}$$
<p>A 1920 &times; 1080 color buffer has $2{,}073{,}600$ pixels. At 24 bits (3 bytes) per pixel it needs $6{,}220{,}800$ bytes, about 6.2 MB (5.9 MiB if you use powers of two). A real 3D application typically has two color buffers of 32 bits each (RGBA) plus a 32-bit depth/stencil buffer, so roughly three times $1920\times1080\times4$, about 24.9 MB.</p>
<h3>How fast the memory must be</h3>
<p>The display reads every pixel once per refresh. At 60 Hz, a noninterlaced 1920 &times; 1080 display must read $1920 \times 1080 \times 60 = 124{,}416{,}000$ pixels each second, so each pixel gets about $1/124{,}416{,}000\ \text{s} \approx 8\ \text{ns}$. At 3 bytes per pixel that is about 373 MB/s just to keep the picture on the screen, before any drawing happens.</p>
<h3>Why two color buffers: double buffering</h3>
<p>Displaying the framebuffer is decoupled from producing its contents. If the program drew directly into the buffer the display is reading, the viewer would sometimes see a half-drawn frame: flicker, tearing and partial images. The fix is <b>double buffering</b>: the program draws into a hidden <b>back buffer</b> while the display shows the <b>front buffer</b>; when the frame is complete the two are swapped. In WebGL the browser does this for you and refreshes the canvas at about 60 frames per second.</p>
<div class="callout">Remember the pairing from the Week 2 quiz: problems between generating new framebuffer contents and displaying the current ones are avoided by <b>double buffering</b>, which relies on <b>two framebuffers</b> (color buffers).</div>
<p>One more fact the course tests: WebGL does not give your JavaScript direct pixel-by-pixel write access to the displayed framebuffer. It reaches the framebuffer indirectly, <b>through texture maps</b> (render to a texture, then use that texture), a technique covered in Chapter 7.</p>`,
      },
      {
        id: 'output-devices', title: 'Output devices: CRTs, raster and vector, flat panels', topic: 'intro',
        html: String.raw`<h3>The cathode-ray tube</h3>
<p>For decades the standard display was the <b>cathode-ray tube (CRT)</b>. An electron gun fires a beam at a screen coated with <b>phosphor</b>; where the beam hits, the phosphor glows. Two pairs of deflection plates (or coils) steer the beam in x and y, driven by voltages that digital-to-analog converters produce from the computer's output.</p>
<p>There are two ways to drive the beam:</p>` + SCAN + String.raw`
<ul>
<li><b>Vector</b> (also called <b>random-scan</b> or <b>calligraphic</b>) displays move the beam directly from any point to any other, tracing line segments. With the beam turned off it can jump without drawing. Early graphics systems worked this way; they drew sharp lines but could not fill areas easily.</li>
<li><b>Raster</b> displays sweep the beam across every row (<b>scan line</b>) from top to bottom, setting the intensity of each pixel from the framebuffer. Filling areas is free, since every pixel is visited anyway. Cheap memory made raster displays universal.</li>
</ul>
<h3>Refresh rate</h3>
<p>Phosphor glows for only a few milliseconds after it is hit, so the image must be redrawn, or <b>refreshed</b>, continuously. If the <b>refresh rate</b> is too low, the eye sees flicker. Older systems tied the rate to the power line (60 Hz in the United States, 50 Hz in much of the world); later CRTs ran at up to about 85 Hz.</p>
<h3>Interlaced versus noninterlaced</h3>` + INTERLACE + String.raw`
<p>A <b>noninterlaced</b> (progressive) display redraws every scan line, in order, on every refresh. An <b>interlaced</b> display redraws the odd rows on one pass (a <i>field</i>) and the even rows on the next. Broadcast television used interlacing: at 60 Hz the whole screen is redrawn only <b>30 times per second</b>, yet the eye is fooled into seeing 60 Hz because every region of the screen is touched every 1/60 s. Viewers close to the screen can tell the difference. Noninterlaced displays must process pixels twice as fast for the same nominal rate, which is why interlacing was attractive when hardware was slow.</p>
<h3>Color CRTs</h3>
<p>A color CRT has three kinds of phosphor dots (red, green and blue), usually grouped in small triangles called <b>triads</b>, and three electron guns. A metal sheet with tiny holes, the <b>shadow mask</b>, sits just behind the screen so that each beam can only reach phosphors of its own color.</p>
<h3>Flat-panel displays</h3>
<p>Modern <b>LCD</b>, <b>LED</b> and <b>plasma</b> panels are all inherently raster devices and share one structure: two outer plates carry parallel wires, horizontal on one and vertical on the other, and a middle layer holds the light elements. Applying signals to one horizontal and one vertical wire creates a field strong enough to control the single element at their crossing. What differs is the middle layer:</p>
<table>
<tr><th>Panel</th><th>What the grid controls</th></tr>
<tr><td>LED</td><td>light-emitting diodes switched on and off</td></tr>
<tr><td>LCD</td><td>the polarization of liquid crystals, which lets backlight through or blocks it</td></tr>
<tr><td>Plasma</td><td>gas between the plates, energized into a glowing plasma</td></tr>
</table>
<div class="callout">So a picture of "two perpendicular wire grids around a layer of light elements" represents <b>three</b> technologies (plasma, LCD, LED), but <b>not</b> a color CRT, which uses electron guns and a shadow mask (Week 2 quiz).</div>`,
      },
      {
        id: 'images-light', title: 'Images: objects, viewers and light', topic: 'intro',
        html: String.raw`<p>Computer-generated images are <b>synthetic</b>: the objects in them do not exist physically. The textbook's central argument is that the best way to make synthetic images is to imitate how <b>physical</b> images are formed by cameras and eyes. So before writing code, we study image formation.</p>
<h3>Objects and viewers</h3>
<p>Every image needs two things: an <b>object</b> and a <b>viewer</b>. The object exists in space independently of anyone looking at it. In graphics we build objects from geometric <b>primitives</b> (points, line segments, polygons) defined by <b>vertices</b>, locations in space. A line needs two vertices, a polygon an ordered list of vertices.</p>
<p>The viewer (an eye, a camera) is what actually <b>forms the image</b>. Three people looking at the same building see three different pictures, because each stands somewhere else. Both object and viewer live in 3D, but the image they produce together is <b>2D</b>, a pattern on the film or retina. Combining a description of objects with a description of the viewer to get a 2D image is the essence of image formation.</p>
<h3>Light</h3>
<p>Without light, nothing is visible. Light is electromagnetic radiation; the <b>visible spectrum</b> runs from about 350 to 780 nm in wavelength. Around 450 nm we see blue, around 520 nm green, around 650 nm red. Wavelength and frequency are related by $f\lambda = c$.</p>
<p>Graphics rarely needs the wave nature of light. Instead it uses <b>geometric optics</b>: light sources emit energy that travels in <b>straight lines</b> (rays) from sources to the surfaces it hits. The simplest source is an ideal <b>point source</b>, which emits equally in all directions from one location. More complex sources, such as a bulb with a shade, can be approximated by several point sources.</p>
<h3>Following rays: a physical imaging model</h3>
<p>Picture a point source in a room with a camera. Rays leave the source in every direction. Some go straight into the camera lens. Most fly off and never reach the camera. Others hit objects and then reflect (a mirror sends a ray off in one direction, a matte wall scatters it everywhere) or pass through transparent objects. Only the rays that eventually enter the lens contribute to the picture.</p>
<p><b>Ray tracing</b> and <b>photon mapping</b> build images by simulating this, usually by tracing rays backward from the eye. <b>Radiosity</b> uses energy conservation between surfaces that scatter light equally in all directions. These <b>global</b> methods can be very realistic (reflections, shadows, light bouncing between surfaces), but they are expensive, and in the textbook's framing they are not the route to real-time graphics. We return to them at the end of this lecture as a contrast with the pipeline.</p>`,
      },
      {
        id: 'color-vision', title: 'Color and the human visual system', topic: 'intro',
        html: String.raw`<h3>The eye as an imaging system</h3>
<p>The eye has the same parts as a camera. Light enters through the <b>cornea</b> (a transparent protective layer) and the <b>lens</b>; the <b>iris</b> opens and closes to control how much light gets in, like a camera's aperture. The lens forms an image on the <b>retina</b> at the back of the eye, which is covered with light sensors called <b>rods</b> and <b>cones</b>.</p>
<ul>
<li><b>Rods</b> work in dim light (night vision) and do not distinguish color.</li>
<li><b>Cones</b> give color vision. There are <b>three types</b>, each most sensitive to a different range of wavelengths (roughly long, medium and short: reddish, greenish, bluish).</li>
</ul>
<p>The sizes of the rods and cones, together with the optics, determine our <b>visual acuity</b> (resolution): how close two points can be and still be seen as two. After the retina, the optic nerve and the brain's <b>visual cortex</b> do sophisticated processing such as object recognition.</p>
<h3>Brightness is not intensity</h3>
<p><b>Intensity</b> is a physical measure of energy. <b>Brightness</b> is how intense the light seems to us. The cones do not respond equally to all wavelengths: we are most sensitive to green and less to red and blue, so a green light and a red light of the same energy look different in brightness.</p>
<h3>Why three primaries are enough (tristimulus theory)</h3>
<p>Because our color perception comes from just <b>three</b> cone responses, two lights with completely different spectra look identical if they excite the three cone types equally. This is the basis of <b>tristimulus</b> (three-color) theory: instead of reproducing every wavelength, a display only needs to mix three well-chosen <b>primaries</b> to match almost any color we can perceive. That is why framebuffers store three numbers per pixel.</p>
<h3>Additive and subtractive color</h3>` + COLOR + String.raw`
<p><b>Additive</b> color is used by devices that <b>emit</b> light: monitors, phones, projectors. Start from black and add red, green and blue light. Red + green = yellow, green + blue = cyan, red + blue = magenta, and all three at full strength = white. A pixel value such as $(1, 0.5, 0)$ means full red, half green, no blue: an orange.</p>
<p><b>Subtractive</b> color is used where light is <b>reflected</b> from a surface, such as ink on paper in printing. Start from white paper and add inks that absorb light. The primaries are the complements of RGB: <b>cyan</b> absorbs red, <b>magenta</b> absorbs green, <b>yellow</b> absorbs blue. Cyan + magenta leaves only blue, and all three ideally give black (printers add a separate black ink, K, so the system is called CMYK). In terms of components, $C = 1 - R$, $M = 1 - G$, $Y = 1 - B$.</p>`,
      },
      {
        id: 'pinhole', title: 'The pinhole camera: projection and field of view', topic: 'intro',
        html: String.raw`<p>The <b>pinhole camera</b> is the simplest imaging system and the mathematical model behind all of graphics viewing. It is a closed box with a tiny hole in the center of one side and film on the opposite inside wall. The hole is so small that from each point in the scene only <b>one ray</b> gets through, so each scene point lands on exactly one film point.</p>
<h3>Setting up coordinates</h3>
<p>Put the pinhole at the origin and point the camera along the z-axis. The film is a plane a distance $d$ behind the hole, at $z = -d$. A point of the scene is at $(x, y, z)$ in front of the camera. Where does its image land?</p>` + PINHOLE + String.raw`
<h3>Similar triangles</h3>
<p>Look at the side view (the y-z plane). The ray from the point to the pinhole makes a right triangle with legs $y$ (height) and $z$ (depth). After the hole, the same ray continues to the film, making a second right triangle with legs $y_p$ and $d$. The two triangles have the same angles (vertical angles at the pinhole, right angles at the axis), so they are <b>similar</b>, and their sides are proportional:</p>
$$\frac{|y_p|}{d} = \frac{|y|}{z}$$
<p>The image is on the opposite side of the axis (the point is above the axis, its image is below), so $y_p$ has the opposite sign of $y$:</p>
$$y_p = -\frac{y}{z/d}, \qquad x_p = -\frac{x}{z/d}, \qquad z_p = -d$$
<p>The x equation comes from the same argument in the top view. The point $(x_p, y_p, -d)$ is the <b>projection</b> of $(x, y, z)$. Three facts to notice:</p>
<ul>
<li><b>Division by z.</b> Far objects (large $z$) produce small images. This is perspective, and it is a division, not a multiplication. Later, homogeneous coordinates will turn this division into the "divide by $w$" step.</li>
<li><b>The image is inverted</b> (both signs flip), which is why a real camera's picture is upside down on the film.</li>
<li><b>Depth is lost</b>: every point along the same ray lands on the same image point.</li>
</ul>
<div class="callout">The Week 2 quiz asked for the projection with $d = 1$ and offered $(x/z, y/z, 1)$ as the keyed answer. The essential idea being tested is <b>divide x and y by z</b>. That form is exactly what you get with the image plane placed in front of the pinhole at $z = d$, the trick the synthetic camera uses to remove the flip; with the film behind the hole the signs are negative, as derived above.</div>
<h3>Field (angle) of view</h3>` + FOV + String.raw`
<p>The film has a finite height $h$, so only rays within a certain cone can reach it. The <b>field of view</b> (or <b>angle of view</b>) $\theta$ is the angle between the two extreme rays, the ones that hit the top and bottom edges of the film. Split the picture along the axis into two right triangles, each with opposite side $h/2$ and adjacent side $d$:</p>
$$\tan\frac{\theta}{2} = \frac{h/2}{d} \quad\Longrightarrow\quad \theta = 2\tan^{-1}\frac{h}{2d}$$
<p>(For a rectangular film in 3D, the diagonal is used in place of $h$.) The formula shows the trade-off directly: a <b>longer</b> $d$ (focal length) gives a <b>narrower</b> view, like a telephoto lens; a <b>shorter</b> $d$ gives a <b>wider</b> view. That is why the statement "the focal length determines the portion of the world that the camera sees" is true.</p>
<h3>Strengths and weaknesses of the pinhole</h3>
<p>The ideal pinhole has <b>infinite depth of field</b>: everything is in focus, whatever its distance. But it admits almost no light, and its field of view is fixed by the box. Replacing the hole with a <b>lens</b> fixes both: a larger aperture gathers more light, and choosing a lens of a certain <b>focal length</b> (the equivalent of choosing $d$) sets the field of view. The price is that a real lens has limited depth of field. Computer graphics normally keeps the pinhole's behavior: everything is in focus unless a depth-of-field effect is added on purpose.</p>`,
      },
      {
        id: 'synthetic-camera', title: 'The synthetic-camera model', topic: 'intro',
        html: String.raw`<p>The <b>synthetic-camera model</b> says: make a computer image the way an optical system makes a real one. It is the conceptual foundation of OpenGL, WebGL and Direct3D, and it rests on a few principles.</p>
<h3>1. Objects and viewer are specified independently</h3>
<p>Where things are in the world has nothing to do with where the camera is. Therefore a graphics library should have <b>separate functions</b> for describing objects and for describing the viewer. You can move the camera without touching the model, and vice versa.</p>
<h3>2. The image is computed with simple geometry</h3>
<p>Exactly as with the pinhole, the image of a point is found by drawing a line, a <b>projector</b>, from the point to the <b>center of projection (COP)</b>, the center of the lens. All projectors are rays through the COP.</p>
<h3>3. Move the image plane in front</h3>
<p>A real camera's image is upside down. In the synthetic camera we avoid the flip with a trick that a physical camera cannot do: we place a virtual image plane <b>in front of</b> the COP, at the same distance $d$. This plane is called the <b>projection plane</b>. The image of a point is where its projector crosses the projection plane, and now it is upright: $x_p = x\,d/z$, $y_p = y\,d/z$.</p>` + SYNTH + String.raw`
<h3>4. A clipping window limits what is seen</h3>
<p>A real film is finite, which gave us the field of view. In the synthetic camera we move this limit to the front too: a <b>clipping rectangle</b> (or <b>clipping window</b>) on the projection plane acts as a window through which the viewer at the COP sees the world. Projectors through the window's edges sweep out a pyramid; anything outside it is <b>clipped</b> and does not appear. Given the COP, the position and orientation of the projection plane, and the size of the clipping window, the image is completely determined.</p>
<div class="callout">Vocabulary to know cold: <b>center of projection (COP)</b>, <b>projector</b>, <b>projection plane</b>, <b>clipping window/rectangle</b>. Also: the camera location is given by the position of the <b>center of the lens</b>, which is the COP (Week 2 quiz).</div>
<h3>What the camera needs</h3>
<p>To describe a camera in an API you need four kinds of information:</p>
<ol>
<li><b>Position</b>: where the COP is.</li>
<li><b>Orientation</b>: how the camera is rotated about its own axes.</li>
<li><b>Focal length</b>: equivalently the field of view, how much of the world is seen.</li>
<li><b>Film plane</b>: its width and height (and, on a bellows camera, its tilt).</li>
</ol>
<p>The textbook's MV.js library packages these into two calls you will use from Chapter 5 on: <code>lookAt(eye, at, up)</code> for position and orientation, and <code>perspective(fovy, aspect, near, far)</code> for the lens and how much of the world to image.</p>`,
      },
      {
        id: 'api', title: "The programmer's interface", topic: 'intro',
        html: String.raw`<p>Most people use graphics through applications (painting programs, CAD tools) without writing code. Someone has to write those applications, though, and they do it through an <b>application programming interface (API)</b>: the set of functions in a graphics library. The programmer sees only the API. Below it, the library and the <b>drivers</b> translate API calls into whatever the specific hardware understands, so the same program runs on different machines.</p>
<h3>The pen-plotter model (2D)</h3>
<p>Early systems were 2D and modeled on the <b>pen plotter</b>, a pen on a gantry that moves over paper. Two functions suffice: <code>moveto(x, y)</code> moves the pen without drawing, <code>lineto(x, y)</code> draws a line to the new point. PostScript, LOGO and the HTML5 canvas descend from this model. A raster alternative is a single <code>writePixel(x, y, color)</code>. Both are fine for 2D, but for 3D the programmer would have to compute every projection by hand with trigonometry. A 3D API instead lets you describe the scene in 3D and does the projection for you, in fast hardware.</p>
<h3>What a 3D API must let you specify</h3>
<p>Following the synthetic-camera model, a 3D API needs four things: <b>objects</b>, a <b>viewer</b>, <b>light sources</b> and <b>material properties</b>. Objects are defined by vertices; WebGL supports only <b>points, line segments and triangles</b> directly, because those can be drawn very fast. The same three vertices can mean a triangle, two connected line segments or three separate points; you choose with a parameter such as <code>gl.TRIANGLES</code>, <code>gl.LINE_STRIP</code> or <code>gl.POINTS</code>. Either way you describe geometry and the system decides which pixels to color.</p>
<h3>Kinds of API functions</h3>
<table>
<tr><th>Group</th><th>Purpose</th><th>Example in our setting</th></tr>
<tr><td>Primitive</td><td>the <i>what</i>: points, lines, triangles</td><td><code>gl.drawArrays(gl.TRIANGLES, ...)</code></td></tr>
<tr><td>Attribute</td><td>the <i>how</i>: color, normals, texture coordinates</td><td>a per-vertex color sent to a shader</td></tr>
<tr><td>Viewing</td><td>describe the camera</td><td><code>lookAt</code>, <code>perspective</code> (MV.js, built from transformations)</td></tr>
<tr><td>Transformation</td><td>rotate, translate, scale objects</td><td><code>rotate</code>, <code>translate</code>, <code>scale</code></td></tr>
<tr><td>Input</td><td>keyboard, mouse, touch</td><td>handled by HTML5 events, not by WebGL itself</td></tr>
<tr><td>Control</td><td>initialize, talk to the window system, handle errors</td><td><code>initShaders</code>, getting the context</td></tr>
<tr><td>Query</td><td>ask about the implementation or state</td><td>number of supported colors, errors, framebuffer values</td></tr>
</table>
<h3>A sequence of images</h3>
<p>The textbook shows one object rendered with increasing sophistication, which also retraces the history of graphics: <b>wireframe</b> (edges only, all that vector displays could do), <b>flat-shaded polygons</b> with <b>hidden surfaces removed</b>, <b>smooth shading</b> that reveals 3D shape, curved (NURBS) surfaces, <b>texture</b>, <b>bump mapping</b> (a rough look on flat polygons), <b>environment mapping</b> (a mirror-like look), and finally <b>antialiasing</b> to remove the jagged edges caused by the discrete framebuffer. On modern GPUs most of these cost little more time than the wireframe.</p>
<h3>Modeling versus rendering; immediate versus retained mode</h3>
<p>It often helps to separate <b>modeling</b> (designing and placing objects, an interactive step) from <b>rendering</b> (producing the final image, possibly on a render farm). The interface can be a file or a <b>scene graph</b>. In a WebGL program, in a limited sense, the CPU is the modeler and the GPU is the renderer.</p>
<p>How geometry gets to the GPU matters for speed. In <b>immediate mode</b> (old OpenGL), each vertex is sent down the pipeline as soon as the program specifies it, and nothing is remembered, so redrawing means resending everything. In <b>retained mode</b>, the program generates all vertices, stores them in an array and moves the whole array to the GPU once, where it stays. Retained mode is much faster and drastically reduces traffic on the CPU-GPU bus. Modern WebGL is retained. Immediate mode is the older approach, <b>not</b> the more advanced one.</p>`,
      },
      {
        id: 'architectures', title: 'Graphics architectures: display processors to pipelines', topic: 'pipeline',
        html: String.raw`<p>On one side of the API sits the application; on the other, the hardware and software that implement it. Architectures evolved in a few big steps.</p>
<h3>Early systems and display processors</h3>
<p>The first systems used a general-purpose (von Neumann) computer driving a vector CRT. The host computed line endpoints and had to resend them fast enough to avoid flicker, which could swamp an expensive machine with only a few hundred lines. <b>Display processors</b> relieved the host: the host assembled the drawing instructions once and sent them to the display processor, which stored them in its own memory as a <b>display list</b> (display file) and re-executed it on every refresh by itself. This split is an early form of the client-server idea, and the display list is an ancestor of storing geometry on the GPU.</p>
<h3>Why pipelines?</h3>
<p>Custom VLSI chips made it possible to build hardware <b>pipelines</b>. Take computing $a + b\cdot c$ for many sets of numbers with a multiplier followed by an adder:</p>` + ARITH + String.raw`
<p>For one set of numbers, the pipeline is no faster than a single processor: one multiply, then one add. But for many sets, while the adder works on set 1, the multiplier already works on set 2. Two key measures:</p>
<ul>
<li><b>Throughput</b>: how many results come out per unit time. With both stages busy, throughput doubles.</li>
<li><b>Latency</b>: how long one item takes to get through all stages. Adding stages tends to <b>increase</b> latency.</li>
</ul>
<p>A pipeline is worth building only when the same operations are applied to many data items. Graphics is exactly that: millions of vertices, then millions of pixels, all processed the same way.</p>
<div class="callout">Pipeline trade-off in one line: more stages raise <b>throughput</b> but also raise <b>latency</b>.</div>`,
      },
      {
        id: 'graphics-pipeline', title: 'The graphics pipeline, stage by stage', topic: 'pipeline',
        html: String.raw`<p>A scene is a set of objects; each object is a set of primitives; each primitive is a set of vertices. Processing that geometry into an image breaks into four major steps:</p>
<ol><li><b>Vertex processing</b></li><li><b>Clipping and primitive assembly</b></li><li><b>Rasterization</b></li><li><b>Fragment processing</b></li></ol>` + PIPE + String.raw`
<h3>1. Vertex processing</h3>
<p>Each vertex is processed <b>independently</b> of every other vertex, which makes this stage easy to parallelize. Its main job is <b>coordinate transformation</b>: from the system in which an object was modeled, to the world, to the camera's system, and finally through a <b>projection</b>. Each change of coordinates is a $4\times4$ matrix, and a chain of changes can be multiplied (<b>concatenated</b>) into one matrix. Small fixed-size matrix math is ideal hardware work. The stage can also compute a <b>color per vertex</b>, from a simple assigned color up to a full lighting model. In WebGL this stage is the <b>vertex shader</b>.</p>
<h3>2. Clipping and primitive assembly</h3>
<p>No imaging system sees the whole world: the retina, film and the synthetic camera's clipping window all limit the view. The synthetic camera's limit is a <b>clipping volume</b> (the pyramid in front of the COP). Primitives inside it continue, primitives outside are clipped out, and those that straddle its boundary are cut so that only the visible part continues.</p>
<p>Clipping must work <b>primitive by primitive</b>, not vertex by vertex: a triangle with all three vertices outside the volume can still cross it. So this stage first <b>assembles</b> vertices into primitives (points, line segments, triangles), and then clips them. The <b>primitive assembler creates lines and polygons from vertices</b>, which is the answer the midterm wanted.</p>
<h3>3. Rasterization</h3>
<p>Primitives leaving the clipper are still described by vertices. The <b>rasterizer</b> determines which pixels each primitive covers and produces a <b>fragment</b> for each one. A fragment is a <b>potential pixel</b>: it carries a <b>location</b> in the framebuffer, a <b>color</b> and <b>depth</b>, plus any other values the vertex stage output (such as texture coordinates), which the rasterizer <b>interpolates</b> across the primitive.</p>
<h3>4. Fragment processing</h3>
<p>The last stage takes fragments and updates the framebuffer. It decides each fragment's final color, possibly using <b>texture</b> or <b>bump mapping</b>, and it discards fragments that are hidden behind surfaces already drawn (using depth), or <b>blends</b> a fragment with the color already stored to create translucency. A fragment becomes a pixel only if it survives. In WebGL the programmable part is the <b>fragment shader</b>.</p>
<div class="callout">Exam order: <b>vertex shader &rarr; primitive assembly (with clipping) &rarr; rasterizer &rarr; fragment shader &rarr; framebuffer</b>. Fragments carry <b>color, location and depth</b>. The final box after fragment processing that holds the image is the <b>framebuffer</b> (Week 1 quiz figure).</div>`,
      },
      {
        id: 'programmable', title: 'Programmable pipelines, performance and the alternatives', topic: 'shaders',
        html: String.raw`<h3>From fixed function to shaders</h3>
<p>For years the pipeline had <b>fixed functionality</b>: applications set parameters, but the operations were built in. The big change was making two stages programmable by the application: the <b>vertex processor</b> runs a <b>vertex shader</b> and the <b>fragment processor</b> runs a <b>fragment shader</b>. Clipping, primitive assembly and rasterization remain fixed. Vertex shaders can change positions and colors (new lighting models, new kinds of projection); fragment shaders can do lighting per fragment instead of per vertex and use textures in new ways. Effects once possible only offline, such as bump mapping, became real-time.</p>
<p>A <b>shader</b> is a program that originally computed shading (levels of light and color) but now does many jobs in graphics and general-purpose computing. A fragment shader runs once for every fragment, which is to say once for every potential pixel being rendered.</p>
<h3>OpenGL, OpenGL ES and WebGL</h3>
<p>OpenGL (1992) grew out of SGI's IRIS GL and was built around the pipeline, initially in immediate mode. OpenGL 2.0 (2004) added the OpenGL Shading Language (GLSL). From 3.1 on, the old immediate mode was deprecated. <b>OpenGL ES</b> is a reduced version for embedded devices; ES 2.0 is shader-only. <b>WebGL</b> is a JavaScript interface to OpenGL ES that runs inside the browser and uses the <i>local</i> GPU; WebGL 2 corresponds to ES 3.0 with GLSL ES 3.00, which is what this course uses.</p>
<h3>Performance characteristics</h3>
<p>There are two very different kinds of work. The <b>front end</b> is geometric processing (vertex shading, clipping, primitive assembly): floating-point math on vertices, ideal for pipelining. The <b>back end</b>, starting at rasterization, manipulates bits in the framebuffer. A system's overall speed is measured by how fast it moves geometry through the pipeline and by how many pixels per second it can change in the framebuffer. Since vertex and fragment work are so similar, modern GPUs are <b>unified shading engines</b>: the same processors run vertex and fragment shaders and are assigned wherever the load is.</p>
<h3>Pipeline (local) rendering versus global methods</h3>
<table>
<tr><th></th><th>Pipeline</th><th>Ray tracing, radiosity, photon mapping</th></tr>
<tr><td>Unit of work</td><td>one primitive at a time, independently</td><td>rays or energy exchanged across the whole scene</td></tr>
<tr><td>Lighting</td><td><b>local</b>: a surface sees the lights, not the other objects</td><td><b>global</b>: shadows, mirror reflections, light bouncing between surfaces</td></tr>
<tr><td>Speed</td><td>real time on commodity GPUs</td><td>traditionally offline; ray tracing can approach real time on modern hardware</td></tr>
<tr><td>Physical?</td><td>nonphysical approximation</td><td>closer to the physics of light</td></tr>
</table>
<p>The pipeline is fast precisely because each primitive is handled alone: no stage needs to know about the rest of the scene, so everything parallelizes. The cost is that effects involving several objects at once (one object shadowing another, reflections) need extra tricks. This is why the commodity graphics market is dominated by pipeline GPUs, while film studios also use global methods on render farms.</p>`,
      },
    ],
    definitions: [
      { term: 'Pixel', def: 'Picture element: one small cell of a raster image, holding a single color.' },
      { term: 'Raster', def: 'The rectangular array of pixels that makes up an image on a raster display.' },
      { term: 'Framebuffer', def: 'The area of memory whose contents are ready to be displayed; it holds the pixels (and in 3D systems also depth and other buffers).' },
      { term: 'Resolution', def: 'The number of pixels in the framebuffer, for example 1920 by 1080; it determines how much detail can be seen.' },
      { term: 'Depth (precision)', def: 'The number of bits stored per pixel; k bits allow 2 to the k different values (colors).' },
      { term: 'Rasterization (scan conversion)', def: 'Converting geometric primitives into pixel locations and colors in the framebuffer.' },
      { term: 'GPU', def: 'Graphics processing unit: a highly parallel processor specialized for graphics, now programmable through shaders.' },
      { term: 'Refresh rate', def: 'How many times per second a display redraws its image; too low a rate causes visible flicker.' },
      { term: 'Interlaced display', def: 'A display that redraws odd rows and even rows on alternate passes, so the full image is redrawn at half the field rate.' },
      { term: 'Vector (random-scan) display', def: 'A CRT whose beam moves directly between endpoints, tracing line segments instead of sweeping every row.' },
      { term: 'Double buffering', def: 'Drawing into a hidden back buffer while the front buffer is displayed, then swapping, so viewers never see a partly drawn frame.' },
      { term: 'Tristimulus theory', def: 'Because the eye has three types of cones, any perceivable color can be matched by mixing three primaries.' },
      { term: 'Additive color', def: 'Mixing emitted light (RGB): red plus green plus blue gives white. Used by monitors and projectors.' },
      { term: 'Subtractive color', def: 'Mixing absorbing inks (CMY, plus K): each ink removes one primary from white light. Used in printing.' },
      { term: 'Center of projection (COP)', def: 'The point (the lens center, or pinhole) through which every projector passes; it defines the camera position.' },
      { term: 'Projection plane', def: 'The virtual image plane placed in front of the COP in the synthetic camera, where images are formed upright.' },
      { term: 'Clipping window', def: 'A rectangle on the projection plane that limits what the synthetic camera sees; objects outside are clipped.' },
      { term: 'Field (angle) of view', def: 'The angle between the most extreme rays the camera can image; for film height h at distance d it is 2 arctan(h/2d).' },
      { term: 'API', def: 'Application programming interface: the set of library functions through which a program uses the graphics system.' },
      { term: 'Display list', def: 'Drawing instructions stored in a display processor (or GPU) memory so they can be redrawn without the host resending them.' },
      { term: 'Throughput and latency', def: 'Throughput is results per unit time; latency is the time one item takes to traverse the whole pipeline.' },
      { term: 'Fragment', def: 'A potential pixel produced by the rasterizer, carrying location, color, depth and interpolated attributes.' },
    ],
    math: [
      { title: 'Colors from bit depth', tex: String.raw`N_{\text{colors}} = 2^{k}`, explain: 'k is the number of bits per pixel. 8 bits give 256 values; 24 bits (8 per channel) give 16,777,216.' },
      { title: 'Framebuffer memory', tex: String.raw`\text{bytes} = \dfrac{W \cdot H \cdot k}{8}`, explain: 'W and H are the resolution in pixels, k the bits per pixel. Multiply by the number of buffers (front, back, depth) for the total.' },
      { title: 'Time available per pixel', tex: String.raw`t_{\text{pixel}} = \dfrac{1}{W \cdot H \cdot f}`, explain: 'f is the number of complete frames per second (the refresh rate, or half the field rate for an interlaced display).' },
      { title: 'Pinhole projection (film behind the hole)', tex: String.raw`x_p = -\dfrac{x}{z/d},\quad y_p = -\dfrac{y}{z/d},\quad z_p = -d`, explain: 'The pinhole is at the origin, the film at z = -d, the point at (x, y, z). Similar triangles give the ratio d/z; the minus signs mean the image is inverted.' },
      { title: 'Projection onto a plane in front (synthetic camera)', tex: String.raw`x_p = \dfrac{x\,d}{z},\quad y_p = \dfrac{y\,d}{z},\quad z_p = d`, explain: 'Same similar triangles, but the image plane is in front of the COP, so the image is upright. With d = 1 this is (x/z, y/z, 1).' },
      { title: 'Field of view', tex: String.raw`\theta = 2\tan^{-1}\!\left(\dfrac{h}{2d}\right)`, explain: 'h is the film (or clipping window) height, d the focal length. Half of the angle sits in a right triangle with opposite side h/2 and adjacent side d.' },
      { title: 'Pipeline timing', tex: String.raw`T_{\text{pipe}} = S\,t + (N-1)\,t \quad\text{vs.}\quad T_{\text{serial}} = N\,S\,t`, explain: 'S stages, each taking time t, processing N items. The first item needs S t (the latency); after that, one item finishes every t (the throughput).' },
    ],
    examples: [
      {
        id: 'ex-fb-memory', title: 'How much memory does the framebuffer need?', topic: 'intro',
        problem: String.raw`A WebGL canvas fills a 1920 &times; 1080 display. (a) How many bytes does one 24-bit color buffer need? (b) The application uses double buffering with 32-bit RGBA color buffers plus one 32-bit depth/stencil buffer. What is the total? (c) How many colors can a 24-bit pixel represent?`,
        steps: [
          String.raw`Count pixels: $1920 \times 1080 = 2{,}073{,}600$.`,
          String.raw`(a) 24 bits is 3 bytes per pixel: $2{,}073{,}600 \times 3 = 6{,}220{,}800$ bytes $\approx 6.2$ MB (about 5.93 MiB, since $6{,}220{,}800 / 2^{20} \approx 5.93$).`,
          String.raw`(b) Each 32-bit buffer is $2{,}073{,}600 \times 4 = 8{,}294{,}400$ bytes. Two color buffers plus one depth/stencil buffer: $3 \times 8{,}294{,}400 = 24{,}883{,}200$ bytes $\approx 24.9$ MB.`,
          String.raw`(c) $2^{24} = 16{,}777{,}216$ colors, because each of the 24 bits doubles the count. Equivalently $256^3$: 256 levels of red times 256 of green times 256 of blue.`,
        ],
        answer: String.raw`(a) about 6.2 MB, (b) about 24.9 MB, (c) 16,777,216 colors. Watch the units: bits divided by 8 give bytes.`,
      },
      {
        id: 'ex-refresh', title: 'How fast must the framebuffer memory be?', topic: 'intro',
        problem: String.raw`(a) A noninterlaced 1920 &times; 1080 display refreshes at 60 Hz. How much time is available to read each pixel? (b) An old interlaced 640 &times; 480 television display runs at 60 fields per second. How much time per pixel?`,
        steps: [
          String.raw`(a) Every pixel is read once per refresh: $1920 \times 1080 \times 60 = 124{,}416{,}000$ pixels per second.`,
          String.raw`Time per pixel $= 1 / 124{,}416{,}000\ \text{s} \approx 8.0 \times 10^{-9}\ \text{s} = 8.0$ ns. At 3 bytes per pixel that is about 373 MB/s of reading just to keep the image on screen.`,
          String.raw`(b) Interlaced at 60 fields per second means each field holds half the rows, so the whole frame is drawn 30 times per second: $640 \times 480 \times 30 = 9{,}216{,}000$ pixels per second.`,
          String.raw`Time per pixel $= 1/9{,}216{,}000\ \text{s} \approx 108.5$ ns, more than 13 times slower than case (a).`,
        ],
        answer: String.raw`(a) about 8 ns per pixel, (b) about 108.5 ns per pixel. Higher resolution and noninterlaced refresh both demand much faster memory.`,
      },
      {
        id: 'ex-pinhole', title: 'Projecting a point with a pinhole camera', topic: 'intro',
        problem: String.raw`A pinhole camera has its pinhole at the origin, looks along the z-axis, and has its film at $z = -d$ with $d = 5$. Where does the point $(4, 6, 20)$ project? Then place the projection plane in front at $z = d$ instead.`,
        steps: [
          String.raw`The scale factor from similar triangles is $d/z = 5/20 = 1/4$, so the image is one quarter the size of the object at that depth.`,
          String.raw`Film behind the hole: $x_p = -\dfrac{x}{z/d} = -\dfrac{4}{4} = -1$ and $y_p = -\dfrac{6}{4} = -1.5$, with $z_p = -5$.`,
          String.raw`The negative signs say the image is upside down and mirrored: the point is up and to one side, its image is down and to the other side.`,
          String.raw`Projection plane in front (synthetic camera): $x_p = x\,d/z = 1$, $y_p = 1.5$, $z_p = 5$. Same size, but upright.`,
          String.raw`Check depth: the point $(8, 12, 40)$ lies on the same ray (it is twice as far along the same direction) and gives the same image point, because $8 \cdot 5/40 = 1$. Projection loses depth.`,
        ],
        answer: String.raw`Behind: $(-1, -1.5, -5)$. In front: $(1, 1.5, 5)$. Perspective projection is division by $z$ (times $d$).`,
      },
      {
        id: 'ex-fov', title: 'Field of view from film size and focal length', topic: 'intro',
        problem: String.raw`A camera has film 24 mm tall and 36 mm wide. (a) With a 50 mm focal length, what is the vertical angle of view? (b) Using the diagonal, what is the diagonal angle of view? (c) What happens to (a) with an 18 mm lens? (d) A synthetic camera has a clipping window of height 2 at distance 1. What is its vertical field of view?`,
        steps: [
          String.raw`(a) $\theta = 2\tan^{-1}\!\left(\dfrac{24}{2\cdot 50}\right) = 2\tan^{-1}(0.24) = 2 \times 13.50^\circ \approx 27.0^\circ$.`,
          String.raw`(b) The diagonal is $\sqrt{36^2 + 24^2} \approx 43.27$ mm, so $\theta = 2\tan^{-1}(43.27/100) = 2\tan^{-1}(0.4327) \approx 46.8^\circ$.`,
          String.raw`(c) $\theta = 2\tan^{-1}(24/36) = 2\tan^{-1}(0.667) \approx 67.4^\circ$: a shorter focal length gives a wider view.`,
          String.raw`(d) $\theta = 2\tan^{-1}(2/2) = 2\tan^{-1}(1) = 2 \times 45^\circ = 90^\circ$.`,
        ],
        answer: String.raw`(a) about 27.0°, (b) about 46.8°, (c) about 67.4°, (d) 90°. The angle grows as the film grows or the focal length shrinks.`,
      },
      {
        id: 'ex-pipeline-timing', title: 'Throughput and latency of a pipeline', topic: 'pipeline',
        problem: String.raw`A vertex goes through 4 stages, each taking 10 ns. How long do 1000 vertices take (a) on one unit that does all 4 steps for one vertex before starting the next, and (b) on a 4-stage pipeline? What are the latency and throughput of the pipeline?`,
        steps: [
          String.raw`(a) Serial: each vertex takes $4 \times 10 = 40$ ns, so $1000 \times 40 = 40{,}000$ ns $= 40\ \mu$s.`,
          String.raw`(b) Pipeline: the first vertex still needs 40 ns to get through (this is the <b>latency</b>). After that the pipeline is full and one vertex finishes every 10 ns.`,
          String.raw`Total $= 40 + 999 \times 10 = 10{,}030$ ns $\approx 10\ \mu$s, almost 4 times faster.`,
          String.raw`Throughput $= 1$ vertex per 10 ns $= 10^8$ vertices per second. Latency did not improve (40 ns); throughput quadrupled.`,
        ],
        answer: String.raw`(a) 40 µs, (b) about 10.03 µs. Latency 40 ns, throughput 100 million vertices per second. Pipelines pay off only with many items.`,
      },
      {
        id: 'ex-triangle-journey', title: 'Following a square through the pipeline', topic: 'pipeline',
        problem: String.raw`A program draws a square as two triangles with <code>gl.drawArrays(gl.TRIANGLES, 0, 6)</code>. On screen the square covers exactly 100 &times; 100 pixels and nothing is clipped. How many times do the vertex shader and fragment shader run, and what happens at each stage?`,
        steps: [
          String.raw`Vertex processing: <code>gl.TRIANGLES</code> with 6 vertices means the vertex shader runs <b>6 times</b>, once per vertex, each independently. It outputs a transformed position (and perhaps a color).`,
          String.raw`Primitive assembly: the 6 processed vertices are grouped into 2 triangles (vertices 0-2 and 3-5). Clipping finds both entirely inside the view volume, so both pass unchanged.`,
          String.raw`Rasterization: the two triangles together cover $100 \times 100 = 10{,}000$ pixels, so the rasterizer emits about 10,000 fragments, each with location, interpolated color and depth.`,
          String.raw`Fragment processing: the fragment shader runs <b>about 10,000 times</b>, once per fragment, and each surviving fragment updates its pixel in the framebuffer.`,
        ],
        answer: String.raw`Vertex shader: 6 runs. Fragment shader: about 10,000 runs. Fragment work usually dwarfs vertex work, which is why GPUs need so much parallelism.`,
      },
    ],
    code: [
      {
        title: 'The pen-plotter model: drawing with moveto and lineto', lang: 'javascript',
        code: `// A 2D API with just two functions (pen-plotter model).
// moveto lifts the pen and moves it; lineto draws while moving.
moveto(0, 0);        // start at the lower-left corner
lineto(2, 0);        // bottom edge of a house
lineto(2, 1.5);      // right wall
lineto(1, 2.5);      // right side of the roof
lineto(0, 1.5);      // left side of the roof
lineto(0, 0);        // left wall, back to the start
moveto(0.8, 0);      // lift the pen: no line drawn
lineto(0.8, 0.8);    // door
lineto(1.2, 0.8);
lineto(1.2, 0);`,
        explain: 'Each lineto draws from the current pen position to the new point; moveto changes the position without leaving a mark. This is enough for 2D drawings, but to draw a 3D object this way the programmer would have to compute every projected 2D point personally, which is why 3D APIs follow the synthetic-camera model instead.',
      },
      {
        title: 'Same vertices, different primitives (WebGL)', lang: 'javascript',
        code: `// Three vertices in 3D. They are only locations, not yet a shape.
var vertices = [];
vertices.push(vec3(0.0, 0.0, 0.0));   // A
vertices.push(vec3(0.0, 1.0, 0.0));   // B
vertices.push(vec3(0.0, 0.0, 1.0));   // C

// Retained mode: send the whole array to the GPU once.
var buffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
gl.bufferData(gl.ARRAY_BUFFER, flatten(vertices), gl.STATIC_DRAW);

// The primitive type decides what the vertices mean:
gl.drawArrays(gl.TRIANGLES, 0, 3);    // one filled triangle
// gl.drawArrays(gl.LINE_STRIP, 0, 3); // two connected segments A-B, B-C
// gl.drawArrays(gl.POINTS, 0, 3);     // three separate points`,
        explain: 'The vertex list is geometry only. bufferData copies it into GPU memory once (retained mode), so redrawing does not resend it. The first argument of drawArrays chooses the primitive; the system, not the programmer, then decides which pixels to color. The attribute setup that connects the buffer to the shader is covered in Chapter 2.',
      },
      {
        title: 'The two programmable stages (GLSL ES 3.00)', lang: 'glsl',
        code: `// ----- vertex shader: runs once per vertex -----
#version 300 es
in vec4 aPosition;          // per-vertex data from the buffer
in vec4 aColor;
uniform mat4 uModelView;    // same for every vertex in the draw
uniform mat4 uProjection;
out vec4 vColor;            // passed on, interpolated by the rasterizer
void main() {
    gl_Position = uProjection * uModelView * aPosition;
    vColor = aColor;
}

// ----- fragment shader: runs once per fragment -----
#version 300 es
precision mediump float;
in vec4 vColor;             // already interpolated for this fragment
out vec4 fColor;
void main() {
    fColor = vColor;
}`,
        explain: 'The vertex shader is the vertex-processing stage: it transforms each position by concatenated matrices and passes a color along. Clipping, primitive assembly and rasterization happen in fixed hardware between the two shaders; the rasterizer interpolates vColor across each triangle. The fragment shader is the fragment-processing stage and writes the final color to fColor.',
      },
      {
        title: 'Describing the synthetic camera with MV.js', lang: 'javascript',
        code: `// Position and orientation: COP (eye), a point to look at, and an up direction.
var eye = vec3(0.0, 2.0, 5.0);
var at  = vec3(0.0, 0.0, 0.0);
var up  = vec3(0.0, 1.0, 0.0);
var modelView = lookAt(eye, at, up);

// The lens: vertical field of view in degrees, aspect ratio, near and far.
var projection = perspective(45.0, canvas.width / canvas.height, 0.1, 100.0);

gl.uniformMatrix4fv(uModelViewLoc, false, flatten(modelView));
gl.uniformMatrix4fv(uProjectionLoc, false, flatten(projection));`,
        explain: 'lookAt supplies the camera position (the COP) and orientation; perspective supplies the equivalent of focal length and film size as a field of view and aspect ratio, plus near and far limits for the clipping volume. Both are helpers from the textbook library built from transformations, not part of WebGL itself. They are covered in detail in Chapter 5.',
      },
      {
        title: 'A framebuffer calculator', lang: 'javascript',
        code: `// Memory, colors and per-pixel read time for a display.
function framebufferInfo(width, height, bitsPerPixel, refreshHz, interlaced) {
  var pixels = width * height;
  var bytes = pixels * bitsPerPixel / 8;
  var colors = Math.pow(2, bitsPerPixel);
  var framesPerSecond = interlaced ? refreshHz / 2 : refreshHz;
  var nsPerPixel = 1e9 / (pixels * framesPerSecond);
  return { pixels: pixels, megabytes: bytes / 1e6, colors: colors, nsPerPixel: nsPerPixel };
}
framebufferInfo(1920, 1080, 24, 60, false);
// { pixels: 2073600, megabytes: 6.2208, colors: 16777216, nsPerPixel: 8.04 }`,
        explain: 'The function encodes the three formulas from this chapter: bytes = pixels times bits divided by 8, colors = 2 to the bits, and time per pixel = one over (pixels times complete frames per second). For an interlaced display only half the rows are drawn per field, so the complete frame rate is half the field rate.',
      },
    ],
    mistakes: [
      { wrong: 'In video games, realism is the primary goal and computation time is secondary.', right: 'Games are real time, so reducing computation time (keeping the frame rate up) is primary. It is movies, rendered offline, where realism comes first.' },
      { wrong: 'GPUs are always faster than CPUs.', right: 'GPUs are faster only for massively parallel, uniform work. Serial and branch-heavy code runs better on a CPU. Also, modern CPUs are multi-core and GPUs have hundreds to thousands of cores.' },
      { wrong: 'Immediate mode is more advanced than retained mode.', right: 'Immediate mode is the old approach: each vertex is sent to the GPU as it is specified and nothing is kept. Retained mode stores vertices on the GPU once; it is faster, reduces bus traffic and is what modern WebGL uses.' },
      { wrong: 'A 60 Hz interlaced display redraws the whole screen 60 times a second.', right: 'Each pass draws only half the rows, so the complete image is redrawn 30 times per second; the eye is fooled into seeing 60 Hz.' },
      { wrong: 'Pinhole projection multiplies by z: (xz, yz).', right: 'Projection divides by depth: x_p = x d / z (with a minus sign if the film is behind the hole). Far objects get smaller, not larger.' },
      { wrong: 'Focal length has nothing to do with how much of the scene is visible.', right: 'The angle of view is 2 arctan(h / 2d). A longer focal length gives a narrower view; a shorter one gives a wider view.' },
      { wrong: 'Clipping can be done one vertex at a time.', right: 'A primitive can cross the view volume even if its vertices are outside, so vertices must first be assembled into primitives, then clipped primitive by primitive.' },
      { wrong: 'A fragment and a pixel are the same thing.', right: 'A fragment is a potential pixel carrying location, color and depth. It may be discarded (for example by the depth test) or blended before it becomes a pixel.' },
      { wrong: 'Monitors use CMY and printers use RGB.', right: 'Light-emitting devices (monitors, projectors) mix additively with RGB. Printing mixes subtractively with CMY (plus black, K).' },
      { wrong: 'Every stage of the WebGL pipeline is programmable.', right: 'Only the vertex and fragment processors are programmable (shaders). Clipping, primitive assembly and rasterization are fixed function.' },
    ],
    exam: [
      { point: 'The framebuffer is the area of memory whose contents are ready to be displayed. In the WebGL workflow figure it is the box after the fragment shader.', source: 'Week 1 Quiz Q2, Q11; Exam 1 Q6' },
      { point: 'Resolution determines the detail you can see; converting geometry to pixel colors and locations in the framebuffer is rasterization (both true).', source: 'Exam 1 Q7; Practice Exam 1 Q24' },
      { point: 'A triangle drawn as a grid of pixels illustrates rasterization; a smoothly lit torus illustrates shading.', source: 'Week 1 Quiz Q3; Exam 1 Q14' },
      { point: 'Games: reducing computation time is primary. Movies: frames (at least 24 fps) are pre-computed, so realism and detail are primary.', source: 'Week 1 Quiz Q1, Q9' },
      { point: 'GPUs are not always faster than CPUs, and CPUs are not single core; GPUs have far more than 128 cores.', source: 'Week 1 Quiz Q1, Q5' },
      { point: 'Hardware, software and algorithms, and new input devices all enable modern graphics; NVIDIA is a GPU maker, not a special-effects company.', source: 'Week 1 Quiz Q8' },
      { point: 'A shader originally computed shading but now does many tasks; a fragment shader runs for every fragment (potential pixel) being rendered.', source: 'Week 1 Quiz Q6' },
      { point: 'WebGL reaches the framebuffer indirectly through texture maps; the camera location is the center of the lens (the COP).', source: 'Week 2 Quiz Q1' },
      { point: 'Pinhole projection with d = 1: the keyed answer is (x/z, y/z, 1); the idea is division by z.', source: 'Week 2 Quiz Q2' },
      { point: 'Plasma, LCD and LED panels share the two-grid flat-panel structure (3 of the 4 listed); a color CRT does not.', source: 'Week 2 Quiz Q3' },
      { point: 'Flicker and partial frames are avoided by double buffering, which uses two framebuffers.', source: 'Week 2 Quiz Q4' },
      { point: 'Fragments carry color, location and depth.', source: 'Week 2 Quiz Q5' },
      { point: 'The focal length determines the portion of the world the camera sees (true).', source: 'Week 2 Quiz Q6' },
      { point: 'Immediate mode is not more advanced than retained mode; retained mode stores all vertices on the GPU and is much faster with less bus traffic.', source: 'Week 2 Quiz Q8; Exam 1 Q17; Practice Exam 1 Q11' },
      { point: 'Pipeline order: vertex shader, primitive assembly (and clipping), rasterizer, fragment shader. The primitive assembler creates lines and polygons from vertices.', source: 'Exam 1 Q9, Q16; Practice Exam 1 Q21' },
    ],
    practice: [
      { q: String.raw`A display is 1280 &times; 1024 pixels with 24 bits per pixel. About how much memory does one color buffer need?`,
        opts: ['About 1.3 MB', 'About 3.9 MB', 'About 31.5 MB', 'About 0.5 MB'], a: 1, topic: 'intro',
        solution: String.raw`$1280 \times 1024 = 1{,}310{,}720$ pixels, times 3 bytes $= 3{,}932{,}160$ bytes $\approx 3.9$ MB. 1.3 MB is the pixel count with 1 byte each. 31.5 is the number of <i>megabits</i> (forgot to divide by 8). 0.5 MB has no basis.` },
      { q: String.raw`A framebuffer stores 4 bits for each of red, green and blue. How many different colors can a pixel show?`,
        opts: ['12', '48', '4096', '16,777,216'], a: 2, topic: 'intro',
        solution: String.raw`That is 12 bits per pixel, so $2^{12} = 4096$ colors (equivalently $16 \times 16 \times 16$). 12 is the bit count, not the color count. 16,777,216 would need 24 bits.` },
      { q: String.raw`A pinhole camera has its pinhole at the origin and film at $z = -2$. Where does the point $(3, -6, 12)$ project?`,
        opts: ['(0.5, -1, -2)', '(-18, 36, -2)', '(-0.25, 0.5, -2)', '(-0.5, 1, -2)'], a: 3, topic: 'intro',
        solution: String.raw`$z/d = 12/2 = 6$, so $x_p = -3/6 = -0.5$ and $y_p = -(-6)/6 = 1$, with $z_p = -2$. (0.5, -1) forgets that the image is inverted. (-18, 36) multiplies instead of dividing. (-0.25, 0.5) divides by $z$ alone and forgets the factor $d$.` },
      { q: String.raw`A synthetic camera has a clipping window 2 units tall, 1 unit in front of the center of projection. What is its vertical field of view?`,
        opts: ['45°', '63.4°', '90°', '126.9°'], a: 2, topic: 'intro',
        solution: String.raw`$\theta = 2\tan^{-1}(h/2d) = 2\tan^{-1}(2/2) = 2 \times 45^\circ = 90^\circ$. 45° is only the half angle. 63.4° is $\tan^{-1}(2)$, which uses $h/d$ and forgets to double. 126.9° is $2\tan^{-1}(2)$, which uses $h/d$ instead of $h/2d$.` },
      { q: String.raw`Which change gives a pinhole or lens camera a <b>wider</b> field of view?`,
        opts: ['Moving the film farther from the pinhole', 'Using a shorter focal length', 'Making the pinhole smaller', 'Moving the object closer to the camera'], a: 1, topic: 'intro',
        solution: String.raw`$\theta = 2\tan^{-1}(h/2d)$ grows as $d$ shrinks, so a shorter focal length widens the view. Moving the film farther away increases $d$ and narrows the view. The size of the hole affects brightness, not the angle. Moving the object changes how big it looks, not the camera's field of view.` },
      { q: String.raw`In which pipeline stage are individual vertices first grouped into lines and triangles?`,
        opts: ['Clipping and primitive assembly', 'Vertex processing', 'Rasterization', 'Fragment processing'], a: 0, topic: 'pipeline',
        solution: String.raw`The primitive assembler builds primitives from processed vertices so that clipping can work primitive by primitive. Vertex processing handles each vertex alone. The rasterizer receives primitives that are already assembled, and fragment processing works on fragments.` },
      { q: String.raw`Which statement about fragments is correct?`,
        opts: ['A fragment is a potential pixel carrying location, color and depth; it may be discarded before reaching the framebuffer.', 'A fragment is a vertex after transformation by the vertex shader.', 'Fragments are created by the primitive assembler.', 'Every fragment always becomes a visible pixel.'], a: 0, topic: 'pipeline',
        solution: String.raw`The rasterizer creates fragments; each carries a framebuffer location, a color and a depth, plus interpolated values. A fragment hidden behind a closer surface is discarded, so not every fragment becomes a pixel. Transformed vertices are not fragments.` },
      { q: String.raw`An interlaced display runs at 60 Hz (fields per second). How many times per second is the complete image redrawn?`,
        opts: ['120', '60', '15', '30'], a: 3, topic: 'intro',
        solution: String.raw`Each field draws either the odd rows or the even rows, so two fields make a complete frame: $60/2 = 30$ complete redraws per second. 60 is the field rate, the rate the eye is fooled into seeing.` },
      { q: String.raw`Cyan ink looks cyan on white paper because it...`,
        opts: ['emits green and blue light', 'absorbs green and blue light', 'absorbs red light and reflects green and blue', 'adds red light to the paper'], a: 2, topic: 'intro',
        solution: String.raw`Subtractive color: cyan is white minus red ($C = 1 - R$), so the ink absorbs red and the reflected green and blue mix to cyan. Inks do not emit light; emitting is the additive (monitor) case.` },
      { q: String.raw`Adding more stages to a hardware pipeline generally...`,
        opts: ['raises throughput but also raises latency', 'lowers both throughput and latency', 'raises latency and lowers throughput', 'has no effect if every stage takes the same time'], a: 0, topic: 'pipeline',
        solution: String.raw`More stages let more items be in flight at once, so more results finish per unit time (throughput). But each item must pass through more stages, so the time for a single item (latency) grows. That is the trade-off the textbook highlights.` },
      { q: String.raw`Why does the synthetic-camera model place the projection plane <b>in front of</b> the center of projection?`,
        opts: ['To make objects farther away look larger', 'To avoid the upside-down image a real camera forms on its film', 'Because clipping is impossible behind the lens', 'To remove the need for division by z'], a: 1, topic: 'intro',
        solution: String.raw`A real pinhole image is inverted. A virtual plane in front of the COP gives the same-sized image but upright. Farther objects still look smaller, and the division by $z$ remains: the formulas become $x d/z$ and $y d/z$ without the minus signs.` },
      { q: String.raw`Which effect is naturally produced by ray tracing but needs extra tricks in a standard pipeline renderer?`,
        opts: ['Drawing a triangle in a solid color', 'Transforming vertices with a 4 &times; 4 matrix', 'Rasterizing a line segment', 'One object casting a shadow on another'], a: 3, topic: 'pipeline',
        solution: String.raw`The pipeline handles each primitive independently with local lighting, so effects involving several objects (shadows, mirror reflections, interreflection) are global and need extra techniques. Solid-color triangles, matrix transformations and rasterization are exactly what the pipeline does natively.` },
    ],
    takeaways: [
      'A graphics system has six parts: input devices, CPU, GPU, memory, framebuffer and output devices; the framebuffer holds the image ready to be displayed.',
      'Resolution sets detail, depth sets colors (2 to the k); memory is pixels times bits divided by 8, per buffer.',
      'Raster displays sweep every row; vector displays trace lines. Interlacing redraws odd and even rows alternately, halving the complete-frame rate. LCD, LED and plasma panels share a two-grid structure.',
      'Three cone types mean three primaries suffice: RGB adds light (monitors), CMY subtracts it (print).',
      'The pinhole camera gives x_p = -x/(z/d), y_p = -y/(z/d): projection is division by depth. Field of view is 2 arctan(h/2d).',
      'The synthetic camera separates objects from viewer, uses a COP, a projection plane in front of it and a clipping window.',
      'The pipeline is vertex processing, clipping and primitive assembly, rasterization, fragment processing; only the vertex and fragment stages are programmable.',
      'Pipelines trade latency for throughput and process primitives independently, which makes them fast but local; ray tracing and radiosity are global and traditionally offline.',
      'Retained mode (geometry stored on the GPU) is faster than immediate mode and is how WebGL works.',
    ],
    refs: [
      { label: 'Textbook §1.1, Applications of computer graphics' },
      { label: 'Textbook §1.2, A graphics system (framebuffer, CPU and GPU, output devices)' },
      { label: 'Textbook §1.3-1.4, Images, light, the pinhole camera and the human visual system' },
      { label: "Textbook §1.5-1.6, The synthetic-camera model and the programmer's interface" },
      { label: 'Textbook §1.7-1.9, Graphics architectures, programmable pipelines, performance' },
      { label: 'Textbook §2.3, Graphics functions (primitive, attribute, viewing, transformation, input, control, query)' },
      { label: 'Week 1 quiz and Week 2 quiz' },
      { label: 'Exam 1 (Q6, Q7, Q9, Q14, Q16, Q17) and Practice Exam 1' },
    ],
  });
})();
