/* Graphics Lab demo: composite transformations (Chapter 4).
   Part A: rotation about a fixed point, M = T(p) R(θ) T(-p), animated one factor at a time.
   Part B: instance transformations, each copy of a symbol placed with its own M = T R S. */
(function () {
  'use strict';
  const L = window.LabCore, m4 = L.m4, fmt = L.ui.fmt;

  // ---------------------------------------------------------------- 2D renderer (flat colored triangles in the z = 0 plane)
  const VS = `#version 300 es
in vec2 aPos;
uniform mat4 uMVP;
void main() { gl_Position = uMVP * vec4(aPos, 0.0, 1.0); }`;
  const FS = `#version 300 es
precision mediump float;
uniform vec4 uColor;
out vec4 outColor;
void main() { outColor = uColor; }`;

  // geometry builders (arrays of x,y triangle vertices)
  function seg(out, a, b, w) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * w / 2, ny = (dx / l) * w / 2;
    out.push(a[0] + nx, a[1] + ny, a[0] - nx, a[1] - ny, b[0] - nx, b[1] - ny, a[0] + nx, a[1] + ny, b[0] - nx, b[1] - ny, b[0] + nx, b[1] + ny);
  }
  function arrow(out, a, b, w, head) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1e-6) return;
    const ux = dx / l, uy = dy / l, h = Math.min(head, l * 0.5), base = [b[0] - ux * h, b[1] - uy * h];
    seg(out, a, base, w); out.push(b[0], b[1], base[0] - uy * h * 0.5, base[1] + ux * h * 0.5, base[0] + uy * h * 0.5, base[1] - ux * h * 0.5);
  }
  function dashed(out, a, b, w, dash) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor(l / dash));
    for (let i = 0; i < n; i += 2) { const t0 = i / n, t1 = Math.min(1, (i + 1) / n); seg(out, [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1], w); }
  }
  function disc(out, c, r, n = 20) { for (let i = 0; i < n; i++) { const a0 = (i / n) * 2 * Math.PI, a1 = ((i + 1) / n) * 2 * Math.PI; out.push(c[0], c[1], c[0] + r * Math.cos(a0), c[1] + r * Math.sin(a0), c[0] + r * Math.cos(a1), c[1] + r * Math.sin(a1)); } }
  function rect(out, x0, y0, x1, y1) { out.push(x0, y0, x1, y0, x1, y1, x0, y0, x1, y1, x0, y1); }
  /** Apply a 4x4 matrix to a list of 2D vertices (z = 0, w = 1). */
  function xf(M, tris) { const o = []; for (let i = 0; i < tris.length; i += 2) { const p = m4.apply(M, [tris[i], tris[i + 1], 0, 1]); o.push(p[0], p[1]); } return o; }
  /** Outline of a list of triangles' boundary is not needed; outline the polygon given by its corner list. */
  function outline(out, M, poly, w) { for (let i = 0; i < poly.length; i++) { const a = m4.apply(M, [...poly[i], 0, 1]), b = m4.apply(M, [...poly[(i + 1) % poly.length], 0, 1]); seg(out, a, b, w); } }
  // 3x3 homogeneous 2D view of a 4x4 matrix that only acts in the xy plane
  const m3 = (M) => [0, 1, 3].map((r) => [0, 1, 3].map((c) => M[c * 4 + r]));

  // Part A object: an "F" with its lower-left corner at (2, 1)
  const F_TRIS = []; rect(F_TRIS, 2, 1, 2.45, 3.25); rect(F_TRIS, 2.45, 2.8, 3.5, 3.25); rect(F_TRIS, 2.45, 1.9, 3.1, 2.35);
  const F_POLY = [[2, 1], [2.45, 1], [2.45, 1.9], [3.1, 1.9], [3.1, 2.35], [2.45, 2.35], [2.45, 2.8], [3.5, 2.8], [3.5, 3.25], [2, 3.25]];
  // Part B symbol in its own model frame (a little arrow-house, unit size, origin at its base center)
  const SYM_TRIS = []; rect(SYM_TRIS, -0.35, 0, 0.35, 0.6); SYM_TRIS.push(-0.5, 0.6, 0.5, 0.6, 0, 1.05); rect(SYM_TRIS, 0.12, 0.7, 0.26, 0.98);
  const SYM_POLY = [[-0.35, 0], [0.35, 0], [0.35, 0.6], [0.5, 0.6], [0, 1.05], [-0.5, 0.6], [-0.35, 0.6]];
  const INST_COL = [[0.98, 0.6, 0.2], [0.3, 0.75, 1], [0.45, 0.85, 0.45], [0.85, 0.5, 0.95]];

  L.register({
    id: 'composite',
    title: 'Composite transforms: fixed-point rotation and instancing',
    chapter: 4,
    topics: ['transforms'],
    supplemental: false,
    summary: 'Rotate about any pivot with T(p) R T(−p), stepping through each factor, then place copies of a symbol with per-instance T R S.',
    explain: String.raw`<h2>What you are seeing</h2>
<p><b>Fixed-point rotation.</b> The orange F should turn about the yellow pivot $p$. A rotation matrix $R(\theta)$ always turns about the <em>origin</em>, so the demo builds $M = T(p)\,R(\theta)\,T(-p)$ and animates it one factor at a time. Use the step slider or <em>Play steps</em>. The red outline is the naive result $R(\theta)$ alone: the F swings around the origin and lands in the wrong place.</p>
<p><b>Instance transformation.</b> One symbol is defined once in its own model frame, centered at its base. Each copy on screen is the same symbol drawn with its own instance matrix $M_i = T_i\,R_i\,S_i$. Pick an instance and edit its sliders, or drag it.</p>
<h2>The math</h2>
<p>Read $M = T(p)\,R(\theta)\,T(-p)$ right to left, because the factor nearest the vertex acts first:</p>
<ol><li>$T(-p)$ moves the pivot to the origin.</li><li>$R(\theta)$ rotates about the origin, which is now where the pivot is.</li><li>$T(p)$ moves the pivot back.</li></ol>
<p>The pivot is a fixed point: $M p = T(p) R(\theta)\,0 = p$. In 2D homogeneous form,
$$M=\begin{bmatrix}\cos\theta&-\sin\theta&p_x(1-\cos\theta)+p_y\sin\theta\\ \sin\theta&\cos\theta&p_y(1-\cos\theta)-p_x\sin\theta\\0&0&1\end{bmatrix}.$$
The same pattern, conjugating by a translation, gives scaling about a fixed point: $T(p)\,S\,T(-p)$.</p>
<p>For instancing, the symbol is scaled to size, oriented, and then moved into place: $M_i = T_i R_i S_i$, which is the order that keeps scaling and rotation about the symbol's own origin.</p>
<h2>Try this</h2>
<ul>
<li>Put the pivot on a corner of the F and play the steps. That corner never moves in the final result.</li>
<li>Put the pivot at the origin. Then $T(\pm p) = I$, and $M$ equals the naive $R(\theta)$.</li>
<li>Check $M p = p$ in the panel for any pivot and angle.</li>
<li>In the instancing panel, give one instance a negative $s_x$ to mirror it, or a non-uniform scale with a rotation to see why $S$ must be applied before $R$.</li>
</ul>
<h2>Exam connection</h2>
<p>A classic question: "write the matrix that rotates by $\theta$ about the point $(a, b)$." The answer is $T(a,b)\,R(\theta)\,T(-a,-b)$; $T(-a,-b)\,R\,T(a,b)$ is a common wrong option. In MV.js code: <code>M = mult(translate(a,b,0), mult(rotateZ(theta), translate(-a,-b,0)))</code>. Instance transformations ($M = TRS$ per copy of a symbol) also appear in the scene-graph questions.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const gl = L.context(canvas);
      const prog = L.program(gl, VS, FS);
      const vao = gl.createVertexArray(), buf = gl.createBuffer();
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      const aPos = prog.attrib('aPos'); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(aPos);
      const host = canvas.parentElement, oldPos = host.style.position;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      const oc = document.createElement('canvas'); oc.style.cssText = 'position:absolute;pointer-events:none'; host.appendChild(oc);
      const ctx = oc.getContext('2d');

      const S = {
        mode: 'pivot', pivot: [3, 2], theta: 90, step: 3, naive: true,
        inst: [{ t: [-3, 2], r: 0, s: [1, 1] }, { t: [0, -2], r: 30, s: [1.5, 1.5] }, { t: [3.5, -1.5], r: -45, s: [1, 2] }, { t: [4.5, 2.5], r: 180, s: [-1, 1] }], sel: 0,
      };
      const center = [1, 1], hh = 5;
      let hw = hh * 4 / 3, stopAnim = null;
      const cw = () => canvas.clientWidth || 640, ch = () => canvas.clientHeight || 480;
      const toScreen = (p) => [((p[0] - center[0]) / hw * 0.5 + 0.5) * cw(), (0.5 - (p[1] - center[1]) / hh * 0.5) * ch()];
      const toWorld = (x, y) => [center[0] + (x / cw() * 2 - 1) * hw, center[1] + (1 - y / ch() * 2) * hh];
      const px = (n) => n * (2 * hh) / ch();

      function fill(tris, c) { if (!tris.length) return; gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tris), gl.DYNAMIC_DRAW); gl.uniform4fv(prog.uniform('uColor'), c); gl.drawArrays(gl.TRIANGLES, 0, tris.length / 2); }
      function label(t, p, color, dx = 8, dy = -8) { const [x, y] = toScreen(p); ctx.font = '600 13px system-ui, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.fillStyle = color; ctx.strokeText(t, x + dx, y + dy); ctx.fillText(t, x + dx, y + dy); }

      /** Partial product for a step value s in [0, 3]: each unit of s blends in one more factor. */
      function pivotMatrices() {
        const p = S.pivot, th = S.theta, s = S.step;
        const Tm = m4.translate(-p[0], -p[1], 0), R = m4.rotateZ(th), Tp = m4.translate(p[0], p[1], 0);
        const M = m4.mul(Tp, R, Tm);
        let cur, stepText;
        if (s <= 1) { cur = m4.translate(-p[0] * s, -p[1] * s, 0); stepText = '1. T(−p): move the pivot to the origin'; }
        else if (s <= 2) { cur = m4.mul(m4.rotateZ(th * (s - 1)), Tm); stepText = '2. R(θ): rotate about the origin'; }
        else { cur = m4.mul(m4.translate(p[0] * (s - 2), p[1] * (s - 2), 0), R, Tm); stepText = '3. T(p): move the pivot back'; }
        return { Tm, R, Tp, M, cur, stepText };
      }

      function render() {
        L.resize(canvas, gl); hw = hh * cw() / ch();
        oc.style.left = canvas.offsetLeft + 'px'; oc.style.top = canvas.offsetTop + 'px'; oc.style.width = cw() + 'px'; oc.style.height = ch() + 'px';
        if (oc.width !== canvas.width || oc.height !== canvas.height) { oc.width = canvas.width; oc.height = canvas.height; }
        ctx.setTransform(canvas.width / cw(), 0, 0, canvas.height / ch(), 0, 0); ctx.clearRect(0, 0, cw(), ch());
        gl.clearColor(0.043, 0.055, 0.1, 1); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(prog.program); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.uniformMatrix4fv(prog.uniform('uMVP'), false, m4.ortho(center[0] - hw, center[0] + hw, center[1] - hh, center[1] + hh, -1, 1));
        // grid and axes
        let g = []; for (let x = Math.ceil(center[0] - hw); x <= center[0] + hw; x++) seg(g, [x, center[1] - hh], [x, center[1] + hh], px(1));
        for (let y = Math.ceil(center[1] - hh); y <= center[1] + hh; y++) seg(g, [center[0] - hw, y], [center[0] + hw, y], px(1));
        fill(g, [0.22, 0.25, 0.34, 1]);
        g = []; arrow(g, [center[0] - hw, 0], [center[0] + hw, 0], px(2), px(12)); fill(g, [0.86, 0.24, 0.24, 1]);
        g = []; arrow(g, [0, center[1] - hh], [0, center[1] + hh], px(2), px(12)); fill(g, [0.2, 0.7, 0.35, 1]);
        label('origin', [0, 0], 'rgba(255,255,255,.7)', 6, 16);
        if (S.mode === 'pivot') renderPivot(); else renderInstances();
      }

      function renderPivot() {
        const { Tm, R, Tp, M, cur, stepText } = pivotMatrices(); const p = S.pivot;
        let g;
        fill(F_TRIS, [0.8, 0.8, 0.9, 0.25]); label('original', [2, 3.25], 'rgba(255,255,255,.55)', 0, -6);
        if (S.naive) { g = []; outline(g, R, F_POLY, px(2.5)); fill(g, [0.95, 0.3, 0.3, 0.9]); const q = m4.apply(R, [3.5, 3.25, 0, 1]); label('naive R(θ)', q, '#f87171'); }
        // final position as a dashed outline when scrubbing, the current partial product solid
        if (S.step < 3) { g = []; outline(g, M, F_POLY, px(1.5)); fill(g, [0.98, 0.62, 0.2, 0.5]); }
        fill(xf(cur, F_TRIS), [0.98, 0.62, 0.2, 0.9]);
        const pc = m4.apply(cur, [p[0], p[1], 0, 1]);
        if (S.step > 0 && S.step < 3) { g = []; dashed(g, p, pc, px(2), px(7)); fill(g, [1, 0.9, 0.3, 0.6]); }
        g = []; disc(g, pc, px(5)); fill(g, [1, 0.9, 0.3, 0.7]);
        g = []; disc(g, p, px(8)); fill(g, [1, 0.9, 0.3, 1]); g = []; disc(g, p, px(3)); fill(g, [0.1, 0.1, 0.1, 1]);
        label('pivot p (drag)', p, '#fde047', 10, -10);
        ctx.font = '600 14px system-ui, sans-serif'; ctx.fillStyle = '#fde047'; ctx.fillText(stepText, 10, 22);
        ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillText(`M = T(p) R(${S.theta}°) T(−p)`, 10, 40);
        const Mp = m4.apply(M, [p[0], p[1], 0, 1]);
        const showCur = S.step < 3;
        pivotOut.innerHTML = `<div style="font-size:13px"><b>${stepText}</b></div>` +
          L.ui.matrix(m3(Tm), 'T(−p)') + L.ui.matrix(m3(R), 'R(θ)') + L.ui.matrix(m3(Tp), 'T(p)') + L.ui.matrix(m3(M), 'M = T(p) R T(−p)') +
          (showCur ? L.ui.matrix(m3(cur), 'current') : '') +
          `<div style="font-size:13px">Check: M p = (${fmt(Mp[0])}, ${fmt(Mp[1])}), so the pivot stays fixed. The naive R(θ) sends p to (${fmt(m4.apply(R, [p[0], p[1], 0, 1])[0])}, ${fmt(m4.apply(R, [p[0], p[1], 0, 1])[1])}).</div>`;
        info.innerHTML = `<div class="meta">Matrices are shown in 2D homogeneous form (3×3); the app uses the matching 4×4 matrices with z untouched.</div>`;
      }

      const instM = (I) => m4.mul(m4.translate(I.t[0], I.t[1], 0), m4.rotateZ(I.r), m4.scale(I.s[0], I.s[1], 1));
      function renderInstances() {
        let g;
        // the symbol in its own model frame, at the origin
        fill(SYM_TRIS, [0.8, 0.8, 0.9, 0.18]); label('model frame', [0, 1.05], 'rgba(255,255,255,.55)', 6, -4);
        S.inst.forEach((I, i) => {
          const M = instM(I), c = INST_COL[i];
          fill(xf(M, SYM_TRIS), [...c, i === S.sel ? 1 : 0.75]);
          if (i === S.sel) {
            g = []; outline(g, M, SYM_POLY, px(2)); fill(g, [1, 1, 1, 0.9]);
            const o = m4.apply(M, [0, 0, 0, 1]), ex = m4.apply(M, [1, 0, 0, 1]), ey = m4.apply(M, [0, 1, 0, 1]);
            g = []; arrow(g, o, ex, px(2), px(10)); fill(g, [1, 0.5, 0.5, 1]); g = []; arrow(g, o, ey, px(2), px(10)); fill(g, [0.5, 1, 0.55, 1]);
          }
          label('#' + (i + 1), m4.apply(M, [0, 0, 0, 1]), `rgb(${c.map((x) => Math.round(x * 255)).join(',')})`, 8, 16);
        });
        ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillText('Drag an instance to move it (changes its T)', 10, 18);
        const I = S.inst[S.sel], M = instM(I);
        instOut.innerHTML = L.ui.matrix(m3(m4.translate(I.t[0], I.t[1], 0)), 'T') + L.ui.matrix(m3(m4.rotateZ(I.r)), 'R') + L.ui.matrix(m3(m4.scale(I.s[0], I.s[1], 1)), 'S') +
          L.ui.matrix(m3(M), `M<sub>${S.sel + 1}</sub> = T R S`) +
          `<pre class="code" style="font-size:12px;white-space:pre-wrap">instance = mult(translate(${fmt(I.t[0], 1)}, ${fmt(I.t[1], 1)}, 0),\n           mult(rotateZ(${I.r}), scale(${fmt(I.s[0], 1)}, ${fmt(I.s[1], 1)}, 1)));\ngl.uniformMatrix4fv(modelViewLoc, false,\n           flatten(mult(viewMatrix, instance)));</pre>`;
        info.innerHTML = `<div class="meta">${S.inst.length} instances of one symbol; only the instance matrix differs between draw calls.</div>`;
      }

      // ---------------------------------------------------------------- panel
      L.ui.select(panel, 'Part', [['pivot', 'A. Rotation about a fixed point'], ['inst', 'B. Instance transformations']], 'pivot', (x) => {
        S.mode = x; boxA.style.display = x === 'pivot' ? '' : 'none'; boxB.style.display = x === 'inst' ? '' : 'none'; stop(); render();
      });
      const boxA = document.createElement('div'), boxB = document.createElement('div');
      [boxA, boxB].forEach((b) => { b.style.cssText = 'display:flex;flex-direction:column;gap:10px'; panel.appendChild(b); });
      boxB.style.display = 'none';
      // Part A controls
      L.ui.slider(boxA, { label: 'θ', min: -180, max: 180, step: 1, value: 90, unit: '°' }, (x) => { S.theta = x; render(); });
      const pxS = L.ui.slider(boxA, { label: 'p<sub>x</sub>', min: -4, max: 6, step: 0.25, value: 3 }, (x) => { S.pivot[0] = x; render(); });
      const pyS = L.ui.slider(boxA, { label: 'p<sub>y</sub>', min: -3, max: 5, step: 0.25, value: 2 }, (x) => { S.pivot[1] = x; render(); });
      const stS = L.ui.slider(boxA, { label: 'Step (0 = start, 3 = full M)', min: 0, max: 3, step: 0.01, value: 3 }, (x) => { stop(); S.step = x; render(); });
      const rowA = L.ui.html(boxA, ''); rowA.className = 'row';
      L.ui.button(rowA, 'Play steps', play);
      L.ui.button(rowA, 'Pivot at corner', () => { pxS.set(2); pyS.set(1); });
      L.ui.button(rowA, 'Pivot at origin', () => { pxS.set(0); pyS.set(0); });
      L.ui.checkbox(boxA, 'Show naive R(θ) (rotates about the origin)', true, (c) => { S.naive = c; render(); });
      const pivotOut = L.ui.html(boxA, '');
      // Part B controls
      const selS = L.ui.select(boxB, 'Edit instance', S.inst.map((_, i) => [String(i), '#' + (i + 1)]), '0', (x) => { S.sel = +x; syncInst(); render(); });
      let syncing = false;
      const bind = (o, f) => L.ui.slider(boxB, o, (x) => { if (syncing) return; f(S.inst[S.sel], x); render(); });
      const iS = {
        tx: bind({ label: 't<sub>x</sub>', min: -5, max: 7, step: 0.1, value: 0 }, (I, x) => (I.t[0] = x)),
        ty: bind({ label: 't<sub>y</sub>', min: -4, max: 6, step: 0.1, value: 0 }, (I, x) => (I.t[1] = x)),
        r: bind({ label: 'θ', min: -180, max: 180, step: 1, value: 0, unit: '°' }, (I, x) => (I.r = x)),
        sx: bind({ label: 's<sub>x</sub>', min: -2, max: 2, step: 0.1, value: 1 }, (I, x) => (I.s[0] = x)),
        sy: bind({ label: 's<sub>y</sub>', min: -2, max: 2, step: 0.1, value: 1 }, (I, x) => (I.s[1] = x)),
      };
      function syncInst() { const I = S.inst[S.sel]; syncing = true; iS.tx.set(I.t[0]); iS.ty.set(I.t[1]); iS.r.set(I.r); iS.sx.set(I.s[0]); iS.sy.set(I.s[1]); syncing = false; }
      const instOut = L.ui.html(boxB, '');
      syncInst();

      // ---------------------------------------------------------------- animation of the three steps (with short pauses between them)
      function stop() { if (stopAnim) { stopAnim(); stopAnim = null; } }
      function play() {
        stop(); const dur = 1.4, pause = 0.5;
        stopAnim = L.loop((t) => {
          const k = Math.floor(t / (dur + pause)), f = Math.min(1, (t - k * (dur + pause)) / dur);
          const s = Math.min(3, k + 0.5 - 0.5 * Math.cos(Math.PI * f)); // ease in/out inside each step
          S.step = s; stS.el.querySelector('input').value = s; stS.el.querySelector('output').textContent = s.toFixed(2);
          render();
          if (k >= 2 && f >= 1) stop();
        });
      }

      // ---------------------------------------------------------------- dragging the pivot / an instance
      let drag = null;
      const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      function onDown(e) {
        const [x, y] = local(e), w = toWorld(x, y);
        if (S.mode === 'pivot') { const s = toScreen(S.pivot); if (Math.hypot(s[0] - x, s[1] - y) < 20) drag = { kind: 'pivot' }; }
        else {
          // pick the instance whose origin is nearest (in model space the symbol spans about one unit)
          let best = -1, bd = 1e9;
          S.inst.forEach((I, i) => { const c = m4.apply(instM(I), [0, 0.5, 0, 1]); const d = Math.hypot(c[0] - w[0], c[1] - w[1]); if (d < bd) { bd = d; best = i; } });
          if (best >= 0 && bd < 1.2) { S.sel = best; selS.el.querySelector('select').value = String(best); syncInst(); drag = { kind: 'inst', off: [S.inst[best].t[0] - w[0], S.inst[best].t[1] - w[1]] }; render(); }
        }
        if (drag) { canvas.setPointerCapture(e.pointerId); stop(); }
      }
      function onMove(e) {
        if (!drag) return; const [x, y] = local(e), w = toWorld(x, y);
        const cl = (v, a, b) => Math.max(a, Math.min(b, v));
        if (drag.kind === 'pivot') { pxS.set(cl(Math.round(w[0] * 4) / 4, -4, 6)); pyS.set(cl(Math.round(w[1] * 4) / 4, -3, 5)); }
        else { iS.tx.set(cl(Math.round((w[0] + drag.off[0]) * 10) / 10, -5, 7)); iS.ty.set(cl(Math.round((w[1] + drag.off[1]) * 10) / 10, -4, 6)); }
      }
      function onUp() { drag = null; }
      canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove); canvas.addEventListener('pointerup', onUp);
      const ro = new ResizeObserver(() => render()); ro.observe(canvas);
      render();

      return () => {
        stop(); ro.disconnect();
        canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerup', onUp);
        oc.remove(); host.style.position = oldPos;
        gl.deleteBuffer(buf); gl.deleteVertexArray(vao); gl.deleteProgram(prog.program);
      };
    },
  });
})();
