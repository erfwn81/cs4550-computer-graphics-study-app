/* Chapter 4: Geometric Objects and Transformations (lecture page data). CS4550 Computer Graphics Study Hub. */
window.LECTURES = window.LECTURES || [];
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
  function svg(vb, maxw, inner) { return '<svg class="diagram" viewBox="' + vb + '" style="width:100%;max-width:' + maxw + 'px;display:block;margin:14px auto" role="img">' + inner + '</svg>'; }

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

  window.LECTURES.push({
    id: 'ch4', num: 4, title: 'Geometric Objects and Transformations', weeks: 'Weeks 5-6', exam: 'midterm',
    topics: ['geometry', 'transforms', 'shaders', 'buffers'],
    summary: 'Points, vectors, frames and homogeneous coordinates, the colored cube, and the 4×4 matrices for translation, rotation, scaling and shear, including how to combine them in the right order.',
    objectives: [
      'Tell points from vectors and apply the affine-space rules (point minus point, point plus vector, affine sums).',
      'Use dot and cross products to find angles, test orthogonality and compute a face normal with the right-hand rule.',
      'Explain the difference between a coordinate system and a frame, and write points (w = 1) and vectors (w = 0) in homogeneous coordinates.',
      'Name the WebGL frames in pipeline order (model, world, eye, clip, NDC, window) and the matrix or operation between each pair.',
      'Model the colored cube with a vertex list and index list, choose outward-facing vertex orders, and explain topology versus geometry.',
      'Write and recognize the homogeneous matrices for translation, rotation about x, y and z, scaling, reflection and shear.',
      'Compose transformations in the correct order (column vectors, rightmost applied first), including rotation about a fixed point and the instance transformation M = TRS.',
      'Send a transformation to the vertex shader with MV.js, flatten and gl.uniformMatrix4fv, and compare application-side and shader-side rotation.'
    ],
    prereqs: [
      { text: 'Chapter 2: vertex buffers, attributes and shaders', link: '#/lectures/ch2' },
      { text: 'Chapter 3: uniforms, animation and the render loop', link: '#/lectures/ch3' },
      { text: 'Basic trigonometry: sin, cos of 30°, 45°, 60°, 90° and the angle-sum identities', link: '#/lectures/ch4/basic-transforms' },
      { text: 'Matrix times column vector and matrix times matrix', link: '#/lectures/ch4/concatenation' }
    ],
    intro: String.raw`<p>Every 3D scene you have ever seen on a screen, whether a game, a CAD model or a medical scan, is built from a small set of ideas: <b>points</b> that say where things are, <b>vectors</b> that say which way and how far, <b>frames</b> that give those numbers meaning, and <b>transformations</b> that move, turn and resize objects. This chapter puts those ideas on a firm footing and then turns them into code.</p>
<p>The key trick is <b>homogeneous coordinates</b>: we write every 3D point or vector with four numbers instead of three. With that one change, translation, rotation, scaling and shear all become 4×4 matrix multiplications, and a whole chain of them collapses into a single matrix that the GPU applies to thousands of vertices in parallel. That is why your vertex shader usually contains a line such as <code>gl_Position = uModelViewMatrix * aPosition;</code>.</p>
<p>Along the way we build the textbook's <b>rotating colored cube</b>: eight vertices, six faces, colors interpolated across each face, drawn with an index array, and spun by a rotation matrix either in JavaScript or in the shader. This is midterm material and it comes back on the final, because viewing (Chapter 5) and lighting (Chapter 6) are built on exactly these matrices. Take the matrix entries, their signs and the order of multiplication slowly; most lost points come from those three details.</p>`,
    sections: [
      { id: 'points-vectors', title: 'Scalars, points and vectors', topic: 'geometry',
        html: String.raw`<p>Geometry needs only three kinds of object. A <b>scalar</b> is just a number (a real number such as 2 or −0.5); it measures amounts. A <b>point</b> is a location in space; it has a position and nothing else, no size and no direction. A <b>vector</b> has a <b>magnitude</b> (length) and a <b>direction</b>, but no fixed position. A velocity or a force is a vector: "3 m/s heading north-east" makes sense wherever you are.</p>
<p>The picture to keep in mind is the <b>directed line segment</b>: an arrow. Two arrows with the same length and direction are the <i>same</i> vector, even if you draw them in different places. That is why we may slide vectors around freely (head-to-tail addition relies on this), but we may never slide points.</p>` + SVG_PV + String.raw`
<h3>Vector space and affine space</h3>
<p>In a <b>vector space</b> we have only scalars and vectors. Two operations are allowed: adding two vectors (giving a vector) and multiplying a vector by a scalar (giving a vector). There is a zero vector, and every vector $u$ has an inverse $-u$ with $u + (-u) = 0$. Notice that a vector space has no notion of location.</p>
<p>An <b>affine space</b> adds points to the vector space, together with exactly one new operation that links them: <b>point minus point gives a vector</b>. If $P$ and $Q$ are points, $v = P - Q$ is the arrow from $Q$ to $P$. Rearranged, this says <b>point plus vector gives a point</b>:</p>
$$P = Q + v.$$
<p>That is all. Some operations are <i>not</i> defined: you cannot add two points ($P + Q$ has no geometric meaning: "Los Angeles plus New York" is not a place), and you cannot multiply a point by a scalar. The table summarizes the rules.</p>
<table><tr><th>Operation</th><th>Result</th><th>Allowed?</th></tr>
<tr><td>vector + vector</td><td>vector</td><td>yes</td></tr>
<tr><td>scalar × vector</td><td>vector</td><td>yes</td></tr>
<tr><td>point − point</td><td>vector</td><td>yes</td></tr>
<tr><td>point + vector</td><td>point</td><td>yes</td></tr>
<tr><td>point + point, scalar × point</td><td>(none)</td><td>no, except inside an affine sum (next section)</td></tr></table>
<div class="callout">Why bother with this fussiness? Because points and vectors respond differently to transformations. Moving (translating) an object changes where its points are, but an arrow that only describes a direction, such as a surface normal, must not move. Homogeneous coordinates (later in this chapter) make the computer respect that difference automatically.</div>
<p>The textbook also contrasts the mathematical view (abstract spaces), the computer-science view (points and vectors as abstract data types with allowed operations) and the coordinate view (lists of numbers). We will almost always end up working with lists of numbers, but those numbers only mean something relative to a chosen <b>frame</b>, which is the subject of the frames section.</p>` },

      { id: 'lines-convexity', title: 'Lines, affine sums and convexity', topic: 'geometry',
        html: String.raw`<p>Using only "point plus scalar times vector" we can describe a whole line. Start at a point $P_0$ and move along a direction vector $d$ by an amount $\alpha$:</p>
$$P(\alpha) = P_0 + \alpha d.$$
<p>This is the <b>parametric form</b> of a line. Every real $\alpha$ gives a point on the line; $\alpha \ge 0$ gives a <b>ray</b> starting at $P_0$. If the line passes through two points $Q$ and $R$, take $d = R - Q$ and get $P(\alpha) = Q + \alpha(R - Q)$. Then $\alpha = 0$ gives $Q$, $\alpha = 1$ gives $R$, and $0 \le \alpha \le 1$ traces the <b>line segment</b> between them.</p>
<h3>Affine sums</h3>
<p>Expand the two-point form: $P(\alpha) = (1 - \alpha)Q + \alpha R$. It looks like we added two scaled points, which we said was illegal. It is fine here because the coefficients add up to one: $(1-\alpha) + \alpha = 1$. In general, for points $P_1, \dots, P_n$,</p>
$$P = \alpha_1 P_1 + \alpha_2 P_2 + \cdots + \alpha_n P_n \quad\text{is a point whenever}\quad \alpha_1 + \alpha_2 + \cdots + \alpha_n = 1.$$
<p>This is called an <b>affine sum</b>. The reason it is legal: it can always be rewritten as one point plus vectors, for example $P_1 + \alpha_2(P_2 - P_1) + \dots + \alpha_n(P_n - P_1)$, which uses only allowed operations.</p>
<h3>Convexity and the convex hull</h3>
<p>An object is <b>convex</b> if the segment between any two of its points stays inside the object. Discs, triangles and cubes are convex; a crescent or a star is not. If we additionally require every $\alpha_i \ge 0$ in an affine sum, the result is a <b>convex combination</b>, and the set of all convex combinations of a group of points is their <b>convex hull</b>: the smallest convex shape that contains them all. Picture stretching a rubber band around nails; the band is the hull (right side of the figure; this is exactly the Week 5 quiz picture).</p>` + SVG_TRI + String.raw`
<p>For three points $P$, $Q$, $R$ the convex hull is the filled triangle. Build it in two steps (left of the figure). First $S(\alpha) = \alpha P + (1-\alpha)Q$ moves along edge PQ. Then $T(\alpha, \beta) = \beta S(\alpha) + (1-\beta)R$ moves along the segment from $S$ to $R$. With $0 \le \alpha, \beta \le 1$ this reaches <b>every point inside the triangle and on its perimeter</b>. Written out, $T = \alpha\beta P + (1-\alpha)\beta Q + (1-\beta)R$; the three weights are non-negative and add to one. Such weights are the <b>barycentric coordinates</b> of the point, and the rasterizer uses exactly this idea to interpolate colors across a triangle.</p>
<div class="callout warn">Quiz trap: with $0 \le \alpha, \beta \le 1$ the set includes the edges, so "all points within <i>and on the perimeter of</i> the triangle" is the complete answer, not "only within".</div>` },

      { id: 'dot-cross-planes', title: 'Dot product, cross product, planes and 3D primitives', topic: 'geometry',
        html: String.raw`<p>The <b>dot product</b> of two vectors is a scalar: $u \cdot v = u_x v_x + u_y v_y + u_z v_z$. Geometrically $u \cdot v = |u|\,|v| \cos\theta$, where $\theta$ is the angle between them. That gives three everyday uses:</p>
<ul><li>Length: $|u| = \sqrt{u \cdot u}$.</li><li>Angle: $\cos\theta = \dfrac{u \cdot v}{|u|\,|v|}$.</li><li>Orthogonality test: $u \cdot v = 0$ exactly when the vectors are perpendicular.</li></ul>
<p><b>Worked check (Week 6 quiz style).</b> Find the angle between $(2, 2, 1, 0)$ and $(1, 0, 1, 0)$. The fourth coordinate is 0, so both are vectors (more on that soon) and we use the first three numbers. Dot product: $2 + 0 + 1 = 3$. Lengths: $\sqrt{4+4+1} = 3$ and $\sqrt{1+0+1} = \sqrt 2$. So $\cos\theta = 3/(3\sqrt2) = 1/\sqrt2$ and $\theta = 45°$. Exam 1 used $(2,2,1)$ and $(0,1,1)$; the dot product is again 3 and the answer is again 45°.</p>
<h3>Cross product</h3>
<p>The <b>cross product</b> of two 3D vectors is a vector perpendicular to both:</p>
$$u \times v = (u_y v_z - u_z v_y,\; u_z v_x - u_x v_z,\; u_x v_y - u_y v_x).$$
<p>Its length is $|u|\,|v|\sin\theta$, the area of the parallelogram the two vectors span, so parallel vectors give the zero vector. Its direction follows the <b>right-hand rule</b>: curl the fingers of your right hand from $u$ toward $v$ and your thumb points along $u \times v$. Order matters: $v \times u = -(u \times v)$. In the figure, $u$ points along $+x$, $v$ along $-z$, and $u \times v$ points along $+y$.</p>` + SVG_CROSS + String.raw`
<h3>Planes and normals</h3>
<p>A plane is fixed by a point $P_0$ and two non-parallel vectors $u$, $v$ lying in it: $T(\alpha, \beta) = P_0 + \alpha u + \beta v$. A cleaner description uses the <b>normal</b> $n = u \times v$, which is perpendicular to every vector in the plane. A point $P$ lies on the plane exactly when $n \cdot (P - P_0) = 0$.</p>
<p>Given three non-collinear points $p_0, p_1, p_2$ (the corners of a triangle), the normal is $n = (p_1 - p_0) \times (p_2 - p_0)$, usually normalized to unit length. Listing the corners in the other order flips the normal. We use this to decide which side of a polygon is its front (cube section) and, in Chapter 6, for lighting.</p>
<h3>Three-dimensional primitives</h3>
<p>In 3D we can have curves, surfaces and solid volumes. Graphics hardware handles a narrow subset well: objects described by their <b>surfaces</b>, specified through <b>vertices</b>, and made of <b>flat convex polygons</b>, in practice triangles. Triangles are ideal because three points always lie in one plane, a triangle is always convex and simple, and it has a single well-defined normal. Curved surfaces (spheres, teapots) are approximated by many small triangles, which is why quiz questions about rendering a sphere answer "with a mesh of triangles".</p>` },

      { id: 'frames', title: 'Coordinate systems, frames and change of basis', topic: 'geometry',
        html: String.raw`<p>So far points and vectors were abstract arrows. To compute, we need numbers, and numbers need a reference. In 3D any three <b>linearly independent</b> vectors $v_1, v_2, v_3$ form a <b>basis</b>: every vector can be written uniquely as</p>
$$w = \alpha_1 v_1 + \alpha_2 v_2 + \alpha_3 v_3.$$
<p>The scalars $(\alpha_1, \alpha_2, \alpha_3)$ are the <b>components</b> or <b>representation</b> of $w$ in that basis. The set of basis vectors is called a <b>coordinate system</b>. But a coordinate system alone cannot describe a point, because a basis has no location; it only gives directions.</p>
<p>A <b>frame</b> fixes that by adding an origin point $P_0$. Any point is then</p>
$$P = P_0 + \beta_1 v_1 + \beta_2 v_2 + \beta_3 v_3.$$
<p>So <b>frame = origin + basis</b>. When a quiz shows three axes drawn from a labeled origin and asks for "a better term", the answer is <b>frame</b>, not coordinate system or basis vectors (Week 5 quiz).</p>` + SVG_FRAME + String.raw`
<p>Graphics uses <b>right-handed</b> frames: if $x$ points right and $y$ points up, then $z$ points out of the screen toward you, and $x \times y = z$. In drawings, $z$ is usually shown going down and to the left.</p>
<h3>Changing the basis</h3>
<p>The same vector has different numbers in different bases. Suppose a new basis $u_1, u_2, u_3$ is described in terms of the old one, for example $u_1 = v_1$, $u_2 = v_1 + v_2$, $u_3 = v_1 + v_2 + v_3$. Put the coefficients in a 3×3 matrix $M$ (row $i$ holds the coefficients of $u_i$). The textbook shows that if $a$ is the representation in the $v$ basis and $b$ the representation in the $u$ basis, then $a = M^T b$, so $b = (M^T)^{-1} a$. The concrete case: $w = v_1 + 2v_2 + 3v_3$ becomes $w = -u_1 - u_2 + 3u_3$. You can check it: $-v_1 - (v_1 + v_2) + 3(v_1 + v_2 + v_3) = v_1 + 2v_2 + 3v_3$.</p>
<p>A 3×3 matrix can rotate or scale a basis, but it can never move the origin. Changing frames, which includes moving the origin, needs one more ingredient: homogeneous coordinates.</p>` },

      { id: 'homogeneous', title: 'Homogeneous coordinates', topic: 'geometry',
        html: String.raw`<p>Here is the problem. With three numbers per point we cannot tell a point from a vector: $(1, 2, 3)$ might be either. And translation, $p' = p + d$, is an <i>addition</i>; there is no 3×3 matrix $D$ with $Dp = p + d$ for every $p$ (a 3×3 matrix always sends the zero vector to zero, so it cannot shift the origin). Rotations and scalings are matrix products, translation is not, and we would like one uniform tool.</p>
<p>The fix is to use <b>four</b> numbers. Formally, in a frame with origin $P_0$ and basis $v_1, v_2, v_3$, we write $P = \alpha_1 v_1 + \alpha_2 v_2 + \alpha_3 v_3 + 1 \cdot P_0$ and $w = \delta_1 v_1 + \delta_2 v_2 + \delta_3 v_3 + 0 \cdot P_0$, which gives</p>
$$\text{point: } p = \begin{bmatrix} x \\ y \\ z \\ 1 \end{bmatrix}, \qquad \text{vector: } v = \begin{bmatrix} x \\ y \\ z \\ 0 \end{bmatrix}.$$
<p>The fourth coordinate, usually called $w$, records how much of the origin is included: a point includes it once ($w = 1$), a vector not at all ($w = 0$). The affine rules now check themselves: point minus point has $w = 1 - 1 = 0$ (a vector), point plus vector has $w = 1 + 0 = 1$ (a point), and point plus point would have $w = 2$, which is not a legal point.</p>
<h3>Why this is the key idea</h3>
<p>With four coordinates, translation becomes a matrix:</p>
$$T(d_x, d_y, d_z)\,p = \begin{bmatrix} 1&0&0&d_x\\0&1&0&d_y\\0&0&1&d_z\\0&0&0&1 \end{bmatrix}\begin{bmatrix} x\\y\\z\\1\end{bmatrix} = \begin{bmatrix} x+d_x\\y+d_y\\z+d_z\\1\end{bmatrix}.$$
<p>The translation sits in the last column, and it gets multiplied by $w$. For a point ($w = 1$) it is added; for a vector ($w = 0$) it disappears, so <b>translation does not change vectors</b>, which is exactly right for directions. This is why "which affine transformation is not applicable to vectors?" has the answer <b>translation</b>.</p>
<div class="callout">The most important advantage of homogeneous coordinates (a repeated true/false statement on quizzes and exams): <b>all affine transformations, including translation, can be represented as 4×4 matrix multiplications</b>, so a whole sequence of them can be combined into one matrix by multiplying. Homogeneous coordinates are key to all computer graphics systems.</div>
<h3>Change of frame as a matrix</h3>
<p>Suppose a new frame has basis vectors $u$, $v$, $n$ and origin $p$, all written as 4-tuples in the old frame (vectors with $w = 0$, the origin with $w = 1$). The matrix whose <b>columns</b> are these four tuples,</p>
$$C^{-1} = \begin{bmatrix} u & v & n & p \end{bmatrix} = \begin{bmatrix} u_1 & v_1 & n_1 & p_1\\ u_2 & v_2 & n_2 & p_2\\ u_3 & v_3 & n_3 & p_3\\ 0&0&0&1\end{bmatrix},$$
<p>converts coordinates measured in the new frame into coordinates in the old frame. (Check: the new-frame coordinates $(1,0,0,0)$ mean "the vector $u$", and the matrix returns its first column, $u$.) Its inverse $C$ goes the other way, from old to new. Every such matrix has last row $(0, 0, 0, 1)$, so it keeps $w$ unchanged: points stay points and vectors stay vectors. Chapter 5 builds the camera matrix (lookAt) exactly this way, from the camera's $u$, $v$, $n$ axes and its position.</p>
<p>The textbook example moves the origin to the old point $(1, 2, 3)$ while also changing the basis as in the frames section. The resulting matrix sends the point $(1, 2, 3, 1)$ to $(0, 0, 0, 1)$, the new origin, but sends the vector $(1, 2, 3, 0)$ to $(-1, -1, 3, 0)$, unaffected by the shift of origin. Same three numbers, different results, because one is a point and one is a vector.</p>` },

      { id: 'webgl-frames', title: 'Frames in WebGL', topic: 'transforms',
        html: String.raw`<p>The first half of the pipeline is a sequence of changes of frame applied to each vertex. In the usual order the frames are:</p>
<ol><li><b>Model (object) coordinates</b>: each object defined in its own convenient frame, for example a cube centered at the origin with side 1.</li>
<li><b>World (object or application) coordinates</b>: all objects placed, sized and oriented in one shared scene frame, in units that suit the application (meters, feet).</li>
<li><b>Eye (camera) coordinates</b>: the same scene described from the camera, with the camera at the origin looking down $-z$, $y$ up, and $x$ chosen to make a right-handed frame.</li>
<li><b>Clip coordinates</b>: produced by the projection matrix; still homogeneous (four numbers), and <b>not yet normalized</b>. This is what the vertex shader writes to <code>gl_Position</code>.</li>
<li><b>Normalized device coordinates (NDC)</b>: after the fixed-function <b>perspective division</b> (divide $x, y, z$ by $w$). Everything visible lies in the cube $[-1, 1]^3$.</li>
<li><b>Window (screen) coordinates</b>: the viewport transformation maps NDC to pixels on the canvas.</li></ol>` + SVG_CHAIN + String.raw`
<p>The transformation from model to world and the one from world to eye are each a 4×4 affine matrix. In practice they are multiplied together into the <b>model-view matrix</b>, which converts representations in the application's frames to representations in the eye frame. The <b>projection matrix</b> then takes eye coordinates to clip coordinates. A typical vertex shader therefore ends with</p>
<pre class="code" data-lang="glsl">gl_Position = uProjectionMatrix * uModelViewMatrix * aPosition;</pre>
<p>Read it right to left: model-view first, then projection. In this chapter we only use the model-view matrix; Chapter 5 adds projection.</p>
<div class="callout warn">Two exam traps. (1) <b>Clip coordinates are not the normalized system</b>; NDC is, and NDC exists only after the divide by $w$. (2) The order is model, world, <b>eye</b>, <b>clip</b>, NDC, window. Swapping eye and clip is the most common wrong option (Exam 1 asked for exactly this order).</div>
<h3>Moving the object frame instead of the camera</h3>
<p>With an identity model-view matrix the object frame and the camera frame coincide, so an object modeled around the origin surrounds the camera, which sits inside it. To see the object we either move the camera back or move the object away. They are equivalent. The matrix $T(0, 0, -d)$ sends every point $(x, y, z)$ to $(x, y, z - d)$, pushing the object $d$ units in front of a camera that looks down $-z$. The application keeps specifying vertices in object coordinates; only the model-view matrix changes. This is almost always better than editing vertex data. Whether you think of the camera as fixed and the world as moving, or the reverse, is a matter of taste; the numbers are the same.</p>` },

      { id: 'cube', title: 'Modeling a colored cube', topic: 'geometry',
        html: String.raw`<p>The cube is the textbook's first real 3D model. It has 8 vertices, 12 edges and 6 square faces. Since the GPU draws only triangles, each face becomes 2 triangles, 12 triangles in total.</p>
<h3>Geometry: the vertex list</h3>
<p>Store each corner once, in homogeneous coordinates, in an array <code>vertices</code>. The textbook numbering puts the front face ($z = +0.5$) first: 0 is front bottom left $(-0.5, -0.5, 0.5)$, 1 front top left, 2 front top right, 3 front bottom right; then 4 to 7 are the same corners on the back face ($z = -0.5$).</p>` + SVG_CUBE + String.raw`
<h3>Inward- and outward-facing polygons</h3>
<p>A polygon has two sides, and the system needs to know which is the front. The convention is the order of the vertices: a face is <b>outward facing</b> if its vertices are listed <b>counter-clockwise when seen from outside</b> the object. This is the <b>right-hand rule</b>: curl the fingers of your right hand along the listed order and your thumb points out of the object. Equivalently, the normal $(p_1 - p_0) \times (p_2 - p_0)$ points outward.</p>
<p>For the front face, 0, 3, 2, 1 goes bottom-left, bottom-right, top-right, top-left: counter-clockwise from the front, so it faces out. 1, 0, 3, 2 is the same cycle started elsewhere, also outward. But 0, 1, 2, 3 traverses the same boundary the other way and faces inward. Check with the cross product: $p_3 - p_0 = (1, 0, 0)$ and $p_2 - p_0 = (1, 1, 0)$ give $(1,0,0) \times (1,1,0) = (0, 0, 1)$, pointing toward $+z$, out of the front face. Consistent facing lets the system <b>cull</b> back faces and give the two sides different attributes.</p>
<h3>Topology versus geometry</h3>
<p>The <b>geometry</b> of a mesh is where the vertices are. The <b>topology</b> is how they are connected: which vertices form each face, which faces share an edge (each edge of a cube is shared by 2 faces, each vertex by 3 faces). Topology holds even if the geometry changes: move a vertex and the face still uses the same vertex indices. (The reverse statement, "geometry holds even if topology changes", is false; that was a Week 6 true/false item.)</p>
<p>The <b>vertex-list</b> data structure separates the two: geometry lives in <code>vertices</code>, and each face stores only indices into that list. Each location is stored once, so editing a vertex is one change, not a search through every face that uses it.</p>
<h3>quad(), colorCube() and color interpolation</h3>
<p>The textbook's <code>quad(a, b, c, d)</code> pushes two triangles, $(a, b, c)$ and $(a, c, d)$, into a <code>positions</code> array along with a color for each vertex, so 6 vertices per face and 36 for the cube (2 triangles per call). <code>colorCube()</code> calls it six times, every face in outward order: quad(1,0,3,2), quad(2,3,7,6), quad(3,0,4,7), quad(6,5,1,2), quad(4,5,6,7), quad(5,4,0,1). (The Week 6 quiz listed the cyclic shifts 0,3,2,1 / 2,3,7,6 / 0,4,7,3 / 1,2,6,5 / 4,5,6,7 / 0,1,5,4, which describe the same outward faces.)</p>
<p>The colors come from the corners of the RGB color cube (black, red, yellow, green, blue, magenta, white, cyan). If each vertex has its own color, the rasterizer <b>interpolates</b> across each triangle: first along an edge, $C_{01}(\alpha) = (1-\alpha)C_0 + \alpha C_1$, then from that edge point toward the third vertex, $C(\beta) = (1-\beta)C_{01} + \beta C_2$. These are the barycentric weights from the convexity section, applied to RGB values instead of positions, and the same mechanism interpolates any <code>out</code> variable of the vertex shader.</p>
<h3>Drawing by elements</h3>
<p>Instead of copying vertices into a 36-entry array, we can send the 8 vertices and 8 colors once and add an <b>index array</b> listing the 36 indices of the 12 triangles (1,0,3, 3,2,1, 2,3,7, 7,6,2, ...). The indices go in a buffer bound to <code>gl.ELEMENT_ARRAY_BUFFER</code> as a typed integer array (<code>Uint8Array</code>), and we draw with</p>
<pre class="code" data-lang="javascript">gl.drawElements(gl.TRIANGLES, numElements, gl.UNSIGNED_BYTE, 0);</pre>
<p>Now the index buffer is the topology and the vertex buffer is the geometry, separated in GPU memory too. <code>drawArrays</code> uses only the vertex array; <code>drawElements</code> needs vertices plus indices. For complex meshes, where different vertices end different numbers of edges, element arrays are preferred. Strips or fans need only 4 indices per face instead of 6; to draw six separate fans in one call, WebGL 2 offers <b>primitive restart</b> (<code>gl.enable(gl.PRIMITIVE_RESTART_FIXED_INDEX)</code>), where the largest index value (255 for <code>Uint8</code>) means "start a new strip or fan". This is why the Week 6 quiz's expected "most efficient" cube is drawElements with triangle strips, although real performance always depends on the hardware.</p>` },

      { id: 'affine', title: 'Affine transformations', topic: 'transforms',
        html: String.raw`<p>A <b>transformation</b> maps points to points and vectors to vectors: $q = f(p)$. A completely general $f$ would have to be computed at every point of every object, which is hopeless. Graphics restricts itself to <b>linear</b> functions in homogeneous coordinates, $f(\alpha p + \beta q) = \alpha f(p) + \beta f(q)$, which can always be written as a matrix product $q = Cp$.</p>
<p>An <b>affine transformation</b> is such a 4×4 matrix with last row $(0, 0, 0, 1)$:</p>
$$C = \begin{bmatrix} \alpha_{11}&\alpha_{12}&\alpha_{13}&\alpha_{14}\\ \alpha_{21}&\alpha_{22}&\alpha_{23}&\alpha_{24}\\ \alpha_{31}&\alpha_{32}&\alpha_{33}&\alpha_{34}\\ 0&0&0&1\end{bmatrix}.$$
<p>It has <b>12 degrees of freedom</b> (the 12 free entries). Applied to a vector ($w = 0$) the last column is ignored, so vectors feel only the 9 entries of the upper-left 3×3 block.</p>
<h3>Affine transformations preserve lines</h3>
<p>Take a line $p(\alpha) = p_0 + \alpha d$. Then $C\,p(\alpha) = Cp_0 + \alpha\, Cd$, which is again a line, through the transformed point $Cp_0$ in the transformed direction $Cd$. So to transform a line segment we only transform its two endpoints and let the rasterizer fill in the pixels between them. That is the reason the pipeline transforms vertices, not pixels. Parallel lines stay parallel too.</p>
<p>What affine maps do <b>not</b> generally preserve is <b>angles and lengths</b>: a shear turns a square's right angles into other angles, and a scaling changes lengths. Rotation and translation preserve everything (lines, angles, distances); they are the <b>rigid-body</b> transformations, which can only change an object's position and orientation, not its shape or size.</p>
<table><tr><th>Transformation</th><th>Lines</th><th>Parallelism</th><th>Angles</th><th>Lengths</th><th>Rigid body?</th></tr>
<tr><td>Translation</td><td>✓</td><td>✓</td><td>✓</td><td>✓</td><td>yes</td></tr>
<tr><td>Rotation</td><td>✓</td><td>✓</td><td>✓</td><td>✓</td><td>yes</td></tr>
<tr><td>Uniform scaling</td><td>✓</td><td>✓</td><td>✓</td><td>✗</td><td>no</td></tr>
<tr><td>Non-uniform scaling</td><td>✓</td><td>✓</td><td>✗</td><td>✗</td><td>no</td></tr>
<tr><td>Shear</td><td>✓</td><td>✓</td><td>✗</td><td>✗</td><td>no</td></tr></table>
<div class="callout">Every affine matrix (with nonzero determinant) can be read two ways: as moving the vertices within one frame, or as changing the frame in which the same vertices are described. Both views give the same numbers; choose whichever makes the problem easier.</div>` },

      { id: 'basic-transforms', title: 'Translation, rotation, scaling and shear as 4×4 matrices', topic: 'transforms',
        html: String.raw`<p>All matrices here act on <b>column vectors</b> written on the right: $p' = Mp$. Learn each one by what it does to $x$, $y$ and $z$, not by memorizing a grid of symbols.</p>
<h3>Translation</h3>
<p>Translation moves every point by the same displacement $d$: $x' = x + d_x$, $y' = y + d_y$, $z' = z + d_z$. Three degrees of freedom. Matrix $T(d_x, d_y, d_z)$, shown in the homogeneous section, has the displacement in the last column. Its inverse is $T^{-1}(d) = T(-d)$: undo a move by moving back.</p>
<h3>Rotation</h3>
<p>Start in 2D. Write $p = (x, y)$ in polar form, $x = \rho\cos\phi$, $y = \rho\sin\phi$. Rotating by $\theta$ about the origin adds $\theta$ to the angle: $x' = \rho\cos(\phi + \theta)$, $y' = \rho\sin(\phi+\theta)$. The angle-sum identities give</p>
$$x' = x\cos\theta - y\sin\theta, \qquad y' = x\sin\theta + y\cos\theta.$$
<p>This is a rotation about the $z$-axis in 3D ($z$ is unchanged). In a right-handed frame a <b>positive</b> angle turns <b>counter-clockwise when you look from the positive end of the axis toward the origin</b>; for $z$, that means looking at the screen with $z$ pointing at you. The origin is the <b>fixed point</b>: the only point that does not move.</p>` + SVG_ROT + String.raw`
<p>The same argument about the other axes gives the three basic rotation matrices. In each one the row and column of the rotation axis are those of the identity, because that coordinate does not change:</p>
$$R_x(\theta) = \begin{bmatrix} 1&0&0&0\\0&\cos\theta&-\sin\theta&0\\0&\sin\theta&\cos\theta&0\\0&0&0&1\end{bmatrix}\quad R_y(\theta) = \begin{bmatrix} \cos\theta&0&\sin\theta&0\\0&1&0&0\\-\sin\theta&0&\cos\theta&0\\0&0&0&1\end{bmatrix}\quad R_z(\theta) = \begin{bmatrix} \cos\theta&-\sin\theta&0&0\\ \sin\theta&\cos\theta&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}$$
<p><b>Why does $R_y$ look "backwards"?</b> Its $+\sin$ is in the top row and $-\sin$ in the bottom row, the opposite of $R_x$ and $R_z$. The rule behind all three is cyclic: a positive rotation about $x$ turns $y$ toward $z$, about $y$ turns $z$ toward $x$, and about $z$ turns $x$ toward $y$ (order $x \to y \to z \to x$). For $R_y$ the plane is spanned by $z$ then $x$, so written in the usual $x, y, z$ row order the signs appear swapped. Quick check: $R_y(90°)$ should send $(0, 0, 1)$ to $(1, 0, 0)$. Using the matrix, $x' = \cos 90° \cdot 0 + \sin 90° \cdot 1 = 1$ and $z' = -\sin 90° \cdot 0 + \cos 90° \cdot 1 = 0$. Correct.</p>
<p><b>How to identify a rotation matrix</b> (Exam 1 asked this about $R_y$): find the axis whose row and column are $(0, 1, 0)$-style identity entries; that coordinate is the one left alone, so that is the rotation axis. Then check the sign pattern for the direction.</p>
<p>Rotations have three properties worth knowing. A rotation by $\theta$ is undone by $-\theta$: $R^{-1}(\theta) = R(-\theta)$. Because cosine is even and sine is odd, $R(-\theta)$ is just the transpose, so $R^{-1} = R^T$; matrices with this property are called <b>orthogonal</b>. And any rotation about the origin can be built from rotations about the three axes, for example $R = R_x R_y R_z$; the decomposition is not unique, but the resulting matrix is.</p>
<h3>Scaling and reflection</h3>
<p>Scaling with the fixed point at the origin multiplies each coordinate by its own factor: $x' = \beta_x x$, $y' = \beta_y y$, $z' = \beta_z z$.</p>
$$S(\beta_x, \beta_y, \beta_z) = \begin{bmatrix} \beta_x&0&0&0\\0&\beta_y&0&0\\0&0&\beta_z&0\\0&0&0&1\end{bmatrix}, \qquad S^{-1} = S\!\left(\tfrac{1}{\beta_x}, \tfrac{1}{\beta_y}, \tfrac{1}{\beta_z}\right).$$
<p>Equal factors give <b>uniform</b> scaling (same shape, different size); different factors give <b>non-uniform</b> scaling (stretching), which changes angles. A factor above 1 enlarges, between 0 and 1 shrinks, and a <b>negative factor reflects</b>. $S(-1, 1, 1)$ negates $x$ only: it mirrors across the plane $x = 0$, which is the <b>yz-plane</b> (Week 6 quiz). $S(-1, -1, 1)$ flips both $x$ and $y$ (which in 2D looks the same as a 180° rotation). Exam 1 described all three mirror images of a figure as scalings, because a reflection is a scaling with a negative factor.</p>
<h3>Shear</h3>
<p>Picture a deck of cards or a cube viewed along $z$: push the top to the right while the bottom stays put. Every point moves in $x$ by an amount proportional to its height $y$; $y$ and $z$ do not change. The amount is set by the shear angle $\theta$ between the slanted side and the $x$-axis:</p>
$$x' = x + y\cot\theta,\quad y' = y,\quad z' = z, \qquad H_x(\theta) = \begin{bmatrix} 1&\cot\theta&0&0\\0&1&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}.$$` + SVG_SHEAR + String.raw`
<p>A shear has a single off-diagonal entry in the upper 3×3 block. The <b>row</b> it sits in names the coordinate that changes and the <b>column</b> names the coordinate it depends on. Entry 1 in row 1, column 2 means $x' = x + y$, an x-shear with $\cot\theta = 1$, so $\theta = 45°$. Entry 1 in row 3, column 2 means $z' = z + y$: a shear along $z$, again 45° (Exam 1). The inverse shears the other way: $H_x^{-1}(\theta) = H_x(-\theta)$. A shear is affine but not rigid. It can also be built from rotations and a non-uniform scaling, but it is used so often that we treat it as a basic transformation.</p>` },

      { id: 'concatenation', title: 'Concatenation: order matters', topic: 'transforms',
        html: String.raw`<p>To apply $A$, then $B$, then $C$ to a point $p$, multiply each new matrix on the <b>left</b>:</p>
$$q = C(B(Ap)) = (CBA)\,p.$$
<p>Matrix multiplication is associative, so we can form $M = CBA$ once and then apply $M$ to every vertex. That is the whole point: one 4×4 product per vertex no matter how many steps the transformation has, and the GPU applies it to thousands of vertices in parallel. But matrix multiplication is <b>not commutative</b>, so the order of the factors matters.</p>
<div class="callout"><b>Reading rule (column vectors):</b> the matrix closest to the point acts first. Read a product right to left. In $p' = ABCp$, $C$ is applied first, then $B$, then $A$ (Week 6 quiz). "Translate, then scale" is $S\,T\,p$, not $T\,S\,p$ (Exam 1, Practice Exam 1).</div>
<h3>T S versus S T on the same point</h3>
<p>Take $p = (1, 1, 0)$, $T = T(3, 0, 0)$ and $S = S(2, 2, 1)$.</p>
<ul><li>$TS\,p$: scale first to $(2, 2, 0)$, then translate to $(5, 2, 0)$.</li>
<li>$ST\,p$: translate first to $(4, 1, 0)$, then scale to $(8, 2, 0)$.</li></ul>
<p>Look at the matrices: $TS$ has last column $(3, 0, 0)$, but $ST$ has last column $(6, 0, 0)$, because in $ST$ the translation itself gets scaled. Scaling and rotation are about the origin, so anything that moves an object away from the origin first changes what they do.</p>` + SVG_ORDER + String.raw`
<p>Some pairs <i>do</i> commute: two translations, two scalings (diagonal matrices), two rotations about the same axis, and a uniform scaling with a rotation. Two rotations about different axes in 3D do not commute, and translation does not commute with rotation, scaling or shear.</p>
<h3>Rotation about a fixed point</h3>
<p>$R_z(\theta)$ always rotates about the origin. To rotate an object about its own center $p_f$ (or any fixed point), move the fixed point to the origin, rotate, and move back:</p>
$$M = T(p_f)\, R_z(\theta)\, T(-p_f).$$
<p>Read right to left: $T(-p_f)$ acts first. Multiplying out gives</p>
$$M = \begin{bmatrix} \cos\theta & -\sin\theta & 0 & x_f - x_f\cos\theta + y_f\sin\theta\\ \sin\theta & \cos\theta & 0 & y_f - x_f\sin\theta - y_f\cos\theta\\ 0&0&1&0\\0&0&0&1\end{bmatrix}.$$
<p>The rotation block is unchanged; only the last column is new, and you can check that $Mp_f = p_f$. The same sandwich works for scaling or shearing about a fixed point.</p>` + SVG_FIXED + String.raw`
<h3>General rotation and the instance transformation</h3>
<p>Any orientation can be reached by three axis rotations, for example $R = R_x R_y R_z$ (which applies $R_z$ first). Practice Exam 1 asked for the matrix that rotates a cube 45° about $y$ and <i>then</i> 45° about $z$: the first rotation goes on the right, $R = R_z(45°)R_y(45°)$. With $\cos 45° = \sin 45° = 1/\sqrt2$ the product is</p>
$$\def\arraystretch{1.5}R_z(45°)R_y(45°) = \begin{bmatrix} \tfrac12 & -\tfrac{1}{\sqrt2} & \tfrac12 & 0\\ \tfrac12 & \tfrac{1}{\sqrt2} & \tfrac12 & 0\\ -\tfrac{1}{\sqrt2} & 0 & \tfrac{1}{\sqrt2} & 0\\ 0&0&0&1\end{bmatrix}.$$
<p>In modeling, each object type is defined once at a convenient size, position and orientation (its <b>prototype</b>, usually centered at the origin and aligned with the axes). Each appearance in the scene is an <b>instance</b>, produced by the <b>instance transformation</b>: scale to the right size, rotate to the right orientation, translate to the right place:</p>
$$M = T\,R\,S.$$
<p>Scaling must come first (rightmost) so it happens while the object is still centered at the origin and aligned with the axes; scaling after the translation would also scale the object's position. A scene can then be stored as a list of (object type, instance matrix) pairs, and the object's vertices are sent to the GPU only once. WebGL 2 can even draw many instances in one call with <code>gl.drawArraysInstanced</code>, using <code>gl_InstanceID</code> in the vertex shader.</p>
<p>Practice reading a combined matrix backwards. Exam 1 showed a matrix whose last column is $(0, 1, 2)$, whose $z$ entry is 7, and whose upper-left 2×2 block has rows $(3\tfrac{\sqrt2}{2}, -3\tfrac{\sqrt2}{2})$ and $(5\tfrac{\sqrt2}{2}, 5\tfrac{\sqrt2}{2})$. That block is $\mathrm{diag}(3, 5)$ times a 45° rotation, so the matrix is $T(0,1,2)\,S(3,5,7)\,R_z(45°)$: an instance transformation, but with the rotation applied first.</p>
<h3>Rotation about an arbitrary axis</h3>
<p>To rotate by $\theta$ about an axis through a fixed point $p_0$ with direction $u = p_2 - p_1$: normalize $u$ to $v = (\alpha_x, \alpha_y, \alpha_z)$; the order of $p_1$ and $p_2$ decides which way is positive. Then use the same "move, solve, undo" pattern twice:</p>
<ol><li>Translate $p_0$ to the origin: $T(-p_0)$.</li>
<li>Rotate about $x$ by $\theta_x$ so that $v$ lands in the plane $y = 0$. With $d = \sqrt{\alpha_y^2 + \alpha_z^2}$ (the length of $v$'s shadow on the plane $x = 0$), $\cos\theta_x = \alpha_z / d$ and $\sin\theta_x = \alpha_y / d$; we never need the angle itself.</li>
<li>Rotate about $y$ so that $v$ lines up with the $z$-axis; this rotation is clockwise, with cosine $d$ and sine $-\alpha_x$.</li>
<li>Rotate by $\theta$ about $z$, now the same as the desired axis.</li>
<li>Undo steps 3, 2 and 1 in reverse order.</li></ol>
$$M = T(p_0)\,R_x(-\theta_x)\,R_y(-\theta_y)\,R_z(\theta)\,R_y(\theta_y)\,R_x(\theta_x)\,T(-p_0).$$
<p>For example, a 45° rotation about the line through the origin and $(1, 2, 3)$: $v = (1, 2, 3)/\sqrt{14}$, the $x$-rotation has $\cos\theta_x = 3/\sqrt{13}$ and moves $v$ to $(1/\sqrt{14}, 0, \sqrt{13/14})$, the $y$-rotation moves it to $(0, 0, 1)$, and the five rotations multiply out to approximately</p>
$$R \approx \begin{bmatrix} 0.728 & -0.525 & 0.441 & 0\\ 0.609 & 0.791 & -0.064 & 0\\ -0.315 & 0.315 & 0.895 & 0\\ 0&0&0&1\end{bmatrix},$$
<p>which leaves every point of that line unchanged. MV.js's <code>rotate(angle, axis)</code> builds this matrix directly from the axis, so in code you rarely multiply it out by hand.</p>` },

      { id: 'webgl-matrices', title: 'Transformation matrices in WebGL and the rotating cube', topic: 'shaders',
        html: String.raw`<h3>MV.js matrix functions</h3>
<p>JavaScript has no operator overloading, so the textbook's MV.js library supplies functions: <code>mat4()</code> creates an identity matrix, <code>mult(a, b)</code> returns the product $ab$, and <code>translate(dx, dy, dz)</code>, <code>scale(sx, sy, sz)</code> (called <code>scalem</code> in some versions of MV.js), <code>rotateX(deg)</code>, <code>rotateY(deg)</code>, <code>rotateZ(deg)</code> and <code>rotate(deg, axis)</code> return the 4×4 matrices from this chapter. <b>Angles are in degrees</b>, and rotations and scalings use the origin as fixed point. There are also <code>transpose</code>, <code>inverse</code> and <code>det</code>.</p>
<h3>The current transformation matrix</h3>
<p>Many systems keep a <b>current transformation matrix</b> (CTM) $C$ as part of the state: every vertex $p$ that goes down the pipeline comes out as $Cp$. You start with $C \leftarrow I$ and modify it, most often by <b>post-multiplying</b>: $C \leftarrow CT$, $C \leftarrow CR$, $C \leftarrow CS$. Each new matrix is appended on the <b>right</b>, closest to the vertex, so</p>
<div class="callout"><b>The transformation specified last is the one applied first.</b> To rotate about a fixed point you write translate-to-$p_f$, then rotate, then translate-by-$-p_f$ in code, which builds $C = T(p_f)\,R\,T(-p_f)$; the vertex meets $T(-p_f)$ first.</div>
<pre class="code" data-lang="javascript">var ctm = mat4();                          // C = I
ctm = mult(ctm, translate(2, 1, 0));       // C = T(pf)
ctm = mult(ctm, rotateZ(90));              // C = T(pf) R
ctm = mult(ctm, translate(-2, -1, 0));     // C = T(pf) R T(-pf)</pre>
<p>One way to remember it: the code reads like the matrix formula from left to right, but the vertex experiences it from right to left, like plates taken off a stack in reverse order.</p>
<h3>Sending a matrix to the shader</h3>
<p>The vertex shader declares <code>uniform mat4 uModelViewMatrix;</code> and computes <code>gl_Position = uModelViewMatrix * aPosition;</code>. In the application:</p>
<pre class="code" data-lang="javascript">var mvLoc = gl.getUniformLocation(program, "uModelViewMatrix");
gl.uniformMatrix4fv(mvLoc, false, flatten(ctm));</pre>
<p>Two details are tested. First, <b>GLSL stores matrices in column-major order</b>: the 16 numbers are read down the first column, then the second, and so on. MV.js matrices are written in <b>row-major</b> order (the way we write them on paper), so <code>flatten()</code> converts them to a <code>Float32Array</code> in column-major order. Second, the boolean argument asks whether WebGL should transpose the data; <b>WebGL requires it to be <code>false</code></b>. The Week 6 quiz showed two element orderings and asked which one the shaders need: the column-by-column one.</p>
<h3>Spinning the cube: three strategies</h3>
<p>The rotating-cube program keeps an array <code>theta = [0, 0, 0]</code> of angles about $x$, $y$, $z$; buttons choose <code>axis</code>, and each frame the render function does <code>theta[axis] += 2.0</code>. Where should the rotation be computed?</p>
<ol><li><b>Rotate the vertices in the application</b> and resend them every frame with <code>bufferData</code> or <code>bufferSubData</code>. Simple but slow: all vertex data crosses from CPU to GPU each frame.</li>
<li><b>Build the matrix in the application</b>, <code>ctm = mult(rotateX(theta[0]), mult(rotateY(theta[1]), rotateZ(theta[2])))</code>, and send 16 numbers per frame with <code>gl.uniformMatrix4fv</code>. The vertex buffer stays on the GPU untouched.</li>
<li><b>Send only the three angles</b> with <code>gl.uniform3fv(thetaLoc, theta)</code> and build the rotation matrices inside the vertex shader with <code>radians()</code>, <code>cos()</code> and <code>sin()</code>. Only 3 numbers per frame, but the shader recomputes the trig for every vertex. On modern GPUs trig is fast and vertices run in parallel, so this is often the best choice, and it frees the CPU. The textbook stresses that there is no universal winner: it depends on the application and the hardware.</li></ol>
<p>When you build matrices in GLSL, remember that the <code>mat4(...)</code> constructor also fills <b>column by column</b>. The 16 arguments of $R_x$ are therefore $1, 0, 0, 0,\; 0, c, s, 0,\; 0, -s, c, 0,\; 0, 0, 0, 1$: the second group of four is the second <i>column</i> $(0, \cos\theta, \sin\theta, 0)$. Writing the rows by mistake gives the transpose, which rotates the wrong way.</p>
<p>Also remember the cube needs hidden-surface removal: <code>gl.enable(gl.DEPTH_TEST)</code> once, and <code>gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)</code> every frame.</p>` },

      { id: 'smooth-rotation', title: 'Smooth rotation, quaternions and the virtual trackball (lighter emphasis)', topic: 'transforms',
        html: String.raw`<p class="muted">This section is background: know the ideas, not the derivations.</p>
<p>Orienting an object by three angles about the coordinate axes (<b>Euler angles</b>) works, but animating between two orientations by changing the three angles separately looks jerky: the viewer sees the separate turns about each axis. Every rotation about the origin is really a single rotation about one axis (the axis is the direction $d$ with $Rd = d$, an eigenvector of $R$ with eigenvalue 1). The smooth path between two orientations rotates steadily about that one axis, like moving along a great circle of a sphere.</p>
<p>For small steps the textbook uses the approximations $\sin\theta \approx \theta$ and $\cos\theta \approx 1$, which make an incremental rotation matrix cheap; the drawback is that rounding errors accumulate when it is applied many times.</p>
<h3>Quaternions</h3>
<p>A <b>quaternion</b> extends complex numbers to four components, $q = (q_0, \mathbf{q})$ with a scalar part and a 3D vector part. A rotation by $\theta$ about the unit axis $v$ is represented by</p>
$$r = \left(\cos\tfrac{\theta}{2},\; \sin\tfrac{\theta}{2}\, v\right), \qquad p' = r\,p\,r^{-1},$$
<p>where the point is written as the quaternion $p = (0, \mathbf{p})$. Quaternions compose by quaternion multiplication, interpolate smoothly between orientations, and avoid <b>gimbal lock</b> (losing a degree of freedom when two Euler-angle axes line up). They are often converted to a rotation matrix before being sent to the shader.</p>
<h3>Interfaces to 3D applications and the virtual trackball</h3>
<p>Using three mouse buttons to pick an axis is clumsy. A better interface uses screen areas (mouse distance from the center sets rotation speed) or a <b>virtual trackball</b>. Imagine a unit sphere behind the canvas. A mouse position $(x, y)$ is lifted to the sphere point $(x, y, \sqrt{1 - x^2 - y^2})$ (when $x^2 + y^2 \le 1$; the textbook writes the same idea with the plane $y = 0$). Two successive positions $p_1$ and $p_2$ define the rotation axis $n = p_1 \times p_2$ and the angle from $|\sin\theta| = |n|$ (both are unit vectors). Rotating by that angle about $n$ every frame, and continuing after the mouse is released, gives a frictionless ball that spins until stopped. The textbook implements this with quaternions.</p>` }
    ],
    definitions: [
      { term: 'Scalar', def: 'A plain number that measures an amount; it can scale vectors.' },
      { term: 'Point', def: 'A location in space with no size and no direction.' },
      { term: 'Vector', def: 'A quantity with magnitude and direction but no fixed position; drawn as an arrow (directed line segment).' },
      { term: 'Affine space', def: 'A vector space plus points, with point minus point giving a vector and point plus vector giving a point.' },
      { term: 'Affine sum', def: 'A weighted sum of points whose weights add up to 1; the result is a point.' },
      { term: 'Convex hull', def: 'The smallest convex set containing a group of points: all their affine sums with non-negative weights.' },
      { term: 'Barycentric coordinates', def: 'The non-negative weights (summing to 1) that express a point of a triangle as a combination of its corners; used to interpolate vertex attributes.' },
      { term: 'Basis / coordinate system', def: 'A set of linearly independent vectors; every vector is a unique combination of them. It has no origin, so it cannot locate points.' },
      { term: 'Frame', def: 'An origin point together with a basis; it can represent both points and vectors.' },
      { term: 'Homogeneous coordinates', def: 'Four-number representation of 3D points (w = 1) and vectors (w = 0) that makes every affine transformation a 4×4 matrix.' },
      { term: 'Model-view matrix', def: 'The 4×4 matrix that takes vertices from object (model) coordinates through world coordinates to eye (camera) coordinates.' },
      { term: 'Affine transformation', def: 'A linear map in homogeneous coordinates with last row (0, 0, 0, 1); it preserves lines and parallelism but not necessarily angles or lengths.' },
      { term: 'Rigid-body transformation', def: 'A transformation that preserves distances and angles: rotations, translations and their combinations.' },
      { term: 'Fixed point', def: 'A point left unchanged by a transformation, such as the origin for the basic rotation and scaling matrices.' },
      { term: 'Shear', def: 'An affine, non-rigid transformation that shifts one coordinate in proportion to another, for example x′ = x + y cot θ.' },
      { term: 'Instance transformation', def: 'M = TRS applied to a prototype object: scale it, orient it, then place it in the scene.' },
      { term: 'Current transformation matrix (CTM)', def: 'A matrix kept as state and applied to every vertex; new transformations are usually post-multiplied, so the last one specified is applied first.' },
      { term: 'Topology vs geometry', def: 'Geometry is the vertex positions; topology is how vertices are connected into edges and faces. Topology stays the same when vertices move.' },
      { term: 'Outward-facing polygon', def: 'A polygon whose vertices are listed counter-clockwise when seen from outside the object (right-hand rule: thumb points out).' },
      { term: 'Quaternion', def: 'A four-component number (scalar plus 3D vector) that represents a rotation about any axis and interpolates smoothly between orientations.' }
    ],
    math: [
      { title: 'Point and vector', tex: String.raw`v = P - Q \quad\Longleftrightarrow\quad P = Q + v`, explain: 'Point minus point is a vector (the arrow from Q to P); point plus vector is a point. Point plus point is not defined.' },
      { title: 'Parametric line and affine sum', tex: String.raw`P(\alpha) = P_0 + \alpha d = (1-\alpha)Q + \alpha R,\qquad \textstyle\sum_i \alpha_i = 1`, explain: 'Moving from P0 along direction d by alpha traces a line. With d = R − Q, alpha from 0 to 1 gives the segment QR. A weighted sum of points is a point only when the weights add to 1; with non-negative weights it stays inside the convex hull.' },
      { title: 'Dot product and angle', tex: String.raw`u\cdot v = u_xv_x + u_yv_y + u_zv_z = |u|\,|v|\cos\theta`, explain: 'Gives lengths, angles and a perpendicularity test (u · v = 0). Ignore the w = 0 component of homogeneous vectors.' },
      { title: 'Cross product and plane normal', tex: String.raw`n = (p_1 - p_0)\times(p_2 - p_0),\qquad n\cdot(P - p_0) = 0`, explain: 'The cross product is perpendicular to both edges, with direction by the right-hand rule and length equal to the parallelogram area. Points P on the plane satisfy n · (P − p0) = 0.' },
      { title: 'Homogeneous point and vector', tex: String.raw`p = \begin{bmatrix}x\\y\\z\\1\end{bmatrix}, \qquad v = \begin{bmatrix}x\\y\\z\\0\end{bmatrix}`, explain: 'The fourth coordinate w counts how many times the frame origin is included: once for a point, zero times for a vector.' },
      { title: 'Translation', tex: String.raw`T(d_x,d_y,d_z) = \begin{bmatrix}1&0&0&d_x\\0&1&0&d_y\\0&0&1&d_z\\0&0&0&1\end{bmatrix},\qquad T^{-1}(d) = T(-d)`, explain: 'The displacement sits in the last column and is multiplied by w, so it moves points (w = 1) but not vectors (w = 0).' },
      { title: 'Scaling', tex: String.raw`S(\beta_x,\beta_y,\beta_z) = \mathrm{diag}(\beta_x,\beta_y,\beta_z,1),\qquad S^{-1} = S(1/\beta_x, 1/\beta_y, 1/\beta_z)`, explain: 'Each coordinate is multiplied by its own factor, with the origin fixed. Equal factors give uniform scaling; a negative factor gives a reflection.' },
      { title: 'Rotation about z', tex: String.raw`R_z(\theta) = \begin{bmatrix}\cos\theta&-\sin\theta&0&0\\\sin\theta&\cos\theta&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}`, explain: 'z is unchanged; x and y rotate counter-clockwise when viewed from +z. R_x has the same pattern in the y, z block; R_y has +sin in row 1 and −sin in row 3.' },
      { title: 'Rotation about y', tex: String.raw`R_y(\theta) = \begin{bmatrix}\cos\theta&0&\sin\theta&0\\0&1&0&0\\-\sin\theta&0&\cos\theta&0\\0&0&0&1\end{bmatrix}`, explain: 'y is unchanged. The sine signs look swapped because a positive rotation about y turns z toward x (cyclic order x, y, z).' },
      { title: 'Inverse rotation', tex: String.raw`R^{-1}(\theta) = R(-\theta) = R^T(\theta)`, explain: 'Rotation matrices are orthogonal: the inverse is the transpose.' },
      { title: 'x-shear', tex: String.raw`H_x(\theta) = \begin{bmatrix}1&\cot\theta&0&0\\0&1&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix},\qquad H_x^{-1}(\theta) = H_x(-\theta)`, explain: 'x′ = x + y cot θ: x shifts in proportion to y; y and z stay the same. The off-diagonal entry’s row names the coordinate that changes and its column names the one it depends on.' },
      { title: 'Rotation about a fixed point', tex: String.raw`M = T(p_f)\,R(\theta)\,T(-p_f)`, explain: 'Read right to left: move the fixed point to the origin, rotate, move back. The same sandwich works for scaling and shear.' },
      { title: 'Instance transformation', tex: String.raw`M = T\,R\,S`, explain: 'Applied to a prototype at the origin: scale first, then rotate, then translate into place.' },
      { title: 'Concatenation order', tex: String.raw`q = C\,B\,A\,p \;\Rightarrow\; A \text{ first, then } B, \text{ then } C`, explain: 'With column vectors the matrix nearest the point acts first. The product M = CBA is computed once and applied to every vertex.' }
    ],
    examples: [
      { id: 'ex-point-vs-vector', title: 'Translating a point versus a vector', topic: 'geometry',
        problem: String.raw`Apply $T(2, -1, 3)$ to the point $P = (1, 2, 0)$ and to the vector $v = (1, 2, 0)$. Explain why the results differ.`,
        steps: [
          String.raw`Write both in homogeneous coordinates: $p = (1, 2, 0, 1)^T$ (a point, $w = 1$) and $v = (1, 2, 0, 0)^T$ (a vector, $w = 0$).`,
          String.raw`The translation matrix is $T = \begin{bmatrix}1&0&0&2\\0&1&0&-1\\0&0&1&3\\0&0&0&1\end{bmatrix}$.`,
          String.raw`Point: each row's last entry is multiplied by $w = 1$: $x' = 1 + 2 = 3$, $y' = 2 - 1 = 1$, $z' = 0 + 3 = 3$, $w' = 1$. So $Tp = (3, 1, 3, 1)$.`,
          String.raw`Vector: the last column is multiplied by $w = 0$ and contributes nothing: $Tv = (1, 2, 0, 0)$.`,
          String.raw`Geometric reason: a vector is a direction and length with no location, so "moving it somewhere else" changes nothing. Note $w$ is preserved: the point is still a point and the vector still a vector.`
        ],
        answer: String.raw`$Tp = (3, 1, 3, 1)$ but $Tv = (1, 2, 0, 0)$: translation moves points and leaves vectors unchanged.` },

      { id: 'ex-face-normal', title: 'A face normal with the cross product', topic: 'geometry',
        problem: String.raw`A triangle has vertices listed in the order $p_0 = (1, 0, 0)$, $p_1 = (0, 1, 0)$, $p_2 = (0, 0, 1)$. Find its unit normal. Does it point toward or away from the origin? What happens if the order is $p_0, p_2, p_1$?`,
        steps: [
          String.raw`Edge vectors: $a = p_1 - p_0 = (-1, 1, 0)$ and $b = p_2 - p_0 = (-1, 0, 1)$.`,
          String.raw`Cross product, component by component: $x = a_y b_z - a_z b_y = 1\cdot1 - 0\cdot0 = 1$; $y = a_z b_x - a_x b_z = 0\cdot(-1) - (-1)\cdot1 = 1$; $z = a_x b_y - a_y b_x = (-1)\cdot0 - 1\cdot(-1) = 1$. So $n = (1, 1, 1)$.`,
          String.raw`Check: $n \cdot a = -1 + 1 + 0 = 0$ and $n \cdot b = -1 + 0 + 1 = 0$, so $n$ is perpendicular to both edges.`,
          String.raw`Normalize: $|n| = \sqrt3$, so $\hat n = (1, 1, 1)/\sqrt3 \approx (0.577, 0.577, 0.577)$. It points away from the origin: seen from that side the vertices run counter-clockwise (right-hand rule).`,
          String.raw`Reversing the order swaps $a$ and $b$, and $b \times a = -(a \times b) = (-1, -1, -1)$: the same plane, but the normal (and so the front face) flips.`
        ],
        answer: String.raw`$\hat n = (1,1,1)/\sqrt3$, pointing away from the origin; the order $p_0, p_2, p_1$ gives $-(1,1,1)/\sqrt3$.` },

      { id: 'ex-ts-vs-st', title: 'T S versus S T on the same point', topic: 'transforms',
        problem: String.raw`Let $T = T(3, 0, 0)$ and $S = S(2, 2, 1)$. Compute $TS$ and $ST$ and apply each to $p = (1, 1, 0, 1)$.`,
        steps: [
          String.raw`$TS$: multiply $T$ by the diagonal $S$; the scale factors land on the diagonal and the translation column is untouched: $TS = \begin{bmatrix}2&0&0&3\\0&2&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}$.`,
          String.raw`$ST$: now $S$ multiplies the translation column too, so $3$ becomes $2\cdot3 = 6$: $ST = \begin{bmatrix}2&0&0&6\\0&2&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}$.`,
          String.raw`$TS\,p = (2\cdot1 + 3,\; 2\cdot1,\; 0,\; 1) = (5, 2, 0, 1)$: the point is scaled first to $(2,2,0)$, then shifted.`,
          String.raw`$ST\,p = (2\cdot1 + 6,\; 2\cdot1,\; 0,\; 1) = (8, 2, 0, 1)$: the point is shifted first to $(4,1,0)$, then the scaling also doubles its distance from the origin.`
        ],
        answer: String.raw`$TSp = (5, 2, 0)$ and $STp = (8, 2, 0)$. Matrix order changes the result; the rightmost matrix acts first.` },

      { id: 'ex-rotations', title: 'Rotating points about the axes', topic: 'transforms',
        problem: String.raw`Compute (a) $R_z(90°)$ applied to $(2, 1, 0)$, (b) $R_x(90°)$ applied to $(0, 1, 0)$, (c) $R_y(90°)$ applied to $(0, 0, 1)$, and (d) $R_z(30°)$ applied to $(2, 0, 0)$.`,
        steps: [
          String.raw`(a) $\cos 90° = 0$, $\sin 90° = 1$. $x' = x\cos\theta - y\sin\theta = 0 - 1 = -1$; $y' = x\sin\theta + y\cos\theta = 2 + 0 = 2$. Result $(-1, 2, 0)$: a quarter turn counter-clockwise seen from $+z$.`,
          String.raw`(b) $R_x$ leaves $x$ alone: $y' = y\cos\theta - z\sin\theta = 0$, $z' = y\sin\theta + z\cos\theta = 1$. Result $(0, 0, 1)$: $y$ turns into $z$.`,
          String.raw`(c) $R_y$: $x' = x\cos\theta + z\sin\theta = 1$, $z' = -x\sin\theta + z\cos\theta = 0$. Result $(1, 0, 0)$: $z$ turns into $x$. This is the cyclic rule $x \to y \to z \to x$ and confirms the sign placement in $R_y$.`,
          String.raw`(d) $\cos 30° = \tfrac{\sqrt3}{2}$, $\sin 30° = \tfrac12$: $x' = 2\cdot\tfrac{\sqrt3}{2} = \sqrt3 \approx 1.732$, $y' = 2\cdot\tfrac12 = 1$. Result $(\sqrt3, 1, 0)$; its length is still $\sqrt{3 + 1} = 2$, as a rotation must preserve.`
        ],
        answer: String.raw`(a) $(-1, 2, 0)$, (b) $(0, 0, 1)$, (c) $(1, 0, 0)$, (d) $(\sqrt3, 1, 0)$.` },

      { id: 'ex-fixed-point', title: 'Rotation about a fixed point', topic: 'transforms',
        problem: String.raw`A square has center $p_f = (2, 1, 0)$ and a corner at $(3, 1, 0)$. Rotate it by 90° about the $z$-direction through its center. Build $M = T(p_f)R_z(90°)T(-p_f)$ and find where the corner goes.`,
        steps: [
          String.raw`Use the closed form with $\cos\theta = 0$, $\sin\theta = 1$, $x_f = 2$, $y_f = 1$. Last column: $x_f - x_f\cos\theta + y_f\sin\theta = 2 - 0 + 1 = 3$ and $y_f - x_f\sin\theta - y_f\cos\theta = 1 - 2 - 0 = -1$.`,
          String.raw`So $M = \begin{bmatrix}0&-1&0&3\\1&0&0&-1\\0&0&1&0\\0&0&0&1\end{bmatrix}$.`,
          String.raw`Corner $(3, 1, 0, 1)$: $x' = 0\cdot3 - 1\cdot1 + 3 = 2$, $y' = 1\cdot3 + 0 - 1 = 2$. The corner moves to $(2, 2, 0)$.`,
          String.raw`Sanity checks: relative to the center the corner was at $(1, 0)$; a quarter turn makes it $(0, 1)$; adding the center gives $(2, 2)$. Also $Mp_f = (0 - 1 + 3,\; 2 + 0 - 1,\; 0) = (2, 1, 0)$: the center stays fixed.`,
          String.raw`Compare with plain $R_z(90°)$ about the origin: $(3, 1, 0) \mapsto (-1, 3, 0)$, which swings the whole square around the origin. That is the classic mistake.`
        ],
        answer: String.raw`$M$ has rotation block $\begin{bmatrix}0&-1\\1&0\end{bmatrix}$ and last column $(3, -1, 0)$; the corner $(3,1,0)$ goes to $(2,2,0)$.` },

      { id: 'ex-instance', title: 'Building an instance transformation', topic: 'transforms',
        problem: String.raw`A unit cube prototype is centered at the origin. Place an instance that is stretched to $S(2, 1, 1)$, turned by $R_z(90°)$, and moved to $T(5, 0, 0)$. Find $M$ and the image of the corner $(0.5, 0.5, 0.5)$.`,
        steps: [
          String.raw`Order: scale, then rotate, then translate, so $M = T\,R\,S$ (rightmost first).`,
          String.raw`$RS$: multiplying $R_z(90°)$ by a diagonal matrix on the right scales its columns: $R_z(90°) = \begin{bmatrix}0&-1&0\\1&0&0\\0&0&1\end{bmatrix}$, so $RS = \begin{bmatrix}0&-1&0\\2&0&0\\0&0&1\end{bmatrix}$ (first column doubled).`,
          String.raw`Adding the translation: $M = \begin{bmatrix}0&-1&0&5\\2&0&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}$.`,
          String.raw`Step by step on the corner: $S$ gives $(1, 0.5, 0.5)$; $R_z(90°)$ gives $(-0.5, 1, 0.5)$; $T$ gives $(4.5, 1, 0.5)$.`,
          String.raw`Directly with $M$: $x' = -0.5 + 5 = 4.5$, $y' = 2\cdot0.5 = 1$, $z' = 0.5$. Same answer.`
        ],
        answer: String.raw`$M = T(5,0,0)R_z(90°)S(2,1,1)$ with rows $(0,-1,0,5)$, $(2,0,0,0)$, $(0,0,1,0)$, $(0,0,0,1)$; the corner goes to $(4.5, 1, 0.5)$.` },

      { id: 'ex-change-frame', title: 'Change of frame in homogeneous coordinates', topic: 'geometry',
        problem: String.raw`A new frame has origin $Q_0 = (2, 1, 0)$ and basis $u_1 = (0, 1, 0)$, $u_2 = (-1, 0, 0)$, $u_3 = (0, 0, 1)$ (the old axes turned 90° about $z$). Find the matrix from new to old coordinates and its inverse. Then express the old point $(3, 1, 0)$, the old point $(1, 0, 0)$ and the old vector $(1, 0, 0)$ in the new frame.`,
        steps: [
          String.raw`New to old: the columns are $u_1, u_2, u_3$ (with $w = 0$) and $Q_0$ (with $w = 1$): $C^{-1} = \begin{bmatrix}0&-1&0&2\\1&0&0&1\\0&0&1&0\\0&0&0&1\end{bmatrix}$. Check: new coordinates $(1, 0, 0, 1)$ mean $Q_0 + u_1 = (2, 2, 0)$, and the matrix gives $(0 - 0 + 2, 1 + 0 + 1, 0) = (2, 2, 0)$.`,
          String.raw`Old to new is the inverse. Undo the shift, then undo the rotation (a rotation's inverse is its transpose): $C = \begin{bmatrix}0&1&0&-1\\-1&0&0&2\\0&0&1&0\\0&0&0&1\end{bmatrix}$. Multiplying $C\,C^{-1}$ gives the identity.`,
          String.raw`Old point $(3, 1, 0, 1)$: $x' = 1 - 1 = 0$, $y' = -3 + 2 = -1$. New coordinates $(0, -1, 0, 1)$. Check: $Q_0 + 0u_1 - 1u_2 = (2,1,0) + (1, 0, 0) = (3, 1, 0)$.`,
          String.raw`Old point $(1, 0, 0, 1)$: $x' = 0 - 1 = -1$, $y' = -1 + 2 = 1$, giving $(-1, 1, 0, 1)$.`,
          String.raw`Old vector $(1, 0, 0, 0)$: the last column is ignored, so $x' = 0$, $y' = -1$, giving $(0, -1, 0, 0)$. The same three numbers $(1,0,0)$ became $(-1,1,0)$ as a point but $(0,-1,0)$ as a vector: the point feels the moved origin, the vector only feels the rotated axes.`
        ],
        answer: String.raw`$C^{-1}$ has columns $u_1, u_2, u_3, Q_0$; $C$ has rows $(0,1,0,-1)$, $(-1,0,0,2)$, $(0,0,1,0)$, $(0,0,0,1)$. New coordinates: $(0,-1,0,1)$, $(-1,1,0,1)$ and $(0,-1,0,0)$.` },

      { id: 'ex-identify', title: 'Identifying a matrix', topic: 'transforms',
        problem: String.raw`Name each transformation: $A = \begin{bmatrix}1&0&0&0\\0&0&-1&0\\0&1&0&0\\0&0&0&1\end{bmatrix}$, $B = \begin{bmatrix}1&0&0&0\\0&1&0&0\\0&1&1&0\\0&0&0&1\end{bmatrix}$, $C = \begin{bmatrix}-1&0&0&0\\0&1&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}$, $D = \begin{bmatrix}\cos\theta&-\sin\theta&0&0\\\sin\theta&\cos\theta&0&1\\0&0&1&0\\0&0&0&1\end{bmatrix}$.`,
        steps: [
          String.raw`$A$: row and column 1 are the identity, so $x$ is fixed: a rotation about $x$. The $y, z$ block is $\begin{bmatrix}0&-1\\1&0\end{bmatrix} = \begin{bmatrix}\cos\theta&-\sin\theta\\\sin\theta&\cos\theta\end{bmatrix}$ with $\cos\theta = 0$, $\sin\theta = 1$: $R_x(90°)$. Check: $(0,1,0) \mapsto (0, 0, 1)$, $y$ turns into $z$.`,
          String.raw`$B$: one off-diagonal 1 in row 3, column 2: $z' = z + y$. It is a shear along $z$ that depends on $y$, with $\cot\theta = 1$, so $\theta = 45°$ (Exam 1 style).`,
          String.raw`$C$: diagonal with one negative entry: $x' = -x$. A scaling by $-1$ in $x$, which is a reflection across the plane $x = 0$ (the yz-plane).`,
          String.raw`$D$: the upper-left block is $R_z(\theta)$ and the last column is $(0, 1, 0)$, so $D = T(0, 1, 0)\,R_z(\theta)$: rotate about $z$, then move up by 1. Rotation plus translation is a rigid-body transformation (Week 6 quiz).`
        ],
        answer: String.raw`$A = R_x(90°)$; $B$ = z-shear by y at 45°; $C$ = reflection about the yz-plane, $S(-1,1,1)$; $D = T(0,1,0)R_z(\theta)$, a rigid-body motion.` }
    ],
    code: [
      { title: 'The cube: vertex list, quad() and colorCube()', lang: 'javascript',
        code: `var vertices = [
  vec4(-0.5, -0.5,  0.5, 1.0),   // 0 front bottom left
  vec4(-0.5,  0.5,  0.5, 1.0),   // 1 front top left
  vec4( 0.5,  0.5,  0.5, 1.0),   // 2 front top right
  vec4( 0.5, -0.5,  0.5, 1.0),   // 3 front bottom right
  vec4(-0.5, -0.5, -0.5, 1.0),   // 4 back bottom left
  vec4(-0.5,  0.5, -0.5, 1.0),   // 5 back top left
  vec4( 0.5,  0.5, -0.5, 1.0),   // 6 back top right
  vec4( 0.5, -0.5, -0.5, 1.0)    // 7 back bottom right
];
var positions = [], colors = [];

function quad(a, b, c, d) {
  var indices = [a, b, c, a, c, d];          // two triangles
  for (var i = 0; i < indices.length; ++i) {
    positions.push(vertices[indices[i]]);
    colors.push(vertexColors[indices[i]]);   // one color per vertex
  }
}

function colorCube() {                        // every face counter-clockwise from outside
  quad(1, 0, 3, 2);  quad(2, 3, 7, 6);  quad(3, 0, 4, 7);
  quad(6, 5, 1, 2);  quad(4, 5, 6, 7);  quad(5, 4, 0, 1);
}`,
        explain: 'The 8 corners are stored once (geometry). quad() turns one face into triangles (a,b,c) and (a,c,d), pushing 6 positions and 6 colors, so colorCube() produces 36 vertices for gl.drawArrays(gl.TRIANGLES, 0, 36). Each quad lists its face counter-clockwise as seen from outside, so all faces point outward. Using vertexColors[a] instead of vertexColors[indices[i]] would give each face one solid color.' },
      { title: 'Drawing the cube by elements', lang: 'javascript',
        code: `var indices = [
  1, 0, 3,  3, 2, 1,   2, 3, 7,  7, 6, 2,
  3, 0, 4,  4, 7, 3,   6, 5, 1,  1, 2, 6,
  4, 5, 6,  6, 7, 4,   5, 4, 0,  0, 1, 5
];
var iBuffer = gl.createBuffer();
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuffer);
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(indices), gl.STATIC_DRAW);

// vertex and color buffers hold just the 8 vertices and 8 colors
gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
gl.bufferData(gl.ARRAY_BUFFER, flatten(vertices), gl.STATIC_DRAW);

// in render():
gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_BYTE, 0);`,
        explain: 'The index array is the topology: 12 triangles times 3 indices = 36 entries. It goes into a buffer bound to gl.ELEMENT_ARRAY_BUFFER as an integer typed array (Uint8Array, matched by gl.UNSIGNED_BYTE in the draw call). The vertex buffer now holds only the 8 distinct vertices. The last argument of drawElements is the starting offset into the index buffer.' },
      { title: 'Application-side rotation matrix sent as a uniform', lang: 'javascript',
        code: `// vertex shader (GLSL ES 3.00)
// #version 300 es
// in vec4 aPosition;  in vec4 aColor;  out vec4 vColor;
// uniform mat4 uModelViewMatrix;
// void main() { vColor = aColor; gl_Position = uModelViewMatrix * aPosition; }

var theta = [0, 0, 0];                  // degrees about x, y, z
var axis = 0;                           // chosen by the buttons
var mvLoc = gl.getUniformLocation(program, "uModelViewMatrix");

function render() {
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  theta[axis] += 2.0;
  var ctm = rotateX(theta[0]);
  ctm = mult(ctm, rotateY(theta[1]));
  ctm = mult(ctm, rotateZ(theta[2]));   // ctm = Rx Ry Rz: Rz acts first
  gl.uniformMatrix4fv(mvLoc, false, flatten(ctm));
  gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_BYTE, 0);
  requestAnimationFrame(render);
}`,
        explain: 'Each frame the application builds the 4×4 rotation in MV.js (row-major) and sends 16 floats. flatten() produces a column-major Float32Array; the transpose argument must be false in WebGL. The vertices never leave the GPU. Because each matrix is post-multiplied, the last one specified (rotateZ) is applied to the vertex first.' },
      { title: 'Shader-side rotation from three angles', lang: 'glsl',
        code: `#version 300 es
in vec4 aPosition;
in vec4 aColor;
out vec4 vColor;
uniform vec3 uTheta;            // angles in degrees

void main() {
  vec3 angles = radians(uTheta);
  vec3 c = cos(angles);
  vec3 s = sin(angles);
  // mat4 constructors are filled COLUMN by column
  mat4 rx = mat4(1.0, 0.0, 0.0, 0.0,
                 0.0, c.x, s.x, 0.0,
                 0.0, -s.x, c.x, 0.0,
                 0.0, 0.0, 0.0, 1.0);
  mat4 ry = mat4(c.y, 0.0, -s.y, 0.0,
                 0.0, 1.0, 0.0, 0.0,
                 s.y, 0.0, c.y, 0.0,
                 0.0, 0.0, 0.0, 1.0);
  mat4 rz = mat4(c.z, s.z, 0.0, 0.0,
                 -s.z, c.z, 0.0, 0.0,
                 0.0, 0.0, 1.0, 0.0,
                 0.0, 0.0, 0.0, 1.0);
  vColor = aColor;
  gl_Position = rz * ry * rx * aPosition;   // rx acts first
}`,
        explain: 'The application only calls gl.uniform3fv(thetaLoc, theta) each frame (3 numbers instead of 16). Each group of four constructor arguments is one column, so the second group of rx, (0, c, s, 0), is the second column of R_x, which puts −sin in row 2 and +sin in row 3 as in the textbook matrix. ry places +sin in row 1, column 3 and −sin in row 3, column 1, exactly the R_y pattern. The GPU evaluates sin and cos per vertex, which is cheap and parallel.' },
      { title: 'Fixed-point rotation and an instance transform with MV.js', lang: 'javascript',
        code: `// rotate 90 degrees about z through the fixed point (2, 1, 0)
var pf = vec3(2, 1, 0);
var M = mult(translate(pf[0], pf[1], pf[2]),
             mult(rotateZ(90), translate(-pf[0], -pf[1], -pf[2])));

// instance transformation: scale, then rotate, then translate
var inst = mult(translate(5, 0, 0),
                mult(rotateZ(90), scale(2, 1, 1)));   // scalem() in some MV.js versions

gl.uniformMatrix4fv(mvLoc, false, flatten(inst));`,
        explain: 'Both formulas are written left to right exactly as the math: M = T(pf) Rz(90) T(−pf) and inst = T R S. The vertex meets the rightmost factor first. Printing M gives rows (0,−1,0,3), (1,0,0,−1), (0,0,1,0), (0,0,0,1), matching the worked example.' }
    ],
    mistakes: [
      { wrong: 'Adding two points, or scaling a point, is fine because they are just number triples.', right: 'Only point − point (a vector) and point + vector (a point) are defined. A weighted sum of points is a point only if the weights add to 1 (an affine sum).' },
      { wrong: 'A coordinate system and a frame are the same thing.', right: 'A coordinate system (basis) has no origin and can only describe vectors. A frame adds an origin P0, so it can also describe points.' },
      { wrong: 'In p′ = ABCp, A is applied first because it is written first.', right: 'With column vectors the matrix nearest the point acts first: C, then B, then A. "Translate then scale" is STp.' },
      { wrong: 'T S and S T give the same result, since both just move and resize.', right: 'In ST the scaling also scales the translation: TS(1,1,0) = (5,2,0) but ST(1,1,0) = (8,2,0) for T(3,0,0), S(2,2,1).' },
      { wrong: 'Rz(θ) rotates an object about its own center.', right: 'Basic rotation and scaling matrices use the origin as fixed point. To rotate about a center pf use T(pf) R T(−pf).' },
      { wrong: 'R_y has the same sign pattern as R_x and R_z (−sin in the upper-right).', right: 'R_y has +sin in row 1, column 3 and −sin in row 3, column 1, because a positive rotation about y turns z toward x.' },
      { wrong: 'Translating a normal vector moves it along with the object.', right: 'Vectors have w = 0, so translation does not affect them. Only the upper 3×3 block acts on vectors.' },
      { wrong: 'Clip coordinates are the normalized system, and they come before eye coordinates.', right: 'The order is model, world, eye, clip, NDC, window. Clip coordinates are not normalized; NDC (the [−1, 1] cube) exists only after the divide by w.' },
      { wrong: 'Vertex order inside quad() does not matter; the z-buffer sorts out which side is the front.', right: 'Order decides the facing: counter-clockwise from outside means outward (right-hand rule). The z-buffer only resolves which surface is nearest.' },
      { wrong: 'Pass true as the transpose argument of gl.uniformMatrix4fv, or skip flatten, since MV.js already stores the matrix.', right: 'WebGL requires false. flatten() converts the row-major MV.js matrix into a column-major Float32Array, the format GLSL expects.' }
    ],
    exam: [
      { point: 'Affine transformations are the ones that preserve lines; homogeneous coordinates are key to all computer graphics systems.', source: 'Week 5 Quiz Q5' },
      { point: 'The smallest convex polygon enclosing a point set is its convex hull. The affine (convex) sum of S(α) on edge PQ with R covers every point inside and on the perimeter of the triangle.', source: 'Week 5 Quiz Q9, Q10' },
      { point: 'Three basis vectors drawn from a labeled origin form a frame (not just a coordinate system or basis).', source: 'Week 5 Quiz Q11' },
      { point: 'Angle between homogeneous vectors: drop w = 0 and use cos θ = u·v/(|u||v|). (2,2,1,0) and (1,0,1,0) give 45°; so do (2,2,1) and (0,1,1).', source: 'Week 6 Quiz Q5; Exam 1' },
      { point: 'True: the most important advantage of homogeneous coordinates is that all affine transformations become matrix multiplications. True: all affine transformations preserve lines. False: clip coordinates are a normalized system (NDC is).', source: 'Week 6 Quiz Q6; Exam 1 Q27; Practice Exam 1' },
      { point: 'Frames in order: model, object (world), eye (camera), clip, normalized device, window (screen).', source: 'Exam 1; Textbook §4.4' },
      { point: 'In p′ = ABCp, C is applied first. Translation followed by scaling is written STP.', source: 'Week 6 Quiz Q12; Exam 1 Q15; Practice Exam 1' },
      { point: 'Identify rotations by the fixed axis: x row/column untouched means R_x; R_y has +sin in row 1 and −sin in row 3.', source: 'Exam 1 Q12; Practice Exam 1' },
      { point: 'A single off-diagonal 1 is a 45° shear (cot θ = 1). Row 1, column 2 is x sheared by y; row 3, column 2 is a shear along z. Inverses: H(−θ) for shear, R(−θ) = Rᵀ(θ) for rotation.', source: 'Exam 1 Q30; Practice Exam 1' },
      { point: 'Rotation plus translation is a rigid-body transformation (lines, angles and distances preserved). diag(−1, 1, 1) reflects about the yz-plane. Reflections are scalings with negative factors.', source: 'Week 6 Quiz Q1; Exam 1 Q22' },
      { point: 'Rotate 45° about y and then 45° about z: R = R_z(45°)R_y(45°), first rotation on the right.', source: 'Practice Exam 1' },
      { point: 'quad(a,b,c,d) produces 2 triangles. Vertex order matters: counter-clockwise from outside means outward facing. Topology holds when geometry changes, not the reverse.', source: 'Week 6 Quiz Q8, Q9, Q10' },
      { point: 'drawElements separates geometry (vertex array) from topology (index array) and is preferred for complex meshes; drawElements with strips is the expected "most efficient" cube.', source: 'Week 6 Quiz Q3, Q4, Q7; Exam 1' },
      { point: 'GLSL needs matrices in column-major order; flatten() converts MV.js matrices and the transpose argument of uniformMatrix4fv must be false.', source: 'Week 6 Quiz Q11' },
      { point: 'Translation is the affine transformation that does not apply to vectors (w = 0). Two scalings can be swapped; two general 3D rotations cannot.', source: 'Practice Exam 1; Practice Exam 2' }
    ],
    practice: [
      { q: String.raw`Which expression is <b>not</b> defined in an affine space, where $P$, $Q$ are points and $v$ is a vector?`,
        opts: [String.raw`$P - Q$`, String.raw`$Q + v$`, String.raw`$P + Q$`, String.raw`$0.3P + 0.7Q$`], a: 2, topic: 'geometry',
        solution: String.raw`$P + Q$ has no meaning (in homogeneous coordinates its $w$ would be 2). $P - Q$ is a vector and $Q + v$ is a point. $0.3P + 0.7Q$ looks like a sum of points, but its weights add to 1, so it is a legal affine sum: the point 70% of the way from $P$ to $Q$.` },
      { q: String.raw`What is $T(3, -2, 1)$ applied to the homogeneous vector $(1, 1, 1, 0)$?`,
        opts: [String.raw`$(4, -1, 2, 0)$`, String.raw`$(1, 1, 1, 0)$`, String.raw`$(4, -1, 2, 1)$`, String.raw`$(3, -2, 1, 0)$`], a: 1, topic: 'transforms',
        solution: String.raw`The translation column is multiplied by $w = 0$, so nothing is added: vectors are unaffected by translation. $(4,-1,2,0)$ treats it like a point but keeps $w = 0$; $(4,-1,2,1)$ is what the <i>point</i> $(1,1,1,1)$ would become.` },
      { q: String.raw`What is the angle between the vectors $(1, 1, 0, 0)$ and $(0, 1, 1, 0)$?`,
        opts: ['60°', '45°', '30°', '90°'], a: 0, topic: 'geometry',
        solution: String.raw`Dot product $= 0 + 1 + 0 = 1$; both lengths are $\sqrt2$. $\cos\theta = 1/(\sqrt2\cdot\sqrt2) = 1/2$, so $\theta = 60°$. Getting 45° usually means forgetting to divide by both lengths; 90° would need a dot product of 0.` },
      { q: String.raw`A triangle lists its vertices as $p_0 = (0,0,0)$, $p_1 = (0,1,0)$, $p_2 = (1,0,0)$. Which way does $(p_1 - p_0) \times (p_2 - p_0)$ point?`,
        opts: [String.raw`$(0, 0, 1)$`, String.raw`$(1, 1, 0)$`, String.raw`$(0, 0, 0)$`, String.raw`$(0, 0, -1)$`], a: 3, topic: 'geometry',
        solution: String.raw`$(0,1,0) \times (1,0,0) = (1\cdot0 - 0\cdot0,\; 0\cdot1 - 0\cdot0,\; 0\cdot0 - 1\cdot1) = (0, 0, -1)$. Seen from $+z$ the order $p_0 \to p_1 \to p_2$ (origin, up, right) is clockwise, so the front faces $-z$. $(0,0,1)$ is the answer for the reverse order, and the zero vector would mean the points are collinear.` },
      { q: String.raw`Which transformation is $\begin{bmatrix}1&0&0&0\\0&0&-1&0\\0&1&0&0\\0&0&0&1\end{bmatrix}$?`,
        opts: [String.raw`$R_y(90°)$`, String.raw`$R_x(90°)$`, String.raw`$R_z(90°)$`, String.raw`$R_x(-90°)$`], a: 1, topic: 'transforms',
        solution: String.raw`Row and column 1 are untouched, so $x$ is the axis. The $y,z$ block $\begin{bmatrix}0&-1\\1&0\end{bmatrix}$ matches $\cos\theta = 0$, $\sin\theta = +1$, so $\theta = +90°$. Check: $(0,1,0) \mapsto (0,0,1)$, the positive $y \to z$ turn. $R_x(-90°)$ would have the signs of the sines swapped.` },
      { q: String.raw`Let $M = T(0, 0, 5)\,S(2, 2, 2)$. Where does $M$ send the point $(1, 0, 0)$?`,
        opts: [String.raw`$(2, 0, 10)$`, String.raw`$(3, 0, 5)$`, String.raw`$(2, 0, 5)$`, String.raw`$(1, 0, 5)$`], a: 2, topic: 'transforms',
        solution: String.raw`$S$ acts first (rightmost): $(1,0,0) \to (2,0,0)$; then $T$: $(2, 0, 5)$. The answer $(2,0,10)$ is $ST$, where the translation gets scaled too. $(1,0,5)$ forgets the scaling.` },
      { q: String.raw`The corner $(3, 1, 0)$ of a square centered at $(2, 1, 0)$ is rotated 90° about the $z$-direction through the center. Where does it go?`,
        opts: [String.raw`$(-1, 3, 0)$`, String.raw`$(1, 1, 0)$`, String.raw`$(3, 1, 0)$`, String.raw`$(2, 2, 0)$`], a: 3, topic: 'transforms',
        solution: String.raw`Use $T(p_f)R_z(90°)T(-p_f)$: relative to the center the corner is $(1,0)$, a quarter turn makes it $(0,1)$, and adding the center gives $(2,2,0)$. $(-1,3,0)$ is the result of rotating about the origin, the classic mistake. $(1,1,0)$ is a 180° turn.` },
      { q: String.raw`In MV.js, <code>ctm = mult(rotateZ(30), translate(4, 0, 0));</code>. What happens to a vertex $p$ when <code>ctm</code> is applied?`,
        opts: ['It is translated by (4, 0, 0), then rotated 30° about the origin.', 'It is rotated 30° about the origin, then translated by (4, 0, 0).', 'It is rotated 30° about its own center, then translated.', 'Both happen at once, so the order does not matter.'], a: 0, topic: 'transforms',
        solution: String.raw`<code>ctm</code> $= R_z(30°)\,T(4,0,0)$, and $T$ is nearest the vertex, so it acts first. The rotation then swings the translated vertex around the origin. Option 2 would be <code>mult(translate(4,0,0), rotateZ(30))</code>. Basic rotations never use the object's center unless you build the $T\,R\,T^{-1}$ sandwich.` },
      { q: 'Which statement about sending a 4×4 MV.js matrix to a vertex shader is correct?',
        opts: ['Call gl.uniformMatrix4fv(loc, true, ctm) so WebGL transposes the row-major matrix.', 'Call gl.uniformMatrix4fv(loc, false, flatten(ctm)); flatten produces a column-major Float32Array.', 'Call gl.uniform4fv(loc, flatten(ctm)), because a mat4 is just four vec4s.', 'Call gl.bufferData with the matrix, since uniforms cannot hold matrices.'], a: 1, topic: 'shaders',
        solution: String.raw`GLSL expects column-major data and WebGL requires the transpose argument to be <code>false</code>, so <code>flatten()</code> does the conversion. Passing <code>true</code> is not allowed in WebGL, <code>uniform4fv</code> sets a vec4 uniform rather than a matrix, and matrices are uniforms, not vertex buffers.` },
      { q: String.raw`Using the textbook cube numbering (0 front-bottom-left, 1 front-top-left, 2 front-top-right, 3 front-bottom-right, front face at $z = +0.5$), which order makes the front face <b>outward</b> facing?`,
        opts: ['0, 1, 2, 3', '1, 2, 3, 0', '2, 1, 0, 3', '3, 0, 1, 2'], a: 2, topic: 'geometry',
        solution: String.raw`Outward means counter-clockwise seen from $+z$: 0 (bottom-left) $\to$ 3 $\to$ 2 $\to$ 1 or any cyclic shift of it. 2, 1, 0, 3 is such a shift (2 $\to$ 1 $\to$ 0 $\to$ 3 $\to$ 2). The other three are cyclic shifts of 0, 1, 2, 3, which run clockwise from the front and face inward.` },
      { q: 'A vertex shader writes gl_Position. In which frame is that value, and what happens next?',
        opts: ['Clip coordinates; the fixed-function stage divides by w to get normalized device coordinates, then the viewport maps them to window coordinates.', 'Normalized device coordinates; the viewport then divides by w.', 'Eye coordinates; the rasterizer applies the projection matrix.', 'Window coordinates; no further transformation happens.'], a: 0, topic: 'transforms',
        solution: String.raw`The vertex shader outputs clip coordinates (after model-view and projection). Perspective division by $w$ gives NDC, the $[-1,1]^3$ cube, and the viewport transformation gives pixels. Clip coordinates are not yet normalized; the projection is applied in the shader, not by the rasterizer.` },
      { q: String.raw`Which transformation is $\begin{bmatrix}1&0&0&0\\ \tfrac{1}{\sqrt3}&1&0&0\\0&0&1&0\\0&0&0&1\end{bmatrix}$?`,
        opts: ['An x-shear by y with θ = 30°', 'A y-shear by x with θ = 60°', 'A rotation about z by 30°', 'A non-uniform scaling in y'], a: 1, topic: 'transforms',
        solution: String.raw`The off-diagonal entry is in row 2 (y changes), column 1 (depends on x): $y' = y + x/\sqrt3$. The shear entry is $\cot\theta = 1/\sqrt3$, so $\theta = 60°$. An x-shear would put the entry in row 1. A rotation needs a sine pair with opposite signs and cosines on the diagonal, and a scaling has only diagonal entries.` }
    ],
    takeaways: [
      'Points have position, vectors have direction and length; point − point = vector, point + vector = point, and only affine sums (weights adding to 1) combine points.',
      'Convex combinations of points fill their convex hull; for a triangle they are the barycentric coordinates the rasterizer uses to interpolate colors.',
      'Dot product gives angles and perpendicularity; cross product gives a normal by the right-hand rule, and reversing the order flips it.',
      'A frame is origin + basis. In homogeneous coordinates points have w = 1 and vectors w = 0, and every affine transformation (translation included) is a 4×4 matrix.',
      'WebGL frames: model, world, eye, clip, NDC, window. The model-view matrix reaches eye coordinates; clip coordinates are not normalized until the divide by w.',
      'Cube faces must be listed counter-clockwise from outside; geometry (vertex list) and topology (index list) are stored separately, and drawElements uses both.',
      'Know T, S, R_x, R_y (sign flipped), R_z and H_x by heart, and identify a matrix by which coordinates it leaves alone.',
      'Column vectors: the rightmost matrix acts first. Fixed point: T(pf) R T(−pf). Instance: TRS. In MV.js, the transformation specified last is applied first.',
      'Send matrices with gl.uniformMatrix4fv(loc, false, flatten(M)); GLSL is column-major, and so is the mat4 constructor.'
    ],
    refs: [
      { label: 'Textbook §4.1, Scalars, points, and vectors (affine sums, convexity, dot and cross products, planes)' },
      { label: 'Textbook §4.2-4.3, Three-dimensional primitives; coordinate systems, frames and homogeneous coordinates' },
      { label: 'Textbook §4.4-4.5, Frames in WebGL; matrix and vector types, row versus column major' },
      { label: 'Textbook §4.6, Modeling a colored cube (inward and outward faces, data structures, drawing by elements)' },
      { label: 'Textbook §4.7-4.10, Affine transformations; translation, rotation, scaling, shear; concatenation' },
      { label: 'Textbook §4.11-4.15, Transformation matrices in WebGL; spinning the cube; smooth rotations; virtual trackball' },
      { label: 'Week 5 and Week 6 quizzes' },
      { label: 'Practice Exam 1 and Exam 1 (transformation items)' }
    ]
  });
})();
