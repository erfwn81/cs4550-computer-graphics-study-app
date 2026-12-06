/* Graphics Lab demo: the lookAt camera (Chapter 5).
   World overview with the camera's u, v, n frame and frustum, plus an inset showing what that camera sees. */
(function () {
  'use strict';
  const L = window.LabCore, m4 = L.m4, v3 = L.v3, fmt = L.ui.fmt;

  // ---------------------------------------------------------------- small 3D kit (lit or flat triangles/lines + label overlay)
  const VS = `#version 300 es
in vec3 aPos; in vec3 aNor; in vec3 aCol;
uniform mat4 uMVP; uniform mat3 uNormal;
out vec3 vCol; out vec3 vN;
void main() { vCol = aCol; vN = uNormal * aNor; gl_Position = uMVP * vec4(aPos, 1.0); }`;
  const FS = `#version 300 es
precision highp float;
in vec3 vCol; in vec3 vN;
uniform vec4 uColor; uniform bool uLit;
out vec4 outColor;
void main() {
  vec3 c = vCol * uColor.rgb;
  // two-sided diffuse so reflected (inside-out) shapes still look solid
  if (uLit) { float d = abs(dot(normalize(vN), normalize(vec3(0.45, 0.8, 0.55)))); c *= 0.35 + 0.65 * d; }
  outColor = vec4(c, uColor.a);
}`;
  function makeKit(canvas) {
    const gl = L.context(canvas);
    const prog = L.program(gl, VS, FS), vao = gl.createVertexArray();
    const att = ['aPos', 'aNor', 'aCol'].map((n) => ({ n, loc: prog.attrib(n), buf: gl.createBuffer() }));
    const host = canvas.parentElement, oldPos = host.style.position;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const oc = document.createElement('canvas'); oc.style.cssText = 'position:absolute;pointer-events:none'; host.appendChild(oc);
    const ctx = oc.getContext('2d');
    const K = {
      gl, ctx,
      get w() { return canvas.clientWidth || 640; }, get h() { return canvas.clientHeight || 480; },
      size() {
        L.resize(canvas, gl);
        oc.style.left = canvas.offsetLeft + 'px'; oc.style.top = canvas.offsetTop + 'px'; oc.style.width = K.w + 'px'; oc.style.height = K.h + 'px';
        if (oc.width !== canvas.width || oc.height !== canvas.height) { oc.width = canvas.width; oc.height = canvas.height; }
        ctx.setTransform(canvas.width / K.w, 0, 0, canvas.height / K.h, 0, 0); ctx.clearRect(0, 0, K.w, K.h);
      },
      /** vp = {x, y, w, h} in CSS pixels, origin top-left. */
      viewport(vp, clear) {
        const sx = canvas.width / K.w, sy = canvas.height / K.h;
        const x = Math.round(vp.x * sx), y = Math.round((K.h - vp.y - vp.h) * sy), w = Math.round(vp.w * sx), h = Math.round(vp.h * sy);
        gl.viewport(x, y, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(x, y, w, h);
        if (clear) { gl.clearColor(clear[0], clear[1], clear[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
      },
      draw(mode, pos, mvp, o = {}) {
        gl.useProgram(prog.program); gl.bindVertexArray(vao);
        const data = { aPos: pos, aNor: o.nor, aCol: o.col };
        for (const a of att) {
          if (a.loc < 0) continue;
          if (data[a.n]) { gl.bindBuffer(gl.ARRAY_BUFFER, a.buf); gl.bufferData(gl.ARRAY_BUFFER, data[a.n] instanceof Float32Array ? data[a.n] : new Float32Array(data[a.n]), gl.DYNAMIC_DRAW); gl.vertexAttribPointer(a.loc, 3, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(a.loc); }
          else { gl.disableVertexAttribArray(a.loc); if (a.n === 'aCol') gl.vertexAttrib3f(a.loc, 1, 1, 1); else gl.vertexAttrib3f(a.loc, 0, 0, 1); }
        }
        gl.uniformMatrix4fv(prog.uniform('uMVP'), false, mvp);
        gl.uniformMatrix3fv(prog.uniform('uNormal'), false, m4.normalMatrix(o.model || m4.identity()));
        gl.uniform4fv(prog.uniform('uColor'), o.color || [1, 1, 1, 1]); gl.uniform1i(prog.uniform('uLit'), o.lit ? 1 : 0);
        gl.drawArrays(mode, 0, pos.length / 3);
      },
      project(mvp, p, vp) { const c = m4.apply(mvp, [p[0], p[1], p[2], 1]); if (c[3] <= 1e-6) return null; return [vp.x + (c[0] / c[3] * 0.5 + 0.5) * vp.w, vp.y + (0.5 - c[1] / c[3] * 0.5) * vp.h]; },
      label(text, xy, color, dx = 6, dy = -6) {
        if (!xy) return; ctx.font = '600 13px system-ui, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.fillStyle = color;
        ctx.strokeText(text, xy[0] + dx, xy[1] + dy); ctx.fillText(text, xy[0] + dx, xy[1] + dy);
      },
      dispose() {
        oc.remove(); host.style.position = oldPos;
        att.forEach((a) => gl.deleteBuffer(a.buf)); gl.deleteVertexArray(vao); gl.deleteProgram(prog.program);
      },
    };
    return K;
  }
  // Mesh helpers: {pos, nor} arrays of non-indexed triangles.
  function box(min, max) {
    const c = L.meshes.cube(1), pos = [], nor = Array.from(c.normals);
    for (let i = 0; i < c.positions.length; i += 3) for (let k = 0; k < 3; k++) pos.push(min[k] + (c.positions[i + k] + 0.5) * (max[k] - min[k]));
    return { pos, nor };
  }
  function merge(...ms) { return { pos: ms.flatMap((m) => m.pos), nor: ms.flatMap((m) => m.nor) }; }
  /** Arrow from a to b made of a thin cylinder and a cone (triangles with normals). */
  function arrowMesh(a, b, r = 0.03, head = 0.18) {
    const d = v3.sub(b, a), len = v3.len(d); if (len < 1e-6) return { pos: [], nor: [] };
    const z = v3.norm(d), t = Math.abs(z[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], x = v3.norm(v3.cross(t, z)), y = v3.cross(z, x);
    const h = Math.min(head, len * 0.4), N = 12, pos = [], nor = [];
    const at = (s, ang, rad) => v3.add(a, v3.add(v3.scale(z, s), v3.add(v3.scale(x, Math.cos(ang) * rad), v3.scale(y, Math.sin(ang) * rad))));
    const rd = (ang) => v3.add(v3.scale(x, Math.cos(ang)), v3.scale(y, Math.sin(ang)));
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * 2 * Math.PI, a1 = ((i + 1) / N) * 2 * Math.PI, s = len - h;
      const p00 = at(0, a0, r), p01 = at(0, a1, r), p10 = at(s, a0, r), p11 = at(s, a1, r);
      pos.push(...p00, ...p01, ...p11, ...p00, ...p11, ...p10); nor.push(...rd(a0), ...rd(a1), ...rd(a1), ...rd(a0), ...rd(a1), ...rd(a0));
      const c0 = at(s, a0, r * 3), c1 = at(s, a1, r * 3);
      pos.push(...c0, ...c1, ...b); nor.push(...rd(a0), ...rd(a1), ...z);
    }
    return { pos, nor };
  }

  // ---------------------------------------------------------------- scene
  const SCENE = [
    { m: box([-0.5, 0, -0.5], [0.5, 1, 0.5]), c: [0.9, 0.3, 0.3] },
    { m: box([2, 0, -2], [3, 0.8, -1]), c: [0.35, 0.8, 0.4] },
    { m: box([-2.4, 0, -2.4], [-1.6, 2, -1.6]), c: [0.35, 0.55, 1] },
    { m: box([-1.8, 0, 1.6], [-1.2, 0.6, 2.2]), c: [0.95, 0.85, 0.3] },
    { m: box([1.3, 0, 1.5], [2.1, 0.4, 2.3]), c: [0.85, 0.5, 0.95] },
  ];
  const GRID = []; for (let i = -6; i <= 6; i++) GRID.push(i, 0, -6, i, 0, 6, -6, 0, i, 6, 0, i);
  const NDC = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
  const EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  const v3f = (a, d = 3) => `(${a.map((x) => fmt(x, d)).join(', ')})`;

  L.register({
    id: 'camera',
    title: 'lookAt explorer: eye, at, up and the u v n frame',
    chapter: 5,
    topics: ['viewing'],
    supplemental: false,
    summary: 'Move eye, at and up; see the camera frame u, v, n, the view frustum in the world, and the image the camera produces.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>The large view is a world overview (drag to orbit, scroll to zoom). The small camera body sits at <b>eye</b> and looks at the yellow marker <b>at</b>. Its axes are drawn as $u$ (red), $v$ (green) and $n$ (blue), and the yellow wireframe is its view frustum. The inset in the corner is the image this camera produces with <code>perspective(fovy, aspect, near, far)</code>. The panel lists $u$, $v$, $n$ and the view matrix.</p>
<h2>The math</h2>
<p>The textbook's <code>lookAt(eye, at, up)</code> builds an orthonormal camera frame:
$$n = \frac{eye - at}{\lVert eye - at\rVert},\qquad u = \frac{up \times n}{\lVert up \times n\rVert},\qquad v = n \times u.$$
The camera looks down $-n$. $u$ points to the right in the image and $v$ points up. The view matrix is a rotation (the rows are $u$, $v$, $n$) times a translation that moves the eye to the origin:
$$V=\begin{bmatrix}u_x&u_y&u_z&-u\cdot eye\\ v_x&v_y&v_z&-v\cdot eye\\ n_x&n_y&n_z&-n\cdot eye\\0&0&0&1\end{bmatrix} = \begin{bmatrix}u^T&0\\v^T&0\\n^T&0\\0&1\end{bmatrix} T(-eye).$$
After $V$, the eye is at the origin and <em>at</em> lies on the negative $z$ axis at distance $\lVert eye - at\rVert$.</p>
<p>The <code>up</code> vector does not have to be perpendicular to the view direction. Only its component perpendicular to $n$ matters, because the cross product discards the rest. If <code>up</code> is parallel to $eye - at$, then $up \times n = 0$ and the frame is undefined.</p>
<p><b>Convention note.</b> Some sources, including some exam answer choices, define the "view direction" $n' = \text{normalize}(at - eye) = -n$ and then $u = \text{normalize}(n' \times up)$, $v = u \times n'$. This gives the same $u$ and $v$ and the same matrix (its third row is written $-n'$). Read carefully whether a question wants $n$ (pointing back toward the viewer) or $n'$ (pointing toward the scene).</p>
<h2>Try this</h2>
<ul>
<li>Tilt <code>up</code> to $(1, 1, 0)$. The image rolls. Then try $(0, 5, 0)$: nothing changes, because only the direction of up matters.</li>
<li>Press <em>Top view</em>. Looking straight down with $up = (0, 1, 0)$ is degenerate, so the preset uses $up = (0, 0, -1)$. Then set up back to $(0, 1, 0)$ and watch the warning appear.</li>
<li>Check $V \cdot at$ in the panel: it is always $(0, 0, -d, 1)$.</li>
<li>Turn on the convention note and compare $n$ and $n'$.</li>
</ul>
<h2>Exam connection</h2>
<p>Typical questions give <code>eye</code>, <code>at</code> and <code>up</code> and ask for $n$, $u$ or $v$, or for the view matrix, or ask what happens when <code>up</code> is parallel to the line of sight. Work the cross products in the textbook's order ($u = up \times n$, $v = n \times u$) and normalize. Watch for options that list $-n$.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const K = makeKit(canvas), gl = K.gl;
      const S = { eye: [4, 3, 6], at: [0, 0.5, 0], up: [0, 1, 0], fovy: 45, near: 1, far: 12, frustum: true, alt: false };
      let raf = 0; const request = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
      const orb = L.orbit(canvas, { yaw: 55, pitch: 30, dist: 24 }, request);

      function camera() {
        const d = v3.sub(S.eye, S.at), dist = v3.len(d);
        const n = v3.norm(d), cr = v3.cross(S.up, n);
        const bad = dist < 1e-4 ? 'eye and at coincide' : v3.len(cr) < 1e-4 * Math.max(1e-9, v3.len(S.up)) || v3.len(S.up) < 1e-6 ? 'up is parallel to the view direction (up × n = 0)' : '';
        const u = v3.norm(cr), v = v3.cross(n, u);
        return { n, u, v, dist, bad, V: m4.lookAt(S.eye, S.at, S.up) };
      }

      function drawScene(PV) {
        K.draw(gl.LINES, GRID, PV, { color: [0.25, 0.28, 0.38, 1] });
        for (const o of SCENE) K.draw(gl.TRIANGLES, o.m.pos, PV, { nor: o.m.nor, color: [...o.c, 1], lit: true });
        K.draw(gl.LINES, [0, 0.01, 0, 1.5, 0.01, 0, 0, 0.01, 0, 0, 1.5, 0, 0, 0.01, 0, 0, 0.01, 1.5], PV, { col: [1, 0.3, 0.3, 1, 0.3, 0.3, 0.3, 1, 0.4, 0.3, 1, 0.4, 0.4, 0.6, 1, 0.4, 0.6, 1] });
      }

      function render() {
        K.size();
        const cam = camera();
        const full = { x: 0, y: 0, w: K.w, h: K.h };
        const iw = Math.round(K.w * 0.42), ih = Math.round(iw * 0.75), inset = { x: K.w - iw - 10, y: K.h - ih - 10, w: iw, h: ih };
        const P = m4.perspective(S.fovy, inset.w / inset.h, S.near, S.far);
        gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);

        // --- world overview
        K.viewport(full, [0.043, 0.055, 0.1]);
        const tgt = [0, 1.5, 0], OV = m4.mul(m4.perspective(45, full.w / full.h, 0.1, 200), m4.lookAt(v3.add(tgt, orb.eye()), tgt, [0, 1, 0]));
        drawScene(OV);
        const cb = box([-0.18, -0.18, -0.18], [0.18, 0.18, 0.18]);
        K.draw(gl.TRIANGLES, cb.pos, m4.mul(OV, m4.translate(...S.eye)), { nor: cb.nor, color: [0.85, 0.85, 0.9, 1], lit: true });
        const am = box([-0.08, -0.08, -0.08], [0.08, 0.08, 0.08]);
        K.draw(gl.TRIANGLES, am.pos, m4.mul(OV, m4.translate(...S.at)), { nor: am.nor, color: [1, 0.9, 0.2, 1], lit: true });
        K.draw(gl.LINES, [...S.eye, ...S.at], OV, { color: [1, 0.9, 0.2, 0.8] });
        if (!cam.bad) {
          const len = 1.4;
          [[cam.u, [1, 0.3, 0.3]], [cam.v, [0.3, 0.9, 0.4]], [cam.n, [0.35, 0.55, 1]]].forEach(([a, c]) => {
            const m = arrowMesh(S.eye, v3.add(S.eye, v3.scale(a, len)), 0.03, 0.2); K.draw(gl.TRIANGLES, m.pos, OV, { nor: m.nor, color: [...c, 1], lit: true });
          });
          if (S.alt) { const m = arrowMesh(S.eye, v3.sub(S.eye, v3.scale(cam.n, len)), 0.03, 0.2); K.draw(gl.TRIANGLES, m.pos, OV, { nor: m.nor, color: [0.2, 0.9, 0.9, 1], lit: true }); }
          if (S.frustum) {
            // frustum corners: inverse(P V) maps the NDC cube back to world space
            const inv = m4.inverse(m4.mul(P, cam.V));
            const C = NDC.map((p) => { const q = m4.apply(inv, [...p, 1]); return [q[0] / q[3], q[1] / q[3], q[2] / q[3]]; });
            const lines = []; EDGES.forEach(([a, b]) => lines.push(...C[a], ...C[b])); [0, 1, 2, 3].forEach((i) => lines.push(...S.eye, ...C[i]));
            K.draw(gl.LINES, lines, OV, { color: [1, 0.85, 0.3, 1] });
            gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
            K.draw(gl.TRIANGLES, [...C[0], ...C[1], ...C[2], ...C[0], ...C[2], ...C[3]], OV, { color: [1, 0.85, 0.3, 0.18] });
            gl.depthMask(true); gl.disable(gl.BLEND);
          }
        }
        // the raw up vector, drawn from the eye (thin, white)
        const upd = v3.len(S.up) > 1e-6 ? v3.scale(v3.norm(S.up), 0.9) : [0, 0, 0];
        K.draw(gl.LINES, [...S.eye, ...v3.add(S.eye, upd)], OV, { color: [1, 1, 1, 0.9] });

        K.label('eye', K.project(OV, S.eye, full), '#e5e7eb', 10, 16); K.label('at', K.project(OV, S.at, full), '#fde047', 8, 14);
        K.label('up', K.project(OV, v3.add(S.eye, upd), full), '#ffffff', 4, -4);
        if (!cam.bad) {
          K.label('u', K.project(OV, v3.add(S.eye, v3.scale(cam.u, 1.6)), full), '#f87171', -4, 4);
          K.label('v', K.project(OV, v3.add(S.eye, v3.scale(cam.v, 1.6)), full), '#4ade80', -4, 4);
          K.label('n', K.project(OV, v3.add(S.eye, v3.scale(cam.n, 1.6)), full), '#60a5fa', -4, 4);
          if (S.alt) K.label("n' = −n", K.project(OV, v3.sub(S.eye, v3.scale(cam.n, 1.7)), full), '#22d3ee', -4, 4);
        }
        K.ctx.font = '12px system-ui, sans-serif'; K.ctx.fillStyle = 'rgba(255,255,255,.6)'; K.ctx.fillText('World overview: drag to orbit, scroll to zoom', 10, 18);

        // --- what the camera sees (inset)
        K.viewport(inset, [0.09, 0.1, 0.16]);
        if (!cam.bad) drawScene(m4.mul(P, cam.V));
        gl.disable(gl.SCISSOR_TEST);
        const c = K.ctx; c.strokeStyle = cam.bad ? '#f87171' : '#fde047'; c.lineWidth = 2; c.strokeRect(inset.x, inset.y, inset.w, inset.h);
        c.font = '600 12px system-ui, sans-serif'; c.fillStyle = '#fde047'; c.fillText('Camera view: P · V', inset.x + 6, inset.y + 16);
        if (cam.bad) { c.fillStyle = '#f87171'; c.font = '600 13px system-ui, sans-serif'; const lines = ['lookAt undefined:', ...cam.bad.replace(' (', '\n(').split('\n')]; lines.forEach((t, i) => c.fillText(t, inset.x + 10, inset.y + inset.h / 2 - 16 + i * 18)); }
        numbers(cam);
      }

      // ---------------------------------------------------------------- panel
      const sl = {};
      const grp = (title, key, lo, hi, step) => {
        L.ui.html(panel, `<b>${title}</b>`);
        sl[key] = ['x', 'y', 'z'].map((a, i) => L.ui.slider(panel, { label: key + '<sub>' + a + '</sub>', min: lo, max: hi, step, value: S[key][i] }, (x) => { S[key][i] = x; request(); }));
      };
      grp('Eye (camera position)', 'eye', -8, 8, 0.1);
      grp('At (look-at point)', 'at', -4, 4, 0.1);
      grp('Up vector', 'up', -1, 1, 0.05);
      L.ui.slider(panel, { label: 'fovy', min: 15, max: 110, step: 1, value: 45, unit: '°' }, (x) => { S.fovy = x; request(); });
      L.ui.checkbox(panel, 'Show view frustum (near 1, far 12)', true, (c) => { S.frustum = c; request(); });
      L.ui.checkbox(panel, "Convention note: n' = normalize(at − eye)", false, (c) => { S.alt = c; request(); });
      const preset = (e, a, u) => { e.forEach((x, i) => sl.eye[i].set(x)); a.forEach((x, i) => sl.at[i].set(x)); u.forEach((x, i) => sl.up[i].set(x)); };
      const row = L.ui.html(panel, ''); row.className = 'row';
      L.ui.button(row, 'Default', () => preset([4, 3, 6], [0, 0.5, 0], [0, 1, 0]));
      L.ui.button(row, 'Front view', () => preset([0, 1, 7], [0, 1, 0], [0, 1, 0]));
      L.ui.button(row, 'Top view (up = −z)', () => preset([0, 8, 0], [0, 0, 0], [0, 0, -1]));
      L.ui.button(row, 'Rolled camera', () => preset([4, 3, 6], [0, 0.5, 0], [1, 1, 0]));
      const out = L.ui.html(panel, '');

      function numbers(cam) {
        if (cam.bad) {
          out.innerHTML = `<div class="note"><b>Warning:</b> ${cam.bad}. The cross product up × n is the zero vector, so u (and then v) cannot be normalized. Change up or move the eye.</div>`;
          info.innerHTML = `<div class="meta">eye ${v3f(S.eye, 1)}, at ${v3f(S.at, 1)}, up ${v3f(S.up, 2)}</div>`;
          return;
        }
        const atEye = m4.apply(cam.V, [...S.at, 1]);
        let h = `<div style="font-family:var(--mono);font-size:13px;line-height:1.6">
          <span style="color:#3b82f6">n</span> = normalize(eye − at) = ${v3f(cam.n)}<br>
          <span style="color:#ef4444">u</span> = normalize(up × n) = ${v3f(cam.u)}<br>
          <span style="color:#16a34a">v</span> = n × u = ${v3f(cam.v)}</div>`;
        const upPerp = v3.dot(v3.norm(S.up), cam.n);
        if (Math.abs(upPerp) > 0.95) h += `<div class="note">up is nearly parallel to the view direction (|up·n| = ${fmt(Math.abs(upPerp), 3)}); the frame is numerically unstable.</div>`;
        h += L.ui.matrix(cam.V, 'V = lookAt(eye, at, up)', 3);
        if (S.alt) h += `<div class="callout" style="font-size:13px;border-left:4px solid #22d3ee;padding:6px 10px;margin:4px 0"><b>Alternative convention</b><br>n' = normalize(at − eye) = ${v3f(v3.scale(cam.n, -1))} = −n<br>u = normalize(n' × up) = ${v3f(cam.u)} (same)<br>v = u × n' = ${v3f(cam.v)} (same)<br>Same matrix: its third row is −n'.</div>`;
        out.innerHTML = h;
        info.innerHTML = `<div class="meta">V · at = (${atEye.map((x) => fmt(x)).join(', ')}): the look-at point lands on the −z axis at distance ‖eye − at‖ = ${fmt(cam.dist)}. &nbsp; V · eye = (0, 0, 0, 1).</div>`;
      }

      const ro = new ResizeObserver(request); ro.observe(canvas);
      render();
      return () => { cancelAnimationFrame(raf); ro.disconnect(); orb.dispose(); K.dispose(); };
    },
  });
})();
