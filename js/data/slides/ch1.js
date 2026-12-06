/* CS4550 Computer Graphics Study Hub: Chapter 1 slide decks, Graphics Systems and Models (Weeks 1-2). */
(function () {
  'use strict';

  /* ---------- SVG helpers (palette classes only) ---------- */
  var FILL = { 'sv-line': 'sv-dot', 'sv-thin': 'sv-dot', 'sv-muted': 'sv-dot', 'sv-acc': 'sv-accf', 'sv-acc2': 'sv-acc2f', 'sv-x': 'sv-xf', 'sv-y': 'sv-yf', 'sv-z': 'sv-zf' };
  function r(n) { return Math.round(n * 10) / 10; }
  function arrow(x1, y1, x2, y2, cls) {
    cls = cls || 'sv-line';
    var a = Math.atan2(y2 - y1, x2 - x1), L = 18, W = 9;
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
  function g(inner, step) { return step ? '<g class="step">' + inner + '</g>' : inner; }
  function svg(vb, inner, label, style) { return '<svg viewBox="' + vb + '" role="img" aria-label="' + label + '"' + (style ? ' style="' + style + '"' : '') + '>' + inner + '</svg>'; }
  var SUBP = '<tspan dy="8" font-size="20">p</tspan>';

  var SYS = svg('0 0 1000 330',
    box(10, 40, 170, 90, ['Input', 'devices']) + box(210, 40, 170, 90, ['CPU']) + box(410, 40, 170, 90, ['GPU'], 'sv-soft2') +
    box(610, 40, 170, 90, ['Frame-', 'buffer']) + box(810, 40, 180, 90, ['Output', 'device']) +
    arrow(180, 85, 210, 85) + arrow(380, 85, 410, 85) + arrow(580, 85, 610, 85) + arrow(780, 85, 810, 85) +
    box(260, 220, 270, 80, ['Memory'], 'sv-grid') + arrow(295, 220, 295, 130) + arrow(295, 130, 295, 220) + arrow(495, 220, 495, 130) + arrow(495, 130, 495, 220) +
    text(700, 260, 'framebuffer: pixels the', 'sv-small') + text(700, 288, 'display reads every refresh', 'sv-small'),
    'Graphics system block diagram', 'width:1300px');

  function rasterSVG() {
    var C = 36, cols = 16, rows = 10, ox = 10, oy = 10, s = '';
    var P = [[1.3, 8.7], [14.6, 6.6], [6.2, 0.9]];
    function side(ax, ay, bx, by, px, py) { return (bx - ax) * (py - ay) - (by - ay) * (px - ax); }
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var cx = i + 0.5, cy = j + 0.5;
      var d1 = side(P[0][0], P[0][1], P[1][0], P[1][1], cx, cy), d2 = side(P[1][0], P[1][1], P[2][0], P[2][1], cx, cy), d3 = side(P[2][0], P[2][1], P[0][0], P[0][1], cx, cy);
      if ((d1 >= 0 && d2 >= 0 && d3 >= 0) || (d1 <= 0 && d2 <= 0 && d3 <= 0)) s += '<rect class="sv-soft" x="' + (ox + i * C) + '" y="' + (oy + j * C) + '" width="' + C + '" height="' + C + '"/>';
    }
    for (var k = 0; k <= cols; k++) s += line(ox + k * C, oy, ox + k * C, oy + rows * C, 'sv-grid');
    for (var m = 0; m <= rows; m++) s += line(ox, oy + m * C, ox + cols * C, oy + m * C, 'sv-grid');
    s += '<polygon class="sv-acc2" points="' + P.map(function (p) { return r(ox + p[0] * C) + ',' + r(oy + p[1] * C); }).join(' ') + '"/>';
    P.forEach(function (p) { s += '<circle class="sv-acc2f" cx="' + r(ox + p[0] * C) + '" cy="' + r(oy + p[1] * C) + '" r="7"/>'; });
    return svg('0 0 600 380', s, 'A triangle over a pixel grid with covered pixels shaded');
  }
  var RASTER = rasterSVG();

  function scanSVG() {
    var s = text(230, 34, 'Raster scan', 'sv-label') + text(730, 34, 'Vector (random scan)', 'sv-label');
    s += '<rect class="sv-grid" x="40" y="60" width="380" height="300"/><rect class="sv-grid" x="540" y="60" width="380" height="300"/>';
    for (var i = 0; i < 8; i++) { var y = 85 + i * 36; s += arrow(60, y, 400, y, 'sv-acc'); if (i < 7) s += line(400, y, 60, y + 36, 'sv-muted'); }
    s += text(230, 395, 'every row, every refresh', 'sv-small');
    s += line(600, 120, 640, 320, 'sv-muted') + arrow(640, 320, 860, 320, 'sv-acc') + arrow(860, 320, 750, 110, 'sv-acc') + arrow(750, 110, 640, 320, 'sv-acc');
    s += '<circle class="sv-dot" cx="600" cy="120" r="7"/>' + text(612, 108, 'beam off', 'sv-small', 'start');
    s += text(730, 395, 'beam traces the lines', 'sv-small');
    return svg('0 0 960 410', s, 'Raster scan versus vector display beam paths', 'width:1150px');
  }

  function interlaceSVG() {
    var s = '';
    for (var i = 0; i < 10; i++) { var y = 30 + i * 30; s += line(60, y, 400, y, i % 2 === 0 ? 'sv-acc' : 'sv-acc2'); s += text(40, y + 8, String(i + 1), 'sv-small', 'end'); }
    s += line(20, 340, 60, 340, 'sv-acc') + text(70, 348, 'field 1: odd rows', 'sv-small', 'start');
    s += line(20, 380, 60, 380, 'sv-acc2') + text(70, 388, 'field 2: even rows', 'sv-small', 'start');
    return svg('0 0 420 400', s, 'Interlaced rows: odd rows in one field, even rows in the next');
  }

  function colorSVG() {
    function trio(bx, c1, c2, c3, l, title) {
      var t = text(bx, 34, title, 'sv-label');
      t += '<circle class="' + c1 + '" cx="' + (bx - 65) + '" cy="170" r="110"/><circle class="' + c2 + '" cx="' + (bx + 65) + '" cy="170" r="110"/><circle class="' + c3 + '" cx="' + bx + '" cy="282" r="110"/>';
      t += text(bx - 118, 150, l[0], 'sv-big') + text(bx + 118, 150, l[1], 'sv-big') + text(bx, 345, l[2], 'sv-big');
      t += text(bx, 128, l[3], 'sv-label') + text(bx - 58, 254, l[4], 'sv-label') + text(bx + 58, 254, l[5], 'sv-label') + text(bx, 215, l[6], 'sv-label');
      return t;
    }
    return svg('0 0 1000 410', trio(250, 'sv-x', 'sv-y', 'sv-z', ['R', 'G', 'B', 'Y', 'M', 'C', 'W'], 'Additive (light): RGB') +
      trio(750, 'sv-line', 'sv-acc', 'sv-acc2', ['C', 'M', 'Y', 'B', 'G', 'R', 'K'], 'Subtractive (ink): CMY'), 'Additive and subtractive color mixing', 'width:1150px');
  }

  /* Pinhole side view; withSteps wraps parts in build steps (ray, big triangle, small triangle, labels) */
  function pinholeSVG(withSteps, style) {
    var cy = 200, s = '';
    s += line(300, 60, 500, 60, 'sv-thin') + line(300, 340, 500, 340, 'sv-thin') + line(300, 60, 300, 340, 'sv-line') + line(500, 60, 500, 188, 'sv-thin') + line(500, 212, 500, 340, 'sv-thin');
    s += arrow(160, cy, 960, cy, 'sv-z') + text(950, cy + 34, 'z', 'sv-label');
    s += '<circle class="sv-dot" cx="500" cy="200" r="6"/>' + text(500, 375, 'pinhole (origin)', 'sv-small') + text(300, 375, 'film z = -d', 'sv-small');
    s += '<circle class="sv-dot" cx="900" cy="50" r="8"/>' + text(900, 36, '(y, z)', 'sv-label');
    s += g(line(900, 50, 300, 275, 'sv-acc') + '<circle class="sv-acc2f" cx="300" cy="275" r="8"/>' + text(285, 300, 'y' + SUBP, 'sv-label', 'end'), withSteps);
    s += g('<polygon class="sv-soft" points="500,200 900,200 900,50"/>' + text(915, 130, 'y', 'sv-label', 'start') + text(700, 230, 'z', 'sv-label'), withSteps);
    s += g('<polygon class="sv-soft2" points="500,200 300,200 300,275"/>' + text(400, 185, 'd', 'sv-label'), withSteps);
    return svg('0 0 1000 390', s, 'Pinhole camera side view with similar triangles', style || 'width:1150px');
  }

  function fovSVG(style) {
    var s = '';
    s += line(300, 100, 300, 300, 'sv-line') + text(280, 275, 'h', 'sv-big', 'end');
    s += line(300, 100, 900, 400, 'sv-acc') + line(300, 300, 900, 0, 'sv-acc') + arrow(160, 200, 960, 200, 'sv-z');
    s += '<circle class="sv-dot" cx="500" cy="200" r="6"/>';
    s += line(300, 330, 500, 330, 'sv-thin') + line(300, 320, 300, 340, 'sv-thin') + line(500, 320, 500, 340, 'sv-thin') + text(400, 370, 'd', 'sv-label');
    s += '<path class="sv-acc2" d="M 589.4 155.3 A 100 100 0 0 1 589.4 244.7"/>' + text(612, 188, '&#952;', 'sv-big', 'start');
    s += line(300, 200, 300, 100, 'sv-acc2') + text(320, 160, 'h/2', 'sv-small', 'start') + text(430, 178, '&#952;/2', 'sv-small');
    return svg('0 0 1000 400', s, 'Field of view geometry', style || 'width:1000px');
  }

  function synthSVG(style) {
    var cy = 270, s = '';
    s += '<polygon class="sv-soft" points="150,' + cy + ' 950,' + (cy - 240) + ' 950,' + (cy + 240) + '"/>';
    s += line(450, cy - 150, 450, cy + 150, 'sv-thin') + line(450, cy - 90, 450, cy + 90, 'sv-acc2');
    s += line(850, cy, 850, cy - 130, 'sv-line') + '<polygon class="sv-dot" points="850,' + (cy - 145) + ' 838,' + (cy - 120) + ' 862,' + (cy - 120) + '"/>';
    s += line(850, cy - 130, 150, cy, 'sv-acc');
    s += '<circle class="sv-acc2f" cx="450" cy="' + r(cy - 55.7) + '" r="8"/><circle class="sv-dot" cx="150" cy="' + cy + '" r="9"/>';
    s += text(150, cy + 45, 'COP', 'sv-label') + text(450, cy + 185, 'projection plane', 'sv-small') + text(470, cy + 60, 'clipping', 'sv-small', 'start') + text(470, cy + 86, 'window', 'sv-small', 'start');
    s += text(870, cy - 60, 'object', 'sv-small', 'start') + text(640, cy - 40, 'projector', 'sv-small');
    s += '<circle class="sv-muted" cx="700" cy="' + (cy - 222) + '" r="22"/>' + text(668, cy - 215, 'outside: clipped', 'sv-small', 'end');
    return svg('0 0 1000 540', s, 'Synthetic camera with COP, projection plane and clipping window', style || 'width:1100px');
  }

  function pipeSVG(withSteps, style) {
    var xs = [10, 208, 406, 604, 802, 1000], w = 170, s = '';
    var labels = [['Vertices'], ['Vertex', 'processor'], ['Clipper +', 'primitive', 'assembler'], ['Rasterizer'], ['Fragment', 'processor'], ['Frame-', 'buffer']];
    var caps = ['input data', 'transform, color', 'assemble, clip', 'make fragments', 'color, depth', 'pixels'];
    var cls = ['sv-grid', 'sv-soft2', 'sv-soft', 'sv-soft', 'sv-soft2', 'sv-grid'];
    s += '<rect class="sv-soft2" x="10" y="12" width="26" height="22" rx="4"/>' + text(46, 31, 'programmable (shaders)', 'sv-small', 'start');
    s += '<rect class="sv-soft" x="340" y="12" width="26" height="22" rx="4"/>' + text(376, 31, 'fixed function', 'sv-small', 'start');
    xs.forEach(function (x, i) {
      var part = (i > 0 ? arrow(xs[i - 1] + w, 120, x, 120) : '') + box(x, 60, w, 120, labels[i], cls[i], 'sv-small') + text(x + w / 2, 215, caps[i], 'sv-small');
      s += g(part, withSteps && i > 0);
    });
    return svg('0 0 1180 235', s, 'Graphics pipeline block diagram', style || 'width:1450px');
  }

  var ARITH = svg('0 0 1000 250',
    text(60, 98, 'b', 'sv-big') + text(60, 168, 'c', 'sv-big') + arrow(85, 88, 200, 110) + arrow(85, 158, 200, 140) +
    box(200, 70, 160, 110, ['&#215;'], 'sv-soft', 'sv-big') + arrow(360, 125, 520, 125) + text(440, 110, 'b&#183;c', 'sv-small') +
    box(520, 70, 160, 110, ['+'], 'sv-soft', 'sv-big') + text(600, 238, 'a', 'sv-big') + arrow(600, 215, 600, 180) +
    arrow(680, 125, 800, 125) + text(810, 135, 'a + b&#183;c', 'sv-label', 'start') +
    text(280, 40, 'stage 1', 'sv-small') + text(600, 40, 'stage 2', 'sv-small'), 'Arithmetic pipeline', 'width:900px');

  /* ===================================================== MAIN DECK ===================================================== */
  var main = [
    { layout: 'title', title: 'Graphics Systems and Models', topic: 'intro',
      body: String.raw`Chapter 1 · Weeks 1-2 · From the framebuffer and displays, through cameras and eyes, to the GPU pipeline`,
      notes: "This lecture covers Chapter 1 of Angel and Shreiner, Graphics Systems and Models. We look at what a graphics system is made of, how a picture is stored as pixels in a framebuffer and shown on a display, how real cameras and our eyes form images, and how the idea of a synthetic camera leads directly to the pipeline that every modern GPU implements." },
    { layout: 'bullets', title: 'Roadmap', topic: 'intro',
      body: String.raw`<ol><li>Applications and the goals of games vs. movies</li><li>A graphics system: CPU, GPU, <b>framebuffer</b>, displays</li><li>Light, color and the human eye</li><li>The <b>pinhole camera</b> and field of view</li><li>The <b>synthetic-camera model</b> and the API</li><li>Architectures and the <b>graphics pipeline</b></li></ol>`,
      notes: "Here is the plan. We start with what graphics is used for, including a contrast between games and movies that the quizzes like to test. Then we open up a graphics system and meet the framebuffer, resolution, bit depth, rasterization, and the displays that show the result. Next comes image formation: light, color, and how the eye sees. Then the pinhole camera. That leads to the synthetic-camera model and to the kind of programming interface a 3D library should offer. Finally we follow the history of graphics hardware to the four-stage pipeline: vertex processing, clipping and primitive assembly, rasterization, and fragment processing." },
    { layout: 'two', title: 'Where graphics is used', topic: 'intro',
      body: String.raw`<div class="cols"><div><ul><li>Display of information: maps, plots, medical imaging</li><li>Design: CAD for buildings, parts, chips</li><li>Simulation and animation: flight sims, games, film, VR</li><li>User interfaces</li></ul></div><div><div class="box acc"><b>Games</b>: real time, so <b>cutting computation time</b> is primary</div><br><div class="box warn"><b>Movies</b>: frames pre-computed offline, so <b>realism</b> comes first</div></div></div>`,
      notes: "The textbook groups applications into four areas, listed on the left. Now the contrast on the right. A game is real time: it must deliver a new frame every sixtieth of a second or so, so reducing computation time is the primary goal. A movie is rendered offline, frame by frame, at twenty-four or more frames per second of film, so studios can spend hours per frame and realism and detail come first." },
    { layout: 'compare', title: 'What made modern graphics possible', topic: 'intro',
      body: String.raw`<div class="cols"><div class="box acc"><b>Enablers</b><ul><li>Hardware: faster CPUs and GPUs, cheap memory</li><li>Algorithms: parallel and distributed computing</li><li>New input devices: multitouch, data gloves</li></ul></div><div class="box warn"><b>CPU vs. GPU</b><ul><li>Modern CPUs are multi-core</li><li>GPUs: hundreds to thousands of cores</li><li>GPU is <b>not</b> always faster</li></ul></div></div>`,
      notes: "The left box lists the three enablers. Keep company roles straight. NVIDIA makes GPUs; it is not a special effects studio. Studios such as Pixar run the render farms. On the right, a few true or false traps. CPUs are not single core; they have had multiple cores for years. GPUs do not top out at a hundred and twenty eight cores; recent ones have well over a thousand processing units. And a GPU is not always faster than a CPU. It wins on massively parallel work where the same operation is applied to many data items, but serial, branch-heavy code runs better on a CPU." },
    { layout: 'diagram', title: 'A graphics system', topic: 'intro',
      body: SYS,
      notes: "Here is the textbook's model of a graphics system, with six parts: input devices, the CPU, the GPU, memory, the framebuffer, and output devices. Input devices feed the CPU, where your application runs. The application sends geometry and other data to the GPU. The GPU turns that data into pixels and writes them into the framebuffer. And the display reads the framebuffer over and over to light up the screen. In a WebGL program this division is very concrete: the JavaScript runs on the CPU, the shaders run on the GPU, and the application's job is to send data to the GPU, which then does the rendering." },
    { layout: 'two', title: 'Pixels and the framebuffer', topic: 'intro',
      body: String.raw`<div class="cols wide-right"><div><ul><li><b>Framebuffer</b>: memory whose contents are ready to be displayed</li><li><b>Resolution</b> = number of pixels: detail</li><li><b>Depth</b> = bits per pixel: $2^k$ colors</li><li><b>Rasterization</b>: geometry to pixels</li></ul></div><div class="center">` + RASTER + String.raw`</div></div>`,
      notes: "Almost every modern system is raster based. The image is a grid of picture elements, or pixels, and the grid is stored in the framebuffer, which the course defines as the area of memory whose contents are ready to be displayed. That exact phrase was a Week 1 question and came back on the midterm. Two numbers describe a framebuffer. Its resolution, the number of pixels, sets how much detail you can see. Its depth, or precision, the number of bits per pixel, sets how many colors are possible: k bits give two to the k values. On the right, a triangle given by three vertices has been converted into the pixels it covers. That conversion, from geometric entities to pixel colors and locations in the framebuffer, is called rasterization, or scan conversion." },
    { layout: 'example', title: 'Worked example: framebuffer memory', topic: 'intro',
      body: String.raw`<p>1920 &times; 1080 display, 24-bit color</p><ul><li class="step">Pixels: $1920 \times 1080 = 2{,}073{,}600$</li><li class="step">Bytes: $2{,}073{,}600 \times 3 = 6{,}220{,}800 \approx 6.2$ MB</li><li class="step">Colors: $2^{24} = 16{,}777{,}216$</li><li class="step">Double-buffered RGBA + 32-bit depth: $3 \times 8{,}294{,}400 \approx 24.9$ MB</li></ul>`,
      notes: ["Let's size a framebuffer. The display is nineteen twenty by ten eighty, with twenty-four bits of color per pixel.",
        "First count the pixels. Nineteen twenty times ten eighty is two million seventy-three thousand six hundred pixels.",
        "Twenty-four bits is three bytes, so one color buffer needs about six point two million bytes, roughly six point two megabytes. The most common error here is forgetting to divide bits by eight, which gives an answer eight times too big.",
        "How many colors? Each bit doubles the count, so two to the twenty-fourth, which is about sixteen point eight million. You can also see it as two hundred fifty-six levels each of red, green and blue.",
        "A real 3D application keeps two color buffers of thirty-two bits each, red, green, blue and alpha, plus a depth buffer of thirty-two bits. That is three buffers of about eight point three million bytes, close to twenty-five megabytes in total."] },
    { layout: 'bullets', title: 'Double buffering and extra buffers', topic: 'intro',
      body: String.raw`<ul><li>Display reads the framebuffer at ~60 Hz, independently of drawing</li><li>Drawing into the displayed buffer: flicker, partial frames</li><li><b>Double buffering</b>: draw into the <b>back</b> buffer, show the <b>front</b>, then swap</li><li>3D framebuffers also hold a <b>depth buffer</b></li><li>WebGL reaches the framebuffer indirectly, through <b>texture maps</b></li></ul>`,
      notes: "Displaying the framebuffer is decoupled from producing it. In WebGL the browser shows the canvas at just under sixty frames per second, whatever your program is doing. If you drew straight into the buffer being shown, the viewer would sometimes see a half-finished frame: flicker, tearing, partial images. The cure is double buffering. The program draws into a hidden back buffer while the display shows the front buffer, and when the frame is complete the two are swapped. The Week 2 quiz asked for exactly this pairing: double buffering, using two framebuffers. One more tested fact: WebGL gives no direct pixel-writing access to the framebuffer; it reaches it through texture maps." },
    { layout: 'diagram', title: 'Raster versus vector displays', topic: 'intro',
      body: scanSVG(),
      notes: "Displays came in two families. On the left is a raster display. The electron beam of a cathode-ray tube sweeps every row, called a scan line, from top to bottom, and its intensity at each point comes from the framebuffer. The dashed lines are the retrace, when the beam returns to start the next row. On the right is a vector display, also called random-scan or calligraphic. Here the beam moves directly from one endpoint to the next, tracing the lines themselves, and it can be switched off to jump without drawing. Early graphics systems were vector based because memory for a full framebuffer was too expensive. When memory became cheap, raster displays took over, and flat panels today are raster devices by construction." },
    { layout: 'two', title: 'Refresh rate and interlacing', topic: 'intro',
      body: String.raw`<div class="cols wide-left"><div><ul><li>Phosphor glows only a few ms: image must be <b>refreshed</b></li><li>Too slow: flicker. Old: 60 Hz (US), 50 Hz; later up to ~85 Hz</li><li><b>Noninterlaced</b>: every row each pass</li><li><b>Interlaced</b>: odd rows, then even rows. At 60 Hz the full frame is redrawn <b>30</b> times/s</li></ul></div><div class="center">` + interlaceSVG() + String.raw`</div></div>`,
      notes: "A CRT's phosphor glows for only a few milliseconds after the beam hits it, so the whole image must be redrawn, or refreshed, continuously. If the refresh rate is too low we see flicker. There are two ways to refresh. A noninterlaced, or progressive, display draws every row on every pass. An interlaced display, used by broadcast television, draws the odd rows in one pass, shown in purple, and the even rows in the next, shown in orange. At sixty hertz, the complete picture is redrawn only thirty times per second, but the eye is fooled into seeing sixty, because every part of the screen is touched every sixtieth of a second." },
    { layout: 'example', title: 'Worked example: how fast must memory be?', topic: 'intro',
      body: String.raw`<ul><li class="step">1920 &times; 1080, noninterlaced, 60 Hz: $1920 \cdot 1080 \cdot 60 = 124{,}416{,}000$ pixels/s</li><li class="step">Time per pixel: $1/124{,}416{,}000\text{ s} \approx 8$ ns</li><li class="step">640 &times; 480 interlaced, 60 fields/s: full frame 30/s, $9{,}216{,}000$ pixels/s</li><li class="step">Time per pixel $\approx 108.5$ ns</li></ul>`,
      notes: ["The display must read every pixel from memory once per refresh. How fast does that memory have to be?",
        "A full HD display, nineteen twenty by ten eighty, noninterlaced at sixty hertz, reads nineteen twenty times ten eighty times sixty, about one hundred twenty-four million pixels per second.",
        "So each pixel gets one over that number of seconds, about eight nanoseconds. With three bytes per pixel that is roughly three hundred seventy megabytes per second, just to keep the picture on screen.",
        "Compare an old interlaced television display, six forty by four eighty at sixty fields per second. Each field has half the rows, so the complete frame is drawn thirty times per second: about nine point two million pixels per second.",
        "That leaves about one hundred eight nanoseconds per pixel, more than thirteen times slower. This is why interlacing was attractive when memory was slow."] },
    { layout: 'two', title: 'Color CRTs and flat panels', topic: 'intro',
      body: String.raw`<div class="cols"><div class="box"><b>Color CRT</b><ul><li>Red, green, blue phosphor <b>triads</b></li><li>Three electron guns</li><li><b>Shadow mask</b> keeps each beam on its color</li></ul></div><div class="box acc"><b>Flat panels: LCD, LED, plasma</b><ul><li>Horizontal + vertical wire grids</li><li>Crossing point addresses one element</li><li>LED: diodes · LCD: crystal polarization · plasma: glowing gas</li></ul></div></div>`,
      notes: "A color CRT has three kinds of phosphor, red, green and blue, arranged in small triangular groups called triads, and usually three electron guns. A metal sheet full of tiny holes, the shadow mask, sits behind the screen so that each beam can only strike phosphors of its own color. Flat panels work differently. LCD, LED and plasma panels all share one structure. Two outer plates carry parallel wires, horizontal on one and vertical on the other. Sending signals down one wire of each grid creates a field at their crossing strong enough to control the single element in the middle layer there." },
    { layout: 'quiz', title: 'Check yourself: displays', topic: 'intro',
      body: String.raw`<p>A figure shows two perpendicular wire grids with a layer of light elements between them. Which of these can it represent?</p><ol type="A"><li>Only LCD</li><li>LCD and LED</li><li>LCD, LED and plasma</li><li>LCD, LED, plasma and color CRT</li></ol>`,
      notes: "Pause and decide before I give the answer. The picture of two perpendicular wire grids around a layer of light elements is the generic flat-panel display. All three flat-panel technologies use it: LCD, LED and plasma. They differ only in what sits in the middle layer. So the answer is C, three technologies. The trap is D. A color CRT is not built this way at all; it uses electron guns, phosphor triads and a shadow mask inside a vacuum tube. The Week 2 quiz asked a version of this question. The correct count is three." },
    { layout: 'section', title: 'Images and imaging systems', topic: 'intro',
      body: String.raw`Objects, viewers, light, color and cameras`,
      notes: "Now we switch from hardware to image formation. The textbook's key argument is that the best way to make synthetic images is to imitate how physical images are made by cameras and by our eyes. So we look at objects, viewers, light and color, and then at two imaging systems: the pinhole camera and the human eye." },
    { layout: 'bullets', title: 'Objects, viewers and light', topic: 'intro',
      body: String.raw`<ul><li>Every image needs an <b>object</b> and a <b>viewer</b></li><li>Objects: primitives defined by <b>vertices</b></li><li>The viewer forms a <b>2D</b> image of a 3D world</li><li>Visible light: about 350-780 nm</li><li>Geometric optics: light travels in straight <b>rays</b></li><li>Ray tracing, radiosity: physical but slow</li></ul>`,
      notes: "Every image needs two things, an object and a viewer. The viewer, a person or a camera, is what actually forms the image, and different viewers in different places see different images of the same object. Both live in 3D, but the image is 2D. Then there is light. Visible light is electromagnetic radiation from about three hundred fifty to seven hundred eighty nanometers. Graphics uses geometric optics: sources emit energy that travels in straight lines, called rays. Following rays from a light source, through reflections and transparent objects, into the camera is the idea behind ray tracing. It, and energy-based radiosity, can be very realistic but are expensive." },
    { layout: 'two', title: 'The human eye and three primaries', topic: 'intro',
      body: String.raw`<div class="cols"><div><ul><li>Cornea and lens focus light; iris controls amount</li><li>Image on the <b>retina</b></li><li><b>Rods</b>: dim light, no color</li><li><b>Cones</b>: color, <b>three</b> types</li></ul></div><div><div class="box acc"><b>Tristimulus</b>: three cone responses, so three primaries can match almost any visible color</div><p class="small muted">Most sensitive to green; brightness is perceived, intensity is physical</p></div></div>`,
      notes: "The eye has the same parts as a camera. Light passes through the cornea and the lens, the iris opens and closes to control how much gets in, and the lens forms an image on the retina at the back of the eye. The retina is covered with two kinds of sensors. Rods work in dim light and do not see color. Cones give us color vision, and there are three types, each most sensitive to a different range of wavelengths. Because our perception of color comes from only three cone responses, two lights with different spectra look identical if they excite the cones equally. So a display does not need to reproduce every wavelength; mixing three primaries is enough. This is tristimulus theory, and it is why each pixel stores three numbers." },
    { layout: 'diagram', title: 'Additive and subtractive color', topic: 'intro',
      body: colorSVG(),
      notes: "On the left is additive color, used by anything that emits light: monitors, phones, projectors. Start from black and add red, green and blue light. Red plus green gives yellow, green plus blue gives cyan, red plus blue gives magenta, and all three at full strength give white. On the right is subtractive color, used when light reflects off a surface, as with ink on paper in printing. Start from white paper and add inks that absorb light. Cyan absorbs red, magenta absorbs green and yellow absorbs blue. So cyan plus magenta leaves only blue, cyan plus yellow leaves green, magenta plus yellow leaves red, and all three ideally give black. Printers add a separate black ink, so the system is called C M Y K." },
    { layout: 'diagram', title: 'The pinhole camera', topic: 'intro',
      body: pinholeSVG(false),
      notes: "The pinhole camera is the simplest imaging system, and it is the mathematical model behind all of graphics viewing. It is a closed box with a tiny hole in one side and film on the opposite wall. The hole is so small that only one ray from each scene point gets through, so each point lands on exactly one film point. Put the pinhole at the origin, point the camera along the z axis, and place the film a distance d behind the hole, at z equals minus d. This is a side view. The point at height y and depth z sends a ray through the pinhole that lands on the film at height y p, below the axis. The ray creates two right triangles, a large one in front of the camera and a small one inside it." },
    { layout: 'math', title: 'Projection by similar triangles', topic: 'intro',
      body: String.raw`<div class="step">$$\frac{|y_p|}{d} = \frac{|y|}{z}$$</div><div class="step">$$y_p = -\frac{y}{z/d},\qquad x_p = -\frac{x}{z/d},\qquad z_p = -d$$</div><div class="step box acc">Projection = <b>division by z</b>. Image inverted. Depth lost.</div>`,
      notes: ["The two triangles share the angle at the pinhole and both have a right angle at the axis, so they are similar, and similar triangles have proportional sides.",
        "So the image height over d equals the object height over z. In words: the absolute value of y p over d equals the absolute value of y over z.",
        "The image lands on the opposite side of the axis, so we add a minus sign. y p equals minus y divided by z over d. The same argument in a top view gives x p equals minus x divided by z over d, and every image point has z p equal to minus d.",
        "Three things to remember. First, projection divides by z: farther objects make smaller images. That is perspective. Second, the minus signs mean the image is upside down and mirrored. Third, every point along the same ray lands on the same image point, so depth information is lost."] },
    { layout: 'diagram', title: 'Field (angle) of view', topic: 'intro',
      body: fovSVG('width:1050px') + String.raw`<p>$\tan\dfrac{\theta}{2} = \dfrac{h/2}{d} \;\Longrightarrow\; \theta = 2\tan^{-1}\dfrac{h}{2d}$ <span class="small muted">· longer focal length, narrower view</span></p>`,
      notes: "The film has a finite height h, so only rays inside a certain cone can reach it. The field of view, also called the angle of view, is the angle theta between the two extreme rays, the ones that land on the top and bottom edges of the film. Split the picture along the axis. Each half is a right triangle with an opposite side of h over two and an adjacent side of d. So the tangent of theta over two equals h over two, divided by d, and theta equals two times the inverse tangent of h over two d. The formula shows the trade-off. A longer focal length, a bigger d, gives a narrower view, like a telephoto lens. A shorter d gives a wider view. That is why the statement the focal length determines the portion of the world the camera sees is true." },
    { layout: 'example', title: 'Worked example: angle of view', topic: 'intro',
      body: String.raw`<p>Film 24 mm tall, 36 mm wide</p><ul><li class="step">50 mm lens: $\theta = 2\tan^{-1}(24/100) \approx 27.0^\circ$</li><li class="step">Diagonal $\sqrt{36^2+24^2} \approx 43.3$ mm: $\theta \approx 46.8^\circ$</li><li class="step">18 mm lens: $\theta = 2\tan^{-1}(24/36) \approx 67.4^\circ$</li><li class="step">Window height 2 at distance 1: $\theta = 2\tan^{-1}(1) = 90^\circ$</li></ul>`,
      notes: ["Let's use the formula. The film is twenty-four millimeters tall and thirty-six wide, a classic camera frame.",
        "With a fifty millimeter lens, theta is two times the inverse tangent of twenty-four over one hundred. The inverse tangent of zero point two four is about thirteen point five degrees, so the vertical angle of view is about twenty-seven degrees.",
        "In three dimensions the textbook uses the diagonal of the film. The diagonal is the square root of thirty-six squared plus twenty-four squared, about forty-three point three millimeters, which gives about forty-six point eight degrees.",
        "Switch to an eighteen millimeter lens. Now it is two times the inverse tangent of twenty-four over thirty-six, about sixty-seven point four degrees. Shorter lens, wider view.",
        "Finally a synthetic camera with a clipping window two units tall, one unit in front of the eye. The inverse tangent of one is forty-five degrees, so the field of view is ninety degrees. A neat number worth remembering."] },
    { layout: 'diagram', title: 'The synthetic-camera model', topic: 'intro',
      body: synthSVG(),
      notes: "The synthetic-camera model makes computer images the way a camera makes real ones. First, objects and viewer are specified independently, so a graphics library should have separate functions for each. Second, the image of a point is found with simple geometry. Draw a line, called a projector, from the point to the center of projection, the C O P, which is the center of the lens. Third, to avoid the upside-down image, place a virtual image plane in front of the C O P. This is the projection plane, and the image is where each projector crosses it. Fourth, a clipping rectangle, or clipping window, on that plane limits what is seen. The projectors through its edges sweep out a pyramid, and anything outside, like the small circle at the top, is clipped." },
    { layout: 'quiz', title: 'Check yourself: pinhole projection', topic: 'intro',
      body: String.raw`<p>A camera with focal length $d = 1$ along the z-axis. Which expression gives the projection of $(x, y, z)$?</p><ol type="A"><li>$(xz,\ yz,\ 1)$</li><li>$(x/z,\ y/z,\ 1)$</li><li>$(y/z,\ x/z,\ 1)$</li><li>$(yz,\ xz,\ 1)$</li></ol>`,
      notes: "The answer is B, x over z, y over z, one. Projection divides by depth, so A and D, which multiply, are wrong: they would make far objects bigger. C swaps x and y, which makes no sense geometrically. This was the Week 2 quiz question, and B was the keyed answer. A careful note: with the film behind the pinhole, the textbook formula has minus signs, minus x over z and minus y over z at z equals minus one. The keyed form without signs is exactly what you get with the projection plane in front of the center of projection at z equals one, the synthetic camera's trick. Either way, the idea being tested is division by z." },
    { layout: 'section', title: 'The API and graphics architectures', topic: 'pipeline',
      body: String.raw`From what the programmer writes to what the GPU does`,
      notes: "We now have a model of image formation. Next we ask two questions. What should the interface between a programmer and the graphics system look like? And what kind of hardware architecture implements that interface efficiently? The answers lead us to the graphics pipeline." },
    { layout: 'two', title: "The programmer's interface", topic: 'intro',
      body: String.raw`<div class="cols"><div><ul><li><b>API</b>: functions in a graphics library; drivers hide the hardware</li><li>2D pen-plotter model: <code>moveto</code>, <code>lineto</code></li><li>3D API specifies <b>objects, viewer, lights, materials</b></li></ul></div><div><table><tr><th>Function group</th></tr><tr><td>Primitive (what)</td></tr><tr><td>Attribute (how)</td></tr><tr><td>Viewing · Transformation</td></tr><tr><td>Input · Control · Query</td></tr></table></div></div>`,
      notes: "The interface between an application and the graphics system is the application programming interface, or API: the set of functions in a graphics library. Early 2D systems used the pen-plotter model, with just moveto and lineto. That works for 2D, but for 3D you would have to compute every projection yourself. A 3D API built on the synthetic camera lets you specify objects, a viewer, light sources and material properties, and does the projection for you. The functions fall into groups. Primitive functions say what to draw, and attribute functions say how, for example color. Viewing and transformation functions place the camera and objects. Input functions handle devices, control functions initialize and handle errors, and query functions ask about the implementation." },
    { layout: 'code', title: 'Specifying objects in WebGL', topic: 'intro',
      body: String.raw`<pre class="code" data-lang="javascript">var vertices = [];
vertices.push(vec3(0.0, 0.0, 0.0));   // A
vertices.push(vec3(0.0, 1.0, 0.0));   // B
vertices.push(vec3(0.0, 0.0, 1.0));   // C

gl.bufferData(gl.ARRAY_BUFFER, flatten(vertices),
              gl.STATIC_DRAW);        // send once

gl.drawArrays(gl.TRIANGLES, 0, 3);    // a triangle
// gl.LINE_STRIP: two segments, gl.POINTS: three dots</pre>`,
      notes: "Here is how objects look in WebGL. Three vertices are pushed into a JavaScript array. On their own they are just three locations in space, not yet a shape. The bufferData call copies the whole array into GPU memory once. Then the first argument of drawArrays decides what the vertices mean. With triangles, they form one filled triangle. With line strip, the same three vertices make two connected segments, A to B and B to C. With points, they are three separate dots. Notice the division of labor: the program describes geometry, and the graphics system decides which pixels to color. WebGL supports only points, line segments and triangles directly, because those are what hardware can draw fastest." },
    { layout: 'code', title: 'Describing the camera', topic: 'intro',
      body: String.raw`<div class="cols wide-left"><pre class="code" data-lang="javascript">// position + orientation
var mv = lookAt(vec3(0, 2, 5),   // eye (COP)
                vec3(0, 0, 0),   // at
                vec3(0, 1, 0));  // up

// the lens
var p = perspective(45,          // fovy (deg)
        canvas.width / canvas.height,
        0.1, 100.0);             // near, far</pre><div><ol class="small"><li>Position (COP)</li><li>Orientation</li><li>Focal length</li><li>Film plane size</li></ol></div></div>`,
      notes: "A camera needs four kinds of information: its position, which is the center of projection; its orientation; its focal length, which sets how much of the world it sees; and the size of its film plane. The textbook's library packages these into two helper calls that we will study in Chapter 5. lookAt takes the eye position, a point to look at, and an up direction, which covers position and orientation. perspective takes a vertical field of view in degrees, the aspect ratio of the canvas, and near and far distances, which play the role of focal length and film size and also bound the clipping volume. And remember the Week 2 fact: the camera location is the center of the lens." },
    { layout: 'bullets', title: 'From display processors to pipelines', topic: 'pipeline',
      body: String.raw`<ul><li>Early: host computer refreshes a vector CRT itself</li><li><b>Display processor</b> stores a <b>display list</b> and refreshes on its own</li><li>VLSI chips enable hardware <b>pipelines</b></li></ul><div class="center">` + ARITH + String.raw`</div>`,
      notes: "Early graphics systems used an ordinary computer to drive a vector CRT, and the host had to resend every line fast enough to avoid flicker. Display processors fixed this. The host assembled the drawing instructions once and sent them to the display processor, which kept them in its own memory as a display list and replayed it on every refresh, freeing the host. Later, custom VLSI chips made hardware pipelines possible. The figure shows the idea for computing a plus b times c. A multiplier feeds an adder. For one set of numbers this is no faster than one processor. But with many sets, while the adder finishes set one, the multiplier already works on set two, so results come out twice as fast." },
    { layout: 'example', title: 'Throughput versus latency', topic: 'pipeline',
      body: String.raw`<p>4 stages, 10 ns each, 1000 vertices</p><ul><li class="step">One unit, no pipeline: $1000 \times 40 = 40{,}000$ ns</li><li class="step">Pipeline: first vertex still needs 40 ns (<b>latency</b>)</li><li class="step">Then one vertex every 10 ns: $40 + 999 \times 10 = 10{,}030$ ns</li><li class="step"><b>Throughput</b> ×4, latency unchanged</li></ul>`,
      notes: ["Let's quantify the benefit with numbers. Suppose processing a vertex takes four steps of ten nanoseconds each, and we have a thousand vertices.",
        "On a single unit that finishes one vertex before starting the next, each vertex takes forty nanoseconds, so a thousand take forty thousand nanoseconds, or forty microseconds.",
        "In a four-stage pipeline, the first vertex still needs forty nanoseconds to get through all four stages. That time for one item is the latency.",
        "But once the pipeline is full, a finished vertex comes out every ten nanoseconds. The total is forty plus nine hundred ninety-nine times ten, about ten thousand thirty nanoseconds, nearly four times faster.",
        "So the throughput quadrupled while the latency did not improve at all. In general, adding stages raises throughput but also raises latency. Pipelines pay off only when the same work is applied to many items, which is exactly the situation in graphics."] },
    { layout: 'diagram', title: 'The graphics pipeline', topic: 'pipeline',
      body: pipeSVG(true),
      notes: ["A scene is a set of objects, each object a set of primitives, each primitive a set of vertices. Processing all of that into an image breaks into four stages. We start with the vertices.",
        "Stage one is vertex processing. Each vertex is handled independently. Its main job is coordinate transformation, from model coordinates through the camera to a projection, using four by four matrices. It can also compute a color for each vertex. In WebGL this is the vertex shader.",
        "Stage two is clipping and primitive assembly. Vertices are grouped into lines and triangles, and then primitives outside the view volume are clipped out, while those that cross its boundary are cut.",
        "Stage three is the rasterizer. It finds the pixels each primitive covers and emits a fragment for each, interpolating the vertex values across the primitive.",
        "Stage four is fragment processing. It decides each fragment's final color, with texture if desired, and discards fragments hidden behind closer surfaces. In WebGL this is the fragment shader.",
        "Surviving fragments update the framebuffer, and the display shows it. The orange boxes are the programmable stages."] },
    { layout: 'compare', title: 'What flows between the stages', topic: 'pipeline',
      body: String.raw`<table><tr><th>Stage</th><th>Input</th><th>Output</th></tr><tr><td>Vertex processing</td><td>vertices</td><td>transformed vertices, colors</td></tr><tr><td>Primitive assembly + clipping</td><td>vertices</td><td>visible primitives</td></tr><tr><td>Rasterization</td><td>primitives</td><td><b>fragments</b>: location, color, depth</td></tr><tr><td>Fragment processing</td><td>fragments</td><td>pixels in the framebuffer</td></tr></table>`,
      notes: "Vertex processing takes vertices and outputs transformed vertices, with colors and other attributes. Primitive assembly and clipping takes those vertices, groups them into primitives, and outputs only the primitives, or pieces of primitives, that can appear in the image. Clipping must be done primitive by primitive, not vertex by vertex, because a triangle whose three vertices are all outside the view volume can still cross it. The midterm asked what the primitive assembler does: it creates lines and polygons from vertices. Rasterization takes primitives and outputs fragments, each carrying a location, a color and a depth. Fragment processing turns surviving fragments into pixels." },
    { layout: 'code', title: 'The programmable stages: shaders', topic: 'shaders',
      body: String.raw`<pre class="code" data-lang="glsl">#version 300 es              // vertex shader
in vec4 aPosition;
uniform mat4 uMVP;
void main() { gl_Position = uMVP * aPosition; }

#version 300 es              // fragment shader
precision mediump float;
out vec4 fColor;
void main() { fColor = vec4(1.0, 0.5, 0.0, 1.0); }</pre><p class="small">Clipping, assembly and rasterization stay fixed function</p>`,
      notes: "For many years the pipeline had fixed functionality: you could set parameters, but not change the operations. The major advance was making two stages programmable. The vertex processor runs a vertex shader, and the fragment processor runs a fragment shader, both written in a shading language; we use GLSL E S three hundred. Between them, clipping, primitive assembly and rasterization remain fixed hardware. A shader was originally a program for computing shading, but shaders now do many jobs, including general-purpose computing." },
    { layout: 'compare', title: 'Immediate versus retained mode', topic: 'pipeline',
      body: String.raw`<div class="cols"><div class="box warn"><b>Immediate mode</b><ul><li>Each vertex sent to the GPU as it is specified</li><li>Nothing remembered: redraw = resend</li><li>Old OpenGL</li></ul></div><div class="box acc"><b>Retained mode</b><ul><li>Build all vertices in an array</li><li>Move the array to the GPU <b>once</b></li><li>Much faster, far less bus traffic; WebGL</li></ul></div></div>`,
      notes: "How geometry reaches the GPU makes a big difference. In immediate mode, used by early OpenGL, each vertex is sent down the pipeline as soon as the program specifies it, and nothing is kept, so redrawing a frame means sending everything again over the bus between CPU and GPU. In retained mode, the program generates all the vertices, stores them in an array, and moves the whole array to the GPU once, where it stays for repeated drawing. Retained mode is much faster and drastically reduces bus traffic, and it is how WebGL works. This topic appeared on the Week 2 quiz, on Practice Exam 1 and on the midterm. In particular, the claim that immediate mode is more advanced than retained mode is false. It is the older approach." },
    { layout: 'compare', title: 'Pipeline versus ray tracing', topic: 'pipeline',
      body: String.raw`<div class="cols"><div class="box acc"><b>Pipeline (local)</b><ul><li>One primitive at a time, independently</li><li>Surface sees lights, not other objects</li><li>Real time on any GPU</li></ul></div><div class="box"><b>Ray tracing, radiosity (global)</b><ul><li>Rays and energy across the whole scene</li><li>Shadows, reflections, interreflection</li><li>Traditionally offline</li></ul></div></div>`,
      notes: "It helps to contrast the pipeline with the physical approaches. The pipeline processes each primitive independently. No stage needs to know about the rest of the scene, so everything parallelizes, and that is why commodity GPUs render complex scenes in real time. The price is that lighting is local: a surface is lit by the light sources, but it does not see other objects, so effects such as one object shadowing another or mirror reflections need extra tricks. Ray tracing, photon mapping and radiosity are global. They follow rays or energy through the whole scene and naturally produce shadows, reflections and light bouncing between surfaces, but they are expensive and traditionally run offline, although ray tracing can come close to real time on modern hardware." },
    { layout: 'quiz', title: 'Check yourself: pipeline order', topic: 'pipeline',
      body: String.raw`<p>Which order is correct?</p><ol type="A"><li>Primitive assembly, vertex shader, rasterizer, fragment shader</li><li>Vertex shader, rasterizer, primitive assembly, fragment shader</li><li>Vertex shader, primitive assembly, rasterizer, fragment shader</li><li>Vertex shader, fragment shader, primitive assembly, rasterizer</li></ol>`,
      notes: "Pause and choose. The answer is C: vertex shader, then primitive assembly with clipping, then the rasterizer, then the fragment shader. Primitive assembly needs processed vertices, so the vertex shader must come first, which rules out A. The rasterizer needs whole primitives to know which pixels they cover, so assembly must come before rasterization, which rules out B. And the fragment shader works on fragments, which only exist after rasterization, which rules out D. A version of this question was on the midterm, alongside a question asking what the primitive assembler does." },
    { layout: 'mistake', title: 'Common mistakes', topic: 'intro',
      body: String.raw`<ul><li>Games prioritize realism over speed: <b>no</b></li><li>Interlaced 60 Hz redraws the full screen 60 times/s: <b>no, 30</b></li><li>Projection multiplies by z: <b>no, divides</b></li><li>Clipping vertex by vertex: <b>no, per primitive</b></li><li>Fragment = pixel: <b>no, a potential pixel</b></li><li>Every stage is programmable: <b>no, only two</b></li></ul>`,
      notes: "Games put speed first; movies put realism first. An interlaced display at sixty hertz redraws the full image thirty times per second, because each pass covers only half the rows. Pinhole projection divides by depth; multiplying would make distant objects larger. Clipping must happen on assembled primitives, not on single vertices, because a triangle with all vertices outside can still cross the view. A fragment is a potential pixel; it can be discarded by the depth test or blended before it ever becomes a pixel. And only the vertex and fragment processors are programmable; clipping, assembly and rasterization are fixed." },
    { layout: 'tip', title: 'Exam tips', topic: 'intro',
      body: String.raw`<ul><li>Framebuffer: memory whose contents are <b>ready to be displayed</b></li><li>Fragments carry <b>color, location, depth</b></li><li>Double buffering uses <b>two framebuffers</b></li><li>Focal length sets the portion of the world seen</li><li>Camera location = <b>center of the lens</b> (COP)</li><li>Flat-panel grid figure: LCD, LED, plasma = <b>3</b></li></ul>`,
      notes: "Here are facts that the Week 1 and Week 2 quizzes and the first exam phrased almost word for word. The framebuffer is the area of memory whose contents are ready to be displayed. Fragments carry color, location and depth. Double buffering avoids partial displays and flicker, and it uses two framebuffers. The focal length determines the portion of the world the camera sees. The camera location is given by the center of the lens, the center of projection. The generic flat-panel figure represents three technologies. Also be ready for picture questions: a triangle drawn as a block of pixels illustrates rasterization, and a smoothly lit torus illustrates shading. I cannot promise which of these will appear on a future exam, but they have all been tested before." },
    { layout: 'summary', title: 'Summary', topic: 'intro',
      body: String.raw`<ul><li>Six parts; the <b>framebuffer</b> holds the image; memory = $W H k / 8$</li><li>Raster vs. vector; interlaced halves the full-frame rate</li><li>Three cones: RGB adds, CMY subtracts</li><li>Pinhole: $x_p = -x/(z/d)$, $\theta = 2\tan^{-1}(h/2d)$</li><li>Synthetic camera: COP, projection plane, clipping window</li><li>Pipeline: vertex, clip + assemble, rasterize, fragment</li></ul>`,
      notes: "To sum up. A graphics system has six parts, and the framebuffer at its center holds the image ready for display. Its memory is width times height times bits per pixel, divided by eight. Raster displays sweep every row, vector displays trace lines, and interlacing halves the rate at which the full frame is redrawn. Our three cone types mean three primaries suffice: red, green and blue add light on screens, while cyan, magenta and yellow subtract it on paper. The pinhole camera gives projection as division by depth, and the field of view is two times the inverse tangent of h over two d. The synthetic camera separates objects from viewer and uses a center of projection, a projection plane and a clipping window. And the pipeline runs vertex processing, clipping and assembly, rasterization and fragment processing, with the first and last stages programmable." },
  ];

  /* ===================================================== QUICK REVIEW ===================================================== */
  var review = [
    { layout: 'title', title: 'Chapter 1 quick review', topic: 'intro',
      body: String.raw`Graphics systems and models in ten minutes`,
      notes: "This is a fast review of Chapter 1. We hit the formulas you should be able to use without notes, the pairs of ideas that students mix up, and the traps that appeared on the quizzes and the first exam." },
    { layout: 'math', title: 'Framebuffer formulas', topic: 'intro',
      body: String.raw`$$N_{\text{colors}} = 2^k \qquad \text{bytes} = \frac{W\,H\,k}{8} \qquad t_{\text{pixel}} = \frac{1}{W\,H\,f}$$<p class="small">1920 &times; 1080 &times; 24 bits ≈ 6.2 MB · 16.7 million colors · ≈ 8 ns per pixel at 60 Hz</p>`,
      notes: "Three framebuffer formulas. The number of colors is two to the k, where k is the bits per pixel. The memory for one buffer is width times height times k, divided by eight to get bytes. And the time available to read each pixel is one over width times height times the number of complete frames per second. For full HD at twenty-four bits, that gives about six point two megabytes per buffer, about sixteen point seven million colors, and about eight nanoseconds per pixel at sixty hertz. Remember that for an interlaced display, the complete frame rate is half the field rate." },
    { layout: 'math', title: 'Camera formulas', topic: 'intro',
      body: String.raw`$$x_p = -\frac{x}{z/d},\quad y_p = -\frac{y}{z/d},\quad z_p = -d$$$$\theta = 2\tan^{-1}\frac{h}{2d}$$`,
      notes: "Two camera formulas. With the pinhole at the origin and the film at z equals minus d, a point x, y, z projects to minus x over z over d, minus y over z over d, minus d. Projection is division by depth, and the minus signs mean the image is inverted. If the projection plane is in front of the center of projection, as in the synthetic camera, drop the minus signs; with d equals one that is x over z, y over z, one, the Week 2 quiz answer. The angle of view is two times the inverse tangent of h over two d, so a longer focal length gives a narrower view." },
    { layout: 'compare', title: 'Frequently confused pairs', topic: 'intro',
      body: String.raw`<table><tr><th>This</th><th>vs. this</th></tr><tr><td>Resolution: detail</td><td>Depth: number of colors</td></tr><tr><td>Raster: every row</td><td>Vector: traces lines</td></tr><tr><td>Interlaced: odd, then even</td><td>Noninterlaced: all rows</td></tr><tr><td>Additive RGB: screens</td><td>Subtractive CMY: print</td></tr><tr><td>Fragment: potential pixel</td><td>Pixel: stored in framebuffer</td></tr><tr><td>Latency: one item's time</td><td>Throughput: items per second</td></tr></table>`,
      notes: "These pairs get mixed up. Resolution, the number of pixels, sets detail; depth, the bits per pixel, sets the number of colors. Raster displays sweep every row; vector displays trace the lines themselves. Interlaced refresh draws odd rows then even rows; noninterlaced draws all rows each pass. Additive red, green and blue is for light-emitting screens; subtractive cyan, magenta and yellow is for ink. A fragment is a potential pixel carrying location, color and depth; a pixel is what ends up in the framebuffer. And latency is the time for one item to pass through a pipeline, while throughput is how many items finish per unit time." },
    { layout: 'diagram', title: 'The pipeline in one picture', topic: 'pipeline',
      body: pipeSVG(false),
      notes: "Draw this from memory. Vertices enter the vertex processor, which transforms them and can compute colors; that is the vertex shader. The clipper and primitive assembler group vertices into lines and triangles and remove what is outside the view volume. The rasterizer turns each primitive into fragments carrying location, color and depth. The fragment processor computes final colors, applies textures, and discards hidden fragments; that is the fragment shader. The survivors land in the framebuffer. Only the two orange boxes are programmable." },
    { layout: 'bullets', title: 'Synthetic camera vocabulary', topic: 'intro',
      body: String.raw`<ul><li>Objects and viewer specified <b>independently</b></li><li><b>Projector</b>: line from a point to the <b>COP</b></li><li><b>Projection plane</b> in front of the COP: upright image</li><li><b>Clipping window</b> limits the view</li><li>Camera: position, orientation, focal length, film plane</li></ul>`,
      notes: "Synthetic camera vocabulary. Objects and viewer are specified independently, so libraries have separate functions for each. A projector is a line from a point to the center of projection, the C O P. The projection plane sits in front of the C O P, so images come out upright. A clipping window on that plane limits what is visible. And a camera is described by four things: position, orientation, focal length, and film plane size. The camera's location is the center of the lens." },
    { layout: 'bullets', title: 'Displays and color at a glance', topic: 'intro',
      body: String.raw`<ul><li>CRT: phosphor glows a few ms, so <b>refresh</b>; color CRT = triads + shadow mask</li><li>Flat panels (LCD, LED, plasma): two perpendicular wire grids</li><li>Double buffering: draw in back, show front, swap</li><li>Three cone types: three primaries suffice</li><li>RGB adds (screens), CMY subtracts (print)</li></ul>`,
      notes: "A quick pass over the hardware and color facts. A CRT's phosphor glows for only a few milliseconds, so the image must be refreshed continuously, and a color CRT uses red, green and blue phosphor triads with a shadow mask so each electron beam reaches only its own color. LCD, LED and plasma flat panels share one structure: two perpendicular grids of wires that address the element at each crossing. Double buffering avoids flicker and partial frames: the program draws into the back buffer while the front buffer is shown, then they swap. And because the eye has three types of cones, three primaries are enough: red, green and blue add light on screens, while cyan, magenta and yellow subtract it on paper." },
    { layout: 'mistake', title: 'Traps from the quizzes', topic: 'intro',
      body: String.raw`<ul><li>"Games: computation time not primary": <b>false</b></li><li>"GPUs are always faster than CPUs": <b>false</b></li><li>"NVIDIA is a special-effects company": <b>false</b></li><li>"Immediate mode is more advanced": <b>false</b></li><li>"WebGL accesses the framebuffer through texture maps": <b>true</b></li></ul>`,
      notes: "Five statements from the quizzes. In video games, reducing computation time is not the primary goal: false, games are real time, so speed is primary. GPUs are always faster than CPUs: false, they win only on parallel work. Special effects companies such as NVIDIA run large clusters: false, NVIDIA makes GPUs. Immediate mode is more advanced than retained mode: false, it is the older and slower approach. WebGL provides access to the framebuffer through texture maps: true, it is indirect access." },
    { layout: 'quiz', title: 'Quick check', topic: 'intro',
      body: String.raw`<p>A 1024 &times; 768 display with 8 bits per pixel. How many colors, and how many bytes per buffer?</p><ol type="A"><li>8 colors, 786,432 bytes</li><li>256 colors, 786,432 bytes</li><li>256 colors, 6,291,456 bytes</li><li>16.7 million colors, 2,359,296 bytes</li></ol>`,
      notes: "Work it out. Eight bits give two to the eighth, two hundred fifty-six colors. The pixel count is ten twenty-four times seven sixty-eight, seven hundred eighty-six thousand four hundred thirty-two, and with one byte per pixel that is also the byte count. So the answer is B. Choice C forgot to divide bits by eight. Choice A confuses bits with colors. And D is the twenty-four bit case." },
    { layout: 'summary', title: 'Review summary', topic: 'intro',
      body: String.raw`<ul><li>Framebuffer: ready to be displayed</li><li>Projection: divide by depth; $\theta = 2\tan^{-1}(h/2d)$</li><li>Vertex, clip + assemble, rasterize, fragment</li><li>Only vertex and fragment stages programmable</li><li>Retained mode beats immediate mode</li></ul>`,
      notes: "Five lines to leave with. The framebuffer is memory whose contents are ready to be displayed. Projection divides by depth, and the angle of view is two times the inverse tangent of h over two d. The pipeline order is vertex processing, clipping and assembly, rasterization, fragment processing. Only the vertex and fragment stages are programmable. And retained mode, storing geometry on the GPU, beats immediate mode." },
  ];

  /* ===================================================== EXPLAINERS ===================================================== */
  var exPinhole = [
    { layout: 'title', title: 'Pinhole projection and angle of view', topic: 'intro',
      body: String.raw`Deriving the camera equations with similar triangles`,
      notes: "This explainer builds the pinhole camera equations slowly, from a picture to a formula, and then derives the field of view. These are the first equations of the course and the seed of everything we do in viewing later." },
    { layout: 'diagram', title: 'Step 1: set up the camera', topic: 'intro',
      body: pinholeSVG(false, 'width:1000px'),
      notes: "Here is the side view. The pinhole is at the origin, the camera looks along the z axis, shown in blue, and the film is the back wall at z equals minus d. The box walls are drawn thin. A point in the scene sits at height y and depth z, drawn at the upper right. We want to know where its image lands on the film. We look at the side view because it shows only y and z; the x coordinate works the same way in a top view." },
    { layout: 'diagram', title: 'Step 2: two similar triangles', topic: 'intro',
      body: pinholeSVG(true, 'width:1000px'),
      notes: ["Let's build the picture one piece at a time.",
        "First the ray. Only one ray from the point passes through the tiny hole, and it continues in a straight line until it hits the film, below the axis, at height y p.",
        "Now the big triangle in front of the camera: its corners are the pinhole, the point on the axis at depth z, and the scene point. Its legs are z along the axis and y straight up.",
        "And the small triangle inside the camera: the pinhole, the center of the film, and the image point. Its legs are d along the axis and the image height. Both triangles have a right angle at the axis and share the same angle at the pinhole, because the ray is one straight line. So they are similar."] },
    { layout: 'math', title: 'Step 3: write the proportion', topic: 'intro',
      body: String.raw`<div class="step">$$\frac{\text{image height}}{d} = \frac{y}{z}$$</div><div class="step">$$|y_p| = \frac{y\,d}{z}$$</div><div class="step">$$y_p = -\frac{y}{z/d}\qquad x_p = -\frac{x}{z/d}\qquad z_p = -d$$</div>`,
      notes: ["Similar triangles have proportional sides. Let's turn that into algebra.",
        "Image height over d equals object height over z. Both are the ratio of the vertical leg to the horizontal leg.",
        "Multiply both sides by d. The size of the image is y times d over z. The factor d over z is the scale: doubling the distance halves the image.",
        "The image lands below the axis when the point is above it, so we attach a minus sign. y p equals minus y divided by z over d. The top view gives the same for x, and every image point lies on the film at z p equals minus d."] },
    { layout: 'example', title: 'Step 4: a numeric check', topic: 'intro',
      body: String.raw`<p>$d = 5$, point $(4, 6, 20)$</p><ul><li class="step">Scale $d/z = 5/20 = 1/4$</li><li class="step">$x_p = -1,\ y_p = -1.5,\ z_p = -5$</li><li class="step">Plane in front: $(1,\ 1.5,\ 5)$, upright</li><li class="step">$(8, 12, 40)$ gives the same image: depth is lost</li></ul>`,
      notes: ["Let's test the formula with numbers. The film is five units behind the pinhole, and the point is at four, six, twenty.",
        "The scale factor is d over z, five over twenty, one quarter.",
        "So x p is minus four times a quarter, minus one, and y p is minus six times a quarter, minus one point five, on the film at z equals minus five. Small and upside down.",
        "If we use the synthetic camera's trick and put the image plane in front at z equals plus five, we get one, one point five, five. The same size, but upright.",
        "Now try the point eight, twelve, forty. It is twice as far along the same ray. Eight times five over forty is one, and twelve times five over forty is one point five: the same image point. Projection cannot tell these points apart, which is what we mean by depth being lost."] },
    { layout: 'diagram', title: 'Step 5: the angle of view', topic: 'intro',
      body: String.raw`<div class="cols wide-left"><div class="center">` + fovSVG('width:880px') + String.raw`</div><div><p class="step">$$\tan\frac{\theta}{2} = \frac{h/2}{d}$$</p><p class="step">$$\theta = 2\tan^{-1}\frac{h}{2d}$$</p></div></div>`,
      notes: ["The film has height h. The widest rays the camera can capture are the ones that hit the film's top and bottom edges. The angle between them, theta, is the angle of view.",
        "Cut the figure along the axis. The upper half is a right triangle with the half-angle theta over two at the pinhole, opposite side h over two, and adjacent side d. So tangent of theta over two equals h over two, divided by d.",
        "Solve for theta: theta equals two times the inverse tangent of h over two d. For a rectangular film in 3D, the diagonal replaces h."] },
    { layout: 'example', title: 'Step 6: using the formula', topic: 'intro',
      body: String.raw`<ul><li class="step">$h = 2,\ d = 1$: $\theta = 2\tan^{-1}(1) = 90^\circ$</li><li class="step">$h = 2,\ d = 2$: $\theta = 2\tan^{-1}(0.5) \approx 53.1^\circ$</li><li class="step">$h = 24$ mm, $d = 50$ mm: $\theta \approx 27.0^\circ$</li><li class="step">Doubling $d$ does <b>not</b> exactly halve $\theta$</li></ul>`,
      notes: ["Three quick uses of the formula.",
        "Film height two at distance one: the inverse tangent of one is forty-five degrees, so ninety degrees.",
        "Keep the film at two but move it to distance two: the inverse tangent of one half is about twenty-six point six degrees, so about fifty-three point one degrees. A longer focal length narrows the view.",
        "A real camera with twenty-four millimeter film height and a fifty millimeter lens: two times the inverse tangent of zero point two four, about twenty-seven degrees.",
        "Notice that doubling d took ninety degrees down to about fifty-three, not to forty-five. The relation goes through the inverse tangent, so it is not proportional. Only for small angles is it nearly so."] },
    { layout: 'summary', title: 'What to remember', topic: 'intro',
      body: String.raw`<ul><li>Similar triangles give the scale $d/z$</li><li>Film behind: minus signs, inverted image</li><li>Plane in front: $(x d/z,\ y d/z,\ d)$, upright</li><li>$\theta = 2\tan^{-1}(h/2d)$: longer $d$, narrower view</li></ul>`,
      notes: "To remember: similar triangles give the scale factor d over z, so projection divides by depth. With the film behind the pinhole the image is inverted and the formulas carry minus signs. With the projection plane in front, as in the synthetic camera, the image is x d over z, y d over z, d, upright. And the angle of view is two times the inverse tangent of h over two d, so a longer focal length means a narrower view. In Chapter 5 these same ideas return as the perspective projection matrix and the divide by w." },
  ];

  var exPipeline = [
    { layout: 'title', title: 'How the pipeline stages fit together', topic: 'pipeline',
      body: String.raw`Following a square from vertices to pixels`,
      notes: "This explainer follows one simple object, a square made of two triangles, through every stage of the graphics pipeline, and counts how much work each stage does. The goal is to see why the stages come in this order and what flows between them." },
    { layout: 'bullets', title: 'Why a pipeline at all?', topic: 'pipeline',
      body: String.raw`<ul><li>Same operations on <b>millions</b> of vertices and pixels</li><li>Each vertex handled independently: parallel</li><li>Stages work at once on different data</li><li>Trade-off: more stages, more <b>latency</b>, more <b>throughput</b></li></ul>`,
      notes: "Graphics applies the same operations to huge amounts of data: every vertex gets transformed the same way, and every pixel gets colored by the same rules. That is the ideal situation for a pipeline. While one stage works on one batch of data, the next stage works on the batch before it, so all stages are busy at once. And within a stage, independent items can be processed in parallel by many cores. The cost is latency: each item takes longer to get from the beginning to the end. But what matters for a frame is throughput, how many vertices and pixels finish per second." },
    { layout: 'code', title: 'The input: six vertices', topic: 'pipeline',
      body: String.raw`<pre class="code" data-lang="javascript">var pts = [
  vec2(-0.5, -0.5), vec2( 0.5, -0.5), vec2( 0.5,  0.5),  // tri 1
  vec2(-0.5, -0.5), vec2( 0.5,  0.5), vec2(-0.5,  0.5)   // tri 2
];
gl.bufferData(gl.ARRAY_BUFFER, flatten(pts), gl.STATIC_DRAW);
gl.drawArrays(gl.TRIANGLES, 0, 6);</pre><p class="small">On screen the square covers 100 &times; 100 pixels</p>`,
      notes: "Here is the input. A square is two triangles, and with plain triangles each one lists its own three vertices, so there are six vertices in the array, with two corners repeated. The array is copied to the GPU once with bufferData, and drawArrays with triangles and a count of six starts the pipeline. Suppose that after all the transformations this square covers exactly one hundred by one hundred pixels on screen. Let's follow it." },
    { layout: 'diagram', title: 'Stage by stage', topic: 'pipeline',
      body: pipeSVG(true, 'width:1450px') + String.raw`<p class="small step">Vertex shader: 6 runs · 2 triangles · ~10,000 fragments · fragment shader: ~10,000 runs</p>`,
      notes: ["Watch the data change form as it moves right.",
        "The vertex processor receives the six vertices and runs the vertex shader six times, once per vertex, each independently of the others. Each run outputs a transformed position, and possibly a color.",
        "The primitive assembler groups the vertices three at a time into two triangles, and the clipper checks them against the view volume. Both are fully inside, so both pass unchanged.",
        "The rasterizer works out which pixels each triangle covers. Together they cover ten thousand pixels, so it produces about ten thousand fragments, each with a location, a depth, and interpolated values such as color.",
        "The fragment processor runs the fragment shader once per fragment, about ten thousand times, and decides each final color.",
        "Fragments that survive, here all of them, are written into the framebuffer.",
        "Count the work: six vertex shader runs against ten thousand fragment shader runs. Fragment work usually dominates, which is one reason GPUs have so many cores."] },
    { layout: 'diagram', title: 'Inside the rasterizer', topic: 'pipeline',
      body: String.raw`<div class="cols wide-left"><div class="center">` + RASTER + String.raw`</div><div><ul><li>Which pixel centers lie inside?</li><li>One <b>fragment</b> per covered pixel</li><li>Carries location, color, depth</li><li>Vertex values <b>interpolated</b></li></ul></div></div>`,
      notes: "Zoom in on the rasterizer, the stage that changes the kind of data in the pipeline. Before it, everything is described by vertices. After it, everything is fragments. For each primitive it asks which pixel centers lie inside, shown here as the shaded cells. For each one it produces a fragment, a potential pixel, carrying its location in the framebuffer, a color and a depth. Any value the vertex shader output at the vertices, such as a color or texture coordinates, is interpolated across the triangle, so a fragment halfway between a red vertex and a blue vertex gets a purple color." },
    { layout: 'compare', title: 'Why this order and no other', topic: 'pipeline',
      body: String.raw`<ul><li>Assembly needs <b>processed vertices</b>: after vertex processing</li><li>Clipping needs <b>whole primitives</b>: after assembly</li><li>Rasterizing needs clipped primitives: no work off-screen</li><li>Fragment shading needs <b>fragments</b>: after rasterization</li><li>Depth test and blending decide which fragments become pixels</li></ul>`,
      notes: "The order is forced by the data. Primitive assembly needs vertices in their final positions, so vertex processing comes first. Clipping needs whole primitives, because a triangle whose three vertices are outside the view can still cut across it, so assembly comes before clipping. Rasterization comes after clipping so no time is wasted making fragments that would land off-screen. Fragment processing needs fragments, which only exist after rasterization. And at the end, the depth test discards fragments hidden behind others, and blending can mix a fragment with the color already stored. If you remember why, you never need to memorize the order." },
    { layout: 'summary', title: 'What to remember', topic: 'pipeline',
      body: String.raw`<ul><li>Vertices, primitives, fragments, pixels</li><li>Vertex shader: once per vertex</li><li>Fragment shader: once per fragment</li><li>Primitive assembler: vertices to lines and triangles</li><li>Only the two shader stages are programmable</li></ul>`,
      notes: "The data changes form along the pipeline: vertices, then primitives, then fragments, then pixels. The vertex shader runs once per vertex and the fragment shader once per fragment, which is usually far more often. The primitive assembler creates lines and polygons from vertices, so that clipping can work on whole primitives. And only the vertex and fragment stages are programmable; the rest is fixed hardware." },
  ];

  var exFramebuffer = [
    { layout: 'title', title: 'Framebuffer and display arithmetic', topic: 'intro',
      body: String.raw`Colors, memory and refresh rates by the numbers`,
      notes: "This short explainer practices the three calculations about framebuffers and displays: how many colors a pixel can hold, how much memory a buffer needs, and how fast that memory must be read to keep the screen refreshed." },
    { layout: 'math', title: 'Bits to colors', topic: 'intro',
      body: String.raw`<div class="step">$$N = 2^k$$</div><ul><li class="step">1 bit: 2 colors · 8 bits: 256</li><li class="step">24 bits: $2^{24} = 256^3 = 16{,}777{,}216$</li><li class="step">30 bits (10 per channel, HDR): about 1.07 billion</li></ul>`,
      notes: ["Each bit doubles the number of possible values.",
        "So k bits give two to the k colors.",
        "One bit gives two, black and white. Eight bits give two hundred fifty-six, which is why old systems used color palettes.",
        "Twenty-four bits, eight each for red, green and blue, give two to the twenty-fourth, which is also two hundred fifty-six cubed, about sixteen point eight million.",
        "High dynamic range systems use ten or more bits per channel. Ten per channel is thirty bits, about one point oh seven billion values."] },
    { layout: 'example', title: 'Memory for a 4K display', topic: 'intro',
      body: String.raw`<p>3840 &times; 2160, 32-bit RGBA</p><ul><li class="step">Pixels: $3840 \times 2160 = 8{,}294{,}400$</li><li class="step">One buffer: $8{,}294{,}400 \times 4 = 33{,}177{,}600$ bytes ≈ 33.2 MB</li><li class="step">Front + back + depth: ≈ 99.5 MB</li></ul>`,
      notes: ["Now memory, for a 4 K display with thirty-two bits per pixel.",
        "Thirty-eight forty times twenty-one sixty is about eight point three million pixels, exactly four times full HD.",
        "Thirty-two bits is four bytes, so one buffer is about thirty-three point two million bytes, or thirty-three megabytes.",
        "With front and back color buffers and a depth buffer of the same size, that is three times as much, about one hundred megabytes. Easy for a modern GPU, unthinkable for the first raster systems."] },
    { layout: 'example', title: 'Refresh bandwidth', topic: 'intro',
      body: String.raw`<p>3840 &times; 2160 at 144 Hz, noninterlaced</p><ul><li class="step">$8{,}294{,}400 \times 144 \approx 1.19 \times 10^9$ pixels/s</li><li class="step">Time per pixel ≈ 0.84 ns</li><li class="step">At 4 bytes: ≈ 4.8 GB/s just to scan out</li></ul>`,
      notes: ["Finally the speed. A 4 K gaming monitor refreshing at one hundred forty-four hertz.",
        "Every pixel is read once per refresh: eight point three million times one hundred forty-four, about one point two billion pixels per second.",
        "That leaves less than a nanosecond per pixel, about zero point eight four nanoseconds.",
        "At four bytes per pixel that is close to four point eight gigabytes per second, just to send the image to the screen, before the GPU draws anything. This is why the textbook stresses that framebuffer memory must be fast."] },
    { layout: 'summary', title: 'What to remember', topic: 'intro',
      body: String.raw`<ul><li>Colors: $2^k$</li><li>Bytes: $W H k / 8$, times the number of buffers</li><li>Pixels per second: $W H f$; interlaced uses $f/2$</li><li>Divide bits by 8 for bytes</li></ul>`,
      notes: "Three formulas. Colors equal two to the k. Bytes equal width times height times k over eight, times however many buffers there are. Pixels per second equal width times height times the complete frame rate, which for an interlaced display is half the field rate. And the most common slip in all of these is forgetting to divide bits by eight." },
  ];

  /* ===================================================== PODCAST ===================================================== */
  var script = [
    { speaker: 'A', text: "Welcome to the Chapter 1 episode. This is the chapter that gives you the map of computer graphics: what a graphics system is, how images are formed, and how that leads to the pipeline inside every GPU." },
    { speaker: 'B', text: "Great, because honestly the first week felt like a pile of vocabulary. Framebuffer, rasterizer, fragment. Can we start with what a graphics system actually is?" },
    { speaker: 'A', text: "Sure. The textbook lists six parts: input devices, the CPU, the GPU, memory, the framebuffer, and output devices. Picture a row of boxes. Input devices feed the CPU, where your program runs. The CPU sends data to the GPU. The GPU turns that data into colored dots and writes them into the framebuffer. And the display reads the framebuffer over and over to light the screen." },
    { speaker: 'B', text: "So what exactly is the framebuffer? Is it a chip?" },
    { speaker: 'A', text: "It is a block of memory. The course definition, which showed up on the Week 1 quiz and again on the midterm, is the area of memory whose contents are ready to be displayed. The image is a grid of pixels, short for picture elements, and the framebuffer stores one value per pixel." },
    { speaker: 'B', text: "And resolution and depth are properties of that grid?" },
    { speaker: 'A', text: "Right. Resolution is how many pixels there are, like nineteen twenty by ten eighty, and it determines how much detail you can see. Depth, also called precision, is how many bits each pixel gets, and it determines how many colors are possible. With k bits you get two to the k colors. One bit gives two colors, eight bits give two hundred fifty-six, and twenty-four bits, eight each for red, green and blue, give about sixteen point seven million." },
    { speaker: 'B', text: "Can we do a memory calculation? Those always trip me up." },
    { speaker: 'A', text: "Let's. Full HD is nineteen twenty times ten eighty, which is about two point zero seven million pixels. At twenty-four bits per pixel, that is three bytes each. So one color buffer is about six point two million bytes, roughly six megabytes. The trap is forgetting to divide bits by eight. If you multiply by twenty-four and stop, you get an answer in bits that is eight times too big." },
    { speaker: 'B', text: "Okay. And rasterization is turning shapes into pixels?" },
    { speaker: 'A', text: "Exactly. The program describes geometry, say a triangle by its three corners. Someone has to decide which pixels best represent that triangle and what colors they get. Converting geometric entities into pixel colors and locations in the framebuffer is rasterization, also called scan conversion. On the Week 1 quiz there was a picture of a triangle drawn as a block of square pixels. That picture is rasterization. Next to it was a smoothly lit donut shape, a torus, and that one illustrates shading." },
    { speaker: 'B', text: "Here is something I got wrong. The quiz said, in video games, reducing computation time is not the primary goal, realism is. I said true." },
    { speaker: 'A', text: "A very common mistake. Think about what a game must do. It has to produce a new frame every sixtieth of a second or so while you are pressing buttons. If a frame is late, the game stutters. So for games, reducing computation time is the primary goal. Movies are the opposite. Their frames are computed ahead of time, offline, often on a render farm, and a single frame can take hours. So for movies, realism and detail come first. The statement about games is false, and the matching statement about movies is true." },
    { speaker: 'B', text: "That makes sense. What about displays? The book spends a while on old CRTs." },
    { speaker: 'A', text: "It does, because the vocabulary survives. A cathode-ray tube fires an electron beam at a phosphor-coated screen, and the phosphor glows where the beam hits. There were two ways to steer the beam. A vector display, also called random scan or calligraphic, moves the beam directly along each line segment, like drawing with a pen. A raster display sweeps the beam across every row, top to bottom, and sets each pixel's brightness from the framebuffer." },
    { speaker: 'B', text: "And refresh rate is how often the sweep repeats?" },
    { speaker: 'A', text: "Yes. Phosphor only glows for a few milliseconds, so the picture must be redrawn constantly, or you see flicker. Old systems used sixty hertz in the United States and fifty in much of the world. Now, interlacing. An interlaced display draws the odd rows on one pass and the even rows on the next. At sixty hertz, how many times per second is the complete picture redrawn?" },
    { speaker: 'B', text: "Sixty?" },
    { speaker: 'A', text: "That is the trap. Each pass only covers half the rows, so the complete picture is redrawn thirty times per second. The eye is fooled into seeing sixty because every region of the screen is touched every sixtieth of a second. A noninterlaced display draws every row every pass, so it has to process pixels twice as fast." },
    { speaker: 'B', text: "And flat panels? There was a quiz question with a picture and four technologies." },
    { speaker: 'A', text: "Imagine three layers. The front and back plates each have parallel wires, horizontal on one and vertical on the other. The middle layer holds the light elements. Send a signal down one horizontal and one vertical wire, and the element at their crossing switches. LED panels put diodes in the middle, LCD panels put liquid crystals that change polarization, and plasma panels put a gas that glows. So that picture represents three technologies: plasma, LCD and LED. A color CRT is different. It uses three electron guns, red, green and blue phosphor triads, and a metal shadow mask." },
    { speaker: 'B', text: "So the answer was three, not four. Got it. Then there was double buffering." },
    { speaker: 'A', text: "If your program drew straight into the buffer being displayed, the viewer would sometimes see a half-finished frame, which shows up as flicker or tearing. Double buffering uses two framebuffers. You draw into the hidden back buffer while the front buffer is on screen, then swap. WebGL does this for you." },
    { speaker: 'B', text: "Let's move to cameras. Why does a graphics book talk about pinhole cameras at all?" },
    { speaker: 'A', text: "Because the book's main argument is that computer images should be made the way real images are made, by cameras and eyes. The pinhole camera is the simplest example. Picture a closed box with a tiny hole in the front and film on the back wall. The hole is so small that from each point in the scene, only one ray gets through, so each point lands on exactly one spot on the film." },
    { speaker: 'B', text: "And that is where the projection formula comes from." },
    { speaker: 'A', text: "Right. Put the pinhole at the origin and point the camera along the z axis. The film sits a distance d behind the hole, at z equals minus d. Now look at the camera from the side. A point at height y and depth z sends a ray through the hole down to the film. That ray makes two right triangles: a big one outside the camera with legs y and z, and a small one inside with legs d and the image height. They share the angle at the pinhole, so they are similar triangles, and their sides are proportional. Image height over d equals y over z." },
    { speaker: 'B', text: "So the image height is y times d over z." },
    { speaker: 'A', text: "And since the image lands on the other side of the axis, we add a minus sign. Slowly: y p equals minus y, divided by z over d. Same for x: x p equals minus x, divided by z over d. And z p equals minus d. The key idea is that projection divides by depth. Far objects make small images. That is perspective." },
    { speaker: 'B', text: "The Week 2 quiz had d equals one and the answer was x over z, y over z, one, with no minus signs. Why?" },
    { speaker: 'A', text: "Good catch. Strictly, with the film behind the hole, you get minus signs. But the synthetic camera uses a trick: it puts the image plane in front of the pinhole instead of behind it. Then the image is upright and the formula is x times d over z, y times d over z, d. With d equal to one, that is exactly the quiz answer. The wrong choices multiplied by z or swapped x and y. The idea being tested is division by z." },
    { speaker: 'B', text: "And the field of view?" },
    { speaker: 'A', text: "The film has some height, call it h. The widest rays the camera can capture hit the top and bottom edges of the film. The angle between those two rays is the field of view, theta. Cut that angle in half along the axis, and you get a right triangle with opposite side h over two and adjacent side d. So tangent of theta over two equals h over two d, and theta equals two times the inverse tangent of h over two d." },
    { speaker: 'B', text: "Can you give me numbers?" },
    { speaker: 'A', text: "Film height two at distance one: the inverse tangent of one is forty-five degrees, so the field of view is ninety degrees. Move the film to distance two, and it drops to about fifty-three degrees. That is why the quiz statement, the focal length determines the portion of the world that the camera sees, is true. Longer focal length, narrower view." },
    { speaker: 'B', text: "What about the human eye? Is that just a camera?" },
    { speaker: 'A', text: "Optically, yes. The cornea and lens focus light, the iris acts like an aperture, and the image forms on the retina. The retina has rods, which work in dim light and do not see color, and cones, which do see color. There are three types of cones. Because our color vision comes from just three responses, a display only needs to mix three primaries to match almost any color we can see. That is tristimulus theory, and it is why each pixel stores red, green and blue." },
    { speaker: 'B', text: "And printers use different colors?" },
    { speaker: 'A', text: "Screens emit light, so they mix additively: red plus green gives yellow, and all three give white. Ink absorbs light, so printing mixes subtractively with cyan, magenta and yellow. Cyan absorbs red, magenta absorbs green, yellow absorbs blue, and all three together ideally give black. Printers add real black ink, which is the K in C M Y K." },
    { speaker: 'B', text: "Now the synthetic camera model. What does it add beyond the pinhole?" },
    { speaker: 'A', text: "Four principles. One, objects and the viewer are specified independently, so a graphics library has separate functions for each. Two, images are computed with geometry: draw a line, called a projector, from each point to the center of projection, the C O P, which is the center of the lens. Three, put the projection plane in front of the C O P so the image is upright. Four, place a clipping window on that plane. Think of it as a window frame you look through. Anything outside the pyramid of rays through the window is clipped. Also from Week 2: the camera location is the center of the lens." },
    { speaker: 'B', text: "Then how does this turn into hardware?" },
    { speaker: 'A', text: "History helps. The earliest systems made the main computer redraw a vector display continuously, which overwhelmed it. Display processors took over that job by storing the drawing instructions in their own memory as a display list and replaying it. Then custom chips allowed pipelines. Picture an assembly line. The book's example computes a plus b times c with a multiplier feeding an adder. For one calculation, it is no faster. But with many, the multiplier starts the next product while the adder finishes the previous sum, so results come out twice as fast." },
    { speaker: 'B', text: "So that is throughput versus latency." },
    { speaker: 'A', text: "Exactly. Throughput is how many results come out per second. Latency is how long one item takes to travel through. More stages raise throughput but also raise latency. Graphics is perfect for pipelining, because we apply the same operations to millions of vertices and pixels." },
    { speaker: 'B', text: "Okay, walk me through the four stages slowly." },
    { speaker: 'A', text: "Stage one, vertex processing. Each vertex is handled on its own, mainly to transform its coordinates with four by four matrices, from the model, through the camera, to a projection. It can also compute a color. In WebGL this is the vertex shader. Stage two, clipping and primitive assembly. Vertices are grouped into lines and triangles, then anything outside the view volume is clipped. Stage three, rasterization. The rasterizer finds the pixels each primitive covers and makes a fragment for each one. Stage four, fragment processing. It decides the final color of each fragment, maybe using a texture, and throws away fragments hidden behind others. In WebGL that is the fragment shader. Survivors go into the framebuffer." },
    { speaker: 'B', text: "Why must assembly happen before clipping? Couldn't you just throw away vertices that are off screen?" },
    { speaker: 'A', text: "No, and this is a great question. Imagine a huge triangle whose three corners are all outside the screen, but whose middle passes right across it. If you discarded vertices one by one, you would lose a triangle that should be visible. So clipping has to work on whole primitives, which means you assemble first. The midterm asked what the primitive assembler does. The answer: it creates lines and polygons from vertices." },
    { speaker: 'B', text: "And a fragment is just a pixel?" },
    { speaker: 'A', text: "A potential pixel. It carries a location, a color and a depth. That trio was a Week 2 question. A fragment might be discarded because something closer already covers that pixel, or blended with what is there. Only survivors become pixels. Also, only the vertex and fragment stages are programmable. Clipping, assembly and rasterization are fixed hardware." },
    { speaker: 'B', text: "One more quiz thing: immediate mode versus retained mode." },
    { speaker: 'A', text: "In immediate mode, the old OpenGL way, each vertex is sent to the GPU the moment the program specifies it, and nothing is kept. Redrawing means sending everything again. In retained mode, you build all your vertices in an array and move the whole array to the GPU once, where it stays. Retained mode is much faster and cuts traffic on the bus between CPU and GPU. WebGL is retained. So the statement immediate mode is more advanced is false." },
    { speaker: 'B', text: "Last question. If ray tracing looks so realistic, why not use it for everything?" },
    { speaker: 'A', text: "Because the pipeline's strength is that it handles each primitive independently, so everything runs in parallel and in real time. The cost is that lighting is local: a surface sees the lights but not the other objects, so shadows and reflections between objects need extra tricks. Ray tracing and radiosity are global. They follow light around the whole scene and get those effects naturally, but they are expensive and traditionally run offline, though modern hardware brings ray tracing closer to real time." },
    { speaker: 'B', text: "Can you give me the exam-focused summary?" },
    { speaker: 'A', text: "Here it is. The framebuffer is memory whose contents are ready to be displayed. Resolution sets detail, depth sets colors, two to the k. Memory is width times height times bits, over eight. Games prioritize speed, movies realism. Interlaced at sixty hertz redraws the full frame thirty times a second. LCD, LED and plasma share the grid design, so that figure shows three. Double buffering uses two framebuffers. Pinhole projection divides by z, and the field of view is two times the inverse tangent of h over two d. The camera location is the center of the lens. Fragments carry color, location and depth. The pipeline is vertex shader, primitive assembly and clipping, rasterizer, fragment shader. Retained mode beats immediate mode. And GPUs are not always faster than CPUs. I cannot tell you what will be on any exam, but every one of those has been tested before." },
    { speaker: 'B', text: "That is a lot clearer than my notes. Thanks." },
  ];

  window.SLIDES = window.SLIDES || {};
  window.SLIDES['ch1'] = {
    title: 'Chapter 1: Graphics Systems and Models', chapterLabel: 'Chapter 1 · Graphics Systems and Models',
    slides: main,
    review: { title: 'Chapter 1 quick review', slides: review },
    explainers: [
      { id: 'ch1-pinhole-projection', title: 'Pinhole projection and angle of view', topic: 'intro', slides: exPinhole },
      { id: 'ch1-pipeline-flow', title: 'How the pipeline stages fit together', topic: 'pipeline', slides: exPipeline },
      { id: 'ch1-framebuffer-arithmetic', title: 'Framebuffer and display arithmetic', topic: 'intro', slides: exFramebuffer },
    ],
    audio: { title: 'Chapter 1 podcast: Graphics Systems and Models', script: script },
  };
})();
