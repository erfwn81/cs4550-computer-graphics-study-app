/* Chapter 4 slide decks: Geometric Objects and Transformations. CS4550 Computer Graphics Study Hub. */
window.SLIDES = window.SLIDES || {};
(function () {
  'use strict';
  /* Small SVG helpers: they only build markup with palette classes, so both themes work. */
  var HEAD = { 'sv-x': 'sv-xf', 'sv-y': 'sv-yf', 'sv-z': 'sv-zf', 'sv-acc': 'sv-accf', 'sv-acc2': 'sv-acc2f' };
  function r(v) { return Math.round(v * 10) / 10; }
  function arrow(x1, y1, x2, y2, cls, h) {
    h = h || 16;
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
    var bx = x2 - ux * h, by = y2 - uy * h, w = h * 0.45;
    return '<line class="' + cls + '" x1="' + r(x1) + '" y1="' + r(y1) + '" x2="' + r(bx + ux * 2) + '" y2="' + r(by + uy * 2) + '"/>' +
      '<polygon class="' + (HEAD[cls] || 'sv-dot') + '" points="' + r(x2) + ',' + r(y2) + ' ' + r(bx - uy * w) + ',' + r(by + ux * w) + ' ' + r(bx + uy * w) + ',' + r(by - ux * w) + '"/>';
  }
  function txt(x, y, s, cls, anchor) { return '<text class="' + (cls || 'sv-label') + '" x="' + x + '" y="' + y + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + s + '</text>'; }
  function dot(x, y, rad) { return '<circle class="sv-dot" cx="' + x + '" cy="' + y + '" r="' + (rad || 7) + '"/>'; }
  function svg(vb, w, inner) { return '<svg viewBox="' + vb + '" style="width:' + w + 'px;max-width:100%;display:block;margin:0 auto" role="img">' + inner + '</svg>'; }

  /* Points and vectors: v = P - Q, and the same vector drawn somewhere else. */
  var SVG_PV = svg('0 0 560 290', 560,
    dot(80, 210) + txt(52, 246, 'Q') + dot(300, 90) + txt(300, 72, 'P', 'sv-label', 'middle') +
    arrow(80, 210, 293, 94, 'sv-acc') + txt(170, 125, 'v = P − Q', 'sv-label', 'end') +
    arrow(300, 230, 513, 114, 'sv-muted') + txt(420, 270, 'same v, drawn elsewhere', 'sv-small', 'middle') +
    txt(20, 30, 'A vector has length and direction, but no position.', 'sv-small'));

  /* Affine sums on a triangle, plus a convex hull. */
  var SVG_TRI = svg('0 0 980 335', 900,
    '<polygon class="sv-soft" points="80,250 420,250 250,50"/>' +
    '<line class="sv-muted" x1="200" y1="250" x2="250" y2="50"/>' +
    dot(80, 250) + txt(50, 285, 'P') + dot(420, 250) + txt(420, 285, 'Q') + dot(250, 50) + txt(262, 40, 'R') +
    dot(200, 250, 6) + txt(200, 280, 'S(α)', 'sv-small', 'middle') + dot(222.5, 144.5, 6) + txt(232, 150, 'T(α, β)', 'sv-small') +
    txt(250, 325, 'S on edge PQ, T on segment SR', 'sv-small', 'middle') +
    '<polygon class="sv-soft2" points="560,150 620,60 750,40 880,90 920,200 800,250 640,240"/>' +
    dot(560, 150, 6) + dot(620, 60, 6) + dot(750, 40, 6) + dot(880, 90, 6) + dot(920, 200, 6) + dot(800, 250, 6) + dot(640, 240, 6) +
    dot(700, 130, 6) + dot(780, 160, 6) + dot(660, 175, 6) + dot(830, 150, 6) + dot(740, 205, 6) +
    txt(740, 290, 'convex hull of the points', 'sv-small', 'middle'));

  /* Cross product: u and v in a floor plane, n = u x v points up (right-hand rule). */
  var SVG_CROSS = svg('0 0 660 320', 580,
    '<polygon class="sv-soft" points="150,250 390,250 490,170 250,170"/>' +
    arrow(150, 250, 390, 250, 'sv-x') + txt(392, 285, 'u (along +x)', 'sv-small', 'middle') +
    arrow(150, 250, 250, 170, 'sv-z') + txt(258, 160, 'v (along −z)', 'sv-small') +
    arrow(150, 250, 150, 60, 'sv-y') + txt(162, 60, 'n = u × v (up, +y)', 'sv-small') +
    '<path class="sv-acc2" d="M 225 250 A 75 60 0 0 0 196 213"/>' + arrow(203, 220, 194, 212, 'sv-acc2', 12) +
    txt(330, 220, 'area = |u × v|', 'sv-small', 'middle') +
    txt(560, 60, 'curl right-hand', 'sv-small', 'middle') + txt(560, 88, 'fingers from u', 'sv-small', 'middle') + txt(560, 116, 'toward v: thumb', 'sv-small', 'middle') + txt(560, 144, 'gives n', 'sv-small', 'middle'));

  /* Coordinate system (basis only) vs frame (origin + basis). */
  var SVG_FRAME = svg('0 0 900 330', 820,
    txt(170, 30, 'Coordinate system (basis)', 'sv-small', 'middle') +
    arrow(130, 210, 270, 210, 'sv-x') + txt(275, 216, 'v₁', 'sv-label') +
    arrow(130, 210, 130, 80, 'sv-y') + txt(118, 76, 'v₂', 'sv-label', 'end') +
    arrow(130, 210, 65, 275, 'sv-z') + txt(55, 300, 'v₃', 'sv-label') +
    txt(170, 322, 'vectors only', 'sv-small', 'middle') +
    '<line class="sv-grid" x1="360" y1="20" x2="360" y2="310"/>' +
    txt(640, 30, 'Frame: origin P₀ + basis', 'sv-small', 'middle') +
    arrow(520, 220, 760, 220, 'sv-x') + txt(765, 226, 'v₁') +
    arrow(520, 220, 520, 60, 'sv-y') + txt(508, 60, 'v₂', 'sv-label', 'end') +
    arrow(520, 220, 440, 300, 'sv-z') + txt(420, 300, 'v₃', 'sv-label', 'end') +
    dot(520, 220) + txt(530, 250, 'P₀') +
    '<line class="sv-muted" x1="680" y1="120" x2="680" y2="220"/><line class="sv-muted" x1="520" y1="120" x2="680" y2="120"/>' +
    dot(680, 120) + txt(545, 92, 'P = P₀ + α₁v₁ + α₂v₂ + α₃v₃', 'sv-small') +
    txt(640, 322, 'points and vectors', 'sv-small', 'middle'));

  /* The chain of frames in WebGL. */
  var boxes = ['Model', 'World', 'Eye', 'Clip', 'NDC', 'Window'];
  var subs = ['(object)', '(application)', '(camera)', '(x, y, z, w)', '[−1, 1]³', '(pixels)'];
  var ops = ['model', 'view', 'projection', 'divide by w', 'viewport'];
  var chain = '';
  for (var i = 0; i < 6; i++) {
    var x = 10 + i * 186;
    chain += '<rect class="sv-soft" x="' + x + '" y="70" width="150" height="86" rx="12"/>' + txt(x + 75, 108, boxes[i], 'sv-label', 'middle') + txt(x + 75, 140, subs[i], 'sv-small', 'middle');
    if (i < 5) chain += arrow(x + 152, 113, x + 184, 113, 'sv-line', 12) + txt(x + 168, 52, ops[i], 'sv-small', 'middle');
  }
  chain += '<path class="sv-acc" d="M 20 175 L 20 190 L 500 190 L 500 175"/>' + txt(260, 220, 'model-view matrix (vertex shader)', 'sv-small', 'middle') +
    '<path class="sv-acc2" d="M 568 175 L 568 190 L 1100 190 L 1100 175"/>' + txt(834, 220, 'fixed-function: after the vertex shader', 'sv-small', 'middle');
  var SVG_CHAIN = svg('0 0 1120 235', 1000, chain);

  /* Cube vertex numbering (textbook layout) with the counter-clockwise traversal of the front face. */
  var SVG_CUBE = svg('0 0 560 480', 520,
    '<line class="sv-muted" x1="220" y1="290" x2="100" y2="380"/><line class="sv-muted" x1="220" y1="290" x2="220" y2="60"/><line class="sv-muted" x1="220" y1="290" x2="450" y2="290"/>' +
    '<polygon class="sv-soft" points="100,380 330,380 330,150 100,150"/>' +
    '<polyline class="sv-line" points="100,150 220,60 450,60 450,290 330,380"/><line class="sv-line" x1="330" y1="150" x2="450" y2="60"/>' +
    '<path class="sv-acc2" d="M 160 253 A 38 38 0 1 0 122 215"/>' + arrow(122, 205, 122, 225, 'sv-acc2', 12) +
    txt(215, 468, 'front: 0→3→2→1 (CCW)', 'sv-small', 'middle') +
    txt(78, 410, '0') + txt(334, 412, '3') + txt(304, 140, '2') + txt(76, 146, '1') +
    txt(228, 318, '4') + txt(458, 300, '7') + txt(456, 50, '6') + txt(196, 50, '5') +
    arrow(470, 420, 540, 420, 'sv-x', 12) + txt(545, 428, 'x', 'sv-small') + arrow(470, 420, 470, 350, 'sv-y', 12) + txt(478, 352, 'y', 'sv-small') +
    arrow(470, 420, 432, 448, 'sv-z', 12) + txt(416, 446, 'z', 'sv-small', 'end'));

  /* Positive rotation about z: counter-clockwise when z points at the viewer. */
  var SVG_ROT = svg('0 0 560 330', 520,
    arrow(200, 270, 500, 270, 'sv-x') + txt(505, 278, 'x') + arrow(200, 270, 200, 30, 'sv-y') + txt(188, 32, 'y', 'sv-label', 'end') +
    '<circle class="sv-line" cx="200" cy="270" r="12"/>' + dot(200, 270, 4) + txt(184, 305, 'z out of page', 'sv-small', 'end') +
    '<line class="sv-thin" x1="200" y1="270" x2="388" y2="201.6"/><line class="sv-thin" x1="200" y1="270" x2="268.4" y2="82.1"/>' +
    dot(388, 201.6) + txt(398, 200, 'p = (x, y)', 'sv-small') + dot(268.4, 82.1) + txt(280, 80, 'p′ = (x′, y′)', 'sv-small') +
    '<path class="sv-thin" d="M 290 270 A 90 90 0 0 0 284.6 239.2"/>' + txt(300, 258, 'φ', 'sv-small') +
    '<path class="sv-acc" d="M 340.9 218.7 A 150 150 0 0 0 251.3 129"/>' + arrow(264.5, 133.8, 251.3, 129, 'sv-acc', 14) + txt(320, 160, 'θ', 'sv-label'));

  /* x-shear: the top slides right in proportion to y. */
  var SVG_SHEAR = svg('0 0 560 320', 500,
    arrow(60, 260, 460, 260, 'sv-x') + txt(466, 268, 'x') + arrow(60, 260, 60, 40, 'sv-y') + txt(48, 44, 'y', 'sv-label', 'end') +
    '<polygon class="sv-muted" points="60,260 220,260 220,100 60,100"/>' +
    '<polygon class="sv-soft" points="60,260 220,260 320,100 160,100"/>' +
    '<path class="sv-acc2" d="M 110 260 A 50 50 0 0 0 86.5 217.6"/>' + txt(112, 236, 'θ', 'sv-label') +
    arrow(170, 82, 262, 82, 'sv-acc', 12) + txt(216, 70, 'shift = y cot θ', 'sv-small', 'middle') +
    txt(380, 160, 'x′ = x + y cot θ', 'sv-small') + txt(380, 190, 'y′ = y,  z′ = z', 'sv-small'));

  /* T S versus S T acting on the same point (1, 1). */
  var g = '';
  for (var gx = 0; gx <= 8; gx++) g += '<line class="sv-grid" x1="' + (50 + gx * 60) + '" y1="40" x2="' + (50 + gx * 60) + '" y2="220"/>' + txt(50 + gx * 60, 246, String(gx), 'sv-small', 'middle');
  for (var gy = 0; gy <= 3; gy++) g += '<line class="sv-grid" x1="50" y1="' + (220 - gy * 60) + '" x2="530" y2="' + (220 - gy * 60) + '"/>' + txt(36, 228 - gy * 60, String(gy), 'sv-small', 'end');
  var SVG_ORDER = svg('0 0 760 270', 700, g +
    dot(110, 160) + txt(104, 150, 'p', 'sv-label', 'end') +
    arrow(110, 160, 166, 104, 'sv-acc', 12) + dot(170, 100, 6) + arrow(170, 100, 345, 100, 'sv-acc', 12) + dot(350, 100) +
    arrow(110, 160, 285, 160, 'sv-acc2', 12) + dot(290, 160, 6) + arrow(290, 160, 525, 102, 'sv-acc2', 12) + dot(530, 100) +
    txt(560, 80, 'T S p = (5, 2)', 'sv-small') + txt(560, 110, 'scale first', 'sv-small') +
    txt(560, 160, 'S T p = (8, 2)', 'sv-small') + txt(560, 190, 'translate first', 'sv-small'));

  /* Rotation about a fixed point: T(pf) Rz(θ) T(-pf), shown in four panels. */
  function sq(cx, cy, ang) {
    var c = Math.cos(ang), s = Math.sin(ang), pts = [[30, -30], [30, 30], [-30, 30], [-30, -30]].map(function (p) { return [cx + p[0] * c - p[1] * s, cy - (p[0] * s + p[1] * c)]; });
    return '<polygon class="sv-soft" points="' + pts.map(function (p) { return r(p[0]) + ',' + r(p[1]); }).join(' ') + '"/>' +
      '<line class="sv-acc2" x1="' + r(pts[0][0]) + '" y1="' + r(pts[0][1]) + '" x2="' + r(pts[1][0]) + '" y2="' + r(pts[1][1]) + '"/>' + dot(r(cx), r(cy), 5);
  }
  var fp = '', caps = ['start: center at p_f', 'T(−p_f): to origin', 'Rz(θ): rotate', 'T(p_f): move back'];
  for (var k = 0; k < 4; k++) {
    var ox = 30 + k * 250, oy = 210;
    fp += '<line class="sv-thin" x1="' + ox + '" y1="' + oy + '" x2="' + (ox + 200) + '" y2="' + oy + '"/><line class="sv-thin" x1="' + ox + '" y1="' + oy + '" x2="' + ox + '" y2="' + (oy - 180) + '"/>';
    var atOrigin = (k === 1 || k === 2), ang = (k >= 2) ? Math.PI / 4 : 0;
    fp += sq(atOrigin ? ox : ox + 120, atOrigin ? oy : oy - 90, ang) + txt(ox + 100, 288, caps[k].replace('p_f', 'p<tspan baseline-shift="sub" font-size="16">f</tspan>'), 'sv-small', 'middle');
    if (k < 3) fp += arrow(ox + 205, 120, ox + 240, 120, 'sv-line', 12);
  }
  var SVG_FIXED = svg('0 0 1010 300', 980, fp);
  /* 1D translation is a 2D shear in homogeneous coordinates (x, w). */
  var SVG_SHEAR1D = svg('0 0 760 340', 1000,
    arrow(80, 270, 700, 270, 'sv-line') + txt(706, 278, 'x') + arrow(140, 300, 140, 40, 'sv-line') + txt(128, 46, 'w', 'sv-label', 'end') +
    '<line class="sv-grid" x1="80" y1="120" x2="690" y2="120"/>' + txt(690, 150, 'w = 1: points', 'sv-small', 'end') + txt(690, 300, 'w = 0: vectors', 'sv-small', 'end') +
    '<line class="sv-muted" x1="140" y1="270" x2="260" y2="120"/><line class="sv-muted" x1="140" y1="270" x2="500" y2="120"/>' +
    dot(260, 120) + txt(260, 100, 'p = (1, 1)', 'sv-small', 'middle') + arrow(268, 120, 492, 120, 'sv-acc', 14) + dot(500, 120) + txt(500, 100, 'p′ = (1 + d, 1)', 'sv-small', 'middle') +
    arrow(140, 270, 260, 270, 'sv-acc2', 14) + txt(200, 300, 'v = (1, 0)', 'sv-small', 'middle') + txt(200, 330, 'unchanged: d · 0 = 0', 'sv-small', 'middle') +
    txt(470, 200, 'x′ = x + d·w', 'sv-label'));
  function sized(s, w) { return s.replace(/width:\d+px/, 'width:' + w + 'px'); }

  var main = [
    { layout: 'title', title: 'Geometric Objects and Transformations', topic: 'transforms',
      body: String.raw`Points, vectors, frames, homogeneous coordinates, the colored cube, and the 4×4 matrices that move everything`,
      notes: 'This lecture covers Chapter 4 of Angel and Shreiner, geometric objects and transformations. It is the most mathematical chapter before the midterm, and the ideas come back on the final because viewing and lighting are built on top of them. We start with the three basic objects of geometry: scalars, points and vectors. Then we give them numbers using frames and homogeneous coordinates, which is the single most important idea in the chapter. We build the textbook rotating color cube. And we finish with the transformation matrices themselves: translation, rotation, scaling and shear, how to combine them, and how to send them to a WebGL vertex shader. Have a pencil ready for the worked examples.' },
    { layout: 'bullets', title: 'Roadmap', topic: 'transforms',
      body: String.raw`<ol><li>Points, vectors and affine space</li><li>Frames and homogeneous coordinates</li><li>Modeling the colored cube</li><li>Affine transformations: T, R, S, shear</li><li>Composing transformations and WebGL code</li></ol>`,
      notes: 'Here is the plan. Part one covers points, vectors, lines, convexity, and the dot and cross products. Part two answers the question: what do the numbers of a point actually mean? The answer is a frame, and homogeneous coordinates let one four by four matrix change frames. Part three applies this to a real model, the cube, and introduces vertex order, topology and drawing by elements. Part four writes down the basic transformation matrices and how to recognize them. Part five is about order: why T times S differs from S times T, rotation about a point that is not the origin, and the WebGL code.' },
    { layout: 'section', title: 'Part 1: Points, vectors and affine space', topic: 'geometry', body: String.raw`What exists, and what can be added to what`,
      notes: 'Part one. Before we can transform anything, we need to be precise about what we are transforming. There are only three kinds of objects, and only a few legal ways to combine them. The rules feel fussy at first, but they explain later why translation affects a corner of a cube but not the direction of its surface normal.' },
    { layout: 'two', title: 'Points and vectors', topic: 'geometry',
      body: String.raw`<div class="cols wide-left"><div>` + sized(SVG_PV, 820) + String.raw`</div><div><ul><li><b>Scalar</b>: a number</li><li><b>Point</b>: location only</li><li><b>Vector</b>: length + direction, no position</li></ul></div></div>`,
      notes: 'A scalar is just a number. A point is a location: it has no size and no direction. A vector has a length and a direction but no position. Think of the arrow as a directed line segment. In the picture, the arrow from Q to P is the vector v equals P minus Q. The faded arrow on the right is the same vector, because it has the same length and the same direction. That is the key difference: you may slide a vector anywhere, which is what makes head to tail addition work, but a point is pinned to its location. A velocity, a force, a surface normal or a light direction is a vector. A vertex of a model is a point. Keep asking yourself which one you have, because the two will behave differently when we translate an object.' },
    { layout: 'compare', title: 'Affine space: the allowed operations', topic: 'geometry',
      body: String.raw`<div class="cols"><div class="box acc"><b>Allowed</b><ul><li>vector + vector = vector</li><li>scalar × vector = vector</li><li>point − point = vector</li><li>point + vector = point</li></ul></div><div class="box warn"><b>Not defined</b><ul><li>point + point</li><li>scalar × point</li><li>(except affine sums: weights add to 1)</li></ul></div></div>`,
      notes: 'A vector space contains only scalars and vectors. You can add vectors and scale them. An affine space adds points, together with one new operation: subtracting two points gives a vector, the arrow from one to the other. Rearranged, a point plus a vector gives another point. That is the complete list. Adding two points has no meaning: Los Angeles plus New York is not a place. Multiplying a point by three has no meaning either. There is one important exception, which looks like adding points but is legal: an affine sum, where the weights add up to exactly one. We will see on the next slide that it can always be rewritten using only the allowed operations. A practical consequence: when your code averages vertex positions with weights that sum to one, you are doing legitimate geometry.' },
    { layout: 'math', title: 'Lines and affine sums', topic: 'geometry',
      body: String.raw`$$P(\alpha) = P_0 + \alpha\, d$$<p class="step">$$P(\alpha) = (1-\alpha)\,Q + \alpha\,R \qquad 0 \le \alpha \le 1 \text{ gives the segment}$$</p><p class="step">$$\alpha_1 P_1 + \dots + \alpha_n P_n \text{ is a point when } \textstyle\sum \alpha_i = 1$$</p>`,
      notes: ['The parametric form of a line: start at the point P zero and move along the direction vector d by the amount alpha. Alpha of zero or more gives a ray.',
        'If the line goes through two points Q and R, use d equals R minus Q. Rearranging gives P of alpha equals one minus alpha times Q, plus alpha times R. Alpha equals zero gives Q, alpha equals one gives R, and alpha between zero and one traces the segment between them. Notice the two weights, one minus alpha and alpha, add to one.',
        'That generalizes. A weighted sum of points is a point whenever the weights add to one. This is called an affine sum. It is legal because it can be rewritten as P one plus weighted differences of points, which are vectors. With non-negative weights, the result also stays inside the shape spanned by the points.'] },
    { layout: 'diagram', title: 'Convexity and the convex hull', topic: 'geometry',
      body: sized(SVG_TRI, 1250) + String.raw`<p class="small">Non-negative weights that add to 1 fill the triangle, edges included (barycentric coordinates).</p>`,
      notes: 'An object is convex if the segment between any two of its points stays inside it. The convex hull of a set of points is the smallest convex shape containing all of them: stretch a rubber band around nails and the band is the hull. On the right is the week five quiz picture: the shaded outline is the convex hull. On the left, we build a triangle from affine sums. S of alpha moves along edge P Q. Then T of alpha and beta moves along the dashed segment from S to the third corner R. With alpha and beta both between zero and one, T reaches every point inside the triangle and on its edges. The quiz asked exactly this, and the complete answer includes the perimeter. These weights are the barycentric coordinates of a point, and the rasterizer uses the same weights to blend vertex colors across a triangle.' },
    { layout: 'two', title: 'Dot product and cross product', topic: 'geometry',
      body: String.raw`<div class="cols"><div><p>$u\cdot v = u_xv_x + u_yv_y + u_zv_z$</p><p>$u\cdot v = |u|\,|v|\cos\theta$</p><p>$u \cdot v = 0$: perpendicular</p><p>$|u\times v| = |u|\,|v|\sin\theta$</p><p>$v \times u = -\,u \times v$</p></div><div>` + sized(SVG_CROSS, 700) + String.raw`</div></div>`,
      notes: 'The dot product multiplies matching components and adds them. Geometrically it equals the product of the lengths times the cosine of the angle between the vectors. So it gives you lengths, angles, and a perpendicularity test: a dot product of zero means the vectors are at ninety degrees. The cross product gives a new vector perpendicular to both inputs. Its length is the area of the parallelogram they span, so parallel vectors give zero. Its direction follows the right hand rule: curl the fingers of your right hand from u toward v, and your thumb points along u cross v. In the picture, u points along positive x, v points along negative z, into the screen, and u cross v points straight up along positive y. Swap the order and the result flips. We use this to compute normals of polygons, which decide which side is the front.' },
    { layout: 'example', title: 'Angle between two vectors', topic: 'geometry',
      body: String.raw`<p>Angle between $(2, 2, 1, 0)$ and $(1, 0, 1, 0)$?</p><p class="step">$w = 0$: both are vectors, use $x, y, z$</p><p class="step">$u\cdot v = 2 + 0 + 1 = 3$</p><p class="step">$|u| = \surd 9 = 3,\quad |v| = \surd 2$</p><p class="step">$\cos\theta = \dfrac{3}{3\surd 2} = \dfrac{1}{\surd 2} \;\Rightarrow\; \theta = 45°$</p>`,
      notes: ['This is the week six quiz question. What is the angle between two, two, one, zero and one, zero, one, zero? Try it before I build the answer.',
        'First, notice the fourth number is zero in both. In homogeneous coordinates that marks them as vectors, so we work with the first three components.',
        'The dot product is two times one, plus two times zero, plus one times one, which is three.',
        'The lengths: the first is the square root of four plus four plus one, which is the square root of nine, which is three. The second is the square root of one plus zero plus one, the square root of two.',
        'So cosine theta equals three over three root two, which is one over root two, and the angle is forty five degrees. Exam 1 asked the same thing with two, two, one and zero, one, one, and the answer is again forty five degrees.'] },
    { layout: 'example', title: 'A face normal with the cross product', topic: 'geometry',
      body: String.raw`<p>Triangle $p_0 = (1,0,0)$, $p_1 = (0,1,0)$, $p_2 = (0,0,1)$</p><p class="step">$a = p_1 - p_0 = (-1, 1, 0),\quad b = p_2 - p_0 = (-1, 0, 1)$</p><p class="step">$a\times b = (1\cdot1 - 0\cdot0,\; 0\cdot(-1) - (-1)\cdot1,\; (-1)\cdot0 - 1\cdot(-1)) = (1, 1, 1)$</p><p class="step">$\hat n = (1,1,1)/\surd 3$, away from the origin</p><p class="step">Order $p_0, p_2, p_1$ gives $-(1,1,1)$: the front face flips</p>`,
      notes: ['Now a normal. The triangle has corners one zero zero, zero one zero, and zero zero one, listed in that order. Which way does its normal point?',
        'Make two edge vectors from the first corner. a is p one minus p zero, which is minus one, one, zero. b is p two minus p zero, which is minus one, zero, one.',
        'Cross them, one component at a time, using the formula on the slide. Each component comes out as one, so the normal is one, one, one. Check: its dot product with a and with b is zero.',
        'Divide by the length, root three, to get the unit normal. It points away from the origin, and from that side the corners run counter clockwise.',
        'If we list the corners in the other order, the cross product flips sign. Same plane, opposite normal, so the other side becomes the front. Vertex order carries real information.'] },

    { layout: 'section', title: 'Part 2: Frames and homogeneous coordinates', topic: 'geometry', body: String.raw`What the numbers of a point mean`,
      notes: 'Part two. So far points and vectors were arrows on paper. A computer needs numbers, and numbers only mean something relative to a reference. That reference is a frame. Then we add a fourth coordinate, which sounds like a trick but turns out to be the foundation of the whole transformation pipeline.' },
    { layout: 'diagram', title: 'Coordinate system versus frame', topic: 'geometry',
      body: sized(SVG_FRAME, 1180) + String.raw`<p><b>Frame = origin + basis</b></p>`,
      notes: 'Three linearly independent vectors form a basis, also called a coordinate system. Any vector can be written uniquely as alpha one v one plus alpha two v two plus alpha three v three, and the three alphas are its components. But a basis has no location, so it cannot pin down a point. A frame adds an origin, the point P zero. Now any point is P zero plus a combination of the basis vectors. So frame equals origin plus basis. The week five quiz showed three axes drawn from a labeled origin and asked for the better term. The answer is frame. Graphics uses right handed frames: x to the right, y up, and z coming out of the screen toward you, which in drawings is shown going down and to the left. A three by three matrix can change the basis but never move the origin. For that we need one more coordinate.' },
    { layout: 'math', title: 'Homogeneous coordinates', topic: 'geometry',
      body: String.raw`$$p = \begin{bmatrix}x\\y\\z\\1\end{bmatrix} \text{ point} \qquad v = \begin{bmatrix}x\\y\\z\\0\end{bmatrix} \text{ vector}$$<p class="step">$$T(d)\,p = \begin{bmatrix}1&0&0&d_x\\0&1&0&d_y\\0&0&1&d_z\\0&0&0&1\end{bmatrix}\begin{bmatrix}x\\y\\z\\w\end{bmatrix} = \begin{bmatrix}x + d_x w\\y + d_y w\\z + d_z w\\w\end{bmatrix}$$</p>`,
      notes: ['Here is the fix. Use four numbers. A point gets a fourth coordinate, w, equal to one. A vector gets w equal to zero. Think of w as counting how many times the frame origin is included: once for a point, zero times for a vector. Point minus point gives w equals zero, a vector, and point plus point would give an illegal w of two.',
        'And here is the payoff. Translation, which was an addition, becomes a matrix. The displacement sits in the last column. When you multiply, the displacement gets multiplied by w. For a point, w is one and the displacement is added. For a vector, w is zero and nothing happens. So translation moves points and leaves vectors alone, which is exactly right. This is the most important advantage of homogeneous coordinates: every affine transformation, translation included, becomes a four by four matrix multiplication.'] },
    { layout: 'example', title: 'Translate a point and a vector', topic: 'geometry',
      body: String.raw`<p>Apply $T(2, -1, 3)$ to $(1, 2, 0)$ as a point and as a vector.</p><p class="step">Point $(1, 2, 0, 1)$: $\;(1+2,\; 2-1,\; 0+3,\; 1) = (3, 1, 3, 1)$</p><p class="step">Vector $(1, 2, 0, 0)$: last column × 0 $\Rightarrow (1, 2, 0, 0)$</p><p class="step box acc">Same three numbers, different results. $w$ is preserved.</p>`,
      notes: ['Let us make it concrete. Translate by two, minus one, three. Apply it to the triple one, two, zero, once as a point and once as a vector.',
        'As a point we append w equals one. Each row adds its displacement times one. x becomes one plus two, three. y becomes two minus one, one. z becomes zero plus three, three. And w stays one. The point moved to three, one, three.',
        'As a vector we append w equals zero. The last column is multiplied by zero and contributes nothing, so the vector is unchanged: one, two, zero, zero.',
        'Same three numbers, different results, and the matrix sorted it out automatically. Also notice that w was preserved: the point is still a point and the vector is still a vector. This is why the answer to which affine transformation does not apply to vectors is translation.'] },
    { layout: 'math', title: 'Change of frame as one matrix', topic: 'geometry',
      body: String.raw`<p>New frame: basis $u, v, n$ and origin $p$, written in the old frame</p>$$\begin{bmatrix}u & v & n & p\end{bmatrix} = \begin{bmatrix}u_1&v_1&n_1&p_1\\u_2&v_2&n_2&p_2\\u_3&v_3&n_3&p_3\\0&0&0&1\end{bmatrix}$$<p class="step">converts <b>new</b> coordinates to <b>old</b>; its inverse converts old to new</p><p class="step small">Example: origin $(2,1,0)$, $u = (0,1,0)$, $v = (-1,0,0)$: old point $(3,1,0)$ is new $(0,-1,0)$</p>`,
      notes: ['Changing frames now becomes one matrix. Suppose a new frame has basis vectors u, v and n and origin p, all written in the old frame. Vectors have w equal zero, the origin has w equal one. Put them in a matrix as columns.',
        'This matrix converts coordinates measured in the new frame into the old frame. Its inverse goes the other way, from old to new. In chapter five, the look at camera matrix is built exactly like this.',
        'A small example. Put the new origin at two, one, zero, and turn the axes ninety degrees, so u is zero, one, zero and v is minus one, zero, zero. The old point three, one, zero is one unit to the right of the new origin, which is the negative v direction. So its new coordinates are zero, minus one, zero. A vector with the same numbers would ignore the shifted origin and only feel the turned axes.'] },
    { layout: 'diagram', title: 'Frames in the WebGL pipeline', topic: 'transforms',
      body: sized(SVG_CHAIN, 1420) + String.raw`<p class="small">gl_Position = P · MV · aPosition is in <b>clip</b> coordinates, not yet normalized.</p>`,
      notes: 'A vertex passes through six frames, in this order. Model coordinates, where each object is defined conveniently, for instance a cube centered at the origin. World coordinates, where all objects are placed in one scene. Eye coordinates, where the camera sits at the origin looking down negative z. The model and view matrices are usually multiplied into one model view matrix. Then the projection matrix produces clip coordinates, still with four components and not normalized. That is what the vertex shader writes to gl underscore Position. After the shader, the fixed function hardware divides by w, the perspective division, giving normalized device coordinates in the cube from minus one to one. Finally the viewport maps that cube to pixels in window coordinates. Exam 1 asked for this order, and the classic wrong answer swaps eye and clip. Another trap: the normalized system is N D C, not clip coordinates.' },

    { layout: 'section', title: 'Part 3: Modeling the colored cube', topic: 'geometry', body: String.raw`Vertex lists, facing, topology and drawElements`,
      notes: 'Part three. Let us build a real 3D object: the textbook color cube. It is simple enough to write by hand, but it raises every practical question about meshes: how to store vertices, which way faces point, how colors are filled in, and how to draw efficiently.' },
    { layout: 'two', title: 'The cube: geometry and outward faces', topic: 'geometry',
      body: String.raw`<div class="cols wide-left"><div>` + sized(SVG_CUBE, 640) + String.raw`</div><div><ul><li>8 vertices, 6 faces, 12 triangles</li><li><b>Outward</b>: counter-clockwise seen from outside</li><li>0, 3, 2, 1 out; 0, 1, 2, 3 in</li><li>Right-hand rule: thumb out</li></ul></div></div>`,
      notes: 'The cube has eight vertices, stored once in an array called vertices, in homogeneous coordinates. The front face comes first: zero is front bottom left, one front top left, two front top right, three front bottom right, and four to seven are the back corners. A polygon has two sides, and the order of its vertices tells the system which side is the front. The rule: a face is outward facing if its vertices go counter clockwise when you look at it from outside the object. That is the right hand rule: curl your fingers along the order and your thumb points out. For the front face, zero, three, two, one goes bottom left, bottom right, top right, top left. That is counter clockwise from the front, so it faces out. Zero, one, two, three is the same square traversed the other way, so it faces in.' },
    { layout: 'code', title: 'quad() and colorCube()', topic: 'buffers',
      body: String.raw`<pre class="code" data-lang="javascript">function quad(a, b, c, d) {
  var indices = [a, b, c, a, c, d];      // 2 triangles
  for (var i = 0; i &lt; indices.length; ++i) {
    positions.push(vertices[indices[i]]);
    colors.push(vertexColors[indices[i]]);
  }
}
function colorCube() {                    // all outward
  quad(1, 0, 3, 2);  quad(2, 3, 7, 6);
  quad(3, 0, 4, 7);  quad(6, 5, 1, 2);
  quad(4, 5, 6, 7);  quad(5, 4, 0, 1);
}</pre>`,
      notes: 'Here is how the textbook turns faces into triangles. The quad function takes four vertex indices in outward order and pushes two triangles: a, b, c and a, c, d. So each call produces six vertices and two triangles, which was a week six quiz question. Each vertex also gets a color from the corners of the RGB color cube. Color cube calls quad six times, once per face, always in outward order, giving thirty six vertices for draw arrays with gl dot TRIANGLES. The week six quiz listed the faces as zero, three, two, one, then two, three, seven, six, and so on. Those are just cyclic shifts of the same outward orders, so the answer was: yes, order matters, and these faces are outward facing. If each vertex has a different color, the rasterizer interpolates the colors across each triangle using barycentric weights, which is why the cube shows smooth color gradients.' },
    { layout: 'two', title: 'Topology vs geometry, and drawElements', topic: 'buffers',
      body: String.raw`<div class="cols"><div><ul><li><b>Geometry</b>: where vertices are</li><li><b>Topology</b>: how they connect</li><li>Topology holds when geometry changes</li></ul></div><div><pre class="code" data-lang="javascript">gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,
              iBuffer);
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,
  new Uint8Array(indices),
  gl.STATIC_DRAW);
// 8 vertices + 36 indices
gl.drawElements(gl.TRIANGLES, 36,
  gl.UNSIGNED_BYTE, 0);</pre></div></div>`,
      notes: 'Geometry is where the vertices are. Topology is how they are connected: which vertices make each face, which faces share an edge. For a cube every edge is shared by two faces and every vertex by three, no matter where the vertices are. So topology holds even if geometry changes. The week six quiz flipped this into the false statement that geometry holds when topology changes. The vertex list structure separates the two, and drawing by elements does the same on the GPU. We send the eight vertices once and add an index array of thirty six indices, twelve triangles. The indices go in a buffer bound to gl dot ELEMENT ARRAY BUFFER as a Uint8Array, and we call draw elements with unsigned byte. Draw arrays needs only vertices; draw elements needs vertices and indices. For complex meshes, element arrays are preferred, and with triangle strips the cube needs even fewer indices.' },
    { layout: 'quiz', title: 'Check yourself: which is more efficient?', topic: 'buffers',
      body: String.raw`<p>Which cube implementation is expected to be most efficient?</p><ol type="A"><li>drawArrays, a triangle fan per face</li><li>drawArrays, triangles</li><li>drawElements, triangles</li><li>drawElements, triangle strips</li></ol>`,
      notes: 'Pause and pick an answer. This is the week six quiz question about the rotating cube. ... The expected answer is D, draw elements with triangle strips. Draw elements stores each of the eight vertices once and reuses them through indices, instead of copying positions into a thirty six entry array. Strips share vertices between consecutive triangles, so each face needs four indices instead of six. To draw several separate strips in one call, WebGL 2 supports primitive restart, where the largest index value, two hundred fifty five for unsigned bytes, means start a new strip. A related quiz question asked how to make a render function that already uses draw elements with triangles more efficient: switch to triangle strips. Removing hidden surface removal is never the answer, because the cube would draw incorrectly. Real speed always depends on the hardware, but these are the textbook expectations.' },

    { layout: 'section', title: 'Part 4: Affine transformations', topic: 'transforms', body: String.raw`Translation, rotation, scaling, shear`,
      notes: 'Part four, the transformations themselves. Every matrix in this part is four by four, acts on a column vector written on its right, and has a last row of zero, zero, zero, one. Learn each matrix by what it does to x, y and z, not by memorizing sixteen symbols.' },
    { layout: 'compare', title: 'What affine transformations preserve', topic: 'transforms',
      body: String.raw`<table><tr><th></th><th>Lines</th><th>Angles</th><th>Lengths</th><th>Rigid?</th></tr><tr><td>Translation</td><td>✓</td><td>✓</td><td>✓</td><td>yes</td></tr><tr><td>Rotation</td><td>✓</td><td>✓</td><td>✓</td><td>yes</td></tr><tr><td>Uniform scale</td><td>✓</td><td>✓</td><td>✗</td><td>no</td></tr><tr><td>Non-uniform scale</td><td>✓</td><td>✗</td><td>✗</td><td>no</td></tr><tr><td>Shear</td><td>✓</td><td>✗</td><td>✗</td><td>no</td></tr></table><p class="small">12 degrees of freedom; vectors see only the upper 3×3 block.</p>`,
      notes: 'An affine transformation is a four by four matrix with last row zero, zero, zero, one. It has twelve free entries, so twelve degrees of freedom, but a vector, with w equal zero, only feels the nine entries of the upper three by three block. The defining property: affine transformations preserve lines. Transform a line, p zero plus alpha d, and you get C p zero plus alpha C d, another line. So the pipeline only needs to transform the endpoints of each segment, or the vertices of each triangle, and the rasterizer fills in the rest. Parallel lines stay parallel too. What is not preserved in general is angles and lengths. Shear and non-uniform scaling change angles, and any scaling changes lengths. Translation and rotation preserve everything. They are the rigid body transformations: an object can change position and orientation but not its shape or size.' },
    { layout: 'math', title: 'Translation and scaling', topic: 'transforms',
      body: String.raw`<div class="cols"><div>$$T(d) = \begin{bmatrix}1&0&0&d_x\\0&1&0&d_y\\0&0&1&d_z\\0&0&0&1\end{bmatrix}$$<p class="small">$T^{-1}(d) = T(-d)$</p></div><div>$$S(\beta) = \begin{bmatrix}\beta_x&0&0&0\\0&\beta_y&0&0\\0&0&\beta_z&0\\0&0&0&1\end{bmatrix}$$<p class="small">$S^{-1} = S(1/\beta_x, 1/\beta_y, 1/\beta_z)$; negative factor = reflection</p></div></div>`,
      notes: 'Translation puts the displacement in the last column. Its inverse simply moves back: T of minus d. Scaling puts the three scale factors on the diagonal, with the origin as the fixed point. Its inverse uses the reciprocals. Equal factors give uniform scaling, which keeps the shape. Unequal factors stretch the object and change its angles. A factor between zero and one shrinks, above one enlarges, and a negative factor reflects. For example, scale by minus one, one, one negates x only: that mirrors the object across the plane x equals zero, which is the y z plane. The week six quiz asked exactly that, and Exam 1 showed three mirror images of a figure and expected the answer scaling, scaling, scaling, because a reflection is a scaling with negative factors. Remember that both matrices are about the origin. Scaling an object that is not centered at the origin also moves it.' },
    { layout: 'math', title: 'Rotation about the coordinate axes', topic: 'transforms',
      body: String.raw`<div style="font-size:0.8em">$$R_x = \begin{bmatrix}1&0&0&0\\0&c&-s&0\\0&s&c&0\\0&0&0&1\end{bmatrix}\; R_y = \begin{bmatrix}c&0&s&0\\0&1&0&0\\-s&0&c&0\\0&0&0&1\end{bmatrix}\; R_z = \begin{bmatrix}c&-s&0&0\\s&c&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}$$</div><p class="small">$c = \cos\theta,\ s = \sin\theta$. The axis's row and column are untouched. $R^{-1}(\theta) = R(-\theta) = R^T(\theta)$.</p>`,
      notes: 'These three matrices are the heart of the chapter. In each one, the row and column of the rotation axis look like the identity, because that coordinate does not change. R x leaves x alone and rotates y and z. R z leaves z alone and rotates x and y, with cosine, minus sine in the first row and sine, cosine in the second. R x has the same pattern in the y z block. Now look carefully at R y. Its plus sine is in the top row and its minus sine in the bottom row: the opposite placement. That is not a typo. It is the sign that Exam 1 and Practice Exam 1 tested. The next slide explains why. Finally, a rotation is undone by minus theta, which is just the transpose: rotation matrices are orthogonal.' },
    { layout: 'two', title: 'Positive rotation direction', topic: 'transforms',
      body: String.raw`<div class="cols"><div>` + sized(SVG_ROT, 680) + String.raw`</div><div><p>Positive = counter-clockwise, seen from the $+$ end of the axis</p><p class="step box acc">Cyclic: $x \to y \to z \to x$<br>$R_x$: $y\to z$ · $R_y$: $z \to x$ · $R_z$: $x \to y$</p><p class="step">$R_z(90°)\,(2,1,0) = (-1, 2, 0)$</p><p class="step">$R_y(90°)\,(0,0,1) = (1, 0, 0)$ ✓</p></div></div>`,
      notes: ['In a right handed frame, a positive rotation looks counter clockwise when you stand on the positive end of the axis and look toward the origin. For z, that means looking at the screen with z pointing at you.',
        'Here is the rule that explains every sign. Positive rotations go around cyclically: about x, y turns toward z. About y, z turns toward x. About z, x turns toward y. For R y the plane is z then x, so in x, y, z order the signs look swapped.',
        'Check: rotate two, one, zero by ninety degrees about z. Cosine is zero and sine is one. x prime is zero minus one, so minus one, and y prime is two plus zero, so two. A quarter turn counter clockwise.',
        'And R y of ninety degrees applied to zero, zero, one: x prime is cosine times zero plus sine times one, which is one, and z prime is zero. So z turned into x, as the cyclic rule says. Test one axis like this whenever you doubt a sign.'] },
    { layout: 'diagram', title: 'Shear', topic: 'transforms',
      body: String.raw`<div class="cols"><div>` + sized(SVG_SHEAR, 640) + String.raw`</div><div>$$H_x(\theta) = \begin{bmatrix}1&\cot\theta&0&0\\0&1&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}$$<p class="small">Row = coordinate that changes, column = what it depends on. $H_x^{-1}(\theta) = H_x(-\theta)$</p></div></div>`,
      notes: 'Shear is the fourth basic transformation. Picture a deck of cards: push the top sideways while the bottom stays put. Each point moves in x by an amount proportional to its height y, while y and z stay the same. The amount is set by the angle theta between the slanted side and the x axis: x prime equals x plus y cotangent theta. The matrix has a single off diagonal entry, cotangent theta, in row one, column two. To read any shear matrix, the row of the extra entry tells you which coordinate changes, and the column tells you which coordinate it depends on. An entry of one means cotangent theta equals one, so theta is forty five degrees. The inverse shears back the other way, H of minus theta. Shear is affine but not rigid. The week six quiz showed a sheared cube and asked for its name.' },
    { layout: 'quiz', title: 'Check yourself: name the matrix', topic: 'transforms',
      body: String.raw`<div class="cols"><div>$$A = \begin{bmatrix}1&0&0&0\\0&1&0&0\\0&1&1&0\\0&0&0&1\end{bmatrix}$$</div><div>$$B = \begin{bmatrix}\cos\theta&0&\sin\theta&0\\0&1&0&0\\-\sin\theta&0&\cos\theta&0\\0&0&0&1\end{bmatrix}$$</div></div><p>What transformation is A? What is B?</p>`,
      notes: 'Two matrices from Exam 1. Name each one before I answer. ... Matrix A is the identity except for a one in row three, column two. Row three means z is the coordinate that changes, and column two means it changes in proportion to y. So z prime equals z plus y: a shear along the z axis. The entry is cotangent theta equal to one, so the angle is forty five degrees. The answer was shearing along the z axis characterized by forty five degrees. Matrix B leaves y alone, because the second row and column are the identity, and mixes x and z with cosines and sines. So it is a rotation by theta about the y axis. Check the signs: plus sine top right, minus sine bottom left, the R y pattern. A rotation has cosines on the diagonal and a pair of sines with opposite signs; a shear has a single extra entry.' },

    { layout: 'section', title: 'Part 5: Composing transformations', topic: 'transforms', body: String.raw`Order, fixed points, instances and WebGL code`,
      notes: 'Part five. Real transformations are chains: scale, then rotate, then move. Homogeneous coordinates let us multiply the chain into one matrix. The catch is that matrix multiplication does not commute, so we need a reliable rule for reading the order.' },
    { layout: 'example', title: 'Order matters: T S versus S T', topic: 'transforms',
      body: String.raw`<p>$T = T(3,0,0)$, $S = S(2,2,1)$, $p = (1,1,0)$. Rightmost acts first.</p><div class="step">` + sized(SVG_ORDER, 980) + String.raw`</div><p class="step">$TS$ has last column $(3,0,0)$; $ST$ has $(6,0,0)$: the shift got scaled.</p>`,
      notes: ['With column vectors, the matrix nearest the point acts first. In q equals C B A p, A is applied first, then B, then C. So read a product from right to left. Here is why it matters.',
        'T S p: S acts first, taking one, one to two, two. Then T adds three in x, giving five, two. That is the path that climbs first. S T p: T acts first, taking one, one to four, one. Then S doubles everything, giving eight, two. That is the path that runs to the right first. Same two matrices, different answers.',
        'Look at the matrices. T S keeps the translation column as three. S T multiplies the translation by the scale factor and gets six. Scaling is about the origin, so moving first changes what it does. Two scalings, two translations, or two rotations about the same axis do commute; Practice Exam 1 asked exactly that.'] },
    { layout: 'example', title: 'Rotation about a fixed point', topic: 'transforms',
      body: sized(SVG_FIXED, 1300) + String.raw`<p class="step">$M = T(p_f)\,R_z(\theta)\,T(-p_f)$; with $p_f = (2,1,0)$, $\theta = 90°$: last column $(3, -1, 0)$</p><p class="step">Corner $(3,1,0) \mapsto (0\cdot3 - 1 + 3,\; 3 + 0 - 1,\; 0) = (2, 2, 0)$; center stays put</p>`,
      notes: ['The basic rotation matrix always rotates about the origin. To spin an object about its own center, the fixed point p f, we use three steps, shown in the four panels. Move the center to the origin with T of minus p f. Rotate. Move back with T of p f.',
        'Written as one matrix, M equals T of p f, times R z, times T of minus p f. Read right to left: the vertex meets T of minus p f first. For the center two, one, zero and ninety degrees, the rotation block stays zero, minus one, one, zero, and the last column works out to three, minus one, zero.',
        'Apply it to the corner three, one, zero. x prime is zero times three, minus one, plus three, which is two. y prime is three plus zero minus one, which is two. The corner moves to two, two, zero. R z alone would have sent it to minus one, three, zero.'] },
    { layout: 'example', title: 'The instance transformation M = TRS', topic: 'transforms',
      body: String.raw`<p>Prototype unit cube at origin. Instance: $S(2,1,1)$, then $R_z(90°)$, then $T(5,0,0)$.</p><p class="step">$M = T\,R\,S = \begin{bmatrix}0&-1&0&5\\2&0&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}$</p><p class="step">Corner $(0.5, 0.5, 0.5)$: $S \to (1, 0.5, 0.5)$, $R \to (-0.5, 1, 0.5)$, $T \to (4.5, 1, 0.5)$</p>`,
      notes: ['Modeling uses one prototype per object type, defined at a convenient size, centered at the origin and aligned with the axes. Each copy in the scene is an instance with its own instance transformation: scale it, then orient it, then put it in place. As a product that is M equals T R S, with S on the right because it acts first. Scaling comes first, while the object is still centered.',
        'Here we stretch by two in x, rotate ninety degrees about z, and move five units in x. Multiplying the rotation by the scaling doubles its first column, and the translation fills the last column.',
        'Follow one corner, one half, one half, one half. Scaling gives one, one half, one half. The quarter turn gives minus one half, one, one half. The translation gives four and a half, one, one half. The single matrix gives the same answer directly. Exam 1 also asked you to read a combined matrix back into T, S and R factors.'] },
    { layout: 'math', title: 'General rotation and arbitrary axes', topic: 'transforms',
      body: String.raw`<p>Rotate 45° about $y$, <b>then</b> 45° about $z$:</p>$$\def\arraystretch{1.5}R_z(45°)R_y(45°) = \begin{bmatrix}\tfrac12&-\tfrac{1}{\surd 2}&\tfrac12&0\\\tfrac12&\tfrac{1}{\surd 2}&\tfrac12&0\\-\tfrac{1}{\surd 2}&0&\tfrac{1}{\surd 2}&0\\0&0&0&1\end{bmatrix}$$<p class="step small">Arbitrary axis through $p_0$: $\;T(p_0)\,R_x(-\theta_x)R_y(-\theta_y)\,R_z(\theta)\,R_y(\theta_y)R_x(\theta_x)\,T(-p_0)$</p>`,
      notes: ['Any orientation can be reached with three rotations about the coordinate axes. Practice Exam 1 asked: start with a cube centered at the origin and rotate it forty five degrees about y, then forty five degrees about z. The first rotation goes on the right, so R equals R z of forty five times R y of forty five. With cosine and sine of forty five both one over root two, you get the matrix on the slide. Multiply it out yourself once; it is a great check of the R y signs.',
        'For an axis that is not a coordinate axis, use the same move, solve, undo idea. Translate the fixed point to the origin. Rotate about x and then about y so that the axis lines up with z. Rotate by theta about z. Then undo the alignment rotations and the translation in reverse order. In code, M V dot js rotate with an angle and an axis builds this matrix for you.'] },
    { layout: 'code', title: 'MV.js, the CTM and uniformMatrix4fv', topic: 'shaders',
      body: String.raw`<pre class="code" data-lang="javascript">var ctm = mat4();                        // C = I
ctm = mult(ctm, translate(2, 1, 0));     // C = T(pf)
ctm = mult(ctm, rotateZ(90));            // C = T(pf) R
ctm = mult(ctm, translate(-2, -1, 0));   // C = T(pf) R T(-pf)

var mvLoc = gl.getUniformLocation(program, "uModelViewMatrix");
gl.uniformMatrix4fv(mvLoc, false, flatten(ctm));
// vertex shader: gl_Position = uModelViewMatrix * aPosition;</pre><p class="small">Last specified = first applied. GLSL is column-major; transpose must be <code>false</code>.</p>`,
      notes: 'In MV dot js, mat4 makes an identity, mult multiplies two matrices, and translate, scale, rotate X, rotate Y, rotate Z and rotate build the matrices from this chapter, with angles in degrees. A current transformation matrix starts as the identity and is usually changed by post multiplying, so each new matrix is appended on the right, next to the vertex. That gives the rule: the transformation specified last is applied first. The application gets the uniform location and calls uniform matrix four f v with false and flatten of the matrix. GLSL stores matrices column by column, while MV dot js matrices are written row by row, so flatten converts them, and WebGL requires the transpose flag to be false. The week six quiz asked exactly this.' },
    { layout: 'code', title: 'Spinning the cube in the shader', topic: 'shaders',
      body: String.raw`<pre class="code" data-lang="glsl">uniform vec3 uTheta;                 // degrees
void main() {
  vec3 c = cos(radians(uTheta));
  vec3 s = sin(radians(uTheta));
  mat4 rx = mat4(1.0, 0.0,  0.0, 0.0,  // column 0
                 0.0, c.x,  s.x, 0.0,  // column 1
                 0.0, -s.x, c.x, 0.0,  // column 2
                 0.0, 0.0,  0.0, 1.0);
  // ry, rz built the same way
  vColor = aColor;
  gl_Position = rz * ry * rx * aPosition;
}</pre><p class="small">App sends 3 numbers: <code>gl.uniform3fv(thetaLoc, theta)</code></p>`,
      notes: 'The rotating cube can be animated in three ways. One: rotate the vertices in JavaScript and resend them every frame, which is slow. Two: build the rotation matrix in JavaScript and send its sixteen numbers as a uniform; the vertices stay on the GPU. Three, shown here: send only the three angles, and let the vertex shader compute sines, cosines and the three rotation matrices. Only three numbers per frame, but trig for every vertex. On modern GPUs trig is cheap and vertices run in parallel, so this is often the best choice, though the textbook stresses that it depends on the application. One trap: the mat4 constructor is filled column by column. The second group of four numbers is the second column, zero, cos, sin, zero, which places minus sine in row two and plus sine in row three, exactly the R x matrix. Writing rows instead gives the transpose, a rotation in the opposite direction.' },
    { layout: 'bullets', title: 'Smooth rotation, quaternions, trackball (lighter)', topic: 'transforms',
      body: String.raw`<ul><li>Euler angles: three axis rotations, can look jerky</li><li>Every rotation = one axis + one angle ($Rd = d$)</li><li>Quaternion $r = (\cos\tfrac\theta2,\ \sin\tfrac\theta2\, v)$, $p' = r\,p\,r^{-1}$</li><li>Smooth interpolation, no gimbal lock</li><li>Virtual trackball: axis $n = p_1 \times p_2$</li></ul>`,
      notes: 'This slide is background with lighter emphasis. Orienting objects with three angles about the coordinate axes, the Euler angles, works, but animating between orientations by changing the three angles separately looks jerky, because the viewer sees the individual turns. Any rotation about the origin is really a single rotation about one axis; that axis is the direction d that the matrix leaves unchanged. Quaternions represent such an axis angle rotation with four numbers: the cosine of half the angle and the sine of half the angle times the unit axis. Rotating a point is r times p times r inverse. Quaternions interpolate smoothly and avoid gimbal lock, where two axes line up and a degree of freedom is lost. The virtual trackball uses the same geometry: lift two mouse positions onto a unit sphere, take their cross product as the rotation axis, and use its length, which is the sine of the angle, to set how far to turn.' },
    { layout: 'mistake', title: 'Common mistakes', topic: 'transforms',
      body: String.raw`<ul><li>Reading $ABCp$ left to right (C acts first)</li><li>Rotating about the origin instead of the object's center</li><li>Wrong sine signs in $R_y$</li><li>Translating vectors (w = 0: no effect)</li><li>Clip coordinates called "normalized"</li><li>Vertex order "does not matter"</li></ul>`,
      notes: 'Here are the mistakes that cost the most points. First, reading a matrix product left to right. With column vectors the rightmost matrix acts first, so translate then scale is S T p. Second, forgetting that basic rotation and scaling matrices use the origin as the fixed point. To rotate about a center, sandwich the rotation between T of p f and T of minus p f. Third, putting the minus sine in the wrong place in R y. Test with zero, zero, one: a positive rotation about y must send it toward positive x. Fourth, translating a vector. Normals and directions have w equal zero and are unaffected by translation. Fifth, calling clip coordinates normalized. Only N D C, after dividing by w, are normalized. Sixth, thinking vertex order inside quad does not matter, or that the z buffer decides the facing. Order defines the front face; the z buffer only decides which surface is nearest.' },
    { layout: 'tip', title: 'Exam tips', topic: 'transforms',
      body: String.raw`<ul><li>Find the fixed axis to name a rotation</li><li>Off-diagonal 1: shear at 45°, row = changed coordinate</li><li>"Translate then scale" = $STP$</li><li>Homogeneous advantage: all affine maps are matrices (true)</li><li>Frames: model, world, eye, clip, NDC, window</li><li>quad: 2 triangles; CCW from outside = outward</li></ul>`,
      notes: 'Some patterns from the quizzes and exams. To name a rotation matrix, find the row and column that look like the identity: that is the axis. Then check the sign pattern. A single off diagonal one is a forty five degree shear: the row names the coordinate that changes and the column the one it depends on. Translation followed by scaling applied to P is S T P. The true or false statement about the most important advantage of homogeneous coordinates is true, and so is the statement that affine transformations preserve lines. The frames go model, world, eye, clip, normalized device, window. A quad call makes two triangles, and counter clockwise from outside means outward facing. None of this is guaranteed to appear, but these are the patterns the course has used.' },
    { layout: 'quiz', title: 'Check yourself: order of application', topic: 'transforms',
      body: String.raw`<ol><li>In $p' = ABCp$, which matrix is applied first?</li><li>Write "translate by $T$, then scale by $S$" applied to $P$.</li><li>In code: <code>ctm = mult(rotateZ(30), translate(4,0,0))</code>. What happens to a vertex first?</li></ol>`,
      notes: 'Three quick ones. Pause after each. ... One: in p prime equals A B C p, C is applied first, because it is nearest the point. This was the week six quiz. Two: translation followed by scaling applied to P is S T P. T sits next to P because it acts first. Exam 1 and Practice Exam 1 both offered T S P as a distractor. Three: the CTM equals R z of thirty times T of four, zero, zero. The translation is on the right, so the vertex is first moved four units along x and then rotated thirty degrees about the origin, which swings it around the origin rather than spinning it in place. If you got all three, you have the single most important habit of this chapter: read the matrices from right to left.' },
    { layout: 'summary', title: 'Summary', topic: 'transforms',
      body: String.raw`<ul><li>Point − point = vector; affine sums need weights summing to 1</li><li>Frame = origin + basis; points $w=1$, vectors $w=0$</li><li>Model → world → eye → clip → NDC → window</li><li>Cube: vertex list + indices, CCW from outside</li><li>$T$, $S$, $R_x$, $R_y$, $R_z$, $H$ as 4×4 matrices</li><li>Rightmost first: $T(p_f)RT(-p_f)$, $TRS$, <code>flatten</code> + <code>false</code></li></ul>`,
      notes: 'To summarize. Points have position, vectors have direction and length. Point minus point is a vector, point plus vector is a point, and points can only be combined in affine sums whose weights add to one. A frame is an origin plus a basis, and in homogeneous coordinates points have w equal one and vectors w equal zero, which makes every affine transformation, translation included, a four by four matrix. The pipeline frames run model, world, eye, clip, normalized device and window. The cube is stored as a vertex list plus indices, with faces listed counter clockwise from outside. Know the translation, scaling, three rotation and shear matrices, including the R y signs. Read products from right to left: rotation about a fixed point is T of p f, R, T of minus p f, and the instance transformation is T R S. And send matrices with uniform matrix four f v, transpose false, and flatten.' }
  ];

  var review = [
    { layout: 'title', title: 'Chapter 4 quick review', topic: 'transforms', body: String.raw`The formulas, the orders and the traps`,
      notes: 'This is the quick review of Chapter 4, geometric objects and transformations. In about seven minutes we go through the formulas you should be able to write from memory, the orders you must get right, and the traps that show up again and again in quiz and exam options.' },
    { layout: 'bullets', title: 'Points, vectors, affine space', topic: 'geometry',
      body: String.raw`<ul><li>point − point = vector; point + vector = point</li><li>No point + point (unless weights sum to 1)</li><li>Convex combinations fill the convex hull (edges included)</li><li>Coordinate system = basis; <b>frame = origin + basis</b></li></ul>`,
      notes: 'Points are locations, vectors are directions with lengths. Point minus point gives a vector, point plus vector gives a point, and that is the only bridge between them. You cannot add points, except in an affine sum, where the weights add up to one. If the weights are also non negative, you stay inside the convex hull, the smallest convex shape around the points. For a triangle, those weights reach every point inside and on the edges. A basis, or coordinate system, has no origin and describes only vectors. A frame is an origin plus a basis and can describe points. When a quiz shows axes drawn from a labeled origin, the term is frame.' },
    { layout: 'math', title: 'Dot, cross, normal', topic: 'geometry',
      body: String.raw`$$\cos\theta = \frac{u\cdot v}{|u|\,|v|}\qquad n = (p_1-p_0)\times(p_2-p_0)$$<p class="small">$(2,2,1,0)$ and $(1,0,1,0)$: $3/(3\surd 2) \Rightarrow 45°$. Reverse the vertex order and $n$ flips.</p>`,
      notes: 'The angle formula: cosine theta equals u dot v over the product of the lengths. For homogeneous vectors ignore the zero in the fourth place. The standard quiz pair, two, two, one, zero and one, zero, one, zero, has dot product three and lengths three and root two, so cosine theta is one over root two and the angle is forty five degrees. The normal of a triangle is the cross product of two edges from the same corner, p one minus p zero cross p two minus p zero. Its direction follows the right hand rule, and reversing the vertex order flips it. A zero dot product means perpendicular; a zero cross product means parallel.' },
    { layout: 'math', title: 'Homogeneous coordinates', topic: 'geometry',
      body: String.raw`$$\text{point } (x,y,z,1)\qquad \text{vector } (x,y,z,0)$$<ul><li>Translation moves points, not vectors</li><li>All affine maps become 4×4 matrices (the key advantage)</li><li>Last row $(0,0,0,1)$ keeps $w$</li></ul>`,
      notes: 'Points get w equals one, vectors w equals zero. The translation sits in the last column of the matrix and is multiplied by w, so it moves points and leaves vectors alone. That is why translation is the affine transformation that does not apply to vectors. The key advantage of homogeneous coordinates: every affine transformation, translation included, is a four by four matrix, so any chain of them can be multiplied into one matrix. An affine matrix has last row zero, zero, zero, one, so points stay points and vectors stay vectors. A change of frame is a matrix whose columns are the new basis vectors and the new origin.' },
    { layout: 'bullets', title: 'Frames in WebGL', topic: 'transforms',
      body: String.raw`<p class="big">Model → World → Eye → Clip → NDC → Window</p><ul><li>model-view: model to eye; projection: eye to clip</li><li>Clip is <b>not</b> normalized; divide by $w$ gives NDC $[-1,1]^3$</li><li>Viewport: NDC to pixels</li></ul>`,
      notes: 'Memorize the order of frames: model, world, eye, clip, normalized device, window. The model view matrix takes model coordinates through world to eye coordinates. The projection matrix takes eye coordinates to clip coordinates, which is what the vertex shader outputs in gl underscore Position. Clip coordinates are not normalized. The fixed function hardware divides by w to get normalized device coordinates, the cube from minus one to one, and the viewport maps that to pixels. The two traps: swapping eye and clip, and calling clip coordinates normalized.' },
    { layout: 'math', title: 'The basic matrices', topic: 'transforms',
      body: String.raw`$$R_x\!=\!\begin{bmatrix}1&0&0\\0&c&-s\\0&s&c\end{bmatrix}\; R_y\!=\!\begin{bmatrix}c&0&s\\0&1&0\\-s&0&c\end{bmatrix}\; R_z\!=\!\begin{bmatrix}c&-s&0\\s&c&0\\0&0&1\end{bmatrix}$$<p class="small">(upper 3×3 blocks shown) $\;T$: shift in last column. $S$: factors on diagonal, negative = reflection. $H_x$: $\cot\theta$ in row 1, column 2.</p>`,
      notes: 'Here are the upper three by three blocks of the rotation matrices. The row and column of the axis are identity. R x and R z have minus sine above the diagonal; R y has plus sine in the top row and minus sine in the bottom row, because a positive rotation about y turns z toward x. Rotation inverses are transposes. Translation puts the shift in the last column, and its inverse is the opposite shift. Scaling puts factors on the diagonal, and a negative factor reflects: scale by minus one, one, one reflects about the y z plane. The x shear puts cotangent theta in row one, column two, and its inverse is the shear by minus theta.' },
    { layout: 'tip', title: 'Identify a matrix fast', topic: 'transforms',
      body: String.raw`<ul><li>Identity row and column = rotation axis</li><li>Only diagonal entries = scaling (negative = reflection)</li><li>One off-diagonal entry = shear (row changes, column drives)</li><li>Entry 1 = 45° (cot 45° = 1)</li><li>Last column = translation</li></ul>`,
      notes: 'A quick recipe for naming a matrix. Look at the last column first: anything nonzero above the bottom is a translation. Then look at the upper three by three block. If it is diagonal, it is a scaling, and a negative entry means a reflection. If there is exactly one extra entry off the diagonal, it is a shear: the row of that entry is the coordinate that changes and the column is the coordinate driving it, and an entry of one means forty five degrees. If one row and column are identity and the other two mix cosines and sines with opposite signs, it is a rotation about that axis. Rotation plus translation together is a rigid body transformation, as in the week six quiz.' },
    { layout: 'compare', title: 'Order: read right to left', topic: 'transforms',
      body: String.raw`<div class="cols"><div class="box acc"><ul><li>$ABCp$: C first</li><li>Translate then scale: $STP$</li><li>Fixed point: $T(p_f)\,R\,T(-p_f)$</li><li>Instance: $TRS$</li></ul></div><div class="box warn"><ul><li>$T(3,0,0)S(2,2,1)(1,1,0) = (5,2,0)$</li><li>$S(2,2,1)T(3,0,0)(1,1,0) = (8,2,0)$</li><li>Commute: two scalings, two translations, same-axis rotations</li></ul></div></div>`,
      notes: 'The order rule: the matrix nearest the point acts first, so read right to left. In A B C p, C is first. Translation followed by scaling is S T P. Rotation about a fixed point is T of p f, then R, then T of minus p f, written left to right, with T of minus p f acting first. The instance transformation is T R S: scale, rotate, then translate. On the right, the numbers: translate by three after scaling by two takes one, one to five, two, but translate first and scale second gives eight, two. Pairs that commute: two scalings, two translations, and two rotations about the same axis. Two rotations about different axes do not. And in MV dot js code, the transformation specified last is applied first.' },
    { layout: 'bullets', title: 'Cube and WebGL facts', topic: 'buffers',
      body: String.raw`<ul><li>quad(a,b,c,d) → triangles (a,b,c), (a,c,d)</li><li>CCW from outside = outward (right-hand rule)</li><li>Topology holds when geometry changes</li><li>drawElements: vertices + indices; strips most efficient</li><li><code>gl.uniformMatrix4fv(loc, false, flatten(M))</code>: column-major</li></ul>`,
      notes: 'The cube facts. The quad function makes two triangles, a b c and a c d. Faces are outward when listed counter clockwise from outside, which is the right hand rule, and order does matter. Topology, the connectivity, holds when geometry, the positions, changes; not the other way around. Draw arrays uses only a vertex array; draw elements uses vertices plus an index array in an element array buffer, which separates geometry from topology, and with triangle strips it is the expected most efficient cube. Matrices go to the shader with uniform matrix four f v, transpose false, and flatten, because GLSL is column major. Remember that the mat4 constructor in GLSL is filled column by column too.' },
    { layout: 'mistake', title: 'Traps in the answer options', topic: 'transforms',
      body: String.raw`<ul><li>$TSP$ offered for "translate then scale"</li><li>"Geometry holds if topology changes" (false)</li><li>"Clip coordinates are normalized" (false)</li><li>$R_y$ with the $R_z$ sign pattern</li><li>Eye and clip swapped in the frame order</li></ul>`,
      notes: 'Finally the distractors that keep appearing. T S P offered for translate then scale; the right answer is S T P. Geometry holds even if topology changes; false, it is topology that holds. Clip coordinates are a normalized system; false, normalized device coordinates come after the divide by w. An R y matrix drawn with the sign pattern of R x or R z, which is actually a rotation by minus theta. And the frame order with eye and clip swapped. If you can spot these five, you will avoid most of the easy point losses on this chapter. Good luck.' }
  ];

  var exHomog = [
    { layout: 'bullets', title: 'The problem with three numbers', topic: 'geometry',
      body: String.raw`<ul><li>$(1, 2, 3)$: a point or a vector? Can't tell.</li><li>Rotation, scaling: $p' = Mp$ (3×3 matrix)</li><li>Translation: $p' = p + d$ (an addition)</li><li class="box warn">No 3×3 matrix can do $p + d$: it always sends $0$ to $0$</li></ul>`,
      notes: 'Homogeneous coordinates often feel like a magic trick, so let us build them up slowly. Start with what goes wrong with three numbers. First, the triple one, two, three could be a point or a vector, and the computer cannot tell. Second, rotations and scalings are matrix multiplications, but translation is an addition: p prime equals p plus d. We would love a single tool, so that a whole chain of operations collapses into one matrix. But no three by three matrix can translate: any matrix times the zero vector is zero, so the origin can never move. We need something extra.' },
    { layout: 'math', title: 'Add a fourth coordinate', topic: 'geometry',
      body: String.raw`$$P = \alpha_1v_1 + \alpha_2v_2 + \alpha_3v_3 + \mathbf{1}\cdot P_0 \;\to\; (\alpha_1,\alpha_2,\alpha_3,1)$$<p class="step">$$w = \delta_1v_1 + \delta_2v_2 + \delta_3v_3 + \mathbf{0}\cdot P_0 \;\to\; (\delta_1,\delta_2,\delta_3,0)$$</p><p class="step">point − point: $w = 0$ (vector) · point + vector: $w = 1$ (point) · point + point: $w = 2$ (illegal)</p>`,
      notes: ['In a frame with origin P zero, any point is the origin plus a combination of the basis vectors. Write the origin explicitly with a coefficient of one, and collect the four coefficients. That is the homogeneous representation of a point: x, y, z, one.',
        'A vector does not involve the origin at all, so its coefficient on P zero is zero. A vector is x, y, z, zero. The fourth number, called w, simply records how many copies of the origin are included.',
        'Now the affine rules enforce themselves. Point minus point: one minus one is zero, so the result is a vector. Point plus vector: one plus zero is one, a point. Point plus point: w would be two, which is not a point or a vector. The bookkeeping that was fussy before is now automatic.'] },
    { layout: 'diagram', title: 'Translation becomes a shear one dimension up', topic: 'geometry',
      body: sized(SVG_SHEAR1D, 1150) + String.raw`<p class="small">$\begin{bmatrix}x'\\w'\end{bmatrix} = \begin{bmatrix}1&d\\0&1\end{bmatrix}\begin{bmatrix}x\\w\end{bmatrix}$: points ($w=1$) slide by $d$, vectors ($w=0$) do not move</p>`,
      notes: 'Here is the picture that makes it click, in the smallest case. One dimensional points live on a line. Translating them by d is an addition. Now add the w coordinate and draw the plane with x across and w up. Points live on the horizontal line w equals one; vectors live on the line w equals zero. The two by two matrix with rows one, d and zero, one is a shear: it slides each horizontal line sideways by d times its height w. On the line w equals one, every point slides by exactly d, which is a translation. On the line w equals zero, nothing moves, which is exactly what should happen to a vector. So translation in n dimensions is a linear map, a shear, in n plus one dimensions. In 3D it is the same story with a four by four matrix.' },
    { layout: 'example', title: 'Worked example: one matrix, two behaviors', topic: 'geometry',
      body: String.raw`<p>$T(4, 0, -1)$ applied to $p = (2, 3, 5, 1)$ and $v = (2, 3, 5, 0)$</p><p class="step">$Tp = (2 + 4,\; 3 + 0,\; 5 - 1,\; 1) = (6, 3, 4, 1)$</p><p class="step">$Tv = (2, 3, 5, 0)$, unchanged</p><p class="step">Check: $Tp - Tq$ for two points equals $p - q$: differences (vectors) never feel translation</p>`,
      notes: ['Let us apply the translation by four, zero, minus one to the triple two, three, five, once with w equals one and once with w equals zero.',
        'For the point, each row adds its shift times one. x becomes six, y stays three, z becomes four, and w stays one. The point moved.',
        'For the vector, the shift is multiplied by zero. The vector stays two, three, five, zero.',
        'Here is a nice consistency check. Translate two points p and q and subtract: T p minus T q. Both moved by the same amount, so the difference is still p minus q. The vector between two points is unaffected by translation, which matches what the matrix does to w equals zero tuples. The algebra and the geometry agree.'] },
    { layout: 'example', title: 'Change of frame: columns are axes and origin', topic: 'geometry',
      body: String.raw`<p>New origin $(2,1,0)$, $u_1 = (0,1,0)$, $u_2 = (-1,0,0)$, $u_3 = (0,0,1)$</p><p class="step">$$C^{-1} = \begin{bmatrix}0&-1&0&2\\1&0&0&1\\0&0&1&0\\0&0&0&1\end{bmatrix} \text{ (new} \to \text{old)}$$</p><p class="step">$$C = \begin{bmatrix}0&1&0&-1\\-1&0&0&2\\0&0&1&0\\0&0&0&1\end{bmatrix} \text{ (old} \to \text{new)}$$</p><p class="step">Old point $(1,0,0,1) \to (-1,1,0,1)$; old vector $(1,0,0,0) \to (0,-1,0,0)$</p>`,
      notes: ['Homogeneous coordinates also make a change of frame a single matrix. Here the new frame has its origin at two, one, zero, and its axes turned ninety degrees about z.',
        'Put the new basis vectors and the new origin into the columns, with w equals zero for the vectors and one for the origin. This matrix takes coordinates in the new frame and returns coordinates in the old frame. For example new coordinates one, zero, zero, one mean the new origin plus u one, and the matrix returns two, two, zero.',
        'The inverse takes old coordinates to new. Undo the shift and undo the rotation, and you get rows zero, one, zero, minus one, then minus one, zero, zero, two. Multiply the two matrices and you get the identity.',
        'Now convert the old triple one, zero, zero. As a point it becomes minus one, one, zero, because it feels the moved origin. As a vector it becomes zero, minus one, zero, because it only feels the turned axes. Same numbers in, different numbers out, decided entirely by w.'] },
    { layout: 'summary', title: 'Homogeneous coordinates in one slide', topic: 'geometry',
      body: String.raw`<ul><li>Points $w = 1$, vectors $w = 0$</li><li>Translation = last column, multiplied by $w$</li><li>All affine maps are 4×4 matrices and compose by multiplication</li><li>Frame change: columns = new axes + new origin</li><li>Later: $w \ne 1$ after projection, then divide by $w$</li></ul>`,
      notes: 'To wrap up. Points carry w equals one and vectors w equals zero, so the coordinates themselves know which is which. Translation lives in the last column and is multiplied by w, so it moves points and not vectors. Every affine transformation becomes a four by four matrix, and a chain of them is just a product, which is the most important advantage of homogeneous coordinates and the reason a vertex shader can do all of its work with one matrix multiplication. A change of frame is a matrix whose columns are the new axes and origin. And a preview of chapter five: after a perspective projection, w is no longer one, and the hardware divides by w to get back to ordinary coordinates.' }
  ];

  var exOrder = [
    { layout: 'math', title: 'Reading a matrix product', topic: 'transforms',
      body: String.raw`$$q = C\,(B\,(A\,p)) = (CBA)\,p$$<p class="step">The matrix <b>nearest the point</b> acts first: A, then B, then C</p><p class="step">$p' = ABCp$: <b>C</b> first (Week 6 quiz)</p>`,
      notes: ['This explainer is about the one habit that decides most transformation questions: reading matrix products in the right direction. We use column vectors, written to the right of the matrix. If we apply A to p, then B to the result, then C, we write C of B of A p. Because matrix multiplication is associative, we can drop the parentheses and precompute M equals C B A.',
        'So the matrix closest to the point acts first. Read from right to left, the way the point experiences it.',
        'The week six quiz asked: in p prime equals A B C p, which transformation is applied first? The answer is C. Not A, and it certainly does matter.'] },
    { layout: 'example', title: 'Same matrices, different order', topic: 'transforms',
      body: sized(SVG_ORDER, 1000) + String.raw`<p class="step">$TS\,p$: $(1,1) \to (2,2) \to (5,2)$</p><p class="step">$ST\,p$: $(1,1) \to (4,1) \to (8,2)$</p>`,
      notes: ['Take T, a translation by three in x, and S, a scaling by two in x and y, and the point one, one.',
        'T S p: S is nearest the point, so scale first: one, one becomes two, two. Then translate: five, two.',
        'S T p: translate first: four, one. Then scale: eight, two. The translation got doubled along with everything else, because scaling is about the origin and the point was already pushed away from it.'] },
    { layout: 'math', title: 'Where the difference lives', topic: 'transforms',
      body: String.raw`$$TS = \begin{bmatrix}2&0&0&3\\0&2&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix} \qquad ST = \begin{bmatrix}2&0&0&\mathbf{6}\\0&2&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}$$<p class="small">"Translate then scale" applied to $P$ is $STP$ (Exam 1, Practice Exam 1)</p>`,
      notes: 'Multiply the matrices and the difference is visible in one entry. In T S, the scaling sits on the diagonal and the translation column stays three. In S T, the scaling multiplies the translation column too, and three becomes six. The upper left block is identical in both. So the order affects where the object ends up, even when the shape is the same. This is why the exam question, what is a translation followed by a scaling applied to P, has the answer S T P. T is written next to P because T acts first. The distractor T S P describes the opposite order.' },
    { layout: 'code', title: 'In code: last specified, first applied', topic: 'shaders',
      body: String.raw`<pre class="code" data-lang="javascript">var ctm = mat4();                    // I
ctm = mult(ctm, translate(5, 0, 0)); // T
ctm = mult(ctm, rotateZ(90));        // T R
ctm = mult(ctm, scale(2, 1, 1));     // T R S
// vertex: S first, then R, then T</pre><p class="small">Post-multiplying appends on the right, next to the vertex.</p>`,
      notes: 'In MV dot js and in most graphics systems, the current transformation matrix is changed by post multiplication: the new matrix is appended on the right. So when the code says translate, then rotate, then scale, the matrix built is T R S, and the vertex meets S first. The rule in the textbook: the transformation specified last is the one applied first. It looks backwards at first, but it lets the code read exactly like the formula. A useful way to think about it: the code builds the formula from left to right, and the vertex walks through it from right to left. This particular sequence is an instance transformation: scale the prototype, orient it, then place it.' },
    { layout: 'example', title: 'Practice Exam 1: 45° about y, then 45° about z', topic: 'transforms',
      body: String.raw`<p class="step">First rotation on the right: $R = R_z(45°)\,R_y(45°)$</p><p class="step">Row 1 of $R_z$: $(\tfrac{1}{\surd 2}, -\tfrac{1}{\surd 2}, 0)$ · columns of $R_y$ → $(\tfrac12,\; -\tfrac{1}{\surd 2},\; \tfrac12)$</p><p class="step">Row 3 of $R_z$: $(0, 0, 1)$ → row 3 of $R_y$: $(-\tfrac{1}{\surd 2}, 0, \tfrac{1}{\surd 2})$</p><p class="step">$$\def\arraystretch{1.5}R = \begin{bmatrix}\tfrac12&-\tfrac{1}{\surd 2}&\tfrac12&0\\\tfrac12&\tfrac{1}{\surd 2}&\tfrac12&0\\-\tfrac{1}{\surd 2}&0&\tfrac{1}{\surd 2}&0\\0&0&0&1\end{bmatrix}$$</p>`,
      notes: ['Here is the Practice Exam 1 problem. A cube centered at the origin is rotated forty five degrees about y and then forty five degrees about z. Find the matrix.',
        'First decide the order. The y rotation happens first, so it goes on the right: R equals R z of forty five times R y of forty five.',
        'Now multiply, using cosine equals sine equals one over root two. Row one of R z is one over root two, minus one over root two, zero. Against the first column of R y, which is one over root two, zero, minus one over root two, we get one half. Against the second column, zero, one, zero, we get minus one over root two. Against the third column, one over root two, zero, one over root two, we get one half.',
        'Row three of R z is zero, zero, one, so it just copies row three of R y: minus one over root two, zero, one over root two.',
        'Row two works the same way as row one and gives one half, one over root two, one half. That is the instructor solution. Doing it in the other order, R y times R z, gives a different matrix.'] },
    { layout: 'compare', title: 'When can you swap the order?', topic: 'transforms',
      body: String.raw`<div class="cols"><div class="box acc"><b>Commute</b><ul><li>two translations</li><li>two scalings</li><li>rotations about the same axis</li><li>uniform scaling and rotation</li></ul></div><div class="box warn"><b>Do not commute</b><ul><li>translation and scaling</li><li>translation and rotation</li><li>rotations about different axes</li><li>translation and shear</li></ul></div></div>`,
      notes: 'Sometimes the order does not matter. Two translations commute, because adding displacements does not care about order. Two scalings commute, because diagonal matrices commute; this was the Practice Exam 1 answer. Two rotations about the same axis commute, because the angles simply add. A uniform scaling commutes with a rotation, since uniform scaling treats every direction the same. But translation does not commute with scaling, rotation or shear, and two rotations about different axes in 3D do not commute either. Try it with a book: turn it ninety degrees about one axis and then another, and compare with the opposite order.' },
    { layout: 'summary', title: 'Order in one slide', topic: 'transforms',
      body: String.raw`<ul><li>Column vectors: rightmost matrix acts first</li><li>Translate then scale: $STP$</li><li>Instance: $TRS$; fixed point: $T(p_f)RT(-p_f)$</li><li>Code: last specified, first applied</li></ul>`,
      notes: 'To summarize: with column vectors, read matrix products from right to left, because the matrix nearest the point acts first. Translate then scale is S T P. The instance transformation T R S scales first and translates last, and rotation about a fixed point is T of p f, R, T of minus p f, with the move to the origin happening first. In code that post multiplies, the transformation specified last is applied first. When in doubt, push one simple point through the matrices step by step, as we did with one, one.' }
  ];

  var exFixed = [
    { layout: 'bullets', title: 'The problem: R spins about the origin', topic: 'transforms',
      body: String.raw`<ul><li>$R_z(\theta)$, $S$, $H$ all keep the <b>origin</b> fixed</li><li>Square centered at $(2,1,0)$, corner $(3,1,0)$</li><li class="step">$R_z(90°)(3,1,0) = (-1, 3, 0)$: the square swings around the origin</li><li class="step">Wanted: spin in place, corner $\to (2, 2, 0)$</li></ul>`,
      notes: ['The basic rotation, scaling and shear matrices all have the origin as their fixed point. That is fine for an object centered at the origin, but most objects are not. Take a square centered at two, one, zero, with a corner at three, one, zero.',
        'Apply R z of ninety degrees directly. The corner goes to minus one, three, zero. The whole square swings around the origin like a door around its hinge and ends up somewhere else.',
        'What we actually want is to spin the square in place, about its own center. Then the corner, which is one unit to the right of the center, should end up one unit above it, at two, two, zero.'] },
    { layout: 'diagram', title: 'Move, rotate, move back', topic: 'transforms',
      body: sized(SVG_FIXED, 1350) + String.raw`<p class="step">$$M = T(p_f)\;R_z(\theta)\;T(-p_f)$$</p>`,
      notes: ['The strategy turns a new problem into one we already know. Step one: translate so that the center lands on the origin, T of minus p f. Step two: rotate about the origin, which we know how to do. Step three: translate back, T of p f. The colored edge in the panels shows the turn.',
        'Written as a product, M equals T of p f times R z of theta times T of minus p f. Remember to read right to left: T of minus p f is next to the point, so it happens first. The same sandwich works for scaling or shearing about any fixed point.'] },
    { layout: 'math', title: 'Multiplying it out', topic: 'transforms',
      body: String.raw`<p class="step">$$R_z(\theta)T(-p_f) = \begin{bmatrix}c&-s&0&-c\,x_f + s\,y_f\\s&c&0&-s\,x_f - c\,y_f\\0&0&1&0\\0&0&0&1\end{bmatrix}$$</p><p class="step">$$M = \begin{bmatrix}c&-s&0&x_f - c\,x_f + s\,y_f\\s&c&0&y_f - s\,x_f - c\,y_f\\0&0&1&0\\0&0&0&1\end{bmatrix}$$</p>`,
      notes: ['We have the formula. Now let us multiply it out to see exactly which entries change.', 'Start on the right: R z times T of minus p f. The rotation block is unchanged. The last column is the rotation applied to minus x f, minus y f: minus c x f plus s y f on top, and minus s x f minus c y f below.',
        'Now multiply by T of p f on the left. A translation on the left simply adds x f and y f to the last column. So M has the same rotation block, and a last column of x f minus c x f plus s y f, and y f minus s x f minus c y f. That is the textbook formula. Plug in the center itself and you get the center back, which confirms it is the fixed point.'] },
    { layout: 'example', title: 'Numbers: center (2, 1, 0), 90°', topic: 'transforms',
      body: String.raw`<p class="step">$c = 0$, $s = 1$: last column $(2 - 0 + 1,\; 1 - 2 - 0) = (3, -1)$</p><p class="step">$$M = \begin{bmatrix}0&-1&0&3\\1&0&0&-1\\0&0&1&0\\0&0&0&1\end{bmatrix}$$</p><p class="step">Corner $(3,1,0)$: $(-1 + 3,\; 3 - 1,\; 0) = (2, 2, 0)$ ✓ · Center $(2,1,0)$: $(-1 + 3,\; 2 - 1) = (2, 1)$ ✓</p>`,
      notes: ['Now plug in numbers, and check the result twice.', 'The center is two, one, zero and the angle is ninety degrees, so cosine is zero and sine is one. The last column becomes two minus zero plus one, which is three, and one minus two minus zero, which is minus one.',
        'So M has rotation block zero, minus one, one, zero, and translation part three, minus one, zero.',
        'Apply it to the corner three, one, zero. x prime is minus one plus three, which is two. y prime is three minus one, which is two. The corner goes to two, two, zero, exactly what we wanted. And the center maps to itself: minus one plus three is two, and two minus one is one. Always do that last check; it catches most sign errors.'] },
    { layout: 'example', title: 'Same pattern: scaling about a point', topic: 'transforms',
      body: String.raw`<p>Double the size of a shape about $p_f = (1, 1, 0)$</p><p class="step">$M = T(1,1,0)\,S(2,2,1)\,T(-1,-1,0)$: diagonal $2, 2, 1$, last column $(1 - 2,\; 1 - 2,\; 0) = (-1, -1, 0)$</p><p class="step">$(2, 1, 0) \mapsto (4 - 1,\; 2 - 1,\; 0) = (3, 1, 0)$: offset $(1, 0)$ doubled to $(2, 0)$ ✓</p>`,
      notes: ['The sandwich is not only for rotation. Suppose we want to double a shape about the point one, one, zero, so that point stays put.',
        'Build T of p f, times S, times T of minus p f. The diagonal is the scale factors, two, two, one. The last column is p f minus S times p f: one minus two, one minus two, zero, which is minus one, minus one, zero.',
        'Test the point two, one, zero. Two times two minus one is three; two times one minus one is one. So it goes to three, one, zero. Relative to the fixed point it was one unit to the right; now it is two units to the right. Exactly a doubling about one, one.'] },
    { layout: 'bullets', title: 'Rotation about an arbitrary axis', topic: 'transforms',
      body: String.raw`<ol><li class="step">$T(-p_0)$: fixed point to origin</li><li class="step">$R_x(\theta_x)$: axis into plane $y = 0$ ($\cos\theta_x = \alpha_z/d$, $d = (\alpha_y^2+\alpha_z^2)^{1/2}$)</li><li class="step">$R_y(\theta_y)$: axis onto $z$</li><li class="step">$R_z(\theta)$: the actual rotation</li><li class="step">Undo: $R_y(-\theta_y)$, $R_x(-\theta_x)$, $T(p_0)$</li></ol>`,
      notes: ['The same idea, used twice, handles any axis. The axis passes through a fixed point p zero with unit direction alpha x, alpha y, alpha z.',
        'First move p zero to the origin. Now the axis passes through the origin.',
        'Second, rotate about x so the axis drops into the plane y equals zero. The shadow of the axis on the plane x equals zero has length d, the square root of alpha y squared plus alpha z squared, and the cosine of the angle is alpha z over d, the sine alpha y over d. You never need the angle itself, only these ratios.',
        'Third, rotate about y so the axis lies along z. This rotation is clockwise, with cosine d and sine minus alpha x.',
        'Fourth, the axis is now the z axis, so rotate by theta with R z.',
        'Fifth, undo the y rotation, the x rotation and the translation, in that reverse order. The full product is T of p zero, R x of minus theta x, R y of minus theta y, R z of theta, R y of theta y, R x of theta x, T of minus p zero. In practice M V dot js rotate builds it directly from the axis.'] },
    { layout: 'summary', title: 'Fixed points in one slide', topic: 'transforms',
      body: String.raw`<ul><li>Basic R, S, H fix the origin</li><li>Any fixed point: $T(p_f)\,X\,T(-p_f)$</li><li>Rotation block unchanged; only the last column changes</li><li>Check: $Mp_f = p_f$</li><li>Arbitrary axis: align with $z$, rotate, un-align</li></ul>`,
      notes: 'In summary: the basic rotation, scaling and shear matrices keep the origin fixed. For any other fixed point, sandwich the transformation between T of p f and T of minus p f. The upper three by three block stays the same; only the translation column changes. Always check that the fixed point maps to itself. And for an arbitrary axis, align it with z using two rotations, rotate, then undo the alignment. It is the same pattern every time: move the problem to where it is easy, solve it, and move back.' }
  ];

  var podcast = [
    { speaker: 'A', text: 'Welcome to the CS4550 study podcast. Today is Chapter 4, geometric objects and transformations. This is the chapter where computer graphics turns into linear algebra, and it is midterm material that comes back on the final.' },
    { speaker: 'B', text: 'I will be honest, this is the chapter I am most nervous about. There are so many matrices, and I never know where the minus signs go.' },
    { speaker: 'A', text: 'That is a good place to start, because the minus signs are not random. But before matrices, let us talk about what we are actually moving around. Geometry needs three kinds of things: scalars, points and vectors. A scalar is just a number. A point is a location. And a vector has a length and a direction, but no position.' },
    { speaker: 'B', text: 'What do you mean, no position? If I draw an arrow on paper, it is somewhere.' },
    { speaker: 'A', text: 'You have to draw it somewhere, but the vector does not care. Picture two arrows, both three centimeters long and both pointing north east, one at the top of the page and one at the bottom. They are the same vector. A velocity is like that: driving north at sixty miles an hour means the same thing in any city. A point, on the other hand, is pinned to one place.' },
    { speaker: 'B', text: 'Okay. And why does the difference matter?' },
    { speaker: 'A', text: 'Because they combine in different ways, and they respond differently when we move an object. The rules are called the affine space rules. Point minus point gives a vector: the arrow from one point to the other. Point plus vector gives a point: start somewhere and walk along the arrow. Vectors can be added and scaled. But you cannot add two points. Los Angeles plus New York is not a place.' },
    { speaker: 'B', text: 'But I have definitely seen formulas that add points. Like the midpoint, one half P plus one half Q.' },
    { speaker: 'A', text: 'Great catch. That is the one exception, called an affine sum. If the weights add up to exactly one, the result is a legitimate point, because you can rewrite it as P plus one half of the vector from P to Q. And if the weights are also all non negative, the result stays inside the convex hull of the points, the smallest convex shape that contains them. Think of a rubber band stretched around some nails.' },
    { speaker: 'B', text: 'The week five quiz had that. A picture of points with a boundary around them, and the answer was convex hull.' },
    { speaker: 'A', text: 'Right. And it had a triangle question. You take a point S moving along one edge from P to Q, and then a point T moving from S toward the third corner R. With both parameters between zero and one, you reach every point inside the triangle and on its edges. Those weights are called barycentric coordinates, and the rasterizer uses the same idea to blend vertex colors across a triangle.' },
    { speaker: 'B', text: 'So the colored cube with smooth color gradients is really barycentric interpolation.' },
    { speaker: 'A', text: 'Exactly. Two more tools before frames: the dot product and the cross product. The dot product multiplies matching components and adds them. It equals the two lengths times the cosine of the angle between the vectors. So if the dot product is zero, the vectors are perpendicular.' },
    { speaker: 'B', text: 'Can we do the quiz one out loud? The angle between two, two, one, zero and one, zero, one, zero.' },
    { speaker: 'A', text: 'Sure. The fourth number is zero in both, so they are vectors and we use the first three numbers. The dot product is two times one, plus two times zero, plus one times one, which is three. The first length is the square root of four plus four plus one, so the square root of nine, which is three. The second length is the square root of two. Cosine of the angle is three divided by three root two, which is one over root two. So forty five degrees.' },
    { speaker: 'B', text: 'And the cross product gives a vector perpendicular to both, right?' },
    { speaker: 'A', text: 'Yes, with the direction given by the right hand rule. Curl the fingers of your right hand from the first vector toward the second, and your thumb points along the cross product. For a triangle with corners p zero, p one, p two, the normal is p one minus p zero, crossed with p two minus p zero. Swap the order and the normal flips. Keep that in mind, because it comes back with the cube.' },
    { speaker: 'B', text: 'Now frames. I always mix up frame and coordinate system.' },
    { speaker: 'A', text: 'A coordinate system is just a basis: three independent vectors. Every vector is some combination of them. But a basis has no location, so it cannot describe a point. A frame adds an origin. Frame equals origin plus basis. Then every point is the origin plus a combination of the basis vectors. When a quiz shows three axes coming out of a labeled origin and asks for the better term, the answer is frame.' },
    { speaker: 'B', text: 'And homogeneous coordinates are where the fourth number comes in.' },
    { speaker: 'A', text: 'Yes, and this is the key idea of the chapter. We write a point as x, y, z, one, and a vector as x, y, z, zero. Think of the fourth number, w, as counting how many copies of the origin you include. A point is the origin plus something, so one. A vector does not include the origin, so zero.' },
    { speaker: 'B', text: 'That feels like bookkeeping. Why is it the key idea?' },
    { speaker: 'A', text: 'Two reasons. First, the bookkeeping checks itself. Point minus point has w equal to one minus one, zero: a vector. Point plus vector has w equal to one: a point. Point plus point would have w equal to two, which is nonsense. Second, and this is the big one, translation becomes a matrix. With three numbers, translation is an addition, and no three by three matrix can do it, because a matrix always sends zero to zero. With four numbers, you put the displacement in the last column of a four by four matrix. When you multiply, that column gets multiplied by w.' },
    { speaker: 'B', text: 'So for a point, w is one and the displacement is added. For a vector, w is zero and nothing happens.' },
    { speaker: 'A', text: 'Perfect. For example, translate by two, minus one, three. The point one, two, zero becomes three, one, three. The vector one, two, zero stays one, two, zero. That is exactly right, because a direction should not move when you slide an object. So the true or false statement you will keep seeing, that the most important advantage of homogeneous coordinates is that all affine transformations can be written as matrix multiplications, is true.' },
    { speaker: 'B', text: 'And then the frames in WebGL. Model, world, eye, clip, then N D C, then window?' },
    { speaker: 'A', text: 'Yes. Model coordinates are where each object is defined, say a cube centered at the origin. World coordinates place all the objects in one scene. Eye coordinates put the camera at the origin looking down negative z. The model and view parts are usually multiplied into the model view matrix. Then the projection matrix gives clip coordinates, which is what the vertex shader writes to gl Position. Then the hardware divides by w, giving normalized device coordinates, a cube from minus one to one. Finally the viewport maps that to pixels.' },
    { speaker: 'B', text: 'What is the trap there?' },
    { speaker: 'A', text: 'Two traps. People swap eye and clip in the order. And people call clip coordinates the normalized system. They are not normalized until after the division by w. That statement appeared as false on Exam 1 and Practice Exam 1.' },
    { speaker: 'B', text: 'Let us do the cube. Eight vertices, six faces.' },
    { speaker: 'A', text: 'And twelve triangles, since the GPU draws triangles. The textbook numbers the front face first: zero is front bottom left, one front top left, two front top right, three front bottom right, and four through seven are the same corners on the back. Picture the front face square. Zero, three, two, one goes bottom left, bottom right, top right, top left. Seen from the front, that is counter clockwise.' },
    { speaker: 'B', text: 'And counter clockwise from outside means outward facing.' },
    { speaker: 'A', text: 'Right, that is the right hand rule: curl your fingers along the vertex order and your thumb points out of the cube. The opposite order, zero, one, two, three, points into the cube. So yes, order matters. The z buffer has nothing to do with it; the z buffer only decides which surface is closest. The quad function in the textbook takes four indices and makes two triangles, a, b, c and a, c, d.' },
    { speaker: 'B', text: 'And topology versus geometry?' },
    { speaker: 'A', text: 'Geometry is where the vertices are. Topology is how they are connected. If you drag a vertex somewhere else, the faces still use the same vertex numbers, so topology holds when geometry changes. The quiz statement that geometry holds when topology changes is false. Drawing by elements separates the two on the GPU: a vertex buffer with eight vertices, and an element array buffer with thirty six indices. Then you call draw elements instead of draw arrays.' },
    { speaker: 'B', text: 'Okay, now the matrices. Please explain the minus signs.' },
    { speaker: 'A', text: 'Let us start with rotation about z, because it is just the 2D rotation. x prime equals x cosine theta minus y sine theta, and y prime equals x sine theta plus y cosine theta. As a matrix, the first row is cosine, minus sine, and the second row is sine, cosine, with z left alone. A positive angle turns counter clockwise when you look down from the positive z axis.' },
    { speaker: 'B', text: 'And rotation about x looks the same, just in the y z part.' },
    { speaker: 'A', text: 'Yes. Rotation about x leaves x alone, and the y z block is cosine, minus sine, sine, cosine. Now rotation about y. It leaves y alone, but the plus sine is in the top row, row one column three, and the minus sine is in the bottom row, row three column one.' },
    { speaker: 'B', text: 'That is the one that always looks wrong to me.' },
    { speaker: 'A', text: 'Here is the rule that makes it right. Positive rotations go cyclically: x, then y, then z, then back to x. A positive rotation about x turns y toward z. About y, it turns z toward x. About z, it turns x toward y. For the y rotation, the plane is z then x, so when you write it in the usual x, y, z order the signs look swapped. A quick test: rotating zero, zero, one by ninety degrees about y must give one, zero, zero. If your matrix gives minus one, your signs are wrong.' },
    { speaker: 'B', text: 'That test is easy to remember. What about scaling and shear?' },
    { speaker: 'A', text: 'Scaling puts the factors on the diagonal. Equal factors keep the shape; unequal ones stretch it. A negative factor is a reflection. Scaling by minus one, one, one flips x, which mirrors across the y z plane. On Exam 1, three mirror images of a shape were all called scaling, because a reflection is a scaling with a negative factor. Shear has one extra entry off the diagonal. The x shear is x prime equals x plus y cotangent theta: picture pushing the top of a deck of cards sideways. To read any shear matrix, the row of the extra entry is the coordinate that changes, and the column is what it depends on. An entry of one means cotangent theta is one, so forty five degrees.' },
    { speaker: 'B', text: 'And which of these are rigid body?' },
    { speaker: 'A', text: 'Only translation and rotation and their combinations. They keep lengths and angles. Scaling and shear are still affine, so they keep straight lines straight and parallel lines parallel, but they change lengths, and shear and non uniform scaling change angles.' },
    { speaker: 'B', text: 'Now the order thing. This is where I lose the most points.' },
    { speaker: 'A', text: 'One rule fixes almost everything. We use column vectors, written to the right of the matrix. So the matrix closest to the point acts first. In p prime equals A B C p, C is applied first, then B, then A. Read right to left.' },
    { speaker: 'B', text: 'So translate first, then scale, is S T P.' },
    { speaker: 'A', text: 'Yes. And it really matters. Take a translation by three in x, a scaling by two, and the point one, one. Scale first, then translate: one, one becomes two, two, then five, two. Translate first, then scale: one, one becomes four, one, then eight, two. The scaling doubled the translation too, because scaling is about the origin.' },
    { speaker: 'B', text: 'That leads to the rotation about a fixed point, right? Because rotation is also about the origin.' },
    { speaker: 'A', text: 'Exactly. If you want to spin a square about its own center, R z alone swings it around the origin like a door on a hinge. Instead: move the center to the origin, rotate, and move back. As a matrix, T of p f, times R, times T of minus p f, with T of minus p f acting first. For a square centered at two, one, zero turned ninety degrees, the corner three, one, zero ends up at two, two, zero. One unit to the right of the center becomes one unit above it.' },
    { speaker: 'B', text: 'And the instance transformation is T R S?' },
    { speaker: 'A', text: 'Yes. You define a prototype object once, centered at the origin, and each copy in the scene gets scale, then rotate, then translate. Scale has to be first, while the object is still centered, so it is on the right: T R S. On Practice Exam 1 there was a related one: rotate forty five degrees about y and then forty five about z. The first rotation goes on the right, so R z of forty five times R y of forty five.' },
    { speaker: 'B', text: 'How does this look in actual WebGL code?' },
    { speaker: 'A', text: 'With MV dot js you build matrices with translate, scale, rotate X, rotate Y and rotate Z, with angles in degrees, and multiply them with mult. A current transformation matrix is changed by post multiplying, so the transformation you specify last in the code is the one applied to the vertex first. Then you send the matrix with uniform matrix four f v, passing false for the transpose argument and flatten of the matrix. GLSL wants matrices in column major order, and flatten converts the MV dot js matrix into that layout.' },
    { speaker: 'B', text: 'And the rotating cube can do the rotation in different places.' },
    { speaker: 'A', text: 'Three options. Rotate the vertices in JavaScript and resend them every frame, which is slow. Build the matrix in JavaScript and send sixteen numbers as a uniform. Or send just the three angles and let the vertex shader compute the sines, cosines and matrices. The last one sends the least data and uses the GPU in parallel, and it is often the best, but the textbook says it depends on the application. One warning: in GLSL the mat4 constructor fills column by column, so if you type the rows, you get the transpose, which rotates the wrong way.' },
    { speaker: 'B', text: 'Is there anything about quaternions I need?' },
    { speaker: 'A', text: 'Lighter emphasis. Know that rotating with three Euler angles can look jerky, that every rotation is really one rotation about one axis, and that quaternions store that axis and angle with four numbers, using the cosine and sine of half the angle. They interpolate smoothly and avoid gimbal lock. The virtual trackball finds its rotation axis with a cross product of two points on a sphere.' },
    { speaker: 'B', text: 'Can you give me the exam summary?' },
    { speaker: 'A', text: 'Here it is. One: point minus point is a vector, point plus vector is a point, and affine sums need weights that add to one. Two: a frame is an origin plus a basis, and in homogeneous coordinates points have w one and vectors w zero, so translation moves points but not vectors. Three: the frames are model, world, eye, clip, N D C, window, and clip coordinates are not normalized. Four: cube faces go counter clockwise from outside, quad makes two triangles, and topology holds when geometry changes. Five: know the translation, scaling, shear and three rotation matrices, and test the y rotation signs with zero, zero, one. Six: read products right to left, so translate then scale is S T P, a fixed point rotation is T of p f, R, T of minus p f, and an instance is T R S. Seven: in WebGL, flatten and transpose false. Nothing is guaranteed to be on a test, but these are the patterns the course keeps using.' },
    { speaker: 'B', text: 'That actually feels manageable. Right to left, test one point, and check the signs.' },
    { speaker: 'A', text: 'That is the whole chapter in one sentence. Good luck, and multiply a few matrices by hand before the exam.' }
  ];

  window.SLIDES['ch4'] = {
    title: 'Chapter 4: Geometric Objects and Transformations',
    chapterLabel: 'Chapter 4 · Geometric Objects and Transformations',
    slides: main,
    review: { title: 'Chapter 4 quick review', slides: review },
    explainers: [
      { id: 'ch4-homogeneous', title: 'Why homogeneous coordinates work', topic: 'geometry', slides: exHomog },
      { id: 'ch4-order', title: 'Reading matrix products right to left', topic: 'transforms', slides: exOrder },
      { id: 'ch4-fixed-point', title: 'Rotation about a fixed point and an arbitrary axis', topic: 'transforms', slides: exFixed }
    ],
    audio: { title: 'Chapter 4 podcast: Geometric Objects and Transformations', script: podcast }
  };
})();
