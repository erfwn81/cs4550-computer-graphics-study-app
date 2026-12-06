/* CS4550 Computer Graphics Study Hub: Chapter 6, Lighting and Shading (slide decks and podcast script). */
(function () {
  'use strict';
  /* ---------- SVG diagram helpers (palette classes only, so light and dark themes both work) ---------- */
  var FILL = { 'sv-line': 'sv-dot', 'sv-thin': 'sv-dot', 'sv-x': 'sv-xf', 'sv-y': 'sv-yf', 'sv-z': 'sv-zf', 'sv-acc': 'sv-accf', 'sv-acc2': 'sv-acc2f', 'sv-muted': 'sv-dot' };
  function r1(v) { return Math.round(v * 10) / 10; }
  function rad(d) { return d * Math.PI / 180; }
  /* point at math angle deg (counter-clockwise from +x, y up) and distance len from (cx, cy) in SVG coordinates */
  function pol(cx, cy, deg, len) { return [cx + len * Math.cos(rad(deg)), cy - len * Math.sin(rad(deg))]; }
  function arrow(x1, y1, x2, y2, cls, head) {
    head = head || 18;
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    var bx = x2 - ux * head, by = y2 - uy * head, px = -uy * head * 0.42, py = ux * head * 0.42;
    return '<line class="' + cls + '" x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(bx + ux * 3) + '" y2="' + r1(by + uy * 3) + '"/>' +
      '<polygon class="' + (FILL[cls] || 'sv-dot') + '" points="' + [r1(x2), r1(y2), r1(bx + px), r1(by + py), r1(bx - px), r1(by - py)].join(' ') + '"/>';
  }
  function vec(cx, cy, deg, len, cls, head) { var p = pol(cx, cy, deg, len); return arrow(cx, cy, p[0], p[1], cls, head); }
  function line(x1, y1, x2, y2, cls) { return '<line class="' + (cls || 'sv-line') + '" x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '"/>'; }
  function arc(cx, cy, r, d1, d2, cls) {
    var a = pol(cx, cy, d1, r), b = pol(cx, cy, d2, r);
    return '<path class="' + (cls || 'sv-thin') + '" d="M' + r1(a[0]) + ' ' + r1(a[1]) + ' A' + r + ' ' + r + ' 0 ' + (Math.abs(d2 - d1) > 180 ? 1 : 0) + ' 0 ' + r1(b[0]) + ' ' + r1(b[1]) + '"/>';
  }
  function it(s) { return '<tspan font-family="Georgia, \'Times New Roman\', serif" font-style="italic">' + s + '</tspan>'; }
  function txt(x, y, s, cls, anchor) { return '<text class="' + (cls || 'sv-label') + '" x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function dot(x, y, r) { return '<circle class="sv-dot" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + (r || 6) + '"/>'; }
  function svg(w, h, label, inner) { return '<svg class="diagram" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '">' + inner + '</svg>'; }
  function ground(x1, x2, y) { var s = line(x1, y, x2, y, 'sv-line'); for (var x = x1 + 10; x < x2; x += 26) s += line(x, y, x - 14, y + 14, 'sv-grid'); return s; }
  function sun(x, y) { var s = '<circle class="sv-soft2" cx="' + r1(x) + '" cy="' + r1(y) + '" r="16"/>'; for (var a = 0; a < 360; a += 45) { var p = pol(x, y, a, 22), q = pol(x, y, a, 32); s += line(p[0], p[1], q[0], q[1], 'sv-acc2'); } return s; }
  function eye(x, y) { return '<ellipse class="sv-thin" cx="' + r1(x) + '" cy="' + r1(y) + '" rx="22" ry="13"/><circle class="sv-zf" cx="' + r1(x) + '" cy="' + r1(y) + '" r="7"/>'; }

  /* The four Phong vectors at p: n (90 deg), l (lDeg), r (mirror of l: 180 - lDeg), v (vDeg). Default: theta = 50, phi = 25. */
  function svgPhongAt(lDeg, vDeg) {
    var cx = 330, cy = 330, L = 210, s = ground(50, 630, cy), rDeg = 180 - lDeg;
    var lt = pol(cx, cy, lDeg, 262), vt = pol(cx, cy, vDeg, 272);
    s += sun(lt[0], lt[1]) + eye(vt[0], vt[1]) + txt(lt[0], lt[1] - 44, 'light', 'sv-small') + txt(vt[0], vt[1] + 42, 'viewer', 'sv-small');
    s += arc(cx, cy, 62, 90, lDeg, 'sv-thin') + arc(cx, cy, 62, rDeg, 90, 'sv-thin') + arc(cx, cy, 125, vDeg, rDeg, 'sv-acc');
    s += vec(cx, cy, 90, L, 'sv-line') + vec(cx, cy, lDeg, L, 'sv-acc2') + vec(cx, cy, rDeg, L, 'sv-acc') + vec(cx, cy, vDeg, L, 'sv-z');
    var a = pol(cx, cy, (90 + lDeg) / 2, 88), b = pol(cx, cy, (90 + rDeg) / 2, 88), c = pol(cx, cy, (vDeg + rDeg) / 2, 152);
    s += txt(a[0], a[1] + 8, 'θ') + txt(b[0], b[1] + 8, 'θ') + txt(c[0], c[1] + 10, 'φ');
    var tl = pol(cx, cy, lDeg + 11, 178), tr = pol(cx, cy, rDeg, 232), tv = vDeg > 25 ? pol(cx, cy, vDeg - 9, 205) : pol(cx, cy, vDeg, 212);
    s += txt(cx - 20, cy - L + 10, it('n'), 'sv-big', 'end') + txt(tl[0], tl[1] + 14, it('l'), 'sv-big') + txt(tr[0] + 10, tr[1], it('r'), 'sv-big', 'start') + txt(tv[0], vDeg > 25 ? tv[1] + 26 : tv[1] - 30, it('v'), 'sv-big');
    s += dot(cx, cy) + txt(cx, cy + 40, 'p', 'sv-label');
    return svg(660, 380, 'Phong vectors n, l, r, v at a surface point p; l and r make equal angles theta with n; phi is the angle between r and v', s);
  }
  function svgPhong() { return svgPhongAt(140, 15); }
  /* Halfway vector: same geometry, h at 77.5 deg bisects l (140) and v (15): psi = 12.5 = phi / 2 */
  function svgHalf() {
    var cx = 330, cy = 330, L = 210, s = ground(50, 630, cy);
    s += arc(cx, cy, 165, 77.5, 90, 'sv-acc') + arc(cx, cy, 125, 15, 40, 'sv-thin');
    s += vec(cx, cy, 90, L, 'sv-line') + vec(cx, cy, 140, L, 'sv-acc2') + vec(cx, cy, 40, L - 10, 'sv-muted') + vec(cx, cy, 15, L, 'sv-z') + vec(cx, cy, 77.5, L + 10, 'sv-y');
    var a = pol(cx, cy, 84, 196), c = pol(cx, cy, 27.5, 152);
    s += txt(a[0], a[1] + 8, 'ψ', 'sv-label') + txt(c[0], c[1] + 10, 'φ');
    var tl = pol(cx, cy, 151, 178), tr = pol(cx, cy, 40, 222), tv = pol(cx, cy, 15, 212), th = pol(cx, cy, 77.5, L + 26);
    s += txt(cx - 20, cy - L + 10, it('n'), 'sv-big', 'end') + txt(tl[0], tl[1] + 14, it('l'), 'sv-big') + txt(tr[0] + 10, tr[1], it('r'), 'sv-big', 'start') + txt(tv[0], tv[1] - 30, it('v'), 'sv-big') + txt(th[0] + 12, th[1] + 10, it('h'), 'sv-big', 'start');
    s += dot(cx, cy) + txt(cx, cy + 40, 'p', 'sv-label');
    s += txt(30, 44, it('h = (l + v) / |l + v|'), 'sv-small', 'start') + txt(30, 76, it('ψ = φ / 2 (vectors coplanar)'), 'sv-small', 'start') + txt(630, 44, 'r dashed: not needed', 'sv-small', 'end');
    return svg(660, 380, 'Halfway vector h between l and v; psi is the angle between n and h and equals half of phi', s);
  }
  /* Lambert's cosine law: the same beam (width w) covers width w at theta = 0 and 2w at theta = 60 */
  function svgLambert() {
    var s = '', y = 270;
    s += ground(20, 320, y);
    s += '<polygon class="sv-soft" points="100,60 200,60 200,270 100,270"/>';
    for (var x = 120; x <= 180; x += 30) s += arrow(x, 80, x, 255, 'sv-acc', 14);
    s += vec(260, y, 90, 70, 'sv-line', 14) + txt(274, y - 60, it('n'), 'sv-label', 'start');
    s += txt(150, 46, 'beam width w', 'sv-small') + txt(160, 306, 'θ = 0: lit width w', 'sv-small');
    s += ground(340, 790, y);
    var d = [Math.cos(rad(30)), Math.sin(rad(30))]; // travel direction (down-right) in SVG coords, 60 deg from the normal
    var E1 = [560, y], E2 = [760, y], L1 = 100, L2 = L1 + 200 * d[0];
    var S1 = [E1[0] - d[0] * L1, E1[1] - d[1] * L1], S2 = [E2[0] - d[0] * L2, E2[1] - d[1] * L2];
    s += '<polygon class="sv-soft" points="' + [S1, S2, E2, E1].map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' ') + '"/>';
    for (var t = 0.25; t < 0.8; t += 0.25) { var sx = S1[0] + (S2[0] - S1[0]) * t, sy = S1[1] + (S2[1] - S1[1]) * t; var ex = E1[0] + (E2[0] - E1[0]) * t; var len = (ex - sx) / d[0]; s += arrow(sx + d[0] * 14, sy + d[1] * 14, sx + d[0] * (len - 14), sy + d[1] * (len - 14), 'sv-acc', 14); }
    s += vec(660, y, 90, 70, 'sv-line', 14) + arc(660, y, 50, 90, 150, 'sv-thin') + txt(676, y - 70, it('n'), 'sv-label', 'start');
    var lab = pol(660, y, 120, 70); s += txt(lab[0], lab[1] + 8, 'θ', 'sv-label');
    s += txt(455, 160, 'width w', 'sv-small', 'end') + txt(600, 306, 'θ = 60°: lit width w / cos θ = 2w', 'sv-small');
    return svg(800, 320, 'Lambert cosine law: a beam of width w lights width w head-on but width 2w at 60 degrees, so each unit of area gets half the light', s);
  }
  /* Spotlight cone: apex ps, axis ls straight down, cutoff theta = 30, a surface direction s at phi = 15 */
  function svgSpot() {
    var ax = 350, ay = 60, s = ground(100, 600, 370);
    var e1 = pol(ax, ay, 240, 330), e2 = pol(ax, ay, 300, 330);
    s += '<polygon class="sv-soft" points="' + r1(ax) + ',' + r1(ay) + ' ' + r1(e1[0]) + ',' + r1(e1[1]) + ' ' + r1(e2[0]) + ',' + r1(e2[1]) + '"/>';
    s += line(ax, ay, ax, 360, 'sv-muted') + arrow(ax, ay, ax, ay + 100, 'sv-line', 16);
    s += vec(ax, ay, 285, 270, 'sv-acc2');
    s += arc(ax, ay, 200, 270, 300, 'sv-thin') + arc(ax, ay, 140, 270, 285, 'sv-acc2');
    var a = pol(ax, ay, 279, 166), b = pol(ax, ay, 294, 226), st = pol(ax, ay, 285, 290);
    s += txt(a[0], a[1] + 8, 'φ', 'sv-label') + txt(b[0] + 4, b[1] + 8, 'θ', 'sv-label') + txt(st[0] + 14, st[1], it('s'), 'sv-big', 'start');
    s += txt(ax - 14, ay + 96, it('lₛ'), 'sv-big', 'end') + '<circle class="sv-soft2" cx="' + ax + '" cy="' + ay + '" r="14"/>' + txt(ax + 24, ay - 6, 'pₛ (apex)', 'sv-small', 'start');
    s += txt(690, 130, 'inside the cone (φ < θ):', 'sv-small', 'end') + txt(690, 160, 'intensity ∝ cosᵉ φ', 'sv-small', 'end') + txt(10, 130, 'outside (φ > θ):', 'sv-small', 'start') + txt(10, 160, 'no light', 'sv-small', 'start');
    return svg(700, 400, 'Spotlight cone with apex p s, axis l s, cutoff angle theta and a direction s at angle phi from the axis', s);
  }
  /* Flat vs Gouraud vs Phong: one curved cross-section approximated by 4 flat segments */
  function svgThreeShadings() {
    var s = '', R = 170, angs = [130, 110, 90, 70, 50];
    var titles = ['Flat', 'Gouraud (smooth)', 'Phong shading'];
    var subs = [['one normal per face', 'one color per face'], ['normals at vertices', 'light vertices, blend colors'], ['interpolate normals', 'light every fragment']];
    for (var k = 0; k < 3; k++) {
      var cx = 160 + k * 320, base = 330;
      var P = angs.map(function (a) { return [cx + R * Math.cos(rad(a)), base - R * Math.sin(rad(a))]; });
      s += '<polyline class="sv-line" points="' + P.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' ') + '"/>';
      P.forEach(function (p) { s += dot(p[0], p[1], 5); });
      if (k === 0) for (var i = 0; i < 4; i++) { var am = (angs[i] + angs[i + 1]) / 2, mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; s += vec(mx, my, am, 58, 'sv-acc', 14); }
      if (k >= 1) for (var j = 0; j < 5; j++) s += vec(P[j][0], P[j][1], angs[j], 58, 'sv-acc', 14);
      if (k === 2) for (var i2 = 0; i2 < 4; i2++) for (var t = 0.25; t < 0.8; t += 0.25) {
        var a2 = angs[i2] + (angs[i2 + 1] - angs[i2]) * t, x2 = P[i2][0] + (P[i2 + 1][0] - P[i2][0]) * t, y2 = P[i2][1] + (P[i2 + 1][1] - P[i2][1]) * t;
        s += vec(x2, y2, a2, 40, 'sv-z', 10);
      }
      s += txt(cx, 40, titles[k], 'sv-label') + txt(cx, 250, subs[k][0], 'sv-small') + txt(cx, 278, subs[k][1], 'sv-small');
    }
    return svg(960, 295, 'Flat shading uses one normal per face, Gouraud uses averaged vertex normals and blends colors, Phong shading interpolates normals across each face', s);
  }
  /* The missing highlight: intensity across one large triangle, vertices A and B both dim */
  function svgMissing() {
    var s = '', x0 = 100, x1 = 640, y0 = 290, H = 180;
    s += arrow(x0 - 30, y0, x1 + 50, y0, 'sv-thin', 12) + arrow(x0 - 30, y0, x0 - 30, 30, 'sv-thin', 12);
    s += txt((x0 + x1) / 2, y0 + 62, 'position across one large polygon', 'sv-small');
    var pts = [];
    for (var i = 0; i <= 60; i++) { var t = i / 60, I = 0.12 + 0.83 * Math.exp(-Math.pow((t - 0.5) / 0.11, 2)); pts.push(r1(x0 + (x1 - x0) * t) + ',' + r1(y0 - H * I)); }
    s += '<polyline class="sv-acc" points="' + pts.join(' ') + '"/>';
    s += line(x0, y0 - H * 0.12, x1, y0 - H * 0.12, 'sv-acc2');
    s += dot(x0, y0 - H * 0.12, 7) + dot(x1, y0 - H * 0.12, 7) + txt(x0, y0 + 30, 'vertex A', 'sv-small') + txt(x1, y0 + 30, 'vertex B', 'sv-small');
    s += line(80, 30, 116, 30, 'sv-acc') + txt(126, 38, 'Phong shading: highlight found at interior fragments', 'sv-small', 'start');
    s += line(80, 62, 116, 62, 'sv-acc2') + txt(126, 70, 'Gouraud: straight blend of the two dim vertex colors', 'sv-small', 'start');
    return svg(740, 370, 'Intensity across one large polygon: Phong shading shows a peak in the middle, Gouraud shading is a straight line between the two dim vertex values', s);
  }
  /* Reflection derivation: r = 2 (l.n) n - l */
  function svgReflect() {
    var cx = 300, cy = 320, U = 200, s = ground(60, 540, cy);
    var lt = pol(cx, cy, 140, U), rt = pol(cx, cy, 40, U), P = [cx, cy - U * Math.cos(rad(50))], P2 = [cx, cy - 2 * U * Math.cos(rad(50))];
    s += line(cx, cy, P2[0], P2[1], 'sv-muted') + line(lt[0], lt[1], rt[0], rt[1], 'sv-muted') + line(P2[0], P2[1], rt[0], rt[1], 'sv-muted');
    s += vec(cx, cy, 90, U * Math.cos(rad(50)), 'sv-line') + vec(cx, cy, 140, U, 'sv-acc2') + vec(cx, cy, 40, U, 'sv-acc');
    s += dot(P[0], P[1], 5) + dot(P2[0], P2[1], 5) + dot(cx, cy);
    s += txt(lt[0] - 14, lt[1] + 6, it('l'), 'sv-big', 'end') + txt(rt[0] + 14, rt[1] + 6, it('r'), 'sv-big', 'start');
    s += txt(cx - 14, P[1] + 40, it('(l·n) n'), 'sv-small', 'end') + txt(cx + 12, P2[1] + 8, it('2(l·n) n'), 'sv-small', 'start');
    s += txt((lt[0] + cx) / 2, lt[1] - 12, it('(l·n)n − l'), 'sv-small');
    s += txt(cx, cy + 40, 'p', 'sv-label');
    return svg(600, 370, 'Derivation of the reflection vector: from the tip of l, move by (l dot n) n minus l twice to reach the tip of r', s);
  }
  /* GLSL reflect: the incident vector I points INTO the surface, I = -l */
  function svgReflectFn() {
    var cx = 330, cy = 270, U = 190, s = ground(80, 580, cy);
    var lt = pol(cx, cy, 140, U), rt = pol(cx, cy, 40, U);
    s += arrow(lt[0], lt[1], cx - 4, cy - 4, 'sv-acc2') + vec(cx, cy, 40, U, 'sv-acc') + vec(cx, cy, 90, 150, 'sv-line');
    s += txt(lt[0], lt[1] - 46, it('I') + ' = −' + it('l'), 'sv-label') + txt(lt[0], lt[1] - 18, '(points toward surface)', 'sv-small');
    s += txt(rt[0], rt[1] - 46, 'reflect(' + it('I') + ', ' + it('N') + ') = ' + it('r'), 'sv-label') + txt(rt[0], rt[1] - 18, '(points away)', 'sv-small');
    s += txt(cx + 14, cy - 128, it('N'), 'sv-big', 'start') + dot(cx, cy);
    s += txt(cx, cy + 44, it('reflect(I, N) = I − 2 (N·I) N'), 'sv-small');
    return svg(660, 330, 'GLSL reflect takes the incident vector I that points toward the surface, the negative of l, and returns r', s);
  }
  /* Averaging face normals at a shared vertex (cross-section) */
  function svgAvg() {
    var s = '', V = [320, 120], A = [80, 250], B = [560, 200];
    s += '<polyline class="sv-line" points="' + A.join(',') + ' ' + V.join(',') + ' ' + B.join(',') + '"/>';
    function nrm(p, q) { var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); return [dy / L, -dx / L]; } // left-hand perpendicular in SVG = outward (up)
    var n1 = nrm(A, V), n2 = nrm(V, B), m1 = [(A[0] + V[0]) / 2, (A[1] + V[1]) / 2], m2 = [(V[0] + B[0]) / 2, (V[1] + B[1]) / 2];
    s += arrow(m1[0], m1[1], m1[0] + n1[0] * 90, m1[1] + n1[1] * 90, 'sv-acc', 15) + arrow(m2[0], m2[1], m2[0] + n2[0] * 90, m2[1] + n2[1] * 90, 'sv-acc', 15);
    s += line(V[0], V[1], V[0] + n1[0] * 90, V[1] + n1[1] * 90, 'sv-muted') + line(V[0], V[1], V[0] + n2[0] * 90, V[1] + n2[1] * 90, 'sv-muted');
    var av = [n1[0] + n2[0], n1[1] + n2[1]], L = Math.hypot(av[0], av[1]); av = [av[0] / L, av[1] / L];
    s += arrow(V[0], V[1], V[0] + av[0] * 105, V[1] + av[1] * 105, 'sv-y', 17) + dot(V[0], V[1]);
    s += txt(m1[0] + n1[0] * 90 - 8, m1[1] + n1[1] * 90 - 8, it('n₁'), 'sv-label', 'end') + txt(m2[0] + n2[0] * 90 + 8, m2[1] + n2[1] * 90 - 6, it('n₂'), 'sv-label', 'start');
    s += txt(V[0] + av[0] * 105 + 12, V[1] + av[1] * 105, it('n = (n₁+n₂)/|n₁+n₂|'), 'sv-small', 'start');
    s += txt(170, 252, 'face 1', 'sv-small') + txt(480, 222, 'face 2', 'sv-small') + txt(V[0], V[1] + 70, 'shared vertex', 'sv-small');
    return svg(640, 280, 'The vertex normal is the normalized average of the normals of the faces that share the vertex', s);
  }
  /* Subdivision: split a triangle into 4 at edge midpoints, then push midpoints onto the sphere */
  function svgSubdiv() {
    var s = '', A = [60, 300], B = [340, 300], C = [200, 57.5];
    function mid(p, q) { return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }
    var ab = mid(A, B), bc = mid(B, C), ca = mid(C, A);
    s += '<polygon class="sv-soft" points="' + [A, B, C].map(function (p) { return p.join(','); }).join(' ') + '"/>';
    s += '<polygon class="sv-thin" points="' + [ab, bc, ca].map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' ') + '"/>';
    [A, B, C, ab, bc, ca].forEach(function (p) { s += dot(p[0], p[1], 5); });
    s += txt(ab[0], ab[1] + 30, 'ab', 'sv-small') + txt(bc[0] + 14, bc[1], 'bc', 'sv-small', 'start') + txt(ca[0] - 14, ca[1], 'ac', 'sv-small', 'end');
    s += txt(A[0], A[1] + 30, 'a', 'sv-label') + txt(B[0], B[1] + 30, 'b', 'sv-label') + txt(C[0], C[1] - 14, 'c', 'sv-label');
    s += txt(200, 360, '1 triangle → 4 triangles', 'sv-small');
    var O = [580, 300], R = 200;
    s += arc(O[0], O[1], R, 20, 160, 'sv-grid') + dot(O[0], O[1], 5) + txt(O[0], O[1] + 30, 'center', 'sv-small');
    var p1 = pol(O[0], O[1], 135, R), p2 = pol(O[0], O[1], 45, R), m = mid(p1, p2), top = pol(O[0], O[1], 90, R);
    s += line(p1[0], p1[1], p2[0], p2[1], 'sv-line') + line(O[0], O[1], top[0], top[1], 'sv-muted');
    s += arrow(m[0], m[1] - 4, top[0], top[1] + 6, 'sv-acc2', 14) + dot(p1[0], p1[1], 6) + dot(p2[0], p2[1], 6) + dot(m[0], m[1], 6) + dot(top[0], top[1], 6);
    s += txt(m[0] + 14, m[1] + 26, 'midpoint (inside)', 'sv-small', 'start') + txt(top[0] + 14, top[1] - 10, 'normalized: on sphere', 'sv-small', 'start');
    return svg(900, 380, 'Left: a triangle split into four at its edge midpoints. Right: the midpoint of a chord lies inside the sphere and normalizing pushes it back onto the sphere', s);
  }
  /* Normal matrix: non-uniform scale (2, 1) */
  function svgNormalMat() {
    var s = '', U = 110;
    function panel(ox, oy, t, title) {
      var L = Math.hypot(t[0], t[1]), tx = t[0] / L, ty = t[1] / L;
      return line(ox - tx * 140, oy + ty * 140, ox + tx * 150, oy - ty * 150, 'sv-line') + txt(ox, 40, title, 'sv-label');
    }
    var O1 = [190, 230], O2 = [560, 230];
    s += panel(O1[0], O1[1], [1, 1], 'before: surface along (1, 1)');
    s += arrow(O1[0], O1[1], O1[0] - U * 0.7071, O1[1] - U * 0.7071, 'sv-y') + txt(O1[0] - U * 0.7071 - 10, O1[1] - U * 0.7071 - 8, it('n'), 'sv-big', 'end');
    var q1 = 18, a1 = [O1[0] + 0.7071 * q1, O1[1] - 0.7071 * q1], a3 = [O1[0] - 0.7071 * q1, O1[1] - 0.7071 * q1], a2 = [a1[0] - 0.7071 * q1, a1[1] - 0.7071 * q1];
    s += '<polyline class="sv-thin" points="' + [a1, a2, a3].map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' ') + '"/>';
    s += panel(O2[0], O2[1], [2, 1], 'after scale(2, 1)');
    var w = [-2, 1], Lw = Math.hypot(w[0], w[1]), c = [-0.5, 1], Lc = Math.hypot(c[0], c[1]);
    s += arrow(O2[0], O2[1], O2[0] + w[0] / Lw * U, O2[1] - w[1] / Lw * U, 'sv-x') + txt(O2[0] + w[0] / Lw * U - 8, O2[1] - w[1] / Lw * U - 10, 'M n (wrong)', 'sv-small', 'end');
    s += arrow(O2[0], O2[1], O2[0] + c[0] / Lc * U * 1.2, O2[1] - c[1] / Lc * U * 1.2, 'sv-y') + txt(O2[0] + c[0] / Lc * U * 1.2 + 10, O2[1] - c[1] / Lc * U * 1.2 - 4, '(M⁻¹)ᵀ n (correct)', 'sv-small', 'start');
    var t2 = [2 / Math.sqrt(5), 1 / Math.sqrt(5)], n2 = [c[0] / Lc, c[1] / Lc], q = 18;
    var p1 = [O2[0] + t2[0] * q, O2[1] - t2[1] * q], p3 = [O2[0] + n2[0] * q, O2[1] - n2[1] * q], p2 = [p1[0] + n2[0] * q, p1[1] - n2[1] * q];
    s += '<polyline class="sv-thin" points="' + [p1, p2, p3].map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' ') + '"/>';
    s += dot(O1[0], O1[1], 5) + dot(O2[0], O2[1], 5);
    return svg(760, 340, 'A non-uniform scale tilts the surface; transforming the normal with M gives a vector that is no longer perpendicular, while the inverse transpose keeps it perpendicular', s);
  }
  /* Mach bands: actual staircase vs perceived overshoot (bright side of an edge looks brighter, dark side darker) */
  function svgMach() {
    var s = '', x0 = 60, w = 85, top = 30, h = 90;
    for (var i = 0; i < 6; i++) s += '<rect class="sv-accf" x="' + (x0 + i * w) + '" y="' + top + '" width="' + w + '" height="' + h + '" fill-opacity="' + (0.12 + i * 0.15).toFixed(2) + '"/>';
    var base = 340, actual = [], perc = [];
    for (var k = 0; k < 6; k++) {
      var yv = base - 30 - k * 26, xa = x0 + k * w, xb = xa + w;
      actual.push(xa + ',' + yv, xb + ',' + yv);
      perc.push(xa + ',' + (yv - (k ? 12 : 0)), (xa + 16) + ',' + yv, (xb - 16) + ',' + yv, xb + ',' + (yv + (k < 5 ? 12 : 0)));
    }
    s += '<polyline class="sv-acc2" points="' + perc.join(' ') + '"/><polyline class="sv-thin" points="' + actual.join(' ') + '"/>';
    s += txt(x0, 150, 'flat-shaded strips: each strip is one constant shade', 'sv-small', 'start');
    s += txt(610, 330, 'black: actual intensity', 'sv-small', 'end') + txt(610, 358, 'orange: what the eye perceives', 'sv-small', 'end');
    return svg(640, 370, 'Mach bands: each flat strip has constant intensity, but the eye perceives overshoot and undershoot at every edge', s);
  }
  /* The four light-source types */
  function svgSources() {
    var s = '', i;
    s += '<circle class="sv-soft2" cx="110" cy="110" r="16"/>';
    for (i = 0; i < 360; i += 30) { var p = pol(110, 110, i, 26), q = pol(110, 110, i, 74); s += arrow(p[0], p[1], q[0], q[1], 'sv-acc2', 11); }
    s += txt(110, 228, 'point source', 'sv-label') + txt(110, 258, 'all directions, 1/d²', 'sv-small');
    var e1 = pol(330, 40, 245, 170), e2 = pol(330, 40, 295, 170);
    s += '<polygon class="sv-soft" points="330,40 ' + r1(e1[0]) + ',' + r1(e1[1]) + ' ' + r1(e2[0]) + ',' + r1(e2[1]) + '"/>' + '<circle class="sv-soft2" cx="330" cy="40" r="12"/>';
    s += vec(330, 40, 270, 140, 'sv-acc2', 12) + txt(330, 228, 'spotlight', 'sv-label') + txt(330, 258, 'cone, cosᵉ φ falloff', 'sv-small');
    for (i = 0; i < 4; i++) s += arrow(480 + i * 34, 40, 520 + i * 34, 180, 'sv-acc2', 12);
    s += txt(550, 228, 'distant source', 'sv-label') + txt(550, 258, 'parallel rays, w = 0', 'sv-small');
    s += '<rect class="sv-soft" x="720" y="60" width="100" height="100" rx="12"/>';
    [[770, 40, 270], [770, 180, 90], [700, 110, 0], [840, 110, 180], [710, 50, 315], [830, 50, 225], [710, 170, 45], [830, 170, 135]].forEach(function (a) { var e = pol(a[0], a[1], a[2], 22); s += arrow(a[0], a[1], e[0], e[1], 'sv-acc2', 9); });
    s += txt(770, 228, 'ambient light', 'sv-label') + txt(770, 258, 'same everywhere', 'sv-small');
    return svg(880, 275, 'Four light source types: point source, spotlight, distant source with parallel rays, and uniform ambient light', s);
  }
  /* Where the lighting happens: per-vertex vs per-fragment */
  function svgPipes() {
    var s = '';
    function box(x, y, w, t1, t2, cls) { return '<rect class="' + (cls || 'sv-soft') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="86" rx="12"/>' + txt(x + w / 2, y + 36, t1, 'sv-small') + txt(x + w / 2, y + 66, t2, 'sv-small'); }
    s += txt(20, 38, 'Per-vertex (Gouraud)', 'sv-label', 'start');
    s += box(20, 56, 270, 'vertex shader', 'Phong model → vColor', 'sv-soft2') + arrow(292, 99, 338, 99, 'sv-line', 12) + box(340, 56, 270, 'rasterizer', 'interpolates colors') + arrow(612, 99, 658, 99, 'sv-line', 12) + box(660, 56, 280, 'fragment shader', 'fColor = vColor');
    s += txt(20, 200, 'Per-fragment (Phong shading)', 'sv-label', 'start');
    s += box(20, 218, 270, 'vertex shader', 'outputs N, L, E') + arrow(292, 261, 338, 261, 'sv-line', 12) + box(340, 218, 270, 'rasterizer', 'interpolates N, L, E') + arrow(612, 261, 658, 261, 'sv-line', 12) + box(660, 218, 280, 'fragment shader', 'normalize, Phong model', 'sv-soft2');
    return svg(960, 320, 'Per-vertex lighting computes colors in the vertex shader and interpolates them; per-fragment lighting interpolates vectors and lights each fragment', s);
  }
  /* Brightest diffuse point on a sphere: where n points straight at the light */
  function svgBrightest() {
    var s = '', C = [200, 210], R = 110, Lp = [470, 50];
    s += '<circle class="sv-soft" cx="' + C[0] + '" cy="' + C[1] + '" r="' + R + '"/>' + dot(C[0], C[1], 5) + txt(C[0], C[1] + 30, 'center', 'sv-small');
    var d = [Lp[0] - C[0], Lp[1] - C[1]], L = Math.hypot(d[0], d[1]); d = [d[0] / L, d[1] / L];
    var B = [C[0] + d[0] * R, C[1] + d[1] * R];
    s += line(C[0], C[1], Lp[0] - d[0] * 20, Lp[1] - d[1] * 20, 'sv-muted') + sun(Lp[0], Lp[1]);
    s += arrow(B[0], B[1], B[0] + d[0] * 80, B[1] + d[1] * 80, 'sv-acc', 15) + dot(B[0], B[1], 7);
    s += txt(B[0] + 22, B[1] + 34, 'brightest diffuse point:', 'sv-small', 'start') + txt(B[0] + 22, B[1] + 62, 'n and l are parallel, l·n = 1', 'sv-small', 'start');
    var qa = 200, Q = pol(C[0], C[1], qa, R), nq = pol(Q[0], Q[1], qa, 70);
    s += arrow(Q[0], Q[1], nq[0], nq[1], 'sv-acc', 14) + dot(Q[0], Q[1], 6) + txt(nq[0] - 6, nq[1] - 10, it('n'), 'sv-label', 'end');
    s += txt(B[0] + d[0] * 80 + 10, B[1] + d[1] * 80 + 22, it('n'), 'sv-label', 'start');
    s += txt(40, 370, 'on the far side l·n < 0: diffuse term is 0', 'sv-small', 'start');
    return svg(660, 390, 'On a sphere the brightest diffuse point is where the normal points straight at the light, on the line from the center to the light', s);
  }

  function W(svgStr) { return svgStr.replace('<svg class="diagram"', '<svg class="diagram" style="width:100%"'); }
  window.SLIDES = window.SLIDES || {};
  window.SLIDES['ch6'] = {
    title: 'Chapter 6: Lighting and Shading', chapterLabel: 'Chapter 6 · Lighting and Shading',
    slides: [
      { layout: 'title', title: 'Lighting and Shading', topic: 'lighting',
        body: String.raw`Light sources, the Phong and Blinn-Phong models, flat, Gouraud and Phong shading, and lighting in WebGL shaders`,
        notes: 'This lecture covers chapter six, lighting and shading, which is the core of weeks nine and ten and a large part of the final exam. Until now every triangle we drew had a color we picked by hand, so a sphere looked like a flat disk. Today we teach the computer how light interacts with surfaces, so that objects get bright sides, dark sides and shiny highlights. We will build the Phong reflection model one term at a time, look at its faster cousin, the Blinn-Phong model, and then decide where to evaluate it: once per triangle, once per vertex, or once per fragment. We finish with complete WebGL 2 shaders.' },
      { layout: 'bullets', title: 'Roadmap', topic: 'lighting',
        body: String.raw`<ol><li>Light and matter, local vs global illumination</li><li>Light sources: ambient, point, spotlight, distant</li><li>The Phong model: ambient, diffuse, specular</li><li>Blinn-Phong and the halfway vector</li><li>Normals and the reflection vector</li><li>Flat, Gouraud and Phong shading</li><li>Lighting in WebGL shaders</li></ol>`,
        notes: 'Here is the plan. We start with what physically happens when light hits a surface, and why we settle for a local approximation. Then we describe four kinds of light sources. The heart of the chapter is the Phong reflection model with its ambient, diffuse and specular terms, followed by the modified version that uses a halfway vector. Next we compute the vectors the model needs: normals for planes and spheres, and the mirror reflection direction. Then comes polygonal shading, where we compare flat, Gouraud and Phong shading, including the famous missing highlight problem. Finally we put everything into vertex and fragment shaders, with the normal matrix and eye coordinates.' },
      { layout: 'bullets', title: 'Why shading matters', topic: 'lighting',
        body: String.raw`<ul><li>One flat color: a sphere looks like a disk, a cube like a hexagon</li><li>Gradations of brightness are what the eye reads as 3D shape</li><li>We need three ingredients: <b>light sources</b>, <b>materials</b>, <b>geometry</b> (normals)</li></ul><div class="box acc">Goal: a model fast enough for every vertex or fragment, every frame</div>`,
        notes: 'Why bother? Look at a photograph of a ball. It is not one uniform color. The side toward the lamp is bright, the far side is dark, and there is a small bright spot where the lamp is mirrored toward the camera. Those gradations are what your brain interprets as a round, three-dimensional shape. Without them, the orthographic image of a sphere is just a filled circle. To produce the gradations we need three ingredients. First, a description of the light sources: where they are and what color they are. Second, the material: how much red, green and blue a surface reflects and how shiny it is. Third, the geometry at each point, mostly the normal vector, which says which way the surface faces.' },
      { layout: 'two', title: 'Light and matter: three kinds of surfaces', topic: 'lighting',
        body: String.raw`<p class="muted">Color: a surface absorbs some wavelengths and reflects the rest</p><div class="cols c3"><div class="box"><b>Specular</b><br>smooth, shiny; light leaves near the mirror direction</div><div class="box"><b>Diffuse</b><br>rough, matte; light scattered equally in all directions</div><div class="box"><b>Translucent</b><br>light passes through and refracts (glass, water)</div></div>`,
        notes: 'When light hits a surface, part of it is absorbed and the rest leaves again. Which wavelengths are absorbed decides the color: a red object under white light absorbs most of the green and blue. The way the reflected light leaves the surface puts materials into three groups. Specular surfaces are smooth and shiny. Most of the reflected light leaves close to the mirror direction, and a perfect mirror sends it in exactly one direction, where the angle of reflection equals the angle of incidence. Diffuse surfaces, like matte paint or chalk, are rough and scatter light equally in all directions, so they look equally bright from anywhere. Translucent surfaces, like glass and water, let some light pass through and bend it by refraction.' },
      { layout: 'compare', title: 'Local vs global illumination', topic: 'lighting',
        body: String.raw`<div class="cols"><div class="box acc"><b>Local</b><ul><li>one point, its normal, the lights, the viewer</li><li>ignores every other object</li><li>fast, fits the pipeline</li></ul></div><div class="box warn"><b>Global</b><ul><li>light bouncing between surfaces</li><li>shadows, reflections, color bleeding</li><li>ray tracing, radiosity</li></ul></div></div>`,
        notes: 'Real light bounces from surface to surface forever. The limit of all those bounces is described by an integral equation called the rendering equation. It would give the correct brightness everywhere, but it cannot be solved exactly for general scenes, and numerical solutions are far too slow for interactive graphics. So we make a big simplification. A local model computes the color of a point from that point alone: its material, its normal, the light sources and the viewer. It never asks whether another object blocks the light or reflects into it. That is exactly what the pipeline wants, because every triangle can be shaded independently and in parallel. The price is that shadows, reflections of other objects and color bleeding are global effects that a local model cannot produce.' },
      { layout: 'section', title: 'Light sources', topic: 'lighting', body: String.raw`Four simple source types instead of one impossible integral`,
        notes: 'A completely general light source, like a frosted bulb, emits different amounts of light from every point of its surface, in every direction, at every wavelength. To find what reaches a surface point we would have to integrate over the whole source. That integral is what makes general sources hard, and the week nine quiz asks you exactly that: are general light sources easy to work with? No. Instead, we use four simple source types that are cheap to evaluate and good enough for most scenes.' },
      { layout: 'diagram', title: 'Four source types', topic: 'lighting',
        body: svgSources() + String.raw`<p class="muted">Each source has a color, three numbers: red, green, blue</p>`,
        notes: 'Here they are. A point source sits at one position and emits equally in all directions. A spotlight is a point source whose light is restricted to a cone. A distant source is so far away that its rays arrive parallel, like sunlight. And ambient light is a uniform background level that is the same at every point and has no direction. Because human vision has three kinds of color receptors, every source is described by three intensities: red, green and blue. Every lighting formula you will see is evaluated three separate times, once per channel, and the channels never mix. When I write one scalar formula, read it as do this for red, then for green, then for blue.' },
      { layout: 'math', title: 'Ambient light and point sources', topic: 'lighting',
        body: String.raw`<div class="step"><p>Ambient: same intensity $I_a$ everywhere, no direction</p></div><div class="step"><p>Point source: physical falloff $\propto 1/d^2$</p></div><div class="step">$$f(d) = \frac{1}{a + b\,d + c\,d^2}$$<p class="small">multiplies <b>diffuse</b> and <b>specular</b> only</p></div>`,
        notes: [
          'Two of the four sources need a closer look before the formulas.',
          'Ambient light stands in for all the light that has bounced around a room many times. We pretend it reaches every point equally from every direction. One trap: ambient light is not independent of the light sources. It is the bounced light of those sources, so a red lamp in a white room gives a reddish ambient term, and if you switch the lamp off the ambient term disappears too. The week nine quiz tests exactly this.',
          'A point source spreads its energy over a sphere whose area grows with the square of the distance, so the light received falls off as one over d squared. That is the inverse square law from practice exam two.',
          'Pure inverse square lighting looks harsh in graphics, so we use a softer factor: one over a plus b d plus c d squared, with constant, linear and quadratic coefficients. With a and b zero and c one, it is the physical law. This factor multiplies only the diffuse and specular terms. Ambient light has no position, so distance means nothing for it. Quadratic, diffuse, specular is the week nine answer.'
        ] },
      { layout: 'diagram', title: 'Spotlights: cutoff and falloff', topic: 'lighting',
        body: svgSpot() + String.raw`<p>inside if $s\cdot l_s \ge \cos\theta$; factor $(s\cdot l_s)^e$</p>`,
        notes: 'A spotlight is a point source at the apex p s that only lights directions inside a cone around its axis l s. The half-angle of the cone is the cutoff theta. For a surface point, let s be the unit vector from the apex to the point, and phi the angle between s and the axis. If phi is bigger than theta, the point gets nothing. Inside the cone, real spotlights are brightest in the middle, so we multiply by cosine of phi raised to an exponent e. A larger e gives a tighter, more focused beam. Two practical notes. Cosine of phi is just the dot product of s and l s, which is cheap. And to test inside or outside, compare cosines instead of angles: inside means s dot l s is at least cosine theta.' },
      { layout: 'two', title: 'Distant lights: w = 0', topic: 'lighting',
        body: String.raw`<div class="cols"><div><ul><li>Very far source: rays are parallel</li><li>Store a <b>direction</b>, not a position</li><li>$l$ is the same at every point: cheaper</li></ul></div><div><pre class="code" data-lang="javascript">// point source at (1, 2, 3)
var p = vec4(1.0, 2.0, 3.0, 1.0);
// distant source, direction (1, 2, 3)
var d = vec4(1.0, 2.0, 3.0, 0.0);</pre></div></div>`,
        notes: 'When a source is very far away, like the sun, the direction from any nearby surface point to the source is practically the same. The rays arrive parallel. So instead of a position we store a direction. Homogeneous coordinates handle this beautifully, exactly as in chapter four: a point has w equal to one, and a vector has w equal to zero. In WebGL, vec4 of one, two, three, one is a point light at one, two, three, while vec4 of one, two, three, zero is a light infinitely far away in the direction one, two, three. Distant lights are cheaper to render, because the light vector l never has to be recomputed from vertex to vertex. Practice exam two claims the opposite, that near sources are more efficient. That statement is false.' },
      { layout: 'section', title: 'The Phong reflection model', topic: 'lighting', body: String.raw`Ambient + diffuse + specular`,
        notes: 'Now the main event. The Phong reflection model was introduced by Bui Tuong Phong and later modified by Jim Blinn. It is not physically exact, but it is efficient and close enough to produce convincing images of plastic, metal and matte materials. It is also called the Phong lighting model or the Phong illumination model, which the week nine quiz confirms are the same thing.' },
      { layout: 'diagram', title: 'The four vectors', topic: 'lighting',
        body: svgPhong() + String.raw`<p class="small">All start at $p$ and are unit length: $n$ normal, $l$ to light, $v$ to viewer, $r$ mirror of $l$</p>`,
        notes: 'Everything in the Phong model is computed from four unit vectors at the surface point p, and getting their directions right is the most important skill in this chapter. n is the normal, pointing out of the surface. l points from the surface toward the light. v points from the surface toward the viewer. And r is the direction a perfectly mirrored ray would take: the reflection of l about n. Notice that all four start at the surface point and point away from it. The angle of incidence theta, between l and n, equals the angle of reflection, between n and r, and l, n and r lie in one plane. The angle between r and v is called phi. As we move across a curved surface, all four vectors can change.' },
      { layout: 'diagram', title: 'Ambient and diffuse terms', topic: 'lighting',
        body: String.raw`<p>$I_a = k_aL_a$ &nbsp;&nbsp;&nbsp; $I_d = k_dL_d\max(l\cdot n, 0)$</p>` + svgLambert() + String.raw`<p class="small">Lambert: brightness $\propto\cos\theta = l\cdot n$, independent of $v$</p>`,
        notes: 'The light carries separate ambient, diffuse and specular colors, L a, L d and L s, and the material has matching coefficients k a, k d and k s between zero and one. The ambient term is simply k a times L a: no vectors at all, so it adds the same amount everywhere. The diffuse term follows Lambert’s cosine law, shown on the right. A beam of width w lights a strip of width w when it hits head-on. Tilt it sixty degrees from the normal and the same light covers two w, so each bit of surface gets half as much. In general the received light is proportional to cosine theta, which for unit vectors is l dot n. A rough surface scatters that equally everywhere, so the viewer direction does not appear. We take the max with zero because a light below the horizon would give a negative value, and negative light makes no sense.' },
      { layout: 'math', title: 'Specular term and shininess', topic: 'lighting',
        body: String.raw`$$I_s = k_sL_s\max(r\cdot v, 0)^{\alpha}$$<div class="cols"><div class="box"><b>small</b> $\alpha$ (about 10): broad, soft highlight</div><div class="box"><b>large</b> $\alpha$ (100 to 500): small, sharp, metallic</div></div>`,
        notes: 'Ambient plus diffuse looks like chalk. Shiny things also show highlights, which are blurry images of the light. The highlight is strongest when you look straight along the mirror direction r, and it fades as your view vector v moves away from r. Phong modeled this with the cosine of phi, which is r dot v, raised to a power alpha called the shininess. The strength of the highlight is therefore determined by the angle between the reflected light vector and the view vector, a question that appeared on both the week nine and the week ten quiz. Because r dot v is at most one, a large alpha makes the factor drop very quickly, so large alpha means a small, sharp highlight, like metal, and small alpha means a broad one. In short, alpha controls the size of the highlight. And unlike diffuse, the specular term depends on where the viewer is.' },
      { layout: 'math', title: 'The complete Phong model', topic: 'lighting',
        body: String.raw`<div class="step">$$I = k_aL_a + \frac{1}{a+bd+cd^2}\Big(k_dL_d\max(l\cdot n,0) + k_sL_s\max(r\cdot v,0)^{\alpha}\Big)$$</div><div class="step"><p>per channel: $(k_{a,r}L_{a,r},\ k_{a,g}L_{a,g},\ k_{a,b}L_{a,b})$ and so on</p></div><div class="step"><p>sum over lights, then clamp to $[0, 1]$</p></div>`,
        notes: [
          'Let us assemble the pieces.',
          'The full model is the ambient term, plus one over a plus b d plus c d squared times the sum of the diffuse and specular terms. Diffuse uses l dot n with the diffuse light color. Specular uses r dot v to the alpha with the specular light color. This exact pairing is what practice exam two question seventeen asks you to recognize.',
          'Everything is done per color channel. The product k a L a really means three separate products: red times red, green times green, blue times blue. That is why a channel that is zero in either the light or the material is zero in the result.',
          'If there are several lights, compute each one and add, because light is additive. Finally clamp each channel to the range zero to one, since a framebuffer cannot store brighter than full intensity.'
        ] },
      { layout: 'example', title: 'Worked example: evaluate Phong', topic: 'lighting',
        body: String.raw`<p class="small">$k_a=0.2,\ k_d=0.6,\ k_s=0.5$, all $L=1$, $l\cdot n=0.8$, $r\cdot v=0.9$, $\alpha=10$</p><div class="step"><p>ambient $= 0.2$</p></div><div class="step"><p>diffuse $= 0.6\times 0.8 = 0.48$</p></div><div class="step"><p>specular $= 0.5\times 0.9^{10} \approx 0.5\times 0.349 = 0.174$</p></div><div class="step"><p class="big">$I \approx 0.854$</p></div><div class="step"><p>with $d=10$, $a=1, b=0.1, c=0.01$: $I = 0.2 + 0.654/3 \approx 0.418$</p></div>`,
        notes: [
          'Here is a numeric evaluation, the kind that shows up on exams. Ambient coefficient zero point two, diffuse zero point six, specular zero point five, all light intensities one, l dot n zero point eight, r dot v zero point nine, and shininess ten.',
          'Ambient is k a times L a, so zero point two.',
          'Diffuse is k d times L d times l dot n: zero point six times zero point eight, which is zero point four eight.',
          'Specular: zero point nine to the tenth power is about zero point three four nine. Notice how much the exponent shrinks a cosine that looked close to one. Times zero point five gives about zero point one seven four.',
          'Add them: about zero point eight five four.',
          'Now put the light at distance ten with a equal one, b zero point one and c zero point zero one. The denominator is one plus one plus one, which is three. Divide only diffuse plus specular, zero point six five four, by three, and add the untouched ambient: about zero point four one eight.'
        ] },
      { layout: 'example', title: 'Worked example: colors channel by channel', topic: 'lighting',
        body: String.raw`<p class="small">orange plastic: $k_a=(0.6,0.3,0)$, $k_d=(0.8,0.4,0)$, $k_s=(1,1,1)$, $\alpha=20$; $l\cdot n=0.5$, $r\cdot v=0.97$</p><div class="step"><p>white light, $L_a=(0.1,0.1,0.1)$: $(0.06,0.03,0)+(0.4,0.2,0)+(0.544,0.544,0.544)$</p></div><div class="step"><p>$= (1.004, 0.774, 0.544)\to$ clamp $\to(1.0, 0.774, 0.544)$</p></div><div class="step"><p>green light $L=(0,1,0)$, $L_a=(0,0.1,0)$: $(0, 0.774, 0)$, looks green</p></div><div class="step"><p>red surface $(1,0,0)$ times green light $(0,1,0)$ $=(0,0,0)$: black</p></div>`,
        notes: [
          'Now with color, because the quizzes ask which primary colors end up in the image. The material is an orange plastic: ambient zero point six, zero point three, zero; diffuse zero point eight, zero point four, zero; white specular; shininess twenty. At our point, l dot n is zero point five and r dot v is zero point nine seven.',
          'Under a white light with a dim gray ambient of zero point one, the ambient product is zero point zero six, zero point zero three, zero. The diffuse term is the diffuse color times one half: zero point four, zero point two, zero. Zero point nine seven to the twentieth is about zero point five four four, and the white specular adds that to every channel.',
          'The sum is one point zero zero four, zero point seven seven four, zero point five four four. Red exceeds one, so it is clamped.',
          'Under a pure green light every product with a zero light channel vanishes. Only green survives: zero, zero point seven seven four, zero. The orange object looks green.',
          'And the extreme case: a pure red surface under a pure green light reflects zero times one in every channel for its diffuse term. It looks black. Multiply channel by channel, never add the colors.'
        ] },
      { layout: 'quiz', title: 'Check yourself', topic: 'lighting',
        body: String.raw`<p>The following two statements are ___ and ___, respectively.</p><p>(I) Ambient light does not depend on the color of the light sources.</p><p>(II) Making the shininess exponent larger makes the highlight smaller.</p><p class="muted">TT · TF · FT · FF</p>`,
        notes: 'Pause and decide true or false for each statement. Statement one says ambient light does not depend on the color of the light sources. Statement two says a larger shininess exponent gives a smaller highlight. Take a few seconds. The answer is false, true. Statement one is false: ambient light is the bounced light of the sources, so a red source produces a reddish ambient term, and it disappears when that source is turned off. Statement two is true: r dot v is at most one, so raising it to a higher power makes it fall off faster away from the mirror direction, and the bright spot shrinks. If you picked true, true, you probably thought of ambient light as a fixed background constant. It is a constant over space, but it still comes from the lights.' },
      { layout: 'diagram', title: 'Blinn-Phong: the halfway vector', topic: 'lighting',
        body: svgHalf() + String.raw`<p>$I_s = k_sL_s\max(n\cdot h, 0)^{\beta}$, only the <b>specular</b> term changes</p>`,
        notes: 'The specular term needs r, which must be recomputed at every point. Blinn proposed a shortcut. Take the unit vector halfway between l and v: h equals l plus v, divided by its length. Now think: if the viewer stands exactly on the mirror direction, the bisector of l and v is the normal itself, so h equals n. As the viewer moves away, h tilts away from n. So the angle psi between n and h measures distance from the highlight, just like phi did. When all vectors lie in a plane, psi is exactly half of phi. Blinn-Phong replaces r dot v to the alpha with n dot h to the beta. Only the specular term changes, which week nine tests, and a smaller psi makes the point look shinier. Because psi is smaller than phi, choose beta larger, roughly four times alpha, for a similar highlight.' },
      { layout: 'example', title: 'Worked example: l, r and h from points', topic: 'lighting',
        body: String.raw`<p class="small">$p=(1,0,0)$, $n=(0,1,0)$, light $(4,4,0)$, eye $(1,5,0)$</p><div class="step"><p>$l = (3,4,0)/5 = (0.6, 0.8, 0)$, $v = (0,1,0)$</p></div><div class="step"><p>$r = 2(0.8)(0,1,0) - l = (-0.6, 0.8, 0)$, $r\cdot v = 0.8$</p></div><div class="step"><p>Phong: $0.8^{20}\approx 0.0115$</p></div><div class="step"><p>$h = (0.6,1.8,0)/1.897 \approx (0.316, 0.949, 0)$, $\psi\approx 18.4^\circ = \phi/2$</p></div><div class="step"><p>$0.949^{20}\approx 0.349$, $\ 0.949^{80}\approx 0.0148$</p></div>`,
        notes: [
          'Now compute the vectors from points. The surface point is one, zero, zero, with normal zero, one, zero, a light at four, four, zero and the eye at one, five, zero.',
          'l goes from the point to the light: three, four, zero, whose length is five, so l is zero point six, zero point eight, zero. v goes from the point to the eye: zero, five, zero, so v is zero, one, zero.',
          'l dot n is zero point eight, so r is two times zero point eight times n, minus l, which gives minus zero point six, zero point eight, zero. Then r dot v is zero point eight.',
          'With Phong and shininess twenty, zero point eight to the twentieth is about zero point zero one one five. Almost no highlight.',
          'Now Blinn-Phong. l plus v is zero point six, one point eight, zero, with length root three point six. So h is about zero point three one six, zero point nine four nine, zero. The angle psi is about eighteen point four degrees, half of phi.',
          'With beta twenty the factor is zero point three four nine, thirty times bigger than Phong. With beta eighty it is zero point zero one four eight, close to Phong again.'
        ] },
      { layout: 'two', title: 'Computing normals', topic: 'lighting',
        body: String.raw`<div class="cols"><div class="box"><b>Plane / triangle</b>$$n = \frac{(p_1-p_0)\times(p_2-p_0)}{|\cdots|}$$<p class="small">counter-clockwise order gives the outward normal</p></div><div class="box"><b>Unit sphere</b>$$\nabla(p\cdot p - 1) = 2p\ \Rightarrow\ n = p$$<p class="small">radius $R$: $n = p/R$</p></div></div>`,
        notes: 'The model needs a normal at every point. For a triangle with vertices p zero, p one, p two, the two edge vectors lie in the plane, so their cross product is perpendicular to it. Normalize it to get a unit normal. Order matters: with the vertices listed counter-clockwise as seen from outside, p one minus p zero cross p two minus p zero points outward. Swap them and the normal points inward, and the face is lit from the wrong side. For curved surfaces, an implicit surface f equals zero has the gradient as its normal. For the unit sphere, f is x squared plus y squared plus z squared minus one, whose gradient is two p. So the unit normal at a point p of the unit sphere centered at the origin is p itself. That fact is tested on practice exam two and the week ten quiz. The parametric form gives the same answer.' },
      { layout: 'two', title: 'The reflection vector', topic: 'lighting',
        body: String.raw`<div class="cols wide-left"><div>` + W(svgReflect()) + String.raw`</div><div>$$r = 2(l\cdot n)n - l$$<p class="small">GLSL: <code>reflect(I, N)</code> $= I - 2(N\cdot I)N$ with $I$ pointing <b>toward</b> the surface</p><div class="box warn small">use <code>reflect(-L, N)</code></div></div></div>`,
        notes: 'Where does the reflection formula come from? Look at the left picture. The projection of l onto the normal is l dot n times n. Stepping from the tip of l to that projection is a horizontal step, l dot n times n minus l. A mirror image is reached by taking the same step once more. So r equals l plus two times that step, which simplifies to two times l dot n times n, minus l. Memorize it; distractors on the quizzes swap l and n. GLSL has a built-in function, reflect of I and N, that returns I minus two times N dot I times N. But careful: I is the incident direction, pointing toward the surface, the way the light travels. Our l points away from the surface. So the Phong r is reflect of minus l and n. Writing reflect of L and N gives minus r, and the highlight disappears.' },
      { layout: 'section', title: 'Polygonal shading', topic: 'shading', body: String.raw`How often do we evaluate the model?`,
        notes: 'Our objects are made of flat triangles, usually approximating curved surfaces. The lighting model tells us what to compute; now we decide how often to compute it. There are three classic answers, flat, Gouraud and Phong shading, and comparing them is one of the most tested topics of the final.' },
      { layout: 'diagram', title: 'Flat vs Gouraud vs Phong shading', topic: 'shading',
        body: svgThreeShadings(),
        notes: 'This picture shows one cross-section of a curved surface approximated by four flat segments. On the left, flat shading: one normal per face, one lighting computation per face, one color per face. It is the cheapest, and it is exact when the normal, the light vector and the view vector are all constant, which happens for a flat polygon with a distant light and a distant viewer. In the middle, Gouraud or smooth shading: we put a normal at each vertex, light the vertices, and let the rasterizer blend the resulting colors across the triangle. On the right, Phong shading: we interpolate the normals themselves across each face, shown as the small blue arrows, and evaluate the full lighting model at every fragment. More evaluations means smoother results and more cost. Do not confuse the Phong reflection model, which is the formula, with Phong shading, which is where the formula is evaluated.' },
      { layout: 'diagram', title: 'Flat shading and Mach bands', topic: 'shading',
        body: svgMach(),
        notes: 'Why is flat shading so disappointing on curved objects? Each facet gets one constant shade, so the image is a staircase of intensities, the black line in this graph. But our visual system does not report intensities faithfully. Because of lateral inhibition, the way the receptors in the retina are wired together, we see the bright side of every edge as even brighter and the dark side as even darker. That is the orange curve, with its overshoots and undershoots at each step. These perceived stripes are called Mach bands. They make every facet edge stand out, even when the actual difference in shade between neighboring polygons is small. There is little we can do about our eyes, so the cure is a shading method that avoids sharp intensity steps at polygon edges in the first place.' },
      { layout: 'diagram', title: 'Gouraud: averaged vertex normals', topic: 'shading',
        body: svgAvg() + String.raw`<p>$n = \dfrac{n_1 + n_2 + \cdots}{|n_1 + n_2 + \cdots|}$</p>`,
        notes: 'Gouraud shading removes most of those steps by making neighboring triangles agree at their shared vertices. Mathematically a vertex where several flat faces meet has no single normal. Gouraud defined one anyway: the normalized average of the normals of all faces that share the vertex, shown here in green between the two face normals. Both triangles use that same normal at the shared vertex, so they compute the same color there, and the interpolated colors join without a jump. To find which faces meet at a vertex you need a mesh data structure; a plain list of triangles does not contain that information. The week ten quiz phrases this as smooth shading requiring interpolation of normals to vertices: you must build vertex normals first, or there is nothing smooth to interpolate.' },
      { layout: 'diagram', title: 'The missing highlight', topic: 'shading',
        body: svgMissing(),
        notes: 'Here is Gouraud shading’s most serious weakness, straight from practice exam two. Imagine a large triangle where the highlight should appear in the middle, but at each vertex the viewer is far from the mirror direction. All the vertex colors are dim. Gouraud interpolates those vertex colors, and blending dim colors can only give dim colors, so the orange line stays flat and the highlight is simply missing. The cause is that Gouraud interpolates vertex colors. Phong shading interpolates the normals instead and runs the lighting model at each interior fragment, where n dot h really is close to one, so it finds the peak, the purple curve. This is also why Phong shading is the best choice for specular effects, while flat shading is the most efficient.' },
      { layout: 'quiz', title: 'Check yourself', topic: 'shading',
        body: String.raw`<p>(1) Phong shading is based on interpolating ___.</p><p>(2) Which shading needs the fewest lighting evaluations, and which handles specular highlights best?</p>`,
        notes: 'Two questions in the style of practice exam two. First, Phong shading is based on interpolating what: vertex positions, colors, halfway vectors, or normals? Second, which shading model is the most efficient and which is best for specular effects? Pause now. For the first, the answer is normal vectors. Colors would be Gouraud. Positions are interpolated in every method, so they do not distinguish anything. For the second, flat shading is the most efficient, with one lighting evaluation per polygon, and Phong shading is best for specular effects, because it evaluates the model at every fragment. A common wrong pick is Gouraud as most efficient. Gouraud is cheaper than Phong shading, but it still lights three vertices per triangle, while flat shading lights once.' },
      { layout: 'diagram', title: 'A sphere by recursive subdivision', topic: 'shading',
        body: svgSubdiv() + String.raw`<p>$T(n) = 4\cdot 4^n$: 4, 16, 64, 256, 1024, 4096 &nbsp;·&nbsp; true normal at $p$ is $p$</p>`,
        notes: 'To test shading on a curved surface, we build a sphere out of triangles. Start with a regular tetrahedron, four equilateral triangles with their vertices on the unit sphere. Split each triangle into four by connecting the midpoints of its sides. The midpoints lie on chords, inside the sphere, so we normalize each one to push it back onto the sphere. Then repeat. Every level multiplies the triangle count by four, so after n levels we have four times four to the n triangles: four, sixteen, sixty four, two hundred fifty six, and so on. The sphere is the perfect test object because we know its true normal: the vertex position itself. In the week ten quiz, the triangle function that pushes the vertices as normals uses the true normal, while the cross product version gives one flat normal per triangle and looks faceted.' },
      { layout: 'section', title: 'Lighting in WebGL', topic: 'shading', body: String.raw`Parameters, vertex shader, fragment shader`,
        notes: 'With programmable shaders nothing about lighting is built in. We choose the parameters, send them to the GPU, and write the formula ourselves, either in the vertex shader or in the fragment shader. Let us see the application side first and then both shader versions.' },
      { layout: 'code', title: 'Application: products and uniforms', topic: 'lighting',
        body: String.raw`<pre class="code" data-lang="javascript">var lightPosition = vec4(1.0, 1.0, 1.0, 0.0);
var lightDiffuse  = vec4(1.0, 1.0, 1.0, 1.0);
var materialDiffuse = vec4(1.0, 0.8, 0.0, 1.0);
var diffuseProduct = mult(lightDiffuse, materialDiffuse);
gl.uniform4fv(gl.getUniformLocation(program,
    "uDiffuseProduct"), flatten(diffuseProduct));
gl.uniform1f(gl.getUniformLocation(program,
    "uShininess"), 80.0);
// normals: per-vertex attribute, own buffer
gl.bufferData(gl.ARRAY_BUFFER, flatten(normalsArray),
    gl.STATIC_DRAW);</pre>`,
        notes: 'On the application side we describe the light and the material with vec4 colors. Here the light position has w equal to zero, so it is a distant light. The shader never needs the light color and the material color separately, only their product, so we multiply them once in JavaScript with mult, which works component by component, and send the product as a uniform. The same is done for the ambient and specular products. Uniforms are values that are the same for every vertex of a draw call: the three products, the shininess, the light position, and the matrices. Normals are different for every vertex, so they are an attribute. They get their own vertex buffer, bound to a variable called a Normal, exactly like positions. Remember the rule from the week nine quiz: the material properties should match the terms of the light model.' },
      { layout: 'code', title: 'Per-vertex lighting: the vertex shader core', topic: 'shading',
        body: String.raw`<pre class="code" data-lang="glsl">vec3 pos = (uModelViewMatrix * aPosition).xyz;
vec3 L = normalize(uLightPosition.xyz - pos);
vec3 E = normalize(-pos);         // eye at origin
vec3 H = normalize(L + E);
vec3 N = normalize(uNormalMatrix * aNormal.xyz);
float Kd = max(dot(L, N), 0.0);
float Ks = pow(max(dot(N, H), 0.0), uShininess);
vec4 specular = Ks * uSpecularProduct;
if (dot(L, N) &lt; 0.0) specular = vec4(0, 0, 0, 1);
vColor = uAmbientProduct + Kd * uDiffuseProduct
       + specular;
vColor.a = 1.0;</pre>`,
        notes: 'This is the heart of the per-vertex shader. First we move the vertex into eye coordinates with the model-view matrix. In that frame the camera sits at the origin, which makes two vectors easy. L, toward a point light whose position is given in eye coordinates, is the light position minus pos. For a distant light we would just normalize the light direction. E, toward the eye, is the origin minus pos, so minus pos. H is the halfway vector. The normal is transformed by the normal matrix and renormalized. Then K d is the Lambert factor and K s the Blinn-Phong factor. If the light is behind the surface, meaning dot L N is negative, we remove the specular term, otherwise a highlight could appear on an unlit side. The color is the sum of the three product-weighted terms. The fragment shader just copies the interpolated vColor, so this is Gouraud shading.' },
      { layout: 'diagram', title: 'The normal matrix', topic: 'shading',
        body: svgNormalMat() + String.raw`<p>$n^Tt = 0 \Rightarrow (Nn)^T(Mt) = 0$ requires $N = (M^{-1})^T$</p>`,
        notes: 'Why a separate normal matrix? For rotations, the model-view matrix moves normals correctly, and that is what the textbook’s rotating cube uses. But look at a non-uniform scale by two in x. The surface on the left runs along one, one. After scaling it runs along two, one. Transforming the normal with the same matrix gives the red vector, which is no longer perpendicular to the surface. The fix comes from keeping dot products zero. A tangent t satisfies n transpose t equals zero. After the change we need N n transpose times M t to be zero, which holds when N transpose times M is the identity. So N is the inverse transpose of M, where M is the upper-left three by three of the model-view matrix. That gives the green vector. For a pure rotation, the inverse transpose is the rotation itself, so the model-view suffices.' },
      { layout: 'diagram', title: 'Per-vertex vs per-fragment', topic: 'shading',
        body: svgPipes(),
        notes: 'Now compare the two places where lighting can run. In the top row, the vertex shader evaluates the model and outputs a color. The rasterizer interpolates colors and the fragment shader just writes them out. Whether the lighting ran in the application or in the vertex shader makes no visual difference: the rasterizer interpolates the same vertex colors. In the bottom row, the vertex shader outputs three vectors instead: the normal N, the light vector L and the eye vector E. The rasterizer interpolates those vectors for each fragment, and the fragment shader normalizes them and evaluates the model. That is Phong shading, or per-fragment lighting. It costs more, because there are many more fragments than vertices, but it finds highlights inside large triangles.' },
      { layout: 'code', title: 'Per-fragment lighting: fragment shader', topic: 'shading',
        body: String.raw`<pre class="code" data-lang="glsl">in vec3 vN, vL, vE;
out vec4 fColor;
void main() {
  vec3 N = normalize(vN);   // re-normalize!
  vec3 L = normalize(vL);
  vec3 E = normalize(vE);
  vec3 H = normalize(L + E);
  float Kd = max(dot(L, N), 0.0);
  float Ks = pow(max(dot(N, H), 0.0), uShininess);
  if (dot(L, N) &lt; 0.0) Ks = 0.0;
  fColor = uAmbientProduct + Kd * uDiffuseProduct
         + Ks * uSpecularProduct;
  fColor.a = 1.0;
}</pre>`,
        notes: 'Here is the fragment shader of the per-fragment version. It receives the interpolated vectors vN, vL and vE, declared with in. The first thing it does is normalize them again. That is essential: linear interpolation of unit vectors produces shorter vectors. Halfway between one, zero, zero and zero, one, zero is zero point five, zero point five, zero, whose length is only about zero point seven. Without renormalizing, the middle of every triangle would be too dark. After that, the code is the same Blinn-Phong model as before: halfway vector, Lambert factor, specular factor, the light behind the surface test, and the sum of the three terms. The output goes to our declared out variable f Color, as required in GLSL ES three hundred. The uniform declarations are omitted here to fit the slide.' },
      { layout: 'quiz', title: 'Check yourself', topic: 'lighting',
        body: String.raw`<p>A sphere of radius 3 is centered at the origin. A viewer is at $(0, 0, 10)$. The brightest <b>diffuse</b> point is at $(3, 0, 0)$. Where is the light?</p><p class="muted">$(0,0,z),\ z>3$ · $(x,0,0),\ x>3$ · $(0,y,0),\ y>3$ · $(x,0,0),\ 0\lt x\lt 3$</p>`,
        notes: 'This one follows the style of practice exam two question seven. A sphere of radius three at the origin, a viewer at zero, zero, ten, and the brightest diffuse point is observed at three, zero, zero. Where can the light be? Think before I answer. The diffuse term is largest where l dot n equals one, which means the normal points straight at the light. The normal at three, zero, zero is one, zero, zero, so the light must be on the positive x axis, and outside the sphere: x, zero, zero with x greater than three. The viewer is a distractor. Diffuse reflection does not depend on the viewer at all; the viewer only affects where the specular highlight appears. If you picked zero, zero, z, you were thinking of the highlight, not the diffuse maximum.' },
      { layout: 'two', title: 'Beyond Phong', topic: 'lighting',
        body: String.raw`<div class="cols"><div class="box"><b>Toon shading</b><ul><li>threshold $l\cdot n$ into 2 or 3 flat colors</li><li>black where $v\cdot n\approx 0$: outline</li></ul></div><div class="box"><b>Global illumination</b><ul><li>ray tracing: mirror-like, shiny scenes</li><li>radiosity: perfectly diffuse scenes</li></ul></div></div>`,
        notes: 'Two short extensions. Shaders do not have to be realistic. For a cartoon look, threshold the diffuse factor: if l dot n is above one half use a bright color, otherwise a darker one. The boundary still follows the shape and the light. Where v dot n is near zero, the surface is edge-on to the viewer, so painting those fragments black draws a silhouette outline. On the other end, global illumination. A local model shades a row of spheres identically, even though the front sphere should shadow the others and shiny spheres should reflect each other. Ray tracing follows rays from the eye, tests for shadows and follows reflections, and it is best for highly specular scenes. Radiosity balances light energy between all surfaces and is best for perfectly diffuse scenes. Both are hard to fit into the pipeline.' },
      { layout: 'mistake', title: 'Common mistakes', topic: 'lighting',
        body: String.raw`<ul><li>$l$ points <b>to</b> the light, not from it</li><li>Diffuse does not depend on the viewer; specular does</li><li>Larger $\alpha$ = smaller highlight</li><li>Blinn-Phong changes only the specular term</li><li>Gouraud interpolates <b>colors</b>; Phong shading interpolates <b>normals</b></li><li>Attenuation skips the ambient term</li></ul>`,
        notes: 'Here are the traps that cost the most points. First, direction: l points from the surface toward the light, and the same for v toward the viewer. Only the GLSL reflect function wants the opposite. Second, the diffuse term has no v in it, so moving the viewer does not change diffuse shading, while the specular highlight moves with you. Third, the shininess exponent works backwards from intuition: a bigger exponent means a smaller, sharper highlight. Fourth, Blinn-Phong uses the halfway vector only in the specular term; a statement putting it in the diffuse term is false. Fifth, Gouraud shading interpolates colors and Phong shading interpolates normals, and that difference explains the missing highlight. Sixth, distance attenuation multiplies diffuse and specular, never ambient. Also remember to renormalize interpolated normals and to use the normal matrix for non-uniform scaling.' },
      { layout: 'tip', title: 'Exam tips', topic: 'lighting',
        body: String.raw`<ul><li>Statement pairs: test each statement alone, then match TT/TF/FT/FF</li><li>Numeric Phong: compute each term separately, exponent last</li><li>Colors: multiply light and material per channel</li><li>Sphere: normal at $p$ is $p$; brightest diffuse point faces the light</li><li>Count: $4\cdot 4^n$ triangles after $n$ subdivisions</li></ul>`,
        notes: 'A few strategies for the quizzes and the final. Many questions give two statements and ask whether they are true or false, respectively. Decide each statement on its own, write T or F next to it, and only then look at the options, because the answer order is shuffled. For numeric Phong questions, compute ambient, diffuse and specular separately, apply the exponent before multiplying by k s, and apply attenuation only to diffuse and specular. For color questions, multiply the light color and material color channel by channel and see which channels survive. For sphere questions, remember that the normal at p is p, and that the brightest diffuse point faces the light, whatever the viewer does. And for subdivision questions, count four times four to the n triangles.' },
      { layout: 'summary', title: 'Summary', topic: 'lighting',
        body: String.raw`<ul><li>Local model: material, normal, lights, viewer</li><li>$I = k_aL_a + k_dL_d\max(l\cdot n,0) + k_sL_s\max(r\cdot v,0)^\alpha$</li><li>$r = 2(l\cdot n)n - l$; Blinn-Phong: $h = (l+v)/|l+v|$, $(n\cdot h)^\beta$</li><li>Flat (per polygon), Gouraud (per vertex, colors), Phong (per fragment, normals)</li><li>Shaders: eye coordinates, normal matrix $(M^{-1})^T$, renormalize</li></ul>`,
        notes: 'To summarize. We use a local lighting model that looks only at the material, the normal, the lights and the viewer. The Phong model adds an ambient term, a diffuse term following Lambert’s cosine law, and a specular term whose size is controlled by the shininess exponent, all evaluated per color channel, with attenuation on diffuse and specular. The reflection vector is two l dot n times n minus l, and Blinn-Phong replaces r dot v by n dot h with the halfway vector. Flat shading lights once per polygon, Gouraud lights the vertices and interpolates colors, and Phong shading interpolates normals and lights every fragment. In WebGL we work in eye coordinates, transform normals with the normal matrix, and renormalize interpolated vectors in the fragment shader. Next chapter: texture mapping.' }
    ],
    review: { title: 'Chapter 6 quick review',
      slides: [
        { layout: 'title', title: 'Lighting and Shading: quick review', topic: 'lighting', body: String.raw`Formulas, comparisons and traps`,
          notes: 'This is a fast review of chapter six for the final. We go through the key formulas, the vector directions, the light sources, the three shading methods, the shader details, and the traps that appear most often in the quizzes and practice exam two.' },
        { layout: 'diagram', title: 'The four vectors', topic: 'lighting', body: svgPhong(),
          notes: 'Start with the picture. At the surface point p, all four unit vectors point away from the surface. n is the outward normal, l points to the light, v points to the viewer, and r is the mirror reflection of l about n. The angle between l and n equals the angle between n and r. Diffuse uses the angle between l and n. Specular uses the angle phi between r and v.' },
        { layout: 'math', title: 'Key formulas', topic: 'lighting',
          body: String.raw`$$I = k_aL_a + \frac{1}{a+bd+cd^2}\big(k_dL_d\max(l\cdot n,0)+k_sL_s\max(r\cdot v,0)^\alpha\big)$$$$r = 2(l\cdot n)n - l\qquad h = \frac{l+v}{|l+v|}$$`,
          notes: 'The full Phong model: ambient k a L a, plus the attenuation factor one over a plus b d plus c d squared times the diffuse term k d L d max of l dot n and zero, plus the specular term k s L s max of r dot v and zero to the alpha. The reflection vector is two l dot n n minus l. The halfway vector is l plus v over its length, and Blinn-Phong uses n dot h to the beta in the specular term only.' },
        { layout: 'bullets', title: 'Light sources in one slide', topic: 'lighting',
          body: String.raw`<ul><li><b>Ambient</b>: uniform, no direction, but depends on the light colors</li><li><b>Point</b>: $1/(a+bd+cd^2)$ on diffuse and specular</li><li><b>Spotlight</b>: cone, cutoff $\theta$, factor $\cos^e\phi$</li><li><b>Distant</b>: $w = 0$, constant $l$, cheaper</li></ul>`,
          notes: 'Light sources. Ambient light is uniform and directionless, but it is still tied to the light sources, so a red light produces a red ambient term. A point source falls off with distance, physically as the inverse square, in graphics with the quadratic attenuation factor applied to diffuse and specular. A spotlight is a point source limited to a cone, with a cutoff angle and a cosine to the e falloff. A distant source has w equal to zero, its light vector is the same everywhere, and it is cheaper than a near source.' },
        { layout: 'compare', title: 'Shading methods', topic: 'shading',
          body: String.raw`<table><tr><th></th><th>Flat</th><th>Gouraud</th><th>Phong shading</th></tr><tr><td>lit</td><td>per polygon</td><td>per vertex</td><td>per fragment</td></tr><tr><td>interpolates</td><td>nothing</td><td>colors</td><td>normals</td></tr><tr><td>cost</td><td>lowest</td><td>medium</td><td>highest</td></tr><tr><td>highlights</td><td>faceted</td><td>can be missed</td><td>correct</td></tr></table>`,
          notes: 'The comparison table you must know cold. Flat shading lights once per polygon, interpolates nothing, is the cheapest, and looks faceted, with Mach bands at the edges. Gouraud lights each vertex using averaged vertex normals and interpolates the colors; it is smooth but can miss a highlight inside a large polygon. Phong shading interpolates the normals and lights every fragment; it is the most expensive and the best for specular highlights. Most efficient: flat. Best for specular: Phong.' },
        { layout: 'bullets', title: 'Frequently confused', topic: 'lighting',
          body: String.raw`<ul><li>Phong <b>model</b> (formula) vs Phong <b>shading</b> (per fragment)</li><li>$\alpha$ up: highlight <b>smaller</b></li><li>Diffuse: no $v$. Specular: depends on $v$</li><li><code>reflect(I, N)</code> wants $I = -l$</li><li>Halfway vector: specular term only</li></ul>`,
          notes: 'Frequently confused points. The Phong reflection model is the formula; Phong shading is the decision to evaluate it per fragment with interpolated normals. A larger shininess exponent makes the highlight smaller. The diffuse term has no view vector in it, the specular term does. The GLSL reflect function expects the incident direction pointing toward the surface, so pass minus l. And the halfway vector replaces r dot v in the specular term only, never in the diffuse term.' },
        { layout: 'example', title: 'Numbers to rehearse', topic: 'lighting',
          body: String.raw`<ul><li>$0.2 + 0.6(0.8) + 0.5(0.9^{10}) \approx 0.854$</li><li>$a=1,b=0.5,c=0.25$, $d=2$: $f = 1/3$</li><li>$(1,0,0)\odot(0,1,0) = (0,0,0)$ (per channel): red under green is black</li><li>$4\cdot 4^3 = 256$ triangles</li></ul>`,
          notes: 'Rehearse a few numbers. With ambient zero point two, diffuse zero point six times zero point eight, and specular zero point five times zero point nine to the tenth, the total is about zero point eight five four. Attenuation with a equal one, b equal one half and c equal one quarter at distance two is one over one plus one plus one, so one third. A red material under a green light gives zero in every channel, so black. And three levels of subdivision give two hundred fifty six triangles.' },
        { layout: 'diagram', title: 'Sphere facts', topic: 'lighting', body: svgBrightest(),
          notes: 'Two sphere facts. For the unit sphere centered at the origin, the normal at a point p is p itself, so the normal at zero, zero, one is zero, zero, one. And because the diffuse term is largest where l dot n equals one, the brightest diffuse point is where the normal points straight at the light, on the line from the center to the light. If a question tells you where the brightest diffuse point is, the light lies on the ray from the center through that point, outside the sphere. The position of the viewer is irrelevant for diffuse light.' },
        { layout: 'bullets', title: 'Shader checklist', topic: 'shading',
          body: String.raw`<ul><li>pos = (modelView * aPosition).xyz, E = normalize(−pos)</li><li>L = lightPos − pos (point), lightPos.xyz (w = 0)</li><li>N = normalMatrix * aNormal, normal matrix $=(M^{-1})^T$</li><li>specular = 0 if dot(L, N) &lt; 0</li><li>renormalize N, L, E in the fragment shader</li></ul>`,
          notes: 'The shader checklist. Work in eye coordinates: pos is the model-view times the position, and the eye vector is minus pos because the camera sits at the origin. The light vector is the light position minus pos for a point light, or just the light direction for a distant light. Normals use the normal matrix, the inverse transpose of the upper-left three by three of the model-view, which equals the model-view itself for pure rotations. Zero the specular term when the light is behind the surface. And in per-fragment lighting, renormalize the interpolated vectors.' },
        { layout: 'tip', title: 'Typical exam traps', topic: 'lighting',
          body: String.raw`<ul><li>"General light sources are easy": false</li><li>"Near lights are cheaper than distant ones": false</li><li>"Specular is independent of the viewer": false</li><li>"Gouraud misses highlights because it interpolates colors": true</li><li>Brightest diffuse point: light along the normal there</li></ul>`,
          notes: 'Typical traps from the actual quizzes. General light sources are not easy, because you must integrate over the source. Near lights are not cheaper; distant lights are, because l is constant. The specular term is not independent of the viewer. Gouraud misses highlights because it interpolates vertex colors, true. And when the brightest diffuse point on a sphere is given, the light lies on the ray from the center through that point, outside the sphere, wherever the viewer is.' }
      ] },
    explainers: [
      { id: 'ch6-phong-terms', title: 'The Phong model term by term', topic: 'lighting',
        slides: [
          { layout: 'title', title: 'The Phong model, term by term', topic: 'lighting', body: String.raw`One surface point, one light, three terms`,
            notes: 'In this explainer we build the Phong reflection model slowly, one term at a time, and evaluate it on a single example so that every symbol has a number attached. By the end you should be able to evaluate any Phong question on an exam without hesitation.' },
          { layout: 'diagram', title: 'Set the scene', topic: 'lighting',
            body: svgPhongAt(126.87, 36.87) + String.raw`<p class="small">$n=(0,1,0)$, $l=(-0.6,0.8,0)$, $v=(0.8,0.6,0)$; $k_a=0.2$, $k_d=0.7$, $k_s=0.5$, $\alpha=20$</p>`,
            notes: 'Our example: a floor point with normal zero, one, zero. The light is up and to the left, so l is minus zero point six, zero point eight, zero. The viewer is up and to the right, so v is zero point eight, zero point six, zero. All three are unit vectors that start at the surface point, and the picture is drawn to scale. The material has k a zero point two, k d zero point seven, k s zero point five and shininess twenty. All light intensities are one. We will add up three terms.' },
          { layout: 'math', title: 'Term 1: ambient', topic: 'lighting',
            body: String.raw`<div class="step">$$I_a = k_aL_a = 0.2\times 1 = 0.2$$</div><div class="step"><p>no $n$, no $l$, no $v$: the same everywhere</p></div>`,
            notes: [
              'The ambient term needs no vectors at all.',
              'It is k a times L a, so zero point two times one, which is zero point two.',
              'Because no vector appears, every point of every surface with this material gets the same zero point two. On its own it would draw a flat silhouette. Its job is to keep surfaces that face away from the light from going completely black.'
            ] },
          { layout: 'math', title: 'Term 2: diffuse', topic: 'lighting',
            body: String.raw`<div class="step">$$l\cdot n = -0.6(0) + 0.8(1) + 0 = 0.8$$</div><div class="step">$$I_d = k_dL_d\max(l\cdot n,0) = 0.7\times 0.8 = 0.56$$</div><div class="step"><p>light below the horizon: $l\cdot n \lt 0 \Rightarrow I_d = 0$</p></div>`,
            notes: [
              'The diffuse term follows Lambert’s cosine law.',
              'First the dot product of l and n: minus zero point six times zero, plus zero point eight times one, plus zero. That is zero point eight, the cosine of about thirty seven degrees.',
              'Multiply by k d and L d: zero point seven times zero point eight gives zero point five six. Notice that v never appeared. Wherever the viewer stands, this point has the same diffuse brightness.',
              'If the light were below the surface, the dot product would be negative, and the max with zero turns it into zero: no direct light.'
            ] },
          { layout: 'math', title: 'Term 3: specular', topic: 'lighting',
            body: String.raw`<div class="step">$$r = 2(0.8)(0,1,0) - (-0.6,0.8,0) = (0.6, 0.8, 0)$$</div><div class="step">$$r\cdot v = 0.6(0.8) + 0.8(0.6) = 0.96$$</div><div class="step">$$I_s = 0.5\times 0.96^{20} = 0.5\times 0.442 \approx 0.221$$</div>`,
            notes: [
              'The specular term needs the mirror direction r.',
              'r is two times l dot n times n, minus l. Two times zero point eight times zero, one, zero is zero, one point six, zero. Subtract l, which means adding zero point six to x, and get zero point six, zero point eight, zero. The sideways part flipped sign, the normal part stayed: a mirror.',
              'r dot v is zero point six times zero point eight plus zero point eight times zero point six, which is zero point nine six. The viewer is only about sixteen degrees from the mirror direction.',
              'Raise it to the shininess, twenty: zero point nine six to the twentieth is about zero point four four two. Times k s, zero point five, gives about zero point two two one. Even sixteen degrees off the mirror direction, the exponent has already cut the highlight by more than half.'
            ] },
          { layout: 'example', title: 'Add it up', topic: 'lighting',
            body: String.raw`<div class="step"><p>$I = 0.2 + 0.56 + 0.221 \approx 0.981$</p></div><div class="step"><p>light at $d = 2$, $a=1, b=0, c=0.25$: $f = 1/2$</p></div><div class="step"><p>$I = 0.2 + (0.56 + 0.221)/2 \approx 0.590$</p></div>`,
            notes: [
              'Now we add the three terms.',
              'Zero point two plus zero point five six plus zero point two two one is about zero point nine eight one. That is just under one, so no clamping is needed, but a slightly shinier setup would saturate.',
              'Suppose the light is a point source at distance two with attenuation coefficients a equal one, b zero and c zero point two five. The denominator is one plus zero plus zero point two five times four, which is two, so the factor is one half.',
              'Apply it to diffuse and specular only: zero point two plus half of zero point seven eight one, about zero point five nine zero. The ambient part is never attenuated.'
            ] },
          { layout: 'summary', title: 'What each term depends on', topic: 'lighting',
            body: String.raw`<table><tr><th>term</th><th>uses</th><th>depends on viewer?</th></tr><tr><td>ambient</td><td>$k_aL_a$</td><td>no</td></tr><tr><td>diffuse</td><td>$l\cdot n$</td><td>no</td></tr><tr><td>specular</td><td>$(r\cdot v)^\alpha$ or $(n\cdot h)^\beta$</td><td>yes</td></tr></table>`,
            notes: 'Keep this table in your head. Ambient uses only the coefficients and depends on nothing geometric. Diffuse uses l dot n and does not depend on the viewer. Specular uses r dot v to the alpha in Phong, or n dot h to the beta in Blinn-Phong, and it is the only term that depends on the viewer. Every term is evaluated per color channel, and attenuation touches only diffuse and specular.' }
        ] },
      { id: 'ch6-gouraud-vs-phong', title: 'Gouraud vs Phong shading and the missing highlight', topic: 'shading',
        slides: [
          { layout: 'title', title: 'Gouraud vs Phong shading', topic: 'shading', body: String.raw`Why interpolating colors can lose a highlight`,
            notes: 'This explainer is about one exam favorite: why Gouraud shading can lose a specular highlight that Phong shading finds. We will look at what each method interpolates and work through a small numeric example.' },
          { layout: 'diagram', title: 'What each method interpolates', topic: 'shading', body: svgThreeShadings(),
            notes: 'Recall the three methods. Flat shading computes one color per face. Gouraud computes a color at each vertex using a vertex normal, which is the average of the neighboring face normals, and then the rasterizer interpolates those colors. Phong shading interpolates the normals across the face and computes a color at every fragment. The difference between the middle and the right panel is the whole story: blending colors versus blending normals.' },
          { layout: 'example', title: 'A numeric experiment', topic: 'shading',
            body: String.raw`<p class="small">edge from A to B; $n_A$ and $n_B$ tilted $\pm 20^\circ$; viewer on the mirror direction of the midpoint; $\beta = 100$</p><div class="step"><p>at A and B: $n\cdot h = \cos 20^\circ \approx 0.940$, $\ 0.940^{100}\approx 0.002$</p></div><div class="step"><p>Gouraud midpoint: average of two near-zero colors $\approx 0$</p></div><div class="step"><p>Phong shading midpoint: $n = \text{normalize}(n_A+n_B)$, $n\cdot h = 1$, factor $= 1$</p></div>`,
            notes: [
              'Take one edge from vertex A to vertex B. The vertex normals are tilted twenty degrees to either side, and the viewer is placed so that, at the midpoint of the edge, the halfway vector equals the interpolated normal. The shininess is one hundred.',
              'At each vertex the angle between n and h is about twenty degrees, so n dot h is about zero point nine four, and zero point nine four to the hundredth is about two thousandths. Both vertex specular values are essentially zero.',
              'Gouraud blends those two vertex colors. Any blend of two near-zero values is near zero. The midpoint is dark: no highlight.',
              'Phong shading blends the normals instead. Halfway along, the normalized average of n A and n B points straight up, it equals h, so n dot h is one and the specular factor is one: full highlight. Same geometry, same light, completely different picture.'
            ] },
          { layout: 'diagram', title: 'The missing highlight', topic: 'shading', body: svgMissing(),
            notes: 'This graph shows the same thing across a whole polygon. The purple curve is what per-fragment lighting computes: a sharp peak in the interior. The orange line is Gouraud: a straight blend of the two dim vertex values. Interpolating colors can never produce a value larger than the largest vertex value, so an interior maximum is impossible. The practice exam asks why the highlight goes missing, and the answer is that Gouraud interpolates vertex colors.' },
          { layout: 'compare', title: 'When does the difference matter?', topic: 'shading',
            body: String.raw`<div class="cols"><div class="box"><b>Little difference</b><ul><li>small triangles on screen</li><li>dull materials, small exponent</li><li>diffuse only</li></ul></div><div class="box warn"><b>Big difference</b><ul><li>large triangles</li><li>sharp highlights, large exponent</li><li>moving lights or viewer</li></ul></div></div>`,
            notes: 'The difference is not always visible. If each triangle covers only a few pixels, the vertices are close together, and per-vertex and per-fragment results look nearly identical. Dull materials with a small exponent have broad highlights that survive interpolation. The difference becomes dramatic with large triangles and sharp, high-shininess highlights, and it shows up as highlights that pop or crawl when lights or the camera move.' },
          { layout: 'quiz', title: 'Check yourself', topic: 'shading',
            body: String.raw`<p>(I) Gouraud shading can produce a brighter color inside a triangle than at any of its vertices.</p><p>(II) Phong shading requires renormalizing the interpolated normal.</p><p class="muted">TT · TF · FT · FF</p>`,
            notes: 'Two statements. First, Gouraud shading can produce a brighter color inside a triangle than at any of its vertices. Second, Phong shading requires renormalizing the interpolated normal. Pause. The answer is false, true. A linear blend of vertex colors stays between the smallest and the largest vertex value, so Gouraud can never create an interior maximum; that is exactly the missing highlight. And interpolated unit vectors are shorter than one, so Phong shading must normalize them before using them in dot products.' }
        ] },
      { id: 'ch6-normals', title: 'Normals and the normal matrix', topic: 'shading',
        slides: [
          { layout: 'title', title: 'Normals and the normal matrix', topic: 'shading', body: String.raw`Where normals come from and how they must be transformed`,
            notes: 'Every lighting term except ambient needs a correct unit normal. In this explainer we compute normals for triangles and spheres, average them for smooth shading, and then see why transforming them needs a special matrix.' },
          { layout: 'example', title: 'Face normal by cross product', topic: 'shading',
            body: String.raw`<p class="small">$A=(0,1,0)$, $B=(-1,0,1)$, $C=(1,0,1)$</p><div class="step"><p>$B-A = (-1,-1,1)$, $C-A = (1,-1,1)$</p></div><div class="step"><p>$(B-A)\times(C-A) = (0, 2, 2)$</p></div><div class="step"><p>$n = (0,2,2)/2.828 = (0, 0.707, 0.707)$</p></div>`,
            notes: [
              'Take the front face of a pyramid with apex A at zero, one, zero and base corners B and C, listed counter-clockwise as seen from the front.',
              'The edge vectors are B minus A, which is minus one, minus one, one, and C minus A, which is one, minus one, one.',
              'Their cross product: the x component is minus one times one minus one times minus one, which is zero. The y component is one times one minus minus one times one, which is two. The z component is minus one times minus one minus minus one times one, which is two. So zero, two, two.',
              'Divide by root eight to get zero, zero point seven zero seven, zero point seven zero seven. It points up and forward, out of the face, as it should. Swapping B and C would point it inward.'
            ] },
          { layout: 'diagram', title: 'Vertex normals for smooth shading', topic: 'shading',
            body: svgAvg() + String.raw`<p class="small">e.g. $n_1=(0,0.707,0.707)$, $n_2=(0.707,0.707,0)$: sum $(0.707,1.414,0.707)$, length $1.732$, $n\approx(0.408, 0.816, 0.408)$</p>`,
            notes: 'For Gouraud or Phong shading, a vertex shared by several faces gets one normal: the normalized average of the face normals. Suppose a vertex is shared by two faces with normals zero, zero point seven zero seven, zero point seven zero seven and zero point seven zero seven, zero point seven zero seven, zero. The sum is zero point seven zero seven, one point four one four, zero point seven zero seven, whose length is root three. Dividing gives about zero point four zero eight, zero point eight one six, zero point four zero eight. For a sphere we can skip all this, because the exact normal at p is p.' },
          { layout: 'diagram', title: 'The problem with non-uniform scaling', topic: 'shading', body: svgNormalMat(),
            notes: 'Now transform the object. On the left, a surface runs along one, one with normal minus one, one over root two. Scale by two in x. The surface now runs along two, one. If we apply the same scaling to the normal, we get minus two, one, the red vector, and its dot product with two, one is minus four plus one, minus three. Not perpendicular. The lighting would use a wrong normal and the shading would be wrong. The green vector is the correct normal. How do we get it?' },
          { layout: 'math', title: 'Deriving the inverse transpose', topic: 'shading',
            body: String.raw`<div class="step">$$n^Tt = 0\quad\text{and}\quad t' = Mt$$</div><div class="step">$$(Nn)^T(Mt) = n^T\,(N^TM)\,t$$</div><div class="step">$$N^TM = I\ \Rightarrow\ N = (M^{-1})^T$$</div><div class="step"><p>$M=\mathrm{diag}(2,1)$: $N=\mathrm{diag}(0.5,1)$, $Nn\propto(-0.5,1)$, dot with $(2,1)$ $=0$</p></div>`,
            notes: [
              'We want dot products with tangents to stay zero.',
              'A tangent t satisfies n transpose t equals zero, and tangents transform like positions, t prime equals M t.',
              'We look for a matrix N for normals. The new dot product is N n transpose times M t, which equals n transpose times N transpose M times t.',
              'If N transpose times M is the identity, this is n transpose t, which is zero. So N is the inverse of M, transposed. M here is the upper-left three by three of the model-view matrix.',
              'Check with our example. The inverse of the scale two, one is one half, one, and transposing a diagonal matrix changes nothing. N n is proportional to minus one half, one, and its dot product with two, one is minus one plus one, zero. Perpendicular.'
            ] },
          { layout: 'bullets', title: 'When is the model-view enough?', topic: 'shading',
            body: String.raw`<ul><li>Rotation $R$: $(R^{-1})^T = R$, so $N = M$</li><li>Translation: does not affect vectors ($w = 0$)</li><li>Uniform scale: only length changes, normalize fixes it</li><li>Non-uniform scale or shear: use $(M^{-1})^T$</li><li>MV.js: <code>normalMatrix(modelView, true)</code></li></ul>`,
            notes: 'When can we skip the inverse transpose? For a rotation, the inverse is the transpose, so the inverse transpose is the rotation itself. That is why the textbook’s rotating cube simply multiplies the normal by the model-view matrix. Translations do not affect vectors, because their w is zero. A uniform scale changes only the length, and normalize fixes that. Only non-uniform scaling and shear really need the normal matrix. In MV.js, normal matrix of the model-view with the flag true returns the three by three inverse transpose, which you send with uniform matrix three f v.' }
        ] }
    ],
    audio: { title: 'Chapter 6 podcast: Lighting and Shading',
      script: [
        { speaker: 'A', text: 'Welcome to the chapter six episode, lighting and shading. This is weeks nine and ten of the course, and it is a big part of the final, so we will go carefully. I am going to explain, and you are going to stop me whenever something sounds suspicious.' },
        { speaker: 'B', text: 'Deal. Let me start with the obvious question. Until now we colored triangles directly. Why do we need a whole chapter about light?' },
        { speaker: 'A', text: 'Because a uniformly colored sphere looks like a flat disk. What makes a real ball look round is that the side facing the lamp is bright, the side facing away is dark, and there is a little shiny spot where the lamp is reflected toward you. Those gradations are what your brain reads as shape. To produce them we need three things: the light sources, the material of the surface, and the geometry, especially the normal vector at each point.' },
        { speaker: 'B', text: 'And we simulate the real physics of light?' },
        { speaker: 'A', text: 'Not really. Real light bounces between surfaces again and again. The full balance of all that bouncing is described by an integral equation called the rendering equation, and it is far too expensive to solve for interactive graphics. So we use a local model. To color one point, we look only at that point: its material, its normal, the lights, and the viewer. We ignore every other object in the scene.' },
        { speaker: 'B', text: 'Which means no shadows, right? If another object is between the point and the light, a local model would not know.' },
        { speaker: 'A', text: 'Exactly. Shadows, reflections of one object in another, and color bleeding are global effects. Ray tracing and radiosity can produce them. Ray tracing is best for shiny, mirror-like scenes, and radiosity for scenes made of perfectly diffuse surfaces. But the pipeline shades each triangle independently, which is why it is so fast, and that is only possible with a local model.' },
        { speaker: 'B', text: 'Okay. So what kinds of light sources do we have?' },
        { speaker: 'A', text: 'Four. Picture them. First, a point source: a tiny bulb at one position, sending light equally in every direction. Second, a spotlight: the same bulb, but inside a lamp shade, so the light only comes out in a cone. Third, a distant source, like the sun, so far away that all its rays arrive parallel. And fourth, ambient light, a uniform glow that is the same everywhere and comes from no particular direction.' },
        { speaker: 'B', text: 'Why not just model a real light bulb with its whole glowing surface?' },
        { speaker: 'A', text: 'Because then, for every surface point, you would have to add up the light from every point of the bulb, an integral over the source. That is what makes general light sources hard. The week nine quiz actually has a statement claiming general light sources are easy to work with because we must integrate over them. That statement is false.' },
        { speaker: 'B', text: 'Got it. What about ambient light? It sounds like a constant that has nothing to do with the lamps.' },
        { speaker: 'A', text: 'That is the trap. Ambient light is constant across space, but it is the light of the sources after many bounces. If you have a red lamp in a white room, the ambient light is reddish, and when you switch the lamp off, the ambient light disappears too. So the statement that ambient light does not depend on the color of the light sources is false. That is why in WebGL every light carries its own ambient color.' },
        { speaker: 'B', text: 'And the point source gets dimmer with distance?' },
        { speaker: 'A', text: 'Physically, as one over the distance squared, the inverse square law, because the same energy spreads over a sphere whose area grows with the square of the radius. In graphics that looks too harsh, so we use one over the quantity a plus b times d plus c times d squared. Constant, linear and quadratic coefficients. And one detail that is tested: this factor multiplies only the diffuse and specular terms, never the ambient term, because ambient light has no position.' },
        { speaker: 'B', text: 'So quadratic, diffuse, specular. And the spotlight?' },
        { speaker: 'A', text: 'A spotlight has an apex, an axis direction, and a cutoff angle theta, the half angle of the cone. Take the unit vector s from the light to the surface point. If the angle phi between s and the axis is bigger than theta, no light. Inside the cone, the intensity is multiplied by cosine of phi to the power e. A bigger e gives a tighter beam. And since cosine of phi is just the dot product of s with the axis, it is cheap.' },
        { speaker: 'B', text: 'And the distant light is written with w equals zero, I remember that from homogeneous coordinates.' },
        { speaker: 'A', text: 'Right. vec4 of one, two, three, one is a point light at that position. vec4 of one, two, three, zero is a direction, a light infinitely far away. A distant light is cheaper to compute, because the light direction is identical at every vertex. Practice exam two has a statement saying near lights are more efficient than far ones. False.' },
        { speaker: 'B', text: 'Now the main formula. The Phong model.' },
        { speaker: 'A', text: 'Picture a flat floor and a point on it. Draw four arrows starting at that point. Straight up is n, the normal. Toward the lamp, up and to the left, is l. Toward your eye is v. And the mirror image of l, up and to the right at the same angle from the normal, is r, the reflection direction. All four are unit vectors, and all four point away from the surface.' },
        { speaker: 'B', text: 'Away from the surface even for l? I always imagine light coming in.' },
        { speaker: 'A', text: 'That is the most common mistake. In the Phong model, l points from the surface toward the light. Keep that convention and every formula works. Now the model has three terms. The ambient term is k a times L a, where k a is the material ambient coefficient and L a the ambient light. No vectors at all. The diffuse term is k d times L d times the maximum of l dot n and zero.' },
        { speaker: 'B', text: 'Why l dot n?' },
        { speaker: 'A', text: 'Imagine a flashlight beam of a certain width hitting a table. Straight down, it lights a small spot. Tilt it, and the same light is smeared over a longer patch, so each bit of table gets less light. The patch grows like one over cosine theta, so the brightness goes like cosine theta, where theta is the angle between the light and the normal. For unit vectors, cosine theta is l dot n. That is Lambert’s cosine law. A rough surface then scatters this light equally in all directions, so the viewer does not appear in the diffuse term at all.' },
        { speaker: 'B', text: 'And the max with zero?' },
        { speaker: 'A', text: 'If the light is below the horizon of the surface, l dot n is negative, and negative light makes no sense. So we clamp it to zero. Then the specular term: k s times L s times the maximum of r dot v and zero, raised to the power alpha. r dot v is the cosine of the angle between the mirror direction and your eye. When you look straight along the mirror direction, it is one, full highlight. As you move away, it shrinks.' },
        { speaker: 'B', text: 'So the strength of the highlight depends on the angle between the reflected vector and the view vector. That was on two quizzes, I think.' },
        { speaker: 'A', text: 'Week nine and week ten, word for word. And alpha is the shininess. Here is a question for you. If I make alpha bigger, does the highlight get bigger or smaller?' },
        { speaker: 'B', text: 'My gut says bigger, but since r dot v is at most one, raising it to a higher power makes it smaller faster. So the highlight gets smaller.' },
        { speaker: 'A', text: 'Smaller and sharper, like polished metal, with alpha somewhere around one hundred to five hundred. Small alpha gives a broad, soft highlight. Alpha controls the size of the highlight. Now let us do a number. Ambient coefficient zero point two, diffuse zero point six, specular zero point five, all lights one. l dot n is zero point eight, r dot v is zero point nine, and alpha is ten.' },
        { speaker: 'B', text: 'Ambient is zero point two. Diffuse is zero point six times zero point eight, so zero point four eight. Specular is zero point five times zero point nine to the tenth.' },
        { speaker: 'A', text: 'Zero point nine to the tenth is about zero point three four nine. So specular is about zero point one seven four, and the total is about zero point eight five four. If I add attenuation with a denominator of three, you divide only the diffuse plus specular part by three and keep the ambient, which gives about zero point four one eight.' },
        { speaker: 'B', text: 'And with color, we do this three times?' },
        { speaker: 'A', text: 'Once for red, once for green, once for blue, multiplying light and material channel by channel. In code, the application multiplies the light color by the material color once, with the mult function, and sends the product to the shader as a uniform, called the ambient product, the diffuse product, and the specular product. A consequence: a pure red surface under a pure green light. Red times zero, green times zero, blue times zero. Black.' },
        { speaker: 'B', text: 'The week nine quiz had a yellow material and asked which primary colors dominate.' },
        { speaker: 'A', text: 'Right. Its diffuse and specular colors were one, zero point eight, zero under white light, so red and green dominate, and only a weak magenta ambient touched blue. Mostly red and green.' },
        { speaker: 'B', text: 'Then there is Blinn-Phong. What changes?' },
        { speaker: 'A', text: 'Only the specular term. Instead of computing r, take the halfway vector h, which is l plus v divided by its length. It is the direction exactly between the light and your eye. When you stand on the mirror direction, h lines up with the normal. So instead of r dot v to the alpha, we use n dot h to the beta. The angle between n and h is half the angle between r and v, so we pick a larger exponent, roughly four times alpha, to get the same highlight size. And a smaller angle between n and h means a shinier look.' },
        { speaker: 'B', text: 'So a statement saying the halfway vector is used in the diffuse term is false.' },
        { speaker: 'A', text: 'False, and practice exam two uses exactly that. Now the reflection formula. r equals two times l dot n times n, minus l. Think of it this way: project l onto the normal, step from the tip of l over to the normal, and then take the same step again to land on r. In GLSL there is a reflect function, but it expects the incoming direction, the one pointing toward the surface. So the Phong r is reflect of minus l and n.' },
        { speaker: 'B', text: 'And where do the normals come from?' },
        { speaker: 'A', text: 'For a triangle, the cross product of two edges, normalized, with counter-clockwise vertex order giving the outward direction. For a unit sphere centered at the origin, the normal at a point p is p itself. So the normal at zero, zero, one is zero, zero, one. That was on practice exam two.' },
        { speaker: 'B', text: 'That connects to the sphere made from a tetrahedron, right?' },
        { speaker: 'A', text: 'Yes. Start with a tetrahedron on the unit sphere, split each triangle into four using the midpoints of its edges, push the midpoints out onto the sphere by normalizing them, and repeat. After n levels you have four times four to the n triangles: two hundred fifty six after three levels. And since the true normal is the point itself, the triangle function can push the vertex coordinates as normals. That is the version the week ten quiz calls the true normal.' },
        { speaker: 'B', text: 'Now the shading methods. This is where I get confused.' },
        { speaker: 'A', text: 'Three methods, one question: how often do we evaluate the model? Flat shading: once per polygon, one color for the whole polygon. Cheapest. It is even exact when the polygon is flat and both the light and the viewer are far away, because then n, l and v are constant. But on a curved object it looks faceted, and the eye exaggerates the edges into bright and dark stripes called Mach bands.' },
        { speaker: 'B', text: 'And Gouraud?' },
        { speaker: 'A', text: 'Gouraud lights each vertex, using a vertex normal that is the normalized average of the normals of the faces around that vertex, and then the rasterizer blends the vertex colors across the triangle. Smooth, but it has one famous flaw. Imagine a big triangle whose highlight should be right in the middle, while all three corners are dim. Blending dim colors only gives dim colors. The highlight is gone.' },
        { speaker: 'B', text: 'Because Gouraud interpolates colors, not normals.' },
        { speaker: 'A', text: 'Exactly what practice exam two asks. Phong shading, the third method, interpolates the normals across the triangle and runs the whole lighting model at every fragment. In the middle of that big triangle, the interpolated normal lines up with the halfway vector and the highlight appears. So: most efficient, flat. Best for specular highlights, Phong shading. And Phong shading is based on interpolating normals.' },
        { speaker: 'B', text: 'So the Phong model and Phong shading are different things.' },
        { speaker: 'A', text: 'Different things. The model is the formula. Phong shading is the decision to evaluate a formula at every fragment with interpolated normals. The textbook even combines Phong shading with the Blinn-Phong formula.' },
        { speaker: 'B', text: 'How does that look in shaders?' },
        { speaker: 'A', text: 'For per-vertex lighting, the vertex shader converts the vertex to eye coordinates with the model-view matrix. In eye coordinates the camera is at the origin, so the eye vector is minus the position, and the light vector is the light position minus the position. It transforms the normal, computes the diffuse and specular factors, sets the specular term to zero when the light is behind the surface, and outputs a color. The fragment shader just copies that color. For per-fragment lighting, the vertex shader outputs the normal, light and eye vectors instead. The rasterizer interpolates them, and the fragment shader normalizes them and evaluates the model.' },
        { speaker: 'B', text: 'Why normalize again if the vertex shader already normalized?' },
        { speaker: 'A', text: 'Because interpolating unit vectors gives shorter vectors. Halfway between one, zero, zero and zero, one, zero is zero point five, zero point five, zero, which has length about zero point seven. Without normalizing, the middle of each triangle would be too dark.' },
        { speaker: 'B', text: 'Last thing. The normal matrix.' },
        { speaker: 'A', text: 'If you only rotate, you can transform normals with the model-view matrix itself. But if you scale non-uniformly, say stretch x by two, a forty five degree surface becomes flatter, and a normal stretched the same way is no longer perpendicular to it. To keep normals perpendicular, transform them with the inverse transpose of the upper-left three by three of the model-view matrix. For a pure rotation the inverse transpose is the rotation itself, which is why the model-view suffices there.' },
        { speaker: 'B', text: 'Can you give me the exam summary?' },
        { speaker: 'A', text: 'Here it is. All Phong vectors start at the surface, with l toward the light. Ambient is k a L a. Diffuse is k d L d times l dot n, independent of the viewer. Specular is k s L s times r dot v to the alpha, depends on the viewer, and alpha controls the highlight size, bigger alpha, smaller highlight. r is two l dot n n minus l. Blinn-Phong uses the halfway vector, specular term only. Attenuation is quadratic and applies to diffuse and specular. Distant lights use w equals zero and are cheaper. Flat is cheapest, Gouraud interpolates colors and can miss highlights, Phong shading interpolates normals and is best for highlights. The sphere normal at p is p, and the brightest diffuse point faces the light, wherever the viewer stands. Subdivision gives four times four to the n triangles. And in shaders: eye coordinates, the normal matrix, and renormalize.' },
        { speaker: 'B', text: 'And for the true or false pairs, judge each statement on its own before looking at the options.' },
        { speaker: 'A', text: 'Perfect advice. Good luck on the final.' }
      ] }
  };
})();
