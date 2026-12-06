/* Graphics Lab demo: Cartesian vs homogeneous coordinates (Chapter 4).
   Points carry w = 1, vectors carry w = 0, so a translation matrix moves points but leaves vectors alone. */
(function () {
  'use strict';
  const L = window.LabCore, m4 = L.m4, fmt = L.ui.fmt;

  // ---------------------------------------------------------------- tiny 2D renderer (flat colored triangles)
  const VS = `#version 300 es
in vec2 aPos;
uniform mat4 uMVP;
void main() { gl_Position = uMVP * vec4(aPos, 0.0, 1.0); }`;
  const FS = `#version 300 es
precision mediump float;
uniform vec4 uColor;
out vec4 outColor;
void main() { outColor = uColor; }`;

  const COL = { grid: [0.22, 0.25, 0.34, 1], axisX: [0.86, 0.24, 0.24, 1], axisY: [0.2, 0.7, 0.35, 1], P: [0.98, 0.6, 0.15, 1], Q: [0.75, 0.45, 0.98, 1],
    v: [0.3, 0.6, 1, 1], ghost: [0.98, 0.6, 0.15, 0.45], diff: [0.75, 0.45, 0.98, 0.9], sum: [0.95, 0.85, 0.3, 1], div: [0.2, 0.85, 0.85, 1], faint: [0.3, 0.6, 1, 0.35] };
  const css = (c) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},1)`;

  // Thick segment as two triangles (WebGL lines are 1 px wide).
  function seg(out, a, b, w) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * w / 2, ny = (dx / l) * w / 2;
    out.push(a[0] + nx, a[1] + ny, a[0] - nx, a[1] - ny, b[0] - nx, b[1] - ny, a[0] + nx, a[1] + ny, b[0] - nx, b[1] - ny, b[0] + nx, b[1] + ny);
  }
  function dashed(out, a, b, w, dash) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(1, Math.floor(l / dash));
    for (let i = 0; i < n; i += 2) { const t0 = i / n, t1 = Math.min(1, (i + 1) / n); seg(out, [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1], w); }
  }
  function arrow(out, a, b, w, head) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1e-6) return;
    const ux = dx / l, uy = dy / l, h = Math.min(head, l * 0.5); const base = [b[0] - ux * h, b[1] - uy * h];
    seg(out, a, base, w);
    out.push(b[0], b[1], base[0] - uy * h * 0.5, base[1] + ux * h * 0.5, base[0] + uy * h * 0.5, base[1] - ux * h * 0.5);
  }
  function disc(out, c, r, n = 20) { for (let i = 0; i < n; i++) { const a0 = (i / n) * 2 * Math.PI, a1 = ((i + 1) / n) * 2 * Math.PI; out.push(c[0], c[1], c[0] + r * Math.cos(a0), c[1] + r * Math.sin(a0), c[0] + r * Math.cos(a1), c[1] + r * Math.sin(a1)); } }
  function ring(out, c, r, w, n = 24) { for (let i = 0; i < n; i++) { const a0 = (i / n) * 2 * Math.PI, a1 = ((i + 1) / n) * 2 * Math.PI; seg(out, [c[0] + r * Math.cos(a0), c[1] + r * Math.sin(a0)], [c[0] + r * Math.cos(a1), c[1] + r * Math.sin(a1)], w); } }

  // Column vector (as rows) for ui.matrix.
  const col = (arr) => arr.map((x) => [x]);

  L.register({
    id: 'coords',
    title: 'Points, vectors and homogeneous coordinates',
    chapter: 4,
    topics: ['geometry', 'transforms'],
    supplemental: false,
    summary: 'Drag a point and a vector, translate them, and see why points get w = 1 and vectors get w = 0.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>The plane shows a point <b>P</b> (orange), a second point <b>Q</b> (purple) and a vector <b>v</b> (blue, drawn from the origin). Drag any of the three handles. The panel lists their <em>homogeneous</em> representations: the same numbers with one extra coordinate <em>w</em>. The faded orange ring is where the translation slider sends P. The blue arrow does not move, because a vector has no position.</p>
<h2>The math</h2>
<p>In a frame with origin $P_0$ and basis $v_1, v_2, v_3$, a vector is $w = \alpha_1 v_1 + \alpha_2 v_2 + \alpha_3 v_3$ and a point is $P = P_0 + \beta_1 v_1 + \beta_2 v_2 + \beta_3 v_3$. Homogeneous coordinates write both as 4-tuples: a vector is $[\alpha_1\ \alpha_2\ \alpha_3\ 0]^T$ and a point is $[\beta_1\ \beta_2\ \beta_3\ 1]^T$. (In 2D you use 3-tuples $[x\ y\ w]^T$.)</p>
<p>A translation is a matrix whose last column holds the displacement:
$$T(d)=\begin{bmatrix}1&0&0&d_x\\0&1&0&d_y\\0&0&1&d_z\\0&0&0&1\end{bmatrix},\qquad T\begin{bmatrix}x\\y\\z\\1\end{bmatrix}=\begin{bmatrix}x+d_x\\y+d_y\\z+d_z\\1\end{bmatrix},\qquad T\begin{bmatrix}x\\y\\z\\0\end{bmatrix}=\begin{bmatrix}x\\y\\z\\0\end{bmatrix}.$$
The displacement is multiplied by $w$, so it only affects points.</p>
<p>The <em>w</em> column also tells you what an expression is: point $-$ point has $w = 1-1 = 0$ (a vector), point $+$ vector has $w = 1+0 = 1$ (a point), and point $+$ point has $w = 2$, which is not a point. An affine combination $\alpha P + (1-\alpha) Q$ has $w = 1$, so it is a point.</p>
<p>When $w \ne 0$ and $w \ne 1$, the tuple $[x\ y\ z\ w]^T$ still names a point: divide by $w$ to get $(x/w,\ y/w,\ z/w)$. This <em>perspective division</em> is what the pipeline does after the projection matrix puts the depth into $w$.</p>
<h2>Try this</h2>
<ul>
<li>Move the translation sliders. P moves to the ring, while $Tv$ stays equal to $v$.</li>
<li>Drag Q onto P. The vector $Q - P$ shrinks to the zero vector, and its $w$ stays 0.</li>
<li>Turn on perspective division and move the $w$ slider. The cyan point $(x/w, y/w)$ slides along the line through the origin and P. A larger $w$ pulls it toward the origin, the way distant objects shrink toward the center of the image.</li>
<li>Switch to 3D. Every vector gets four components and $T$ becomes 4&times;4, but the $w$ rule is the same.</li>
</ul>
<h2>Exam connection</h2>
<p>Common questions: "what is the fourth homogeneous coordinate of a vector?" (0), "which operations are valid between points and vectors?" (point $-$ point, point $+$ vector, vector $+$ vector and scalar $\times$ vector are valid; point $+$ point is not), and "why can't a 3&times;3 matrix represent translation in 3D?" (translation is not linear in $(x, y, z)$; it needs the extra column that the $w$ coordinate multiplies).</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const gl = L.context(canvas);
      const prog = L.program(gl, VS, FS);
      const vao = gl.createVertexArray(), buf = gl.createBuffer();
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      const aPos = prog.attrib('aPos'); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(aPos);

      // Label overlay (2D canvas over the WebGL canvas).
      const host = canvas.parentElement, oldPos = host.style.position;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      const oc = document.createElement('canvas'); oc.style.cssText = 'position:absolute;pointer-events:none'; host.appendChild(oc);
      const ctx = oc.getContext('2d');

      const S = { P: [2, 1], Q: [4, 3], v: [1.5, 2], Pz: 0, Qz: 0, vz: 0, t: [0, 0, 0], w: 1, dim: '2', snap: true, showDiff: true, showSum: true, showDiv: false };
      let view = { hw: 7, hh: 5.25 }; // half extents of the visible world rectangle

      function sizeAll() {
        L.resize(canvas, gl);
        const cw = canvas.clientWidth || 640, ch = canvas.clientHeight || 480;
        oc.style.left = canvas.offsetLeft + 'px'; oc.style.top = canvas.offsetTop + 'px'; oc.style.width = cw + 'px'; oc.style.height = ch + 'px';
        oc.width = canvas.width; oc.height = canvas.height; ctx.setTransform(canvas.width / cw, 0, 0, canvas.height / ch, 0, 0);
        view = { hh: 5.25, hw: 5.25 * (cw / ch) };
      }
      const toScreen = (p) => { const cw = canvas.clientWidth || 640, ch = canvas.clientHeight || 480; return [(p[0] / view.hw * 0.5 + 0.5) * cw, (0.5 - p[1] / view.hh * 0.5) * ch]; };
      const toWorld = (x, y) => { const cw = canvas.clientWidth || 640, ch = canvas.clientHeight || 480; return [(x / cw * 2 - 1) * view.hw, (1 - y / ch * 2) * view.hh]; };

      function fill(tris, color) {
        if (!tris.length) return;
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tris), gl.DYNAMIC_DRAW);
        gl.uniform4fv(prog.uniform('uColor'), color); gl.drawArrays(gl.TRIANGLES, 0, tris.length / 2);
      }
      function label(text, p, color, dx = 8, dy = -8) {
        const [x, y] = toScreen(p); ctx.font = '600 14px system-ui, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.fillStyle = color;
        ctx.strokeText(text, x + dx, y + dy); ctx.fillText(text, x + dx, y + dy);
      }

      function render() {
        sizeAll();
        gl.clearColor(0.043, 0.055, 0.1, 1); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(prog.program); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.uniformMatrix4fv(prog.uniform('uMVP'), false, m4.ortho(-view.hw, view.hw, -view.hh, view.hh, -1, 1));
        ctx.clearRect(0, 0, oc.width, oc.height);
        const px = (n) => n * (2 * view.hh) / (canvas.clientHeight || 480); // world size of n CSS pixels

        // grid + axes
        let g = []; for (let x = Math.ceil(-view.hw); x <= view.hw; x++) seg(g, [x, -view.hh], [x, view.hh], px(1));
        for (let y = Math.ceil(-view.hh); y <= view.hh; y++) seg(g, [-view.hw, y], [view.hw, y], px(1));
        fill(g, COL.grid);
        g = []; arrow(g, [-view.hw, 0], [view.hw, 0], px(2), px(12)); fill(g, COL.axisX);
        g = []; arrow(g, [0, -view.hh], [0, view.hh], px(2), px(12)); fill(g, COL.axisY);
        label('x', [view.hw - px(14), 0], css(COL.axisX), -6, 20); label('y', [0, view.hh - px(14)], css(COL.axisY), 10, 6);

        const { P, Q, v, t } = S; const Pt = [P[0] + t[0], P[1] + t[1]];
        // v drawn at the translated origin too: moving an arrow does not change the vector.
        if (t[0] || t[1]) { g = []; arrow(g, [t[0], t[1]], [t[0] + v[0], t[1] + v[1]], px(2), px(12)); fill(g, COL.faint); label('same v', [t[0] + v[0], t[1] + v[1]], 'rgba(120,170,255,.8)'); }
        // translation of P
        if (t[0] || t[1]) { g = []; dashed(g, P, Pt, px(2), px(8)); fill(g, COL.ghost); g = []; ring(g, Pt, px(9), px(3)); fill(g, COL.P); label("P' = T P", Pt, css(COL.P), 12, 18); }
        // Q - P (vector), drawn from P to Q and again from the origin
        if (S.showDiff) {
          const d = [Q[0] - P[0], Q[1] - P[1]];
          g = []; arrow(g, P, Q, px(3), px(14)); fill(g, COL.diff);
          g = []; arrow(g, [0, 0], d, px(2), px(12)); fill(g, [COL.diff[0], COL.diff[1], COL.diff[2], 0.4]);
          label('Q − P', [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], css(COL.Q), 10, 0);
        }
        // P + v (point)
        if (S.showSum) {
          const R = [P[0] + v[0], P[1] + v[1]];
          g = []; dashed(g, P, R, px(2.5), px(7)); fill(g, COL.sum); g = []; disc(g, R, px(6)); fill(g, COL.sum); label('P + v', R, css(COL.sum));
        }
        // perspective division: (x, y, w) -> (x/w, y/w)
        if (S.showDiv) {
          const D = [P[0] / S.w, P[1] / S.w], far = 40;
          g = []; dashed(g, [-P[0] * far, -P[1] * far], [P[0] * far, P[1] * far], px(1.5), px(6)); fill(g, [COL.div[0], COL.div[1], COL.div[2], 0.4]);
          g = []; disc(g, D, px(7)); fill(g, COL.div); label(`(x/w, y/w), w=${S.w.toFixed(2)}`, D, css(COL.div), 10, 20);
        }
        // the main handles
        g = []; arrow(g, [0, 0], v, px(4), px(16)); fill(g, COL.v); g = []; ring(g, v, px(8), px(2)); fill(g, COL.v); label('v', v, css(COL.v), 10, -10);
        g = []; disc(g, Q, px(8)); fill(g, COL.Q); label('Q', Q, css(COL.Q));
        g = []; disc(g, P, px(9)); fill(g, COL.P); label('P', P, css(COL.P));
        ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillText('Drag P, Q or the tip of v', 10, 18);
        updateNumbers();
      }

      // ---------------------------------------------------------------- panel
      const three = () => S.dim === '3';
      L.ui.select(panel, 'Dimension', [['2', '2D: (x, y, w)'], ['3', '3D: (x, y, z, w)']], '2', (x) => { S.dim = x; tz.el.style.display = three() ? '' : 'none'; zs.forEach((s) => (s.el.style.display = three() ? '' : 'none')); render(); });
      L.ui.html(panel, '<b>Translation T(d)</b>');
      L.ui.slider(panel, { label: 'd<sub>x</sub>', min: -5, max: 5, step: 0.25, value: 0 }, (x) => { S.t[0] = x; render(); });
      L.ui.slider(panel, { label: 'd<sub>y</sub>', min: -4, max: 4, step: 0.25, value: 0 }, (x) => { S.t[1] = x; render(); });
      const tz = L.ui.slider(panel, { label: 'd<sub>z</sub>', min: -4, max: 4, step: 0.25, value: 0 }, (x) => { S.t[2] = x; render(); });
      const zs = [
        L.ui.slider(panel, { label: 'P<sub>z</sub> (not drawn: the view is the z = 0 plane)', min: -3, max: 3, step: 0.25, value: 0 }, (x) => { S.Pz = x; render(); }),
        L.ui.slider(panel, { label: 'Q<sub>z</sub>', min: -3, max: 3, step: 0.25, value: 0 }, (x) => { S.Qz = x; render(); }),
        L.ui.slider(panel, { label: 'v<sub>z</sub>', min: -3, max: 3, step: 0.25, value: 0 }, (x) => { S.vz = x; render(); }),
      ];
      tz.el.style.display = 'none'; zs.forEach((s) => (s.el.style.display = 'none'));
      L.ui.checkbox(panel, 'Show Q − P (point − point)', true, (c) => { S.showDiff = c; render(); });
      L.ui.checkbox(panel, 'Show P + v (point + vector)', true, (c) => { S.showSum = c; render(); });
      L.ui.checkbox(panel, 'Perspective division: (x, y, w) for P', false, (c) => { S.showDiv = c; wS.el.style.display = c ? '' : 'none'; render(); });
      const wS = L.ui.slider(panel, { label: 'w', min: 0.25, max: 4, step: 0.05, value: 1 }, (x) => { S.w = x; render(); }); wS.el.style.display = 'none';
      L.ui.checkbox(panel, 'Snap to 0.25 grid while dragging', true, (c) => { S.snap = c; });
      L.ui.button(panel, 'Reset', () => { S.P = [2, 1]; S.Q = [4, 3]; S.v = [1.5, 2]; render(); });
      const nums = L.ui.html(panel, '');

      function updateNumbers() {
        const d3 = three(); const { P, Q, v, t } = S;
        const hp = d3 ? [P[0], P[1], S.Pz, 1] : [P[0], P[1], 1];
        const hq = d3 ? [Q[0], Q[1], S.Qz, 1] : [Q[0], Q[1], 1];
        const hv = d3 ? [v[0], v[1], S.vz, 0] : [v[0], v[1], 0];
        const T4 = m4.translate(t[0], t[1], d3 ? t[2] : 0);
        const T = d3 ? m4.rows(T4) : [[1, 0, t[0]], [0, 1, t[1]], [0, 0, 1]];
        const mul = (M, x) => M.map((r) => r.reduce((s, a, k) => s + a * x[k], 0));
        const sub = (a, b) => a.map((x, i) => x - b[i]), add = (a, b) => a.map((x, i) => x + b[i]);
        const wOf = (x) => x[x.length - 1];
        const kind = (x) => (wOf(x) === 1 ? 'point' : wOf(x) === 0 ? 'vector' : `not a point or vector (w = ${wOf(x)})`);
        const row = (...items) => `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">${items.join('')}</div>`;
        const M = (x, l) => L.ui.matrix(col(x), l);
        let h = `<b>Homogeneous forms</b>` + row(M(hp, 'P'), M(hv, 'v'));
        h += `<b>Translation</b>` + row(L.ui.matrix(T, 'T'));
        h += row(M(mul(T, hp), 'T P'), M(mul(T, hv), 'T v'));
        h += `<div class="meta" style="font-size:13px">T P = P + d (moved). T v = v (w = 0 cancels the last column).</div>`;
        const dq = sub(hq, hp), sp = add(hp, hv), pp = add(hp, hq);
        h += `<b>Point and vector arithmetic</b>` + row(M(dq, 'Q − P'), M(sp, 'P + v'));
        h += `<div style="font-size:13px">Q − P: w = 0, a <b>${kind(dq)}</b>. P + v: w = 1, a <b>${kind(sp)}</b>.<br>P + Q: w = ${wOf(pp)}, ${kind(pp)}. The midpoint ½P + ½Q has w = 1 and is a point.</div>`;
        if (S.showDiv) {
          const raw = d3 ? [P[0], P[1], S.Pz, S.w] : [P[0], P[1], S.w];
          const div = raw.map((x) => x / S.w);
          h += `<b>Perspective division</b>` + row(M(raw, '[x y' + (d3 ? ' z' : '') + ' w]'), M(div, '÷ w'));
          h += `<div style="font-size:13px">Every nonzero multiple k·[x y${d3 ? ' z' : ''} w] names the same point. Larger w moves the Cartesian point toward the origin.</div>`;
        }
        nums.innerHTML = h;
        info.innerHTML = `<div class="meta">P = (${fmt(P[0])}, ${fmt(P[1])}) &nbsp; Q = (${fmt(Q[0])}, ${fmt(Q[1])}) &nbsp; v = (${fmt(v[0])}, ${fmt(v[1])}) &nbsp; d = (${fmt(t[0])}, ${fmt(t[1])}${d3 ? ', ' + fmt(t[2]) : ''})</div>`;
      }

      // ---------------------------------------------------------------- dragging
      let drag = null;
      const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      function onDown(e) {
        const [x, y] = local(e); let best = null, bd = 22;
        for (const k of ['P', 'Q', 'v']) { const s = toScreen(S[k]); const d = Math.hypot(s[0] - x, s[1] - y); if (d < bd) { bd = d; best = k; } }
        if (best) { drag = best; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; }
      }
      function onMove(e) {
        const [x, y] = local(e);
        if (!drag) { let near = false; for (const k of ['P', 'Q', 'v']) { const s = toScreen(S[k]); if (Math.hypot(s[0] - x, s[1] - y) < 22) near = true; } canvas.style.cursor = near ? 'grab' : 'default'; return; }
        let p = toWorld(x, y); if (S.snap) p = p.map((c) => Math.round(c * 4) / 4);
        p[0] = Math.max(-view.hw, Math.min(view.hw, p[0])); p[1] = Math.max(-view.hh, Math.min(view.hh, p[1]));
        S[drag] = p; render();
      }
      function onUp() { drag = null; canvas.style.cursor = 'default'; }
      canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove); canvas.addEventListener('pointerup', onUp);
      const ro = new ResizeObserver(() => render()); ro.observe(canvas);
      render();

      return () => {
        ro.disconnect();
        canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerup', onUp);
        oc.remove(); host.style.position = oldPos;
        gl.deleteBuffer(buf); gl.deleteVertexArray(vao); gl.deleteProgram(prog.program);
      };
    },
  });
})();
