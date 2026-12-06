/* CS4550 Computer Graphics Study Hub: Chapter 6, Lighting and Shading (lecture notes). */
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

  window.LECTURES = window.LECTURES || [];
  window.LECTURES.push({
    id: 'ch6', num: 6, title: 'Lighting and Shading', weeks: 'Weeks 9-10', exam: 'final',
    topics: ['lighting', 'shading'],
    summary: 'How light sources, materials and surface normals combine in the Phong and Blinn-Phong models, and how flat, Gouraud and Phong shading apply them to triangles in WebGL shaders.',
    objectives: [
      'After this lecture you can name the four light source types (ambient, point, spotlight, distant) and describe how each is specified in WebGL, including w = 0 for a distant light.',
      'After this lecture you can draw the four Phong vectors n, l, v, r with the correct directions and explain the ambient, diffuse and specular terms.',
      'After this lecture you can evaluate the Phong and Blinn-Phong models numerically, per color channel, with distance attenuation.',
      'After this lecture you can compute normals for planes (cross product) and spheres (gradient or parametric form) and compute r = 2(l·n)n − l, and you can explain how GLSL reflect() differs in sign.',
      'After this lecture you can compare flat, Gouraud and Phong shading: what is interpolated, where the lighting runs, cost, Mach bands and the missing-highlight problem.',
      'After this lecture you can approximate a sphere by recursive subdivision of a tetrahedron and count the triangles after n levels.',
      'After this lecture you can read and write GLSL ES 3.00 shaders for per-vertex and per-fragment lighting, including eye coordinates and the normal matrix.',
      'After this lecture you can explain why local models cannot produce shadows or inter-reflections and what ray tracing and radiosity do differently.'
    ],
    prereqs: [
      { text: 'Dot product, cross product and plane normals', link: '#/lectures/ch4/dot-cross-planes' },
      { text: 'Homogeneous coordinates (w = 1 points, w = 0 vectors)', link: '#/lectures/ch4/homogeneous' },
      { text: 'lookAt, the model-view matrix and eye (camera) coordinates', link: '#/lectures/ch5/lookat' },
      { text: 'Vertex and fragment shaders, in / out / uniform (GLSL ES 3.00)', link: '#/lectures/ch2/glsl' }
    ],
    intro: String.raw`<p>Draw a sphere with one uniform color and you get a flat disk. Nothing tells your eye that the object is round. What makes a photograph of a ball look three-dimensional is <b>shading</b>: the side facing the lamp is bright, the side turned away is dark, and a small shiny spot appears where the lamp is mirrored toward you. Your brain reads those gradations as shape.</p>
<p>This chapter teaches the computer to produce those gradations. We need three ingredients. First, a description of the <b>light sources</b>: where they are, what color they are, and how they spread light. Second, a description of the <b>material</b>: how much of each color a surface absorbs and how shiny it is. Third, the <b>geometry</b> at each point, mostly the surface normal, which tells us which way the surface faces.</p>
<p>Real light bounces around a scene forever, and simulating every bounce is far too slow for an interactive program. So we use a <b>local</b> model, the Phong reflection model and its Blinn-Phong variant, which looks only at one light, one surface point and the viewer at a time. It is a clever approximation, not physics, but it is fast enough for every frame and good enough to make plastic look like plastic and metal look like metal.</p>
<p>The second half of the chapter is about <em>where</em> we evaluate the model. Doing it once per triangle (flat shading) is cheap but faceted. Doing it at each vertex and blending colors (Gouraud shading) is smooth but can lose highlights. Doing it at every fragment with interpolated normals (Phong shading) looks best and costs the most. You will see complete WebGL 2 shaders for both the per-vertex and per-fragment versions. These ideas are heavily tested: the Week 9 and Week 10 quizzes and Practice Exam 2 contain many questions on exactly these formulas and comparisons.</p>`,
    sections: [
      { id: 'light-matter', title: 'Light and matter: what we are trying to imitate', topic: 'lighting',
        html: String.raw`<p>When light hits a surface, some of it is absorbed and the rest leaves the surface again. Which wavelengths are absorbed decides the color we see: a red apple under white light absorbs most of the green and blue and sends back mostly red. Light that leaves one surface can land on another surface, bounce again, and so on. That is why a white wall next to a red carpet looks slightly pink near the floor (color bleeding).</p>
<p>Mathematically, the steady state of all those bounces is described by an integral equation called the <b>rendering equation</b>. In principle it gives the correct brightness of every point in the scene. In practice it cannot be solved exactly for general scenes, and numerical solutions are too slow for interactive rates. Ray tracing and radiosity (see the last section) are approximations that work well for particular kinds of scenes.</p>
<h4>Three kinds of surfaces</h4>
<ul>
<li><b>Specular</b> surfaces look shiny: most reflected light leaves in a narrow range of directions around the mirror direction. A perfect mirror sends all reflected light in exactly one direction, where the angle of reflection equals the angle of incidence.</li>
<li><b>Diffuse</b> surfaces (matte paint, paper, chalk) scatter reflected light in all directions. A perfectly diffuse surface looks equally bright from every viewing direction.</li>
<li><b>Translucent</b> surfaces (glass, water) let some light pass through and come out somewhere else, bent by refraction. Some light is also reflected at the surface.</li>
</ul>
<h4>Local versus global illumination</h4>
<p>A <b>global</b> model computes how light travels between all surfaces, so it can produce shadows, reflections of one object in another, and color bleeding. A <b>local</b> model computes the color of a point using only that point's material, its normal, the light sources and the viewer. It ignores every other object. That restriction is exactly what the pipeline needs: each triangle is shaded independently, in any order, so the GPU can process millions of triangles in parallel.</p>
<div class="callout">Big picture: the whole chapter trades physical correctness for speed. The Phong model is an engineering approximation that runs once per vertex or fragment with a handful of dot products.</div>`
      },
      { id: 'light-sources', title: 'Light sources: color, ambient, point, spotlight, distant', topic: 'lighting',
        html: String.raw`<p>A completely general light source would be described by a function of position on the source, direction of emission and wavelength. To get the light arriving at a surface point we would integrate over the whole surface of the source. That integral is what makes general (area) sources hard to work with, and it is why the course uses four simple source types instead (Week 9 quiz Q10 tests exactly this: general sources are <em>not</em> easy).</p>
` + svgSources() + String.raw`
<h4>Color sources</h4>
<p>Because human vision is based on three kinds of cones, we describe a source by three numbers, a red, a green and a blue intensity, $I = (I_r, I_g, I_b)$. Every lighting formula in this chapter is evaluated three times, once per channel, and the channels never mix. When you see a single scalar formula, read it as "do this for red, then for green, then for blue".</p>
<h4>Ambient light</h4>
<p>In a well-lit room, light reaches every surface from many directions after many bounces. Instead of simulating that, we pretend there is a uniform background intensity $I_a$ that is the same at every point and comes from no particular direction. Each surface reflects a fraction of it. Ambient light keeps surfaces facing away from every light from turning pure black.</p>
<p>Important subtlety tested on the Week 9 quiz (Q7): ambient light is <b>not</b> independent of the light sources. It is light that came from the sources and bounced around. A red lamp in a white room produces a reddish ambient term, and if you switch the lamp off, the ambient term disappears too. That is why WebGL programs attach an ambient color to each light.</p>
<h4>Point sources and distance attenuation</h4>
<p>An ideal point source at $p_0$ emits equally in all directions. Physically, the same energy spreads over a sphere whose area grows with the square of the distance, so the received intensity falls like $1/d^2$ (the inverse-square law, Practice Exam 2 Q9). Pure inverse-square lighting tends to look too harsh in graphics (points close to the light are blown out, distant ones go black), so we use a softer, more flexible attenuation factor with constant, linear and quadratic coefficients:</p>
$$f(d) = \frac{1}{a + b\,d + c\,d^2}$$
<p>With $a = 0, b = 0, c = 1$ you get pure inverse-square. With $a = 1, b = c = 0$ there is no attenuation. The attenuation multiplies the <b>diffuse and specular</b> terms only; ambient light has no position, so it is not attenuated (Week 9 quiz Q11: "quadratic, diffuse, specular").</p>
<h4>Spotlights</h4>
<p>A spotlight is a point source whose light is restricted to a cone. The cone has an apex $p_s$ (the light position), an axis direction $l_s$ and a cutoff angle $\theta$. If the direction $s$ from the apex to a surface point makes an angle $\phi$ with the axis that is larger than $\theta$, the point gets no light from this source. Inside the cone, real spotlights are brightest in the center, which we model with</p>
$$\text{spot factor} = \cos^{e}\phi = (s\cdot l_s)^{e}\quad (\phi \le \theta),\qquad 0 \text{ otherwise}$$
` + svgSpot() + String.raw`
<p>The exponent $e$ controls how quickly the light falls off toward the edge of the cone: larger $e$ means a tighter, more focused beam. If $\theta = 180^\circ$ the cone covers everything and the spotlight becomes an ordinary point source. Notice how cheap this is: for unit vectors, $\cos\phi$ is a single dot product. To test "inside the cone" you compare cosines: inside means $s\cdot l_s \ge \cos\theta$.</p>
<h4>Distant (directional) sources</h4>
<p>When a source is very far away (the sun), the direction from any surface point to the source is essentially the same everywhere: the rays arrive parallel. We then describe the source by a <b>direction</b> instead of a position. Homogeneous coordinates make this elegant: a point source has position $(x, y, z, 1)$, while a distant source is the vector $(x, y, z, 0)$. In WebGL code, <code>vec4(1.0, 2.0, 3.0, 0.0)</code> is a light infinitely far away in the direction (1, 2, 3).</p>
<p>Distant sources are cheaper: the light vector $l$ is the same for every vertex, so it never has to be recomputed (Practice Exam 2 Q11 states the opposite claim, that near sources are cheaper, and that claim is false).</p>`
      },
      { id: 'phong-model', title: 'The Phong reflection model', topic: 'lighting',
        html: String.raw`<p>The Phong model computes a color at a surface point $p$ from four unit vectors. Getting their directions right is the single most important skill in this chapter:</p>
<ul>
<li>$n$: the unit <b>normal</b> at $p$, pointing out of the surface.</li>
<li>$l$: the unit vector from $p$ <b>toward the light</b>.</li>
<li>$v$: the unit vector from $p$ <b>toward the viewer</b> (the center of projection).</li>
<li>$r$: the unit vector in the direction of <b>perfect mirror reflection</b> of $l$ about $n$. It is computed from $l$ and $n$.</li>
</ul>
` + svgPhong() + String.raw`
<p>All four vectors start at the surface point and point away from it. The angle of incidence $\theta$ (between $l$ and $n$) equals the angle of reflection (between $n$ and $r$), and $l$, $n$ and $r$ lie in one plane. The angle between $r$ and $v$ is called $\phi$.</p>
<p>The model adds three independent contributions. A light source carries separate ambient, diffuse and specular colors $L_a, L_d, L_s$, and a material carries matching reflection coefficients $k_a, k_d, k_s$ (each between 0 and 1, one per color channel).</p>
<h4>1. Ambient reflection</h4>
$$I_a = k_a L_a$$
<p>No vectors are involved: ambient light comes from everywhere, so it does not depend on the normal, the light position or the viewer. On its own it produces a flat silhouette with no sense of shape.</p>
<h4>2. Diffuse reflection and Lambert's cosine law</h4>
<p>Think about sunlight on a field. At noon the field is brightest; at sunset it is dim, even though the sun itself is just as bright. The reason is geometric. A beam of light with cross-section $w$ that hits the surface head-on lights a strip of width $w$. Tilt the beam by $\theta$ from the normal and the same light is spread over width $w/\cos\theta$, so each unit of area receives only $\cos\theta$ as much light.</p>
` + svgLambert() + String.raw`
<p>A rough (Lambertian) surface scatters what it receives equally in all directions, so what the viewer sees is proportional to $\cos\theta = l\cdot n$ and does not depend on $v$ at all:</p>
$$I_d = k_d L_d \max(l\cdot n,\, 0)$$
<p>Why the max? If the light is below the surface's horizon ($\theta > 90^\circ$), $l\cdot n$ is negative. A negative amount of light makes no sense, so we clamp to zero: that side simply receives no direct light.</p>
<h4>3. Specular reflection</h4>
<p>Ambient plus diffuse gives a chalky look. Shiny objects also show <b>highlights</b>, which are blurry images of the light source. A highlight is strongest when the viewer looks along the mirror direction $r$ and fades as $v$ moves away from $r$. Phong modeled that with a power of the cosine of $\phi$:</p>
$$I_s = k_s L_s \max(r\cdot v,\, 0)^{\alpha}$$
<p>The exponent $\alpha$ is the <b>shininess</b>. Because $0 \le r\cdot v \le 1$, raising it to a large power makes it drop very quickly as $\phi$ grows, so a large $\alpha$ means a <b>small, sharp highlight</b> (metal, roughly 100 to 500) and a small $\alpha$ means a broad, soft highlight (Week 9 quiz Q6 and Practice Exam 2 Q18: $\alpha$ controls the size of the highlight). As $\alpha \to \infty$ the surface becomes a mirror. The strength of the highlight is set by the angle between $r$ and $v$ (Week 9 Q3, repeated in Week 10 Q4). The specular term depends on the viewer, unlike the diffuse term (Practice Exam 2 Q37).</p>
<p>For plastics, the highlight usually has the color of the light, not of the object: a red plastic ball under white light shows a white highlight. That is why $k_s$ is often white even when $k_d$ is colored. For metals, the highlight takes the metal's color.</p>
<h4>The complete model</h4>
$$I = k_a L_a + \frac{1}{a + b d + c d^2}\Big(k_d L_d \max(l\cdot n, 0) + k_s L_s \max(r\cdot v, 0)^{\alpha}\Big)$$
<p>Evaluate it for each color channel and each light, add the results for all lights (light is additive), and clamp the final value to $[0, 1]$. This is the form tested by Practice Exam 2 Q17: diffuse uses $l\cdot n$ with $L_d$, and specular uses $(r\cdot v)^\alpha$ with $L_s$.</p>
<h4>Color, channel by channel</h4>
<p>In code, light and material colors are vec4s and the products are taken <b>component by component</b>: ambientProduct = $L_a k_a$ means $(L_{a,r}k_{a,r},\ L_{a,g}k_{a,g},\ L_{a,b}k_{a,b})$. A channel that is zero in either the light or the material is zero in the result. A pure red surface $k_d = (1, 0, 0)$ under a pure green light $L_d = (0, 1, 0)$ reflects $(0, 0, 0)$ diffusely: it looks black. The Week 9 quiz (Q5) gives a material with yellow diffuse and specular colors $(1, 0.8, 0)$ under white light plus a weak magenta ambient: the dominant terms are diffuse and specular, so the result is mostly red and green.</p>
<div class="callout warn">Do not add the three coefficients and multiply once. Each term has its own light color and its own geometric factor: ambient has none, diffuse has $\max(l\cdot n,0)$, specular has $\max(r\cdot v,0)^\alpha$.</div>`
      },
      { id: 'blinn-phong', title: 'The modified Phong (Blinn-Phong) model', topic: 'lighting',
        html: String.raw`<p>The specular term needs $r$, which has to be recomputed at every point. Blinn suggested a cheaper quantity that behaves almost the same. Define the <b>halfway vector</b>, the unit vector exactly between the light and viewer directions:</p>
$$h = \frac{l + v}{|l + v|}$$
` + svgHalf() + String.raw`
<p>Here is the key observation. If the viewer stands exactly on the mirror direction ($v = r$), then the bisector of $l$ and $v$ is the normal itself, so $h = n$ and $n\cdot h = 1$. As the viewer moves away from the mirror direction, $h$ tilts away from $n$. So the angle $\psi$ between $n$ and $h$ measures "how far from the highlight" just like $\phi$ does. When all vectors lie in one plane, $\psi = \phi/2$. Blinn-Phong replaces $(r\cdot v)^\alpha$ with</p>
$$I_s = k_s L_s \max(n\cdot h,\, 0)^{\beta}$$
<p>Only the <b>specular</b> term changes (Week 9 Q8; Practice Exam 2 Q10 says the halfway vector is used in the diffuse term, which is false). A smaller angle $\psi$ means $n\cdot h$ is closer to 1, so the surface looks brighter and shinier at that point.</p>
<p>Because $\psi$ is smaller than $\phi$, using the same exponent gives a larger, softer highlight. To match the Phong look you choose a larger exponent $\beta$; a common rule of thumb is $\beta \approx 4\alpha$. Blinn-Phong was the built-in model of fixed-function OpenGL and it is what the textbook's WebGL shaders implement.</p>
<div class="callout">Why is it cheaper? With a distant light and a distant viewer, $l$ and $v$ are constant, so $h$ is constant for the entire scene and can be computed once. The reflection vector $r$ depends on $n$ and must be recomputed whenever the normal changes.</div>`
      },
      { id: 'computing-vectors', title: 'Computing the vectors: normals and the reflection direction', topic: 'lighting',
        html: String.raw`<h4>Normals of a plane</h4>
<p>A plane $ax + by + cz + d = 0$ has normal $(a, b, c)$. More often we have a triangle with vertices $p_0, p_1, p_2$. The two edge vectors lie in the plane, so their cross product is perpendicular to it:</p>
$$n = \frac{(p_1 - p_0)\times(p_2 - p_0)}{|(p_1 - p_0)\times(p_2 - p_0)|}$$
<p>The order matters. With vertices listed counter-clockwise as seen from outside, this order (right-hand rule) gives the outward normal. Swapping the two edges flips the normal inward, and then $l\cdot n$ has the wrong sign and the face is lit from the wrong side. As a homogeneous vector a normal has $w = 0$.</p>
<h4>Normals of curved surfaces: the sphere</h4>
<p>For a surface given implicitly by $f(x, y, z) = 0$, the normal is the <b>gradient</b> $\nabla f = (\partial f/\partial x, \partial f/\partial y, \partial f/\partial z)$. For the unit sphere $f = x^2 + y^2 + z^2 - 1$, the gradient is $(2x, 2y, 2z) = 2p$. Normalizing removes the 2, so <b>the unit normal at a point $p$ of the unit sphere centered at the origin is $p$ itself</b>. For a sphere of radius $R$, it is $p/R$. Practice Exam 2 Q25 asks for the normal at $(0, 0, 1)$ on the unit sphere: it is $(0, 0, 1)$.</p>
<p>For a parametric surface $p(u, v)$, the partial derivatives $\partial p/\partial u$ and $\partial p/\partial v$ are tangent vectors, and their cross product is a normal. With $x = \cos u\sin v$, $y = \cos u\cos v$, $z = \sin u$, the cross product works out to $(\cos u)\,p$, which again points along $p$.</p>
<p>The pipeline processes one vertex at a time, so a vertex shader cannot look at neighboring vertices to estimate a normal. That is why WebGL applications compute normals in JavaScript and send them as a per-vertex <b>attribute</b>, just like positions.</p>
<h4>The angle of reflection</h4>
<p>A mirror obeys two rules: the angle of incidence equals the angle of reflection, and $l$, $n$, $r$ are coplanar. Coplanarity lets us write $r = \alpha l + \beta n$. Equal angles means $r\cdot n = l\cdot n$, and $r$ must have unit length. Solving these two conditions gives</p>
$$r = 2(l\cdot n)\,n - l$$
` + svgReflect() + String.raw`
<p>The picture explains it without algebra. $(l\cdot n)n$ is the projection of $l$ onto the normal. Going from the tip of $l$ to that projection is the horizontal step $(l\cdot n)n - l$. A mirror image is reached by taking the same step once more, so $r = l + 2\big((l\cdot n)n - l\big) = 2(l\cdot n)n - l$. This formula is tested directly (Week 9 Q4, Practice Exam 2 Q16).</p>
<h4>GLSL reflect() and its sign convention</h4>
<p>GLSL has a built-in <code>reflect(I, N)</code> that returns $I - 2(N\cdot I)N$. The difference is the direction of the input: $I$ is the <b>incident</b> direction, pointing <em>toward</em> the surface (the way the light travels). Our $l$ points <em>away</em> from the surface toward the light, so $I = -l$:</p>
$$\texttt{reflect}(-l, n) = -l - 2\big(n\cdot(-l)\big)n = 2(l\cdot n)n - l = r$$
` + svgReflectFn() + String.raw`
<div class="callout warn">Writing <code>reflect(L, N)</code> with L pointing toward the light returns $-r$, a vector pointing into the surface. The specular dot product then has the wrong sign and the highlight vanishes. Use <code>reflect(-L, N)</code>.</div>`
      },
      { id: 'polygonal-shading', title: 'Polygonal shading: flat, Gouraud and Phong', topic: 'shading',
        html: String.raw`<p>Our models are made of flat triangles, often approximating a curved surface. We now decide how often to evaluate the lighting model. There are three classic choices.</p>
` + svgThreeShadings() + String.raw`
<h4>Flat (constant) shading</h4>
<p>Evaluate the model once per polygon and paint the whole polygon with that color. For a flat polygon $n$ is constant. If the light is distant, $l$ is constant; if the viewer is distant, $v$ is constant. When all three vectors are constant, every point really would get the same color, so flat shading is <b>exact</b> in that case. ("Distant" can also mean far away relative to the size of the polygon.) Flat shading is the most efficient of the three (Practice Exam 2 Q15).</p>
<p>When the mesh is supposed to represent a smooth surface, flat shading looks faceted, and the eye makes it worse. Our visual system exaggerates intensity steps at edges (a property called lateral inhibition): the bright side of an edge looks brighter, the dark side darker. These perceived stripes are <b>Mach bands</b>.</p>
` + svgMach() + String.raw`
<h4>Smooth (Gouraud) shading</h4>
<p>Evaluate the model at each <b>vertex</b>, producing a color per vertex, and let the rasterizer interpolate those colors across the triangle. For this to look smooth, adjacent triangles must agree on the normal at their shared vertex. Gouraud defined the vertex normal as the normalized average of the normals of all polygons sharing that vertex:</p>
$$n = \frac{n_1 + n_2 + n_3 + n_4}{|n_1 + n_2 + n_3 + n_4|}$$
` + svgAvg() + String.raw`
<p>Finding those neighbors requires a mesh data structure that records which polygons meet at each vertex; a plain list of triangles does not contain that information. The Week 10 quiz (Q5) phrases this as "smooth shading requires interpolation of normals to vertices": in other words, you must first build a normal at each vertex from the surrounding face normals, otherwise there is nothing to interpolate and the result is flat.</p>
<h4>Phong shading</h4>
<p>Instead of interpolating colors, interpolate <b>normals</b> across the polygon (Practice Exam 2 Q13), and evaluate the full lighting model at every fragment with the interpolated normal. Along an edge from vertex A to B, $n(\alpha) = (1-\alpha)n_A + \alpha n_B$, and the same idea is repeated across the interior. The interpolated vector is shorter than unit length, so it must be renormalized before use. Phong shading is the best choice for specular effects (Practice Exam 2 Q15) and costs the most, because there are many more fragments than vertices. It used to be an off-line technique; with fragment shaders it runs in real time.</p>
<div class="callout">Do not confuse the two "Phongs": the Phong <b>reflection model</b> (ambient + diffuse + specular formula) says what to compute; <b>Phong shading</b> (interpolate normals, light every fragment) says where to compute it. You can even use the Blinn-Phong model with Phong shading, which is exactly what the textbook's per-fragment shader does.</div>
<h4>The missing highlight</h4>
<p>Gouraud shading's most serious flaw: suppose a large triangle should show a highlight in its middle, but at each of its three vertices the viewer is far from the mirror direction. All three vertex colors are dim, and interpolating dim colors gives a dim interior. The highlight is never computed, because Gouraud interpolates <b>vertex colors</b> (Practice Exam 2 Q14). Phong shading evaluates the model at the interior fragments, where $n\cdot h$ really is close to 1, so the highlight appears.</p>
` + svgMissing() + String.raw`
<table class="tbl"><tr><th></th><th>Flat</th><th>Gouraud</th><th>Phong shading</th></tr>
<tr><td>Lighting evaluated</td><td>once per polygon</td><td>once per vertex</td><td>once per fragment</td></tr>
<tr><td>Interpolated</td><td>nothing</td><td>colors</td><td>normals (and L, E)</td></tr>
<tr><td>WebGL location</td><td>application or vertex shader</td><td>vertex shader</td><td>fragment shader</td></tr>
<tr><td>Cost</td><td>lowest</td><td>medium</td><td>highest</td></tr>
<tr><td>Highlights</td><td>faceted</td><td>can be missed</td><td>correct</td></tr></table>`
      },
      { id: 'sphere-subdivision', title: 'Approximating a sphere by recursive subdivision', topic: 'shading',
        html: String.raw`<p>WebGL draws only points, lines and triangles, so to test shading on a curved surface we build a triangle approximation of a sphere. Start with a regular <b>tetrahedron</b>: four equilateral triangles whose four vertices lie on the unit sphere (the textbook uses $(0, 0, -1)$, $(0, 0.942809, 0.333333)$, $(-0.816497, -0.471405, 0.333333)$ and $(0.816497, -0.471405, 0.333333)$). It is a terrible sphere, but we can refine it.</p>
<p>Split every triangle into four by connecting the midpoints of its sides (bisecting the sides keeps the triangles nearly equilateral, which the other two options, bisecting angles or using the centroid, do not). The midpoints lie <em>inside</em> the sphere, on the chords, so we push each one outward onto the sphere by <b>normalizing</b> it. Then repeat on each of the four new triangles. Unlike the Sierpinski gasket, we keep the middle triangle.</p>
` + svgSubdiv() + String.raw`
<p>Each level multiplies the number of triangles by 4. Starting from 4 faces, after $n$ levels there are</p>
$$T(n) = 4\cdot 4^{n} = 4^{\,n+1}\ \text{triangles}$$
<p>so 4, 16, 64, 256, 1024, 4096 for $n = 0$ to 5. If the triangle function pushes three vertices per triangle into the position array (no index sharing), the array holds $3\cdot 4^{n+1}$ vertices.</p>
<p>The sphere is the perfect test object because its true normal is known: <b>the normal at vertex $p$ is $p$</b> (unit sphere at the origin). The textbook's triangle function can therefore push either a flat face normal computed with a cross product (every vertex of a triangle gets the same normal, so the result looks faceted even with Gouraud or Phong shading) or the true normals <code>a, b, c</code> themselves (smooth result). The Week 10 quiz (Q3) asks which version uses the true normal: the one that pushes the vertex coordinates as normals. Even with true normals, the outline of the sphere still shows straight edges: these are <b>silhouette edges</b>, and only more triangles hide them.</p>
<p>Note that a vertex created by subdivision is shared by six triangles, while the original tetrahedron vertices are shared by only three. A general Gouraud normal (average of face normals) would need a data structure that tracks these neighbors.</p>`
      },
      { id: 'webgl-parameters', title: 'Specifying lights and materials in WebGL', topic: 'lighting',
        html: String.raw`<p>With programmable shaders, nothing about lighting is built in: we choose the parameters, send them to the shaders and write the formula ourselves. A typical setup for one light and one material:</p>
<pre class="code" data-lang="javascript">var lightPosition = vec4(1.0, 2.0, 3.0, 1.0);   // w = 1: point source at (1,2,3)
// vec4(1.0, 2.0, 3.0, 0.0) would be a distant light in direction (1,2,3)
var lightAmbient  = vec4(0.2, 0.2, 0.2, 1.0);
var lightDiffuse  = vec4(1.0, 1.0, 1.0, 1.0);
var lightSpecular = vec4(1.0, 1.0, 1.0, 1.0);

var materialAmbient   = vec4(1.0, 0.0, 1.0, 1.0);
var materialDiffuse   = vec4(1.0, 0.8, 0.0, 1.0);
var materialSpecular  = vec4(1.0, 1.0, 1.0, 1.0);
var materialShininess = 100.0;

var ambientProduct  = mult(lightAmbient,  materialAmbient);   // component-wise
var diffuseProduct  = mult(lightDiffuse,  materialDiffuse);
var specularProduct = mult(lightSpecular, materialSpecular);</pre>
<p>Notice that we never send the light colors and material colors separately. The shader only ever needs their products, so the application multiplies them once (MV.js <code>mult</code> on two vec4s is component-wise) and sends three vec4 products. This saves work in every shader invocation.</p>
<h4>Uniforms versus attributes</h4>
<ul>
<li><b>Uniform</b> (same for every vertex of a draw call): the products, the shininess, the light position, the model-view and projection matrices, the normal matrix.</li>
<li><b>Attribute</b> (different per vertex): position and normal. Normals live in their own vertex buffer, bound to <code>aNormal</code> exactly like positions.</li>
<li><b>Varying</b> (<code>out</code> in the vertex shader, <code>in</code> in the fragment shader): values the rasterizer interpolates, such as a vertex color (Gouraud) or the N, L, E vectors (per-fragment lighting). Practice Exam 2 Q24: normals, vertex colors and texture coordinates are the typical interpolated quantities.</li>
</ul>
<h4>Other parameters</h4>
<p>Attenuation adds three floats (constant, linear, quadratic). A spotlight adds a direction, a cutoff angle and an exponent. Two-sided lighting may use separate back-face material properties, needed when the viewer can see inside an open object. An <b>emissive</b> color models self-luminous objects (a visible moon or lamp): it is added to the surface color, is unaffected by the lights and does not illuminate anything else.</p>
<p>The rule of thumb from the textbook (and the Week 9 quiz Q5): material properties should match the terms of the light model. Every term in the model needs a light color and a matching material coefficient.</p>`
      },
      { id: 'implementing', title: 'Implementing the model in the vertex shader', topic: 'shading',
        html: String.raw`<p>We could evaluate lighting in JavaScript, but then every time the object rotates we would recompute all vertex colors on the CPU and resend them to the GPU, which is slow for large models. Instead we send matrices and parameters once and let the vertex shader do the work in parallel.</p>
<h4>Work in eye coordinates</h4>
<p>Lighting needs consistent positions and directions, so we pick one frame. The convenient choice is <b>eye (camera) coordinates</b>, obtained by multiplying by the model-view matrix. In that frame the camera sits at the origin, which gives three simple formulas:</p>
<ul>
<li>pos = (modelView * aPosition).xyz is the vertex position in eye coordinates.</li>
<li>$E$ = normalize(−pos): the vector from the vertex to the eye at the origin is origin minus pos.</li>
<li>$L$ = normalize(lightPos − pos) for a point light whose position is given in eye coordinates; for a distant light ($w = 0$) simply $L$ = normalize(lightPos.xyz).</li>
</ul>
<div class="callout warn">Some printed versions of this shader begin with <code>pos = -(modelView * aPosition).xyz</code> and then also write <code>E = normalize(-pos)</code>; taken literally, the two minus signs cancel and E would point away from the eye. Trust the geometry, not the listing: the eye vector must be the negative of the eye-space position.</div>
<h4>The normal matrix</h4>
<p>Normals must be transformed too. For a rotation (and translation, which does not affect vectors) the upper-left 3x3 of the model-view matrix works, and that is what the textbook's rotating cube uses. But a non-uniform scale or shear tilts surfaces in a way that does not tilt normals the same way: transforming $n$ with $M$ gives a vector that is no longer perpendicular to the transformed surface.</p>
` + svgNormalMat() + String.raw`
<p>The fix comes from requiring dot products to survive the transformation. A tangent $t$ satisfies $n\cdot t = n^T t = 0$. After transforming, $t' = Mt$, and we want a matrix $N$ with $(Nn)^T(Mt) = n^T N^T M t = 0$ for every tangent. That holds if $N^T M = I$, so</p>
$$N = (M^{-1})^T$$
<p>where $M$ is the upper-left 3x3 of the model-view matrix. When $M$ is a pure rotation, $M^{-1} = M^T$, so $N = M$: the model-view itself suffices. A uniform scale also only changes the length, which normalize() fixes. MV.js provides <code>normalMatrix(modelViewMatrix, true)</code>, which returns this 3x3 matrix, sent with <code>gl.uniformMatrix3fv</code>.</p>
<h4>The light-behind-the-surface test</h4>
<p>With Blinn-Phong, $n\cdot h$ can still be positive when $l\cdot n < 0$ (for example, light just below the horizon and viewer above). That would put a highlight on a surface that receives no light at all. The shader therefore sets the specular term to zero whenever <code>dot(L, N) &lt; 0.0</code>.</p>
<p>The complete per-vertex shaders are listed in the code section below. The fragment shader just copies the interpolated color: <code>fColor = vColor;</code>. Because the lighting is done at vertices and colors are interpolated, this is Gouraud shading, and it has the missing-highlight weakness, no matter whether the lighting ran in JavaScript or the vertex shader: the rasterizer interpolates the same vertex colors either way.</p>`
      },
      { id: 'per-fragment', title: 'Per-fragment lighting and shading the sphere', topic: 'shading',
        html: String.raw`<p>To get Phong shading we move the lighting formula into the fragment shader. The vertex shader now outputs the three vectors $N$, $L$, $E$ (in eye coordinates) instead of a color. The rasterizer interpolates them for each fragment, and the fragment shader normalizes them and evaluates the model.</p>
` + svgPipes() + String.raw`
<p>Why normalize in the fragment shader? Linear interpolation of unit vectors does not produce unit vectors: halfway between $(1, 0, 0)$ and $(0, 1, 0)$ is $(0.5, 0.5, 0)$, whose length is about 0.707. Using it unnormalized would darken the middle of every triangle. So even if the vertex shader normalizes, the fragment shader must normalize again.</p>
<h4>Four ways to shade the sphere</h4>
<p>The textbook's sphere programs combine two choices: which normal (flat face normal from a cross product, or true normal $p$) and where the lighting runs (vertex or fragment shader).</p>
<ul>
<li><b>True normals, per-vertex:</b> smooth, but highlights are interpolated and can smear or vanish on large triangles.</li>
<li><b>True normals, per-fragment:</b> the best result; the highlight is round and concentrated.</li>
<li><b>Face normals, per-vertex or per-fragment:</b> every vertex of a triangle has the same normal, so the interpolated normal is constant over each triangle and the sphere looks faceted either way. Per-fragment lighting only helps if the normals actually vary.</li>
</ul>
<p>If triangles are small on screen, per-vertex and per-fragment results look almost the same; the difference shows with large triangles and sharp highlights (high shininess).</p>
<div class="callout">Brightest diffuse point reasoning (Practice Exam 2 Q7 style): the diffuse term $k_d L_d \max(l\cdot n, 0)$ does not depend on the viewer, and it is largest when $l\cdot n = 1$, that is, when the normal points straight at the light. On a sphere the normal at $p$ points along the line from the center through $p$, so the brightest diffuse point lies on the line from the center to the light. Conversely, if you are told where the brightest diffuse point is, the light must lie on the ray from the center through that point, outside the sphere. The viewer position is a distractor; it only moves the specular highlight.</div>
` + svgBrightest()
      },
      { id: 'npr-global', title: 'Beyond Phong: toon shading and global illumination', topic: 'lighting',
        html: String.raw`<h4>Nonphotorealistic (toon) shading</h4>
<p>Shaders are not limited to realism. A cartoon look uses only a few flat colors: compute the diffuse factor $l\cdot n$ and pick one color if it is above a threshold (say 0.5) and a darker color otherwise. Because the threshold follows $l\cdot n$, the color boundary still moves with the object's shape and the light. Silhouette edges can be found where the surface turns away from the viewer: where $v\cdot n$ is close to zero, paint the fragment black to get an outline.</p>
<h4>Why local lighting is not enough</h4>
<p>Picture a row of spheres lit from one side. Physically, the first sphere blocks light from the others (shadows), and shiny spheres reflect each other. A local model shades every sphere identically and independently, because it never asks whether anything lies between a point and the light. Shadows, reflections of other objects, and light blocked or scattered by other surfaces are <b>global</b> effects.</p>
<ul>
<li><b>Ray tracing</b> follows rays from the camera through each pixel into the scene. At each hit it casts rays toward the lights to test for shadows, and follows reflected and refracted rays. It excels at highly specular (mirror-like, glassy) scenes.</li>
<li><b>Radiosity</b> uses energy balance between all surfaces, solving a large system of equations. It excels at scenes of perfectly diffuse surfaces with soft inter-reflections and color bleeding.</li>
</ul>
<p>Both are incompatible with the one-triangle-at-a-time pipeline in their pure form, which is why interactive graphics relies on the local model plus tricks: projective shadows (Chapter 5), environment maps and multipass rendering (Chapter 7).</p>`
      }
    ],
    definitions: [
      { term: 'Local illumination', def: 'Shading a point using only its own material and normal, the light sources and the viewer, ignoring all other objects. Fast and pipeline-friendly; cannot make shadows or inter-reflections.' },
      { term: 'Global illumination', def: 'Models that account for light traveling between surfaces: shadows, reflections, color bleeding. Ray tracing and radiosity are examples.' },
      { term: 'Rendering equation', def: 'An integral equation describing the balance of all light leaving every surface. Exact in principle, impossible to solve in general at interactive rates.' },
      { term: 'Specular surface', def: 'A smooth, shiny surface that reflects light in a narrow range of directions around the mirror direction.' },
      { term: 'Diffuse (Lambertian) surface', def: 'A rough surface that scatters reflected light equally in all directions, so it looks equally bright from every viewpoint. Its brightness follows Lambert’s cosine law.' },
      { term: 'Translucent surface', def: 'A surface that lets some light pass through and emerge elsewhere (refraction), such as glass or water.' },
      { term: 'Ambient light', def: 'A uniform, directionless approximation of light that has bounced around the scene many times. It depends on the colors of the light sources.' },
      { term: 'Point source', def: 'A light at one position emitting equally in all directions; its intensity falls with distance (ideally 1/d squared).' },
      { term: 'Spotlight', def: 'A point source limited to a cone with apex, axis direction and cutoff angle; inside the cone intensity usually falls off as the cosine of the angle from the axis raised to an exponent.' },
      { term: 'Distant (directional) light', def: 'A source so far away that its rays are parallel; specified by a direction with w = 0, so l is the same at every point.' },
      { term: 'Distance attenuation', def: 'The factor 1/(a + bd + cd²) multiplying the diffuse and specular terms of a positional light.' },
      { term: 'Shininess coefficient', def: 'The exponent alpha (beta in Blinn-Phong) on the specular cosine; larger values give smaller, sharper highlights.' },
      { term: 'Halfway vector', def: 'h = (l + v)/|l + v|, the unit vector halfway between the light and view directions, used by Blinn-Phong in place of r.' },
      { term: 'Flat shading', def: 'One lighting computation per polygon; every fragment of the polygon gets the same color. Exact for flat polygons with distant light and viewer.' },
      { term: 'Gouraud (smooth) shading', def: 'Lighting computed at the vertices using vertex normals (averages of face normals); the resulting colors are interpolated across the polygon.' },
      { term: 'Phong shading', def: 'Normals are interpolated across the polygon and the lighting model is evaluated at every fragment (per-fragment lighting).' },
      { term: 'Mach bands', def: 'Perceived bright and dark stripes at the edges between regions of constant intensity, caused by lateral inhibition in the eye; very visible with flat shading.' },
      { term: 'Normal matrix', def: 'The matrix (M⁻¹)ᵀ, M the upper-left 3x3 of the model-view matrix, that transforms normals so they stay perpendicular to the transformed surface.' },
      { term: 'Silhouette edge', def: 'The outline where a surface turns away from the viewer; on a polygonal sphere it stays visibly jagged even when the interior shading is smooth.' },
      { term: 'Emission', def: 'A material color added regardless of the lights, used for self-luminous objects; it does not illuminate other surfaces.' }
    ],
    math: [
      { title: 'Full Phong model (one light, one channel)', tex: String.raw`I = k_aL_a + \frac{1}{a+bd+cd^2}\left(k_dL_d\max(l\cdot n,0) + k_sL_s\max(r\cdot v,0)^{\alpha}\right)`, explain: 'k are material coefficients, L are light colors, d is the distance to the light. Ambient is not attenuated. Repeat per color channel and per light, sum, clamp to [0, 1].' },
      { title: 'Lambert diffuse term', tex: String.raw`I_d = k_dL_d\max(l\cdot n, 0) = k_dL_d\max(\cos\theta, 0)`, explain: 'Depends only on the angle theta between the unit light vector l and the unit normal n, not on the viewer. Clamped at 0 when the light is behind the surface.' },
      { title: 'Phong specular term', tex: String.raw`I_s = k_sL_s\max(r\cdot v, 0)^{\alpha}`, explain: 'Strength depends on the angle phi between the mirror direction r and the view vector v. Larger shininess alpha gives a smaller highlight.' },
      { title: 'Reflection vector', tex: String.raw`r = 2(l\cdot n)\,n - l`, explain: 'Mirror of the unit vector l about the unit normal n. In GLSL, r = reflect(-l, n), because reflect expects the incident vector pointing toward the surface.' },
      { title: 'Halfway vector and Blinn-Phong specular', tex: String.raw`h = \frac{l+v}{|l+v|},\qquad I_s = k_sL_s\max(n\cdot h, 0)^{\beta}`, explain: 'The angle psi between n and h is half of phi when the vectors are coplanar, so beta is chosen larger than alpha (about 4 times) to get a similar highlight size.' },
      { title: 'Distance attenuation', tex: String.raw`f(d) = \frac{1}{a + bd + cd^2}`, explain: 'Constant, linear and quadratic coefficients; a = b = 0, c = 1 is the physical inverse-square law. Applies to diffuse and specular only.' },
      { title: 'Spotlight factor', tex: String.raw`f_{spot} = \begin{cases}(s\cdot l_s)^{e} & s\cdot l_s \ge \cos\theta\\ 0 & \text{otherwise}\end{cases}`, explain: 's is the unit vector from the light to the surface point, l_s the spotlight axis, theta the cutoff angle, e the falloff exponent.' },
      { title: 'Plane normal from a triangle', tex: String.raw`n = \frac{(p_1-p_0)\times(p_2-p_0)}{|(p_1-p_0)\times(p_2-p_0)|}`, explain: 'With counter-clockwise vertex order seen from outside, this points outward. Reversing the order flips the normal.' },
      { title: 'Sphere normal', tex: String.raw`f(p)=p\cdot p-1,\quad \nabla f = 2p\ \Rightarrow\ n = p`, explain: 'For the unit sphere centered at the origin the unit normal at p is p itself (p/R for radius R).' },
      { title: 'Gouraud vertex normal', tex: String.raw`n = \frac{\sum_i n_i}{\left|\sum_i n_i\right|}`, explain: 'Normalized average of the normals of all faces sharing the vertex, so neighboring triangles agree at shared vertices.' },
      { title: 'Normal matrix', tex: String.raw`N = (M^{-1})^{T}`, explain: 'M is the upper-left 3x3 of the model-view matrix. For rotations N = M. Required for non-uniform scaling and shear.' },
      { title: 'Subdivided tetrahedron', tex: String.raw`T(n) = 4\cdot 4^{n} = 4^{n+1}`, explain: 'Each subdivision level splits every triangle into 4, starting from the 4 faces of the tetrahedron.' }
    ],
    examples: [
      { id: 'ex-phong-full', title: 'Evaluating the Phong model (with and without attenuation)', topic: 'lighting',
        problem: String.raw`One channel: $k_a = 0.2$, $L_a = 1$; $k_d = 0.6$, $L_d = 1$, $l\cdot n = 0.8$; $k_s = 0.5$, $L_s = 1$, $r\cdot v = 0.9$, $\alpha = 10$. (a) Find $I$ without attenuation. (b) Find $I$ when the light is at distance $d = 10$ with $a = 1$, $b = 0.1$, $c = 0.01$.`,
        steps: [
          String.raw`Ambient: $I_a = k_aL_a = 0.2\times 1 = 0.2$.`,
          String.raw`Diffuse: $I_d = k_dL_d\max(l\cdot n,0) = 0.6\times 1\times 0.8 = 0.48$.`,
          String.raw`Specular: $0.9^{10} \approx 0.3487$, so $I_s = 0.5\times 1\times 0.3487 \approx 0.1743$. Notice how the power shrinks 0.9 a lot: the highlight is already fading at $\phi \approx 26^\circ$.`,
          String.raw`(a) $I = 0.2 + 0.48 + 0.1743 \approx 0.854$.`,
          String.raw`(b) Attenuation: $a + bd + cd^2 = 1 + 1 + 1 = 3$, so $f = 1/3$. It multiplies diffuse and specular only: $I = 0.2 + (0.48 + 0.1743)/3 = 0.2 + 0.2181 \approx 0.418$.`
        ],
        answer: String.raw`(a) $I \approx 0.854$. (b) $I \approx 0.418$. The ambient 0.2 is untouched by attenuation.` },
      { id: 'ex-vectors', title: 'Computing l, v and r from points', topic: 'lighting',
        problem: String.raw`A point $p = (1, 0, 0)$ lies on the floor $y = 0$ with normal $n = (0, 1, 0)$. A point light is at $(4, 4, 0)$ and the eye is at $(1, 5, 0)$. Find $l$, $v$, $r$, check the angle law, and compute the specular term with $k_s = L_s = 1$, $\alpha = 20$. Where should the viewer stand to see the strongest highlight?`,
        steps: [
          String.raw`$l$ points from $p$ to the light: $(4,4,0) - (1,0,0) = (3, 4, 0)$, length 5, so $l = (0.6, 0.8, 0)$.`,
          String.raw`$v$ points from $p$ to the eye: $(1,5,0) - (1,0,0) = (0, 5, 0)$, so $v = (0, 1, 0)$.`,
          String.raw`$l\cdot n = 0.8$. Then $r = 2(0.8)(0,1,0) - (0.6, 0.8, 0) = (0, 1.6, 0) - (0.6, 0.8, 0) = (-0.6, 0.8, 0)$.`,
          String.raw`Check: $|r| = 1$ and $r\cdot n = 0.8 = l\cdot n$, so the angle of reflection equals the angle of incidence ($\theta \approx 36.9^\circ$). The $x$ component flipped sign, the normal component stayed: that is a mirror.`,
          String.raw`$r\cdot v = 0.8$, so $I_s = 0.8^{20} \approx 0.0115$: almost nothing. The viewer is $36.9^\circ$ away from the mirror direction and $\alpha = 20$ kills the highlight.`,
          String.raw`The strongest highlight is seen along $r$: for example from $p + 5r = (1,0,0) + (-3, 4, 0) = (-2, 4, 0)$, where $v = r$ and $r\cdot v = 1$.`
        ],
        answer: String.raw`$l = (0.6, 0.8, 0)$, $v = (0, 1, 0)$, $r = (-0.6, 0.8, 0)$, $I_s \approx 0.0115$; maximum highlight for a viewer on the ray from $p$ along $r$, e.g. at $(-2, 4, 0)$.` },
      { id: 'ex-blinn', title: 'Blinn-Phong with the halfway vector', topic: 'lighting',
        problem: String.raw`Use the same $n = (0,1,0)$, $l = (0.6, 0.8, 0)$, $v = (0, 1, 0)$. Compute $h$, the angles $\psi$ and $\phi$, and the Blinn-Phong specular factor $(n\cdot h)^\beta$ for $\beta = 20$ and $\beta = 80$. Compare with the Phong value $0.8^{20} \approx 0.0115$.`,
        steps: [
          String.raw`$l + v = (0.6, 1.8, 0)$, $|l + v| = \sqrt{0.36 + 3.24} = \sqrt{3.6} \approx 1.897$.`,
          String.raw`$h = (0.6, 1.8, 0)/1.897 \approx (0.316, 0.949, 0)$.`,
          String.raw`$n\cdot h \approx 0.949$, so $\psi = \arccos 0.949 \approx 18.4^\circ$. Since $r\cdot v = 0.8$, $\phi \approx 36.9^\circ$. Indeed $\psi = \phi/2$ because all vectors lie in the $xy$-plane.`,
          String.raw`$\beta = 20$: $0.949^{20} \approx 0.349$, about 30 times the Phong value. The same exponent gives a much broader highlight.`,
          String.raw`$\beta = 80$: $0.949^{80} \approx 0.0148$, close to the Phong 0.0115. This is the reason for the rule of thumb $\beta \approx 4\alpha$.`
        ],
        answer: String.raw`$h \approx (0.316, 0.949, 0)$, $\psi \approx 18.4^\circ = \phi/2$; $(n\cdot h)^{20} \approx 0.349$ and $(n\cdot h)^{80} \approx 0.0148$.` },
      { id: 'ex-rgb', title: 'Color channel by channel: orange plastic under white and green light', topic: 'lighting',
        problem: String.raw`Light: $L_a = (0.1, 0.1, 0.1)$, $L_d = L_s = (1, 1, 1)$. Material: $k_a = (0.6, 0.3, 0)$, $k_d = (0.8, 0.4, 0)$, $k_s = (1, 1, 1)$, $\alpha = 20$. At a point $l\cdot n = 0.5$ and $r\cdot v = 0.97$. (a) Find the RGB color. (b) Repeat under a pure green light $L_a = (0, 0.1, 0)$, $L_d = L_s = (0, 1, 0)$. (c) What diffuse color does a pure red surface $k_d = (1,0,0)$ show under that green light?`,
        steps: [
          String.raw`Products first (what the application would send): ambientProduct $= (0.06, 0.03, 0)$, diffuseProduct $= (0.8, 0.4, 0)$, specularProduct $= (1, 1, 1)$.`,
          String.raw`Geometric factors: diffuse $0.5$; specular $0.97^{20} \approx 0.544$.`,
          String.raw`(a) $R = 0.06 + 0.8(0.5) + 0.544 = 1.004$, $G = 0.03 + 0.4(0.5) + 0.544 = 0.774$, $B = 0 + 0 + 0.544 = 0.544$. Clamp: $(1.0, 0.774, 0.544)$, a pale orange because the white highlight is washing out the color.`,
          String.raw`(b) Every product with a zero light channel vanishes: ambient $(0, 0.03, 0)$, diffuse $(0, 0.2, 0)$, specular $(0, 0.544, 0)$. Sum $(0, 0.774, 0)$: the orange object looks green, because only its green reflectance is lit.`,
          String.raw`(c) Component-wise, $(1,0,0)\odot(0,1,0) = (1\cdot0,\ 0\cdot1,\ 0\cdot0) = (0, 0, 0)$: the red surface reflects no diffuse light at all and appears black (apart from any specular or ambient term with green in it).`
        ],
        answer: String.raw`(a) $(1.0, 0.774, 0.544)$ after clamping red. (b) $(0, 0.774, 0)$. (c) $(0, 0, 0)$.` },
      { id: 'ex-spot', title: 'Spotlight cutoff, falloff and attenuation', topic: 'lighting',
        problem: String.raw`A spotlight at $p_s = (0, 10, 0)$ points straight down, $l_s = (0, -1, 0)$, with cutoff $\theta = 30^\circ$ and exponent $e = 10$; attenuation $a = 1$, $b = 0$, $c = 0.01$. The floor $y = 0$ has $n = (0, 1, 0)$. Find the light factor (spot times attenuation) at $A = (2, 0, 0)$ and at $B = (8, 0, 0)$, and the diffuse term at $A$ with $k_dL_d = 1$.`,
        steps: [
          String.raw`At $A$: $s = A - p_s = (2, -10, 0)$, $|s| = \sqrt{104} \approx 10.198$, so $s \approx (0.196, -0.981, 0)$ and $s\cdot l_s \approx 0.981$, i.e. $\phi \approx 11.3^\circ$.`,
          String.raw`Inside test: $0.981 \ge \cos 30^\circ = 0.866$, so $A$ is in the cone. Spot factor $0.981^{10} \approx 0.822$.`,
          String.raw`Attenuation: $d^2 = 104$, $f = 1/(1 + 0 + 0.01\times 104) = 1/2.04 \approx 0.490$. Light factor $\approx 0.822\times 0.490 \approx 0.403$.`,
          String.raw`Diffuse at $A$: $l = -s \approx (-0.196, 0.981, 0)$, $l\cdot n \approx 0.981$, so $I_d \approx 0.403\times 0.981 \approx 0.395$.`,
          String.raw`At $B$: $s = (8, -10, 0)/\sqrt{164}$, $s\cdot l_s = 10/12.81 \approx 0.781 < 0.866$ ($\phi \approx 38.7^\circ > 30^\circ$). $B$ is outside the cone: factor 0.`
        ],
        answer: String.raw`$A$: light factor $\approx 0.403$, diffuse $\approx 0.395$. $B$: 0 (outside the cutoff). Compare cosines, not angles, to avoid an arccos.` },
      { id: 'ex-normals', title: 'Face normals by cross product and a Gouraud vertex normal', topic: 'shading',
        problem: String.raw`A square pyramid has apex $A = (0, 1, 0)$ and base corners $(\pm 1, 0, \pm 1)$. (a) Find the outward unit normal of the front face $A$, $B = (-1, 0, 1)$, $C = (1, 0, 1)$ (counter-clockwise from the front). (b) Find the Gouraud normal at the apex. (c) Find the vertex normal at a vertex shared only by faces with normals $(0, 0.707, 0.707)$ and $(0.707, 0.707, 0)$.`,
        steps: [
          String.raw`$B - A = (-1, -1, 1)$, $C - A = (1, -1, 1)$. Cross product: $\big((-1)(1) - (1)(-1),\ (1)(1) - (-1)(1),\ (-1)(-1) - (-1)(1)\big) = (0, 2, 2)$.`,
          String.raw`Normalize: $(0, 2, 2)/\sqrt 8 = (0, 0.707, 0.707)$. It points up and toward $+z$, out of the front face, as expected.`,
          String.raw`(b) By symmetry the four face normals are $(0, 1, \pm 1)/\sqrt2$ and $(\pm 1, 1, 0)/\sqrt2$. Their sum is $(0, 4/\sqrt2, 0)$; normalized, the apex normal is $(0, 1, 0)$.`,
          String.raw`(c) Sum: $(0.707, 1.414, 0.707)$, length $\sqrt{0.5 + 2 + 0.5} = \sqrt3 \approx 1.732$. Vertex normal $\approx (0.408, 0.816, 0.408)$.`,
          String.raw`Design note: averaging is right for a surface that should look smooth. For a real hard edge (a cube corner) you want separate vertices with separate face normals, otherwise the cube looks rounded.`
        ],
        answer: String.raw`(a) $(0, 0.707, 0.707)$. (b) $(0, 1, 0)$. (c) $\approx (0.408, 0.816, 0.408)$.` },
      { id: 'ex-subdiv', title: 'Counting triangles and normalizing a midpoint', topic: 'shading',
        problem: String.raw`(a) How many triangles does the subdivided tetrahedron have after 3 and after 5 levels, and how many vertices does the position array hold after 5 levels if each triangle pushes 3 vertices? (b) Normalize the midpoint of $a = (0, 0, -1)$ and $b = (0, 0.942809, 0.333333)$.`,
        steps: [
          String.raw`$T(n) = 4\cdot 4^n$: $T(3) = 4\cdot 64 = 256$, $T(5) = 4\cdot 1024 = 4096$.`,
          String.raw`Positions after 5 levels: $3\times 4096 = 12288$ vertices (each shared vertex is stored several times because no index buffer is used).`,
          String.raw`(b) Midpoint $m = (a + b)/2 = (0, 0.4714, -0.3333)$.`,
          String.raw`$|m| = \sqrt{0.2222 + 0.1111} = \sqrt{0.3333} \approx 0.577$: well inside the unit sphere.`,
          String.raw`Normalized: $m/|m| \approx (0, 0.8165, -0.5774)$, length 1. This is the new vertex, and on the unit sphere it is also its true normal.`
        ],
        answer: String.raw`(a) 256 and 4096 triangles; 12288 vertices. (b) $(0, 0.8165, -0.5774)$.` },
      { id: 'ex-normal-matrix', title: 'Why normals need the inverse transpose', topic: 'shading',
        problem: String.raw`A surface contains the direction $t = (1, 1, 0)$ and has normal $n = (-1, 1, 0)/\sqrt2$. The model-view matrix is the non-uniform scale $M = \mathrm{diag}(2, 1, 1)$. Transform the normal with $M$ and with $(M^{-1})^T$ and check which result is perpendicular to the transformed tangent.`,
        steps: [
          String.raw`Transformed tangent: $t' = Mt = (2, 1, 0)$.`,
          String.raw`Naive: $Mn \propto (-2, 1, 0)$. Dot with $t'$: $-4 + 1 = -3 \ne 0$. Not perpendicular, so the lighting would use a wrong normal.`,
          String.raw`$M^{-1} = \mathrm{diag}(0.5, 1, 1)$, which is symmetric, so $(M^{-1})^T = \mathrm{diag}(0.5, 1, 1)$. Then $Nn \propto (-0.5, 1, 0)$.`,
          String.raw`Dot with $t'$: $-1 + 1 = 0$. Perpendicular. Normalize: $(-0.447, 0.894, 0)$.`,
          String.raw`For a pure rotation $R$, $(R^{-1})^T = R$, so the model-view's 3x3 would have been fine. The inverse transpose only matters for non-uniform scale and shear.`
        ],
        answer: String.raw`$Mn$ is wrong (dot $= -3$); $(M^{-1})^Tn \propto (-0.5, 1, 0)$ is perpendicular to $t'$, giving unit normal $(-0.447, 0.894, 0)$.` }
    ],
    code: [
      { title: 'Application: light, material, products and normals', lang: 'javascript',
        code: `// Light (eye coordinates) and material
var lightPosition = vec4(1.0, 1.0, 1.0, 0.0);   // w = 0: distant light
var lightAmbient  = vec4(0.2, 0.2, 0.2, 1.0);
var lightDiffuse  = vec4(1.0, 1.0, 1.0, 1.0);
var lightSpecular = vec4(1.0, 1.0, 1.0, 1.0);
var materialAmbient  = vec4(1.0, 0.0, 1.0, 1.0);
var materialDiffuse  = vec4(1.0, 0.8, 0.0, 1.0);
var materialSpecular = vec4(1.0, 1.0, 1.0, 1.0);
var materialShininess = 80.0;

// Component-wise products, computed once on the CPU
var ambientProduct  = mult(lightAmbient,  materialAmbient);
var diffuseProduct  = mult(lightDiffuse,  materialDiffuse);
var specularProduct = mult(lightSpecular, materialSpecular);

gl.uniform4fv(gl.getUniformLocation(program, "uAmbientProduct"),  flatten(ambientProduct));
gl.uniform4fv(gl.getUniformLocation(program, "uDiffuseProduct"),  flatten(diffuseProduct));
gl.uniform4fv(gl.getUniformLocation(program, "uSpecularProduct"), flatten(specularProduct));
gl.uniform4fv(gl.getUniformLocation(program, "uLightPosition"),   flatten(lightPosition));
gl.uniform1f(gl.getUniformLocation(program, "uShininess"), materialShininess);

// Normals: one per vertex, in their own buffer, like positions
var nBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, nBuffer);
gl.bufferData(gl.ARRAY_BUFFER, flatten(normalsArray), gl.STATIC_DRAW);
var normalLoc = gl.getAttribLocation(program, "aNormal");
gl.vertexAttribPointer(normalLoc, 4, gl.FLOAT, false, 0, 0);
gl.enableVertexAttribArray(normalLoc);

// Every frame: model-view, projection and the normal matrix
modelViewMatrix = lookAt(eye, at, up);
nMatrix = normalMatrix(modelViewMatrix, true);      // 3x3 inverse transpose
gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(modelViewMatrix));
gl.uniformMatrix4fv(projectionMatrixLoc, false, flatten(projectionMatrix));
gl.uniformMatrix3fv(normalMatrixLoc, false, flatten(nMatrix));`,
        explain: 'The light colors and material coefficients are multiplied component by component once, so the shader receives only three product vectors. The light position is a vec4: w = 0 makes it a directional light. Normals are per-vertex data, so they go into a vertex buffer bound to the aNormal attribute. Each frame the model-view matrix and its normal matrix (the 3x3 inverse transpose from MV.js normalMatrix with the second argument true) are sent as uniforms.' },
      { title: 'Per-vertex (Gouraud) lighting: vertex and fragment shader', lang: 'glsl',
        code: `#version 300 es
// ---------- vertex shader ----------
in vec4 aPosition;
in vec4 aNormal;
out vec4 vColor;
uniform mat4 uModelViewMatrix, uProjectionMatrix;
uniform mat3 uNormalMatrix;
uniform vec4 uLightPosition;             // eye coordinates
uniform vec4 uAmbientProduct, uDiffuseProduct, uSpecularProduct;
uniform float uShininess;

void main() {
    vec3 pos = (uModelViewMatrix * aPosition).xyz;       // vertex in eye coords
    vec3 L = (uLightPosition.w == 0.0)
           ? normalize(uLightPosition.xyz)               // distant light
           : normalize(uLightPosition.xyz - pos);        // point light
    vec3 E = normalize(-pos);                            // toward the eye at the origin
    vec3 H = normalize(L + E);                           // halfway vector
    vec3 N = normalize(uNormalMatrix * aNormal.xyz);

    vec4 ambient  = uAmbientProduct;
    float Kd = max(dot(L, N), 0.0);
    vec4 diffuse  = Kd * uDiffuseProduct;
    float Ks = pow(max(dot(N, H), 0.0), uShininess);
    vec4 specular = Ks * uSpecularProduct;
    if (dot(L, N) < 0.0) specular = vec4(0.0, 0.0, 0.0, 1.0);

    vColor = ambient + diffuse + specular;
    vColor.a = 1.0;
    gl_Position = uProjectionMatrix * uModelViewMatrix * aPosition;
}

#version 300 es
// ---------- fragment shader ----------
precision mediump float;
in vec4 vColor;
out vec4 fColor;
void main() { fColor = vColor; }`,
        explain: 'pos is the vertex in eye coordinates, where the camera is at the origin, so the eye vector is -pos. L depends on whether the light is directional (w = 0) or positional. H is the Blinn-Phong halfway vector. The normal is transformed with the normal matrix and renormalized. Kd = max(dot(L, N), 0) is Lambert’s law; Ks = (N·H)^shininess is the Blinn-Phong highlight, removed when the light is behind the surface. The sum of the three product-weighted terms is the vertex color; alpha is forced to 1. The rasterizer interpolates vColor and the fragment shader only copies it, which is exactly Gouraud shading. (The two shaders are separate source strings; they are shown together here.)' },
      { title: 'Per-fragment (Phong shading) lighting: vertex and fragment shader', lang: 'glsl',
        code: `#version 300 es
// ---------- vertex shader ----------
in vec4 aPosition;
in vec4 aNormal;
out vec3 vN, vL, vE;
uniform mat4 uModelViewMatrix, uProjectionMatrix;
uniform mat3 uNormalMatrix;
uniform vec4 uLightPosition;

void main() {
    vec3 pos = (uModelViewMatrix * aPosition).xyz;
    vL = (uLightPosition.w == 0.0) ? uLightPosition.xyz : uLightPosition.xyz - pos;
    vE = -pos;
    vN = uNormalMatrix * aNormal.xyz;
    gl_Position = uProjectionMatrix * uModelViewMatrix * aPosition;
}

#version 300 es
// ---------- fragment shader ----------
precision mediump float;
in vec3 vN, vL, vE;
out vec4 fColor;
uniform vec4 uAmbientProduct, uDiffuseProduct, uSpecularProduct;
uniform float uShininess;

void main() {
    vec3 N = normalize(vN);          // interpolated vectors are not unit length
    vec3 L = normalize(vL);
    vec3 E = normalize(vE);
    vec3 H = normalize(L + E);
    vec4 ambient  = uAmbientProduct;
    vec4 diffuse  = max(dot(L, N), 0.0) * uDiffuseProduct;
    vec4 specular = pow(max(dot(N, H), 0.0), uShininess) * uSpecularProduct;
    if (dot(L, N) < 0.0) specular = vec4(0.0, 0.0, 0.0, 1.0);
    fColor = ambient + diffuse + specular;
    fColor.a = 1.0;
}`,
        explain: 'The vertex shader no longer computes a color. It outputs the normal, light and eye vectors in eye coordinates as out variables; the rasterizer interpolates them for every fragment. The fragment shader renormalizes them (interpolation shortens unit vectors), forms the halfway vector and evaluates the same Blinn-Phong model for each fragment. Because the model runs at every fragment with a smoothly varying normal, highlights inside large triangles are found. The fragment shader needs a precision statement; the vertex shader defaults to highp.' },
      { title: 'Sphere by recursive subdivision with true normals', lang: 'javascript',
        code: `var va = vec4(0.0, 0.0, -1.0, 1);
var vb = vec4(0.0, 0.942809, 0.333333, 1);
var vc = vec4(-0.816497, -0.471405, 0.333333, 1);
var vd = vec4(0.816497, -0.471405, 0.333333, 1);

function triangle(a, b, c) {
    // true sphere normals: the point itself, as a vector (w = 0)
    normalsArray.push(vec4(a[0], a[1], a[2], 0.0));
    normalsArray.push(vec4(b[0], b[1], b[2], 0.0));
    normalsArray.push(vec4(c[0], c[1], c[2], 0.0));
    positionsArray.push(a);
    positionsArray.push(b);
    positionsArray.push(c);
}

function divideTriangle(a, b, c, count) {
    if (count > 0) {
        var ab = normalize(mix(a, b, 0.5), true);   // true: ignore w
        var ac = normalize(mix(a, c, 0.5), true);
        var bc = normalize(mix(b, c, 0.5), true);
        divideTriangle(a, ab, ac, count - 1);
        divideTriangle(ab, b, bc, count - 1);
        divideTriangle(bc, c, ac, count - 1);
        divideTriangle(ab, bc, ac, count - 1);   // keep the middle one
    } else {
        triangle(a, b, c);
    }
}

function tetrahedron(a, b, c, d, n) {
    divideTriangle(a, b, c, n);
    divideTriangle(d, c, b, n);
    divideTriangle(a, d, b, n);
    divideTriangle(a, c, d, n);
}

tetrahedron(va, vb, vc, vd, numTimesToSubdivide);   // 4 * 4^n triangles`,
        explain: 'mix(a, b, 0.5) is the midpoint of a chord, which lies inside the sphere; normalize(..., true) normalizes only x, y, z and keeps w = 1, pushing the point onto the unit sphere. Each call of divideTriangle with count > 0 makes four recursive calls, so after n levels each original face has become 4^n triangles. In triangle(), the normal pushed for each vertex is the vertex position itself with w = 0, which is the exact sphere normal. Replacing those three pushes with one cross-product face normal pushed three times gives the faceted, flat-normal version.' },
      { title: 'Toon (cartoon) shading in a fragment shader', lang: 'glsl',
        code: `#version 300 es
precision mediump float;
in vec3 vN, vL, vE;
out vec4 fColor;
void main() {
    vec3 N = normalize(vN), L = normalize(vL), E = normalize(vE);
    vec4 light = vec4(1.0, 1.0, 0.0, 1.0);    // yellow
    vec4 dark  = vec4(1.0, 0.0, 0.0, 1.0);    // red
    fColor = (dot(L, N) > 0.5) ? light : dark;
    if (abs(dot(E, N)) < 0.15) fColor = vec4(0.0, 0.0, 0.0, 1.0);  // outline
}`,
        explain: 'Instead of a smooth gradient, the diffuse factor dot(L, N) is thresholded into two flat colors, which still follow the shape and the light. Fragments where the surface is nearly edge-on to the viewer (E nearly perpendicular to N) are painted black, approximating silhouette outlines.' }
    ],
    mistakes: [
      { wrong: 'l points from the light to the surface.', right: 'In the Phong model every vector starts at the surface point: l points toward the light, v toward the viewer, n out of the surface, r along the mirror direction. Only GLSL reflect() expects the opposite (incident) direction, so call reflect(-l, n).' },
      { wrong: 'Diffuse brightness changes when the viewer moves.', right: 'The diffuse term k_d L_d max(l·n, 0) contains no v. Only the specular term depends on the viewer.' },
      { wrong: 'A larger shininess exponent makes a larger highlight.', right: 'Since r·v is at most 1, a larger exponent makes the factor fall off faster: the highlight becomes smaller and sharper.' },
      { wrong: 'Blinn-Phong uses the halfway vector in the diffuse term.', right: 'Blinn-Phong changes only the specular term, replacing (r·v)^alpha with (n·h)^beta. The diffuse term is still Lambert’s l·n.' },
      { wrong: 'Gouraud shading interpolates normals.', right: 'Gouraud lights the vertices and interpolates colors. Phong shading interpolates normals and lights every fragment. Gouraud does need vertex normals (averaged face normals) as input.' },
      { wrong: 'Ambient light is independent of the light sources.', right: 'Ambient light is the bounced light of the sources; a red source gives a reddish ambient term, and turning the source off removes it. That is why each light has its own ambient color.' },
      { wrong: 'Attenuation 1/(a + bd + cd²) multiplies the whole color, ambient included.', right: 'It multiplies diffuse and specular only. Ambient light has no position, so distance is meaningless for it.' },
      { wrong: 'Transform normals with the model-view matrix in every case.', right: 'That works for rotations and translations (and uniform scale after renormalizing). With non-uniform scale or shear use the normal matrix, the inverse transpose of the upper-left 3x3.' },
      { wrong: 'Normalizing N in the vertex shader is enough for per-fragment lighting.', right: 'Interpolated unit vectors are shorter than 1. Normalize again in the fragment shader.' },
      { wrong: 'A distant light is cheaper to render only if it is dimmer.', right: 'A distant light is cheaper because its direction l is the same at every point, so it never needs to be recomputed; brightness has nothing to do with it.' }
    ],
    exam: [
      { point: 'The strength of the Phong specular highlight is set by the angle between the reflected light vector r and the view vector v.', source: 'Week 9 Quiz Q3; Week 10 Quiz Q4' },
      { point: 'Reflection direction: r = 2(l·n)n − l (unit l and n). Watch for distractors that swap l and n.', source: 'Week 9 Quiz Q4; Practice Exam 2 Q16' },
      { point: 'Final color comes from component-wise products of light colors and material coefficients; a channel that is zero in the material or the light is (nearly) absent from that term.', source: 'Week 9 Quiz Q5' },
      { point: 'The shininess exponent alpha controls the size of the highlight (larger alpha, smaller highlight).', source: 'Week 9 Quiz Q6; Practice Exam 2 Q18' },
      { point: 'A spotlight is a point source restricted to a cone; ambient light does depend on the color of the light sources.', source: 'Week 9 Quiz Q7' },
      { point: 'Blinn-Phong differs from Phong only in the specular term; a smaller angle between n and h means a shinier-looking point. Using h in the diffuse term is a false statement.', source: 'Week 9 Quiz Q8; Practice Exam 2 Q10' },
      { point: 'General (area) light sources are hard, not easy, because their light must be integrated over the whole source surface. The Phong reflection model is also called the Phong lighting or illumination model.', source: 'Week 9 Quiz Q10' },
      { point: 'The distance term is quadratic, 1/(a + bd + cd²), applied to the diffuse and specular terms; physical point-source intensity falls with the inverse square of distance.', source: 'Week 9 Quiz Q11; Practice Exam 2 Q9' },
      { point: 'On a unit sphere centered at the origin the true normal at p is p, e.g. (0, 0, 1) at (0, 0, 1); the subdivision triangle function that pushes the vertex coordinates as normals uses the true normals.', source: 'Week 10 Quiz Q3; Practice Exam 2 Q25' },
      { point: 'Flat shading computes once per triangle, Phong shading once per fragment; smooth shading needs normals at the vertices built from the surrounding faces.', source: 'Week 10 Quiz Q5' },
      { point: 'Phong shading interpolates normal vectors; Gouraud loses highlights inside large polygons because it interpolates vertex colors.', source: 'Practice Exam 2 Q13, Q14' },
      { point: 'Flat shading is the most efficient; Phong shading is best for specular effects.', source: 'Practice Exam 2 Q15' },
      { point: 'The correct pair is I_d = k_d L_d max(l·n, 0) and I_s = k_s L_s max((r·v)^alpha, 0); the specular term depends on the viewer position.', source: 'Practice Exam 2 Q17, Q37' },
      { point: 'The brightest diffuse point on a sphere is where n is parallel to l, so the light lies on the ray from the center through that point, outside the sphere; the viewer position does not matter for diffuse.', source: 'Practice Exam 2 Q7' },
      { point: 'Distant light sources are cheaper than near ones because l is constant; normals, vertex colors and texture coordinates are typical interpolated per-vertex values.', source: 'Practice Exam 2 Q11, Q24' }
    ],
    practice: [
      { q: String.raw`The following two statements are ___ and ___, respectively.<br>(I) In Gouraud shading, the lighting model is evaluated once for every fragment.<br>(II) Setting the fourth component of the light position to 0 turns a point source into a distant (directional) source.`,
        opts: ['True, True', 'False, True', 'True, False', 'False, False'], a: 1, topic: 'shading',
        solution: String.raw`(I) is false: Gouraud evaluates the model at the vertices and the rasterizer interpolates the resulting colors. Per-fragment evaluation is Phong shading. (II) is true: with $w = 0$ the vec4 is a direction, not a position, so the rays are parallel and $l$ is the same everywhere. "True, True" is tempting if you confuse Gouraud with Phong shading.` },
      { q: String.raw`For one color channel: $k_a = 0.1$, $L_a = 1$; $k_d = 0.7$, $L_d = 1$, $l\cdot n = 0.6$; $k_s = 0.4$, $L_s = 1$, $r\cdot v = 0.8$, $\alpha = 3$. No attenuation. What is the Phong intensity $I$?`,
        opts: ['0.52', '0.62', '0.84', '0.72', '1.22'], a: 3, topic: 'lighting',
        solution: String.raw`$I = 0.1 + 0.7(0.6) + 0.4(0.8^3) = 0.1 + 0.42 + 0.4(0.512) = 0.1 + 0.42 + 0.2048 \approx 0.72$. 0.52 forgets the specular term; 0.84 uses $0.4\times0.8$ without the exponent ($0.1+0.42+0.32$); 1.22 adds the coefficients $0.1 + 0.7 + 0.4$ without any geometry.` },
      { q: String.raw`A sphere of radius 3 is centered at the origin, with the $y$-axis pointing up. A single point light has an unknown location, and a viewer sits at $(0, 0, 10)$. The brightest <b>diffuse</b> point on the sphere is observed at $(3, 0, 0)$. Where can the light be?`,
        opts: ['$(0, 0, z)$ with $z > 3$', '$(0, y, 0)$ with $y > 3$', '$(x, 0, 0)$ with $x > 3$', '$(x, 0, 0)$ with $0 < x < 3$', 'Anywhere on the line from the viewer to $(3, 0, 0)$'], a: 2, topic: 'lighting',
        solution: String.raw`The diffuse term peaks where $l\cdot n = 1$, i.e. where the normal points straight at the light. The normal at $(3,0,0)$ is $(1,0,0)$, so the light lies on the positive $x$-axis, outside the sphere: $(x,0,0)$ with $x > 3$. Choosing $(0,0,z)$ uses the viewer's direction, but diffuse reflection does not depend on the viewer; $0 < x < 3$ would put the light inside the sphere.` },
      { q: String.raw`Which pair is correct? The technique that can show a highlight strictly inside a large triangle whose vertices are all far from the highlight, and the technique that needs only one lighting evaluation per triangle.`,
        opts: ['Gouraud shading; Phong shading', 'Phong shading; flat shading', 'Flat shading; Gouraud shading', 'Phong shading; Gouraud shading'], a: 1, topic: 'shading',
        solution: String.raw`Phong shading evaluates the model at every fragment with an interpolated normal, so an interior highlight is found. Flat shading uses one evaluation per triangle. Gouraud evaluates three times per triangle (once per vertex) and interpolates colors, so it cannot create an interior highlight that none of the vertices has.` },
      { q: String.raw`In the per-fragment lighting shaders, which quantities does the rasterizer interpolate and hand to the fragment shader?`,
        opts: ['The final lit vertex colors', 'The ambient, diffuse and specular products', 'The normal, light and eye vectors', 'The shininess exponent and the light position'], a: 2, topic: 'shading',
        solution: String.raw`The vertex shader outputs N, L and E; the rasterizer interpolates them and the fragment shader normalizes them and runs the model. Interpolating lit colors is Gouraud shading. The products, the shininess and the light position are uniforms: they are the same for every vertex, so there is nothing to interpolate.` },
      { q: String.raw`In GLSL, <code>l</code> is the unit vector from the surface point toward the light and <code>n</code> is the unit normal. Which expression equals the Phong reflection vector $r = 2(l\cdot n)n - l$?`,
        opts: ['<code>reflect(l, n)</code>', '<code>reflect(n, l)</code>', '<code>-reflect(n, -l)</code>', '<code>reflect(-l, n)</code>'], a: 3, topic: 'lighting',
        solution: String.raw`reflect(I, N) returns $I - 2(N\cdot I)N$ and expects I pointing toward the surface. With $I = -l$: $-l + 2(n\cdot l)n = r$. reflect(l, n) gives $l - 2(n\cdot l)n = -r$, which points into the surface. The other two reflect the normal about the light direction, which is meaningless here.` },
      { q: String.raw`At a surface point $n = (0, 1, 0)$, $l = (0.6, 0.8, 0)$ and $v = (-0.6, 0.8, 0)$. What is the halfway vector $h$, and what does it say about the Blinn-Phong highlight here?`,
        opts: [String.raw`$h = (0, 1, 0)$; $n\cdot h = 1$, so the specular factor is at its maximum`, String.raw`$h = (0, 1.6, 0)$; the specular factor exceeds 1`, String.raw`$h = (0.6, 0, 0)$; there is no highlight`, String.raw`$h = (0, 0.8, 0)$; the factor is $0.8^\beta$`], a: 0, topic: 'lighting',
        solution: String.raw`$l + v = (0, 1.6, 0)$, which normalizes to $(0, 1, 0)$. Since $h = n$, $(n\cdot h)^\beta = 1$ for any $\beta$: the viewer is exactly on the mirror direction (indeed $r = 2(0.8)n - l = (-0.6, 0.8, 0) = v$). Forgetting to normalize gives $(0, 1.6, 0)$, which is not a unit vector.` },
      { q: String.raw`For which model-view matrix is it safe to transform normals with the upper-left 3x3 of the model-view matrix itself (followed by normalize), instead of the inverse transpose?`,
        opts: ['A non-uniform scale by (2, 1, 1)', 'A shear in x', 'A rotation, a translation and a uniform scale by 3', 'Any affine transformation, because normals are vectors'], a: 2, topic: 'shading',
        solution: String.raw`For a rotation $R$, $(R^{-1})^T = R$; translation does not affect vectors ($w = 0$); a uniform scale only changes length, which normalize() removes. A non-uniform scale or a shear tilts the surface differently from the normal, so the normal must be transformed by $(M^{-1})^T$. "Any affine transformation" is the classic trap.` },
      { q: String.raw`The following two statements are ___ and ___, respectively.<br>(I) In the textbook's Phong model with attenuation, the ambient term is also divided by $a + bd + cd^2$.<br>(II) Increasing the shininess exponent makes the specular highlight larger.`,
        opts: ['True, False', 'False, True', 'True, True', 'False, False'], a: 3, topic: 'lighting',
        solution: String.raw`(I) is false: attenuation multiplies the diffuse and specular terms only; ambient light has no source position. (II) is false: a larger exponent makes $(r\cdot v)^\alpha$ fall off faster, so the highlight is smaller and sharper.` },
      { q: String.raw`A sphere is approximated by recursively subdividing a tetrahedron 4 times. The triangle function pushes 3 vertices per triangle into positionsArray. How many vertices does positionsArray hold?`,
        opts: ['768', '1024', '3072', '12288'], a: 2, topic: 'shading',
        solution: String.raw`Triangles: $4\cdot 4^4 = 1024$. Vertices: $3\times 1024 = 3072$. 1024 is the triangle count, 768 is $3\times 256$ (three levels), and 12288 is the count for five levels.` },
      { q: String.raw`A material has diffuse color $k_d = (0.9, 0.9, 0.1)$ and the light's diffuse color is $L_d = (0.2, 0.2, 1.0)$. With $l\cdot n = 1$, what is the diffuse contribution?`,
        opts: ['$(1.1, 1.1, 1.1)$', '$(0.18, 0.18, 0.10)$', '$(0.9, 0.9, 1.0)$', '$(0.2, 0.2, 0.1)$'], a: 1, topic: 'lighting',
        solution: String.raw`Multiply component by component: $(0.9\cdot0.2,\ 0.9\cdot0.2,\ 0.1\cdot1.0) = (0.18, 0.18, 0.10)$. A yellowish surface under a bluish light looks dim and grayish. Adding the colors gives $(1.1, 1.1, 1.1)$, and taking the maximum per channel gives $(0.9, 0.9, 1.0)$: neither is how reflection works.` },
      { q: String.raw`A point light uses attenuation $a = 0.5$, $b = 0.25$, $c = 0.0625$. A surface point at distance $d = 4$ has $k_dL_d = 1$ and $l\cdot n = 0.6$. What is the attenuated diffuse term?`,
        opts: ['0.6', '0.15', '0.0375', '0.24'], a: 3, topic: 'lighting',
        solution: String.raw`$a + bd + cd^2 = 0.5 + 1 + 0.0625\cdot16 = 0.5 + 1 + 1 = 2.5$, so $f = 0.4$ and $I_d = 0.4\times 0.6 = 0.24$. 0.6 ignores attenuation; 0.15 divides by $d = 4$ only; 0.0375 divides by $d^2 = 16$ only.` }
    ],
    takeaways: [
      'Local lighting shades each point from its material, its normal, the lights and the viewer only; global effects (shadows, inter-reflections) need ray tracing or radiosity.',
      'Four sources: ambient (uniform, but tied to the lights), point (1/(a+bd+cd²) attenuation on diffuse and specular), spotlight (cone, cutoff, cos^e falloff) and distant (w = 0, constant l, cheaper).',
      'Phong: I = k_aL_a + k_dL_d max(l·n,0) + k_sL_s max(r·v,0)^alpha, per channel, with component-wise light times material products.',
      'All Phong vectors start at the surface: l to the light, v to the viewer, n outward, r = 2(l·n)n − l; GLSL reflect needs −l.',
      'Blinn-Phong swaps r·v for n·h with h = (l+v)/|l+v|, only in the specular term; psi = phi/2, so use a larger exponent.',
      'Flat: once per polygon, cheapest, exact for flat faces with distant light and viewer, shows Mach bands. Gouraud: per vertex, interpolates colors, can miss highlights. Phong shading: interpolates normals, per fragment, best highlights.',
      'Sphere by subdivision: 4·4^n triangles, normalize midpoints; the true normal at p is p.',
      'In shaders: work in eye coordinates (E = −pos, L = lightPos − pos), transform normals with the normal matrix (M⁻¹)ᵀ, zero the specular term when dot(L, N) < 0, renormalize interpolated vectors in the fragment shader.'
    ],
    refs: [
      { label: 'Textbook §6.1-6.2, Light and matter; light sources' },
      { label: 'Textbook §6.3, The Phong lighting model and the modified Phong model' },
      { label: 'Textbook §6.4, Computation of vectors' },
      { label: 'Textbook §6.5, Polygonal shading (flat, Gouraud, Phong; Mach bands)' },
      { label: 'Textbook §6.6, Approximation of a sphere by recursive subdivision' },
      { label: 'Textbook §6.7-6.10, Lighting parameters, implementation, sphere shading, per-fragment lighting' },
      { label: 'Textbook §6.11-6.12, Nonphotorealistic shading; global illumination' },
      { label: 'Week 9 quiz' }, { label: 'Week 10 quiz' }, { label: 'Practice Exam 2' }
    ]
  });
})();
