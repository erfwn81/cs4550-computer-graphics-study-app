/* Graphics Lab demo: one triangle through the vertex pipeline (Chapters 1 and 5).
   object -> (model-view) eye -> (projection) clip -> clipping -> (divide by w) NDC -> (viewport) window.
   Drawn with the 2D canvas API as four linked views; every number in the table is computed with LabCore.m4. */
(function () {
  'use strict';
  const { m4, ui } = LabCore;

  const OBJ = [[-1, -1, 0, 1], [1, -1, 0, 1], [0, 1, 0, 1]];
  const WIN = { w: 800, h: 600 }; // the (virtual) window the viewport lives in
  const VCOL = ['#f87171', '#4ade80', '#60a5fa'];
  const STAGES = [
    { key: 'obj', name: 'Object coordinates', panel: 0, note: 'The triangle as the application defines it, in its own (model) frame. w = 1 for points.' },
    { key: 'eye', name: 'Eye (camera) coordinates', panel: 1, note: 'p_eye = MV · p_obj. The camera sits at the origin looking down −z. The top view shows x and z.' },
    { key: 'clip', name: 'Clip coordinates', panel: 2, note: 'p_clip = P · p_eye. Now w = −z_eye. A vertex is inside the view volume when −w ≤ x, y, z ≤ w.' },
    { key: 'clipped', name: 'Clipping', panel: 2, note: 'The triangle is clipped against the six planes x = ±w, y = ±w, z = ±w (in clip space, before the division). New vertices appear where edges cross a plane.' },
    { key: 'ndc', name: 'Normalized device coordinates', panel: 2, note: 'Perspective division: (x/w, y/w, z/w). Everything visible is now inside the cube [−1, 1]³.' },
    { key: 'win', name: 'Window coordinates', panel: 3, note: 'Viewport transform: x_w = (x_n + 1)·width/2, y_w = (y_n + 1)·height/2, z_w = (z_n + 1)/2. Origin at the bottom-left of the window.' },
  ];

  // Sutherland-Hodgman in homogeneous clip space: keep the side where d(p) >= 0
  const PLANES = [['x ≥ −w', (p) => p[3] + p[0]], ['x ≤ w', (p) => p[3] - p[0]], ['y ≥ −w', (p) => p[3] + p[1]], ['y ≤ w', (p) => p[3] - p[1]], ['z ≥ −w', (p) => p[3] + p[2]], ['z ≤ w', (p) => p[3] - p[2]]];
  function clipPolygon(poly) {
    let out = poly;
    for (const [, d] of PLANES) {
      const inp = out; out = [];
      for (let i = 0; i < inp.length; i++) {
        const a = inp[i], b = inp[(i + 1) % inp.length], da = d(a), db = d(b);
        if (da >= 0) out.push(a);
        if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); out.push(a.map((v, k) => v + t * (b[k] - v))); }
      }
      if (!out.length) break;
    }
    return out;
  }
  const outside = (c) => PLANES.filter(([, d]) => d(c) < 0).map(([n]) => n.replace('≥', '<').replace('≤', '>'));

  LabCore.register({
    id: 'pipeline',
    title: 'The vertex pipeline step by step',
    chapter: 5,
    topics: ['pipeline', 'viewing', 'projection', 'transforms'],
    supplemental: false,
    summary: 'Follow three vertices from object coordinates through eye, clip, NDC and window coordinates, with clipping against the view volume.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>One triangle is pushed through the geometry stages of the pipeline. The four views show the triangle in <b>object</b> coordinates, in <b>eye</b> coordinates (a top view of the camera and its view frustum), in <b>normalized device coordinates</b> (the clipped polygon inside the square $[-1,1]^2$) and in <b>window</b> coordinates (the viewport rectangle inside an $800\times600$ window). The table lists the numeric value of every vertex at every stage. Values that fail the clip test are shown in red, with the plane they violate.</p>
<h2>The math</h2>
<p>$$p_{eye} = M_{MV}\,p_{obj},\qquad M_{MV} = T(t_x,t_y,t_z)\,R_x(\theta_x)\,R_y(\theta_y)$$
$$p_{clip} = P\,p_{eye},\qquad P = \texttt{perspective}(\text{fovy}, \tfrac{w_{vp}}{h_{vp}}, n, f)$$
The last row of $P$ is $(0,0,-1,0)$, so $w_{clip} = -z_{eye}$: the distance in front of the camera. A vertex is inside the view volume when $-w \le x_{clip},\,y_{clip},\,z_{clip} \le w$. Clipping is done here, <em>before</em> the division, because the division is undefined for $w = 0$ and flips signs for points behind the eye.</p>
<p>$$p_{ndc} = \left(\tfrac{x_c}{w_c},\ \tfrac{y_c}{w_c},\ \tfrac{z_c}{w_c}\right),\qquad
x_w = x_{vp} + \tfrac{(x_n+1)\,w_{vp}}{2},\quad y_w = y_{vp} + \tfrac{(y_n+1)\,h_{vp}}{2},\quad z_w = \tfrac{z_n+1}{2}.$$
In the demo the viewport starts at $(x_{vp}, y_{vp}) = (0,0)$, as set by <code>gl.viewport(0, 0, width, height)</code>.</p>
<h2>Try this</h2>
<ul>
<li>Press <b>Next stage</b> repeatedly and follow one vertex down the table.</li>
<li>Move the triangle sideways ($t_x$) until a vertex turns red. The clipped polygon in the NDC view gains extra vertices where the edges cross $x = w$.</li>
<li>Push $t_z$ toward $0$ until the triangle crosses the near plane: watch $w$ shrink and the near-plane clip ($z \ge -w$) cut it.</li>
<li>Change the viewport width only: NDC values stay the same, window values and the aspect ratio change.</li>
<li>Narrow fovy: the triangle grows in NDC because the frustum is narrower.</li>
</ul>
<h2>Exam connection</h2>
<p>Know the order of the coordinate systems (object, world, eye, clip, NDC, window), which matrix or operation moves between each pair, that $w_{clip} = -z_{eye}$ for a perspective projection, that clipping happens in clip coordinates, and how to apply the viewport formula to an NDC point by hand.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const g = canvas.getContext('2d');
      const st = { ry: 25, rx: 0, tx: 0, ty: 0, tz: -4, fovy: 60, near: 1, far: 10, vpw: 640, vph: 480, step: 0 };
      let R = null; // results of the last computation

      function compute() {
        const MV = m4.mul(m4.translate(st.tx, st.ty, st.tz), m4.rotateX(st.rx), m4.rotateY(st.ry));
        st.farE = Math.max(st.far, st.near + 0.1); // keep near < far
        const P = m4.perspective(st.fovy, st.vpw / st.vph, st.near, st.farE);
        const eye = OBJ.map((p) => m4.apply(MV, p));
        const clip = eye.map((p) => m4.apply(P, p));
        const ndc = clip.map((c) => (c[3] > 1e-9 ? [c[0] / c[3], c[1] / c[3], c[2] / c[3]] : null));
        const toWin = (n) => [(n[0] + 1) * st.vpw / 2, (n[1] + 1) * st.vph / 2, (n[2] + 1) / 2];
        const win = ndc.map((n) => (n ? toWin(n) : null));
        const poly = clipPolygon(clip);
        const polyNdc = poly.map((c) => [c[0] / c[3], c[1] / c[3], c[2] / c[3]]);
        const polyWin = polyNdc.map(toWin);
        const VP = m4.fromRows([[st.vpw / 2, 0, 0, st.vpw / 2], [0, st.vph / 2, 0, st.vph / 2], [0, 0, 0.5, 0.5], [0, 0, 0, 1]]);
        R = { MV, P, VP, eye, clip, ndc, win, poly, polyNdc, polyWin };
      }

      // ---------------- drawing helpers
      function panelRect(k) { const W = canvas.width, H = canvas.height, pw = W / 2, ph = H / 2; return { x: (k % 2) * pw, y: Math.floor(k / 2) * ph, w: pw, h: ph }; }
      /** Map a world rectangle [x0,x1]x[y0,y1] (y up) into a panel with padding, preserving aspect. */
      function mapper(r, x0, x1, y0, y1, pad) {
        const s = Math.min((r.w - 2 * pad) / (x1 - x0), (r.h - 2 * pad - 14 * dpr()) / (y1 - y0));
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2 + 7 * dpr();
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
        return (x, y) => [cx + (x - mx) * s, cy - (y - my) * s];
      }
      const dpr = () => canvas.width / (canvas.clientWidth || canvas.width);
      function poly(map, pts, fill, stroke, dash) {
        if (!pts.length) return; g.beginPath(); pts.forEach((p, i) => { const [x, y] = map(p[0], p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath();
        if (fill) { g.fillStyle = fill; g.fill(); }
        if (stroke) { g.setLineDash(dash || []); g.strokeStyle = stroke; g.lineWidth = 1.5 * dpr(); g.stroke(); g.setLineDash([]); }
      }
      function dot(map, p, col, label) {
        const [x, y] = map(p[0], p[1]); g.beginPath(); g.arc(x, y, 4.5 * dpr(), 0, 2 * Math.PI); g.fillStyle = col; g.fill();
        if (label != null) { g.fillStyle = '#fff'; g.font = `bold ${11 * dpr()}px sans-serif`; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText(label, x + 6 * dpr(), y - 3 * dpr()); }
      }
      function line(map, a, b, col, w = 1, dash) { const [x0, y0] = map(...a), [x1, y1] = map(...b); g.setLineDash(dash || []); g.strokeStyle = col; g.lineWidth = w * dpr(); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]); }
      function title(r, text, active) {
        g.fillStyle = active ? '#fde047' : 'rgba(255,255,255,.75)'; g.font = `${active ? 'bold ' : ''}${12 * dpr()}px sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top';
        g.fillText(text, r.x + 8 * dpr(), r.y + 6 * dpr());
        g.strokeStyle = active ? '#fde047' : 'rgba(255,255,255,.15)'; g.lineWidth = (active ? 2 : 1) * dpr(); g.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
      }

      function draw() {
        const d = Math.min(window.devicePixelRatio || 1, 2);
        const W = Math.round(canvas.clientWidth * d) || 640, H = Math.round(canvas.clientHeight * d) || 480;
        if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
        compute();
        g.fillStyle = '#0b0e1a'; g.fillRect(0, 0, W, H);
        const act = STAGES[st.step].panel, pad = 14 * dpr();

        // 1. object coordinates (x-y)
        let r = panelRect(0); let map = mapper(r, -2, 2, -1.6, 1.6, pad);
        line(map, [-2, 0], [2, 0], 'rgba(239,68,68,.6)'); line(map, [0, -1.6], [0, 1.6], 'rgba(34,197,94,.6)');
        poly(map, OBJ, 'rgba(96,165,250,.35)', '#93c5fd'); OBJ.forEach((p, i) => dot(map, p, VCOL[i], 'v' + i));
        title(r, '1  Object coords (x, y)', act === 0);

        // 2. eye coordinates, top view: x to the right, -z up; camera at the origin
        r = panelRect(1);
        const zFar = Math.max(st.farE, ...R.eye.map((p) => -p[2])) * 1.08;
        const tx = Math.tan(LabCore.rad(st.fovy) / 2) * st.vpw / st.vph; // half-width of the frustum per unit depth
        const xr = Math.max(zFar * Math.min(tx, 3), 2, ...R.eye.map((p) => Math.abs(p[0]) * 1.1));
        map = mapper(r, -xr, xr, -0.05 * zFar, zFar, pad);
        const fr = [[-tx * st.near, st.near], [tx * st.near, st.near], [tx * st.farE, st.farE], [-tx * st.farE, st.farE]];
        poly(map, fr, 'rgba(253,224,71,.08)', 'rgba(253,224,71,.7)');
        line(map, [0, 0], [-tx * st.near, st.near], 'rgba(253,224,71,.4)', 1, [4, 4]); line(map, [0, 0], [tx * st.near, st.near], 'rgba(253,224,71,.4)', 1, [4, 4]);
        poly(map, R.eye.map((p) => [p[0], -p[2]]), 'rgba(96,165,250,.35)', '#93c5fd');
        R.eye.forEach((p, i) => dot(map, [p[0], -p[2]], VCOL[i], 'v' + i));
        const [cx, cy] = map(0, 0); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx, cy - 8 * dpr()); g.lineTo(cx - 6 * dpr(), cy + 4 * dpr()); g.lineTo(cx + 6 * dpr(), cy + 4 * dpr()); g.fill();
        g.font = `${10 * dpr()}px sans-serif`; g.textAlign = 'right'; g.fillStyle = 'rgba(253,224,71,.85)';
        const [nx, ny] = map(-tx * st.near, st.near); g.fillText('near', nx - 4 * dpr(), ny);
        const [fx, fy] = map(-tx * st.farE, st.farE); g.fillText('far', fx - 4 * dpr(), fy + 10 * dpr());
        title(r, '2  Eye coords, top view (x, −z)', act === 1);

        // 3. clip / NDC (x-y); the unit square is the visible region
        r = panelRect(2); map = mapper(r, -2.2, 2.2, -1.65, 1.65, pad);
        g.save(); g.beginPath(); g.rect(r.x + 3, r.y + 3, r.w - 6, r.h - 6); g.clip();
        poly(map, [[-1, -1], [1, -1], [1, 1], [-1, 1]], 'rgba(255,255,255,.05)', 'rgba(255,255,255,.7)');
        const ok = R.ndc.every(Boolean);
        if (ok) poly(map, R.ndc, null, 'rgba(147,197,253,.8)', [5, 4]);
        poly(map, R.polyNdc, 'rgba(96,165,250,.45)', '#bfdbfe');
        R.polyNdc.forEach((p) => dot(map, p, '#e5e7eb'));
        R.ndc.forEach((p, i) => { if (p) dot(map, p, outside(R.clip[i]).length ? '#ef4444' : VCOL[i], 'v' + i); });
        g.restore();
        title(r, `3  Clip → NDC (x/w, y/w): ${R.poly.length} vertices after clipping`, act === 2);

        // 4. window coordinates: window rectangle, viewport and the clipped polygon (y up)
        r = panelRect(3); map = mapper(r, 0, WIN.w, 0, WIN.h, pad);
        poly(map, [[0, 0], [WIN.w, 0], [WIN.w, WIN.h], [0, WIN.h]], 'rgba(255,255,255,.04)', 'rgba(255,255,255,.4)');
        poly(map, [[0, 0], [st.vpw, 0], [st.vpw, st.vph], [0, st.vph]], 'rgba(253,224,71,.07)', 'rgba(253,224,71,.8)');
        g.save(); const [ax, ay] = map(0, st.vph), [bx, by] = map(st.vpw, 0); g.beginPath(); g.rect(ax, ay, bx - ax, by - ay); g.clip();
        poly(map, R.polyWin, 'rgba(96,165,250,.55)', '#bfdbfe'); g.restore();
        R.polyWin.forEach((p) => dot(map, p, '#e5e7eb'));
        const [ox, oy] = map(0, 0); g.fillStyle = 'rgba(255,255,255,.7)'; g.font = `${10 * dpr()}px sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('(0,0)', ox + 2, oy + 2);
        title(r, `4  Window coords: viewport ${st.vpw}×${st.vph} in ${WIN.w}×${WIN.h}`, act === 3);

        writeTable();
      }

      const f2 = (a) => '(' + a.map((x) => ui.fmt(x, 2)).join(', ') + ')';
      function writeTable() {
        const s = STAGES[st.step];
        const rows = [
          ['obj', 'Object', OBJ.map((p) => f2(p))],
          ['eye', 'Eye', R.eye.map((p) => f2(p))],
          ['clip', 'Clip', R.clip.map((c) => { const o = outside(c); return o.length ? `<span style="color:var(--bad)">${f2(c)}<br><small>outside: ${o.join(', ')}</small></span>` : f2(c); })],
          ['clipped', 'Clipping', R.clip.map((c) => (outside(c).length ? '<span style="color:var(--bad)">clipped away / cut</span>' : '<span style="color:var(--good)">inside, kept</span>'))],
          ['ndc', 'NDC', R.ndc.map((n, i) => (n ? (outside(R.clip[i]).length ? `<span style="color:var(--bad)">${f2(n)}</span>` : f2(n)) : '<span style="color:var(--bad)">w ≤ 0 (behind the eye)</span>'))],
          ['win', 'Window', R.win.map((w, i) => (w ? (outside(R.clip[i]).length ? `<span style="color:var(--bad)">${f2(w)}</span>` : f2(w)) : '—'))],
        ];
        let h = `<div style="margin-bottom:6px"><b>Stage ${st.step + 1}/6: ${s.name}.</b> ${s.note}</div>`;
        h += '<div style="overflow-x:auto"><table class="pl-tbl"><tr><th></th><th style="color:#f87171">v0</th><th style="color:#4ade80">v1</th><th style="color:#60a5fa">v2</th></tr>';
        rows.forEach(([k, name, cells]) => {
          const on = k === s.key;
          h += `<tr class="${on ? 'on' : ''}"><th>${name}</th>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`;
        });
        h += '</table></div>';
        h += `<div style="margin-top:6px;font-size:13px">After clipping: <b>${R.poly.length}</b> vertices${R.poly.length ? ' (window coords): ' + R.polyWin.map((w) => '(' + w[0].toFixed(0) + ', ' + w[1].toFixed(0) + ')').join(' ') : ' (triangle completely outside the view volume)'}</div>`;
        const mat = s.key === 'eye' || s.key === 'obj' ? ui.matrix(R.MV, 'MV') : s.key === 'win' ? ui.matrix(R.VP, 'Viewport') : ui.matrix(R.P, 'P');
        h += `<div style="margin-top:6px">${mat}</div>`;
        info.innerHTML = h;
      }

      // ---------------- controls
      const styleEl = document.createElement('style');
      styleEl.textContent = '.pl-tbl{border-collapse:collapse;font-family:ui-monospace,Consolas,monospace;font-size:12px}.pl-tbl th,.pl-tbl td{border:1px solid var(--border);padding:3px 6px;text-align:left;vertical-align:top}.pl-tbl tr.on td,.pl-tbl tr.on th{background:var(--warn-bg)}';
      panel.appendChild(styleEl);
      const nav = ui.html(panel, ''); nav.className = 'row'; nav.style.gap = '6px';
      const label = document.createElement('div');
      ui.button(nav, '◀ Prev stage', () => { st.step = (st.step + STAGES.length - 1) % STAGES.length; update(); });
      ui.button(nav, 'Next stage ▶', () => { st.step = (st.step + 1) % STAGES.length; update(); });
      panel.appendChild(label); label.style.fontSize = '13px';
      const S = (lbl, key, min, max, step, unit = '') => ui.slider(panel, { label: lbl, min, max, step, value: st[key], unit }, (v) => { st[key] = v; draw(); });
      S('Rotate y (θ<sub>y</sub>)', 'ry', -180, 180, 1, '°'); S('Rotate x (θ<sub>x</sub>)', 'rx', -90, 90, 1, '°');
      S('Translate x (t<sub>x</sub>)', 'tx', -4, 4, 0.1); S('Translate y (t<sub>y</sub>)', 'ty', -3, 3, 0.1); S('Translate z (t<sub>z</sub>)', 'tz', -12, 1, 0.1);
      S('fovy', 'fovy', 10, 150, 1, '°'); S('near', 'near', 0.1, 4, 0.1); S('far', 'far', 2, 30, 0.5);
      S('Viewport width', 'vpw', 100, 800, 10, ' px'); S('Viewport height', 'vph', 100, 600, 10, ' px');
      function update() { label.innerHTML = `Stage <b>${st.step + 1}</b>: ${STAGES[st.step].name}`; draw(); }

      const ro = new ResizeObserver(() => draw()); ro.observe(canvas);
      update();
      return () => { ro.disconnect(); };
    },
  });
})();
