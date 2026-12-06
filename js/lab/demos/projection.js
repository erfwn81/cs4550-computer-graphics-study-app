/* Graphics Lab demo: orthographic vs perspective projection and depth precision (Chapter 5).
   The camera sits at the origin of eye space looking down -z, so the projection matrix alone forms the image. */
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

  // ---------------------------------------------------------------- scene in eye coordinates (camera at origin, looking down -z)
  const SCENE = [
    { m: box([-1.9, -1, -3], [-0.9, 0, -2]), c: [0.9, 0.3, 0.3] },
    { m: box([0.6, -1, -5.2], [1.6, 0, -4.2]), c: [0.35, 0.8, 0.4] },
    { m: box([-1.2, -1, -8], [-0.2, 1, -7]), c: [0.35, 0.55, 1] },
    { m: box([1.5, -1, -11], [2.5, 0, -10]), c: [0.95, 0.85, 0.3] },
    { m: box([-3.2, -1, -14], [-2.2, 0.5, -13]), c: [0.85, 0.5, 0.95] },
  ];
  const GRID = []; for (let i = -4; i <= 4; i++) GRID.push(i, -1, 0, i, -1, -16); for (let z = 0; z >= -16; z -= 1) GRID.push(-4, -1, z, 4, -1, z);
  const NDC = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
  const EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];

  L.register({
    id: 'projection',
    title: 'Orthographic vs perspective projection',
    chapter: 5,
    topics: ['projection', 'viewing'],
    supplemental: false,
    summary: 'Switch between ortho, perspective and frustum; shape the view volume, read the projection matrix, and see why perspective depth is nonlinear.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>The overview shows eye space: the camera (white box) is at the origin looking down $-z$, and the yellow wireframe is the view volume that the projection matrix maps to the clip cube $[-1,1]^3$. The inset shows the resulting image. Below the canvas, the plot shows NDC depth $z_{ndc}$ against eye-space distance $d = -z_e$. The readout slider places a point at distance $d$ and lists its clip coordinates.</p>
<h2>The math</h2>
<p><b>Orthographic</b>, <code>ortho(l, r, b, t, n, f)</code>, is a translation and scale that maps the box $[l,r]\times[b,t]\times[-n,-f]$ to the cube:
$$P_o=\begin{bmatrix}\frac{2}{r-l}&0&0&-\frac{r+l}{r-l}\\0&\frac{2}{t-b}&0&-\frac{t+b}{t-b}\\0&0&-\frac{2}{f-n}&-\frac{f+n}{f-n}\\0&0&0&1\end{bmatrix}.$$
$w$ stays 1, so size does not depend on distance and depth is <em>linear</em> in $d$.</p>
<p><b>Perspective</b>, <code>frustum(l, r, b, t, n, f)</code> (and <code>perspective(fovy, aspect, n, f)</code> with $t = n\tan(\text{fovy}/2)$, $r = t\cdot\text{aspect}$), puts $-z_e$ into $w$:
$$P_p=\begin{bmatrix}\frac{2n}{r-l}&0&\frac{r+l}{r-l}&0\\0&\frac{2n}{t-b}&\frac{t+b}{t-b}&0\\0&0&-\frac{f+n}{f-n}&-\frac{2fn}{f-n}\\0&0&-1&0\end{bmatrix},\qquad z_{ndc}=\frac{z_{clip}}{w_{clip}}=\frac{f+n}{f-n}-\frac{2fn}{(f-n)\,d}.$$
Dividing by $w = d$ makes distant objects smaller (foreshortening). Depth becomes a function of $1/d$: most of the $[-1, 1]$ range is used up close to the near plane. $z_{ndc} = 0$ already at $d = 2fn/(f+n)$, so a small near value wastes depth-buffer precision on the far part of the scene.</p>
<h2>Try this</h2>
<ul>
<li>In perspective mode, drag <em>near</em> down to 0.05 and watch the curve become a near-vertical jump followed by a long flat stretch. Flat means many distances share almost the same depth value, which leads to z-fighting.</li>
<li>Compare an orthographic view: parallel edges stay parallel and the far cubes are as large as the near ones.</li>
<li>Set <code>aspect</code> to 1 while the inset stays 4:3. The image is stretched horizontally because the viewport and the projection disagree.</li>
<li>Make an off-center frustum ($l \ne -r$). The third column of $P$ becomes nonzero and the volume leans to one side.</li>
<li>Move the readout point outside $[n, f]$: $|z_{ndc}| > 1$, so the point is clipped.</li>
</ul>
<h2>Exam connection</h2>
<p>Know which parameters each call takes and what they mean (near and far are positive <em>distances</em> in front of the camera, even though the volume spans $z = -n$ to $z = -f$), that orthographic keeps $w = 1$ while perspective sets $w = -z_e$, that perspective division happens after the projection matrix, and that $z_{ndc}$ is nonlinear in depth. A typical numeric question: apply $P$ to a point and divide by $w$.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const K = makeKit(canvas), gl = K.gl;
      const S = {
        mode: 'persp',
        o: { l: -3, r: 3, b: -2.25, t: 2.25, n: 1, f: 12 },
        p: { fovy: 50, aspect: 1.33, n: 1, f: 12 },
        fr: { l: -0.8, r: 0.8, b: -0.6, t: 0.6, n: 1, f: 12 },
        d: 4,
      };
      let raf = 0; const request = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
      const orb = L.orbit(canvas, { yaw: 62, pitch: 24, dist: 22 }, request);

      function proj() {
        if (S.mode === 'ortho') { const o = S.o; return { P: m4.ortho(o.l, o.r, o.b, o.t, o.n, o.f), n: o.n, f: o.f, ok: o.l < o.r && o.b < o.t && o.n < o.f, call: `ortho(${[o.l, o.r, o.b, o.t, o.n, o.f].map((x) => fmt(x, 2)).join(', ')})` }; }
        if (S.mode === 'persp') { const p = S.p; return { P: m4.perspective(p.fovy, p.aspect, p.n, p.f), n: p.n, f: p.f, ok: p.n > 0 && p.n < p.f, call: `perspective(${p.fovy}, ${fmt(p.aspect, 2)}, ${fmt(p.n, 2)}, ${fmt(p.f, 2)})` }; }
        const q = S.fr; return { P: m4.frustum(q.l, q.r, q.b, q.t, q.n, q.f), n: q.n, f: q.f, ok: q.l < q.r && q.b < q.t && q.n > 0 && q.n < q.f, call: `frustum(${[q.l, q.r, q.b, q.t, q.n, q.f].map((x) => fmt(x, 2)).join(', ')})` };
      }
      function drawScene(M) {
        K.draw(gl.LINES, GRID, M, { color: [0.25, 0.28, 0.38, 1] });
        for (const o of SCENE) K.draw(gl.TRIANGLES, o.m.pos, M, { nor: o.m.nor, color: [...o.c, 1], lit: true });
      }

      function render() {
        K.size();
        const pr = proj();
        const full = { x: 0, y: 0, w: K.w, h: K.h };
        const iw = Math.round(K.w * 0.4), ih = Math.round(iw * 0.75), inset = { x: K.w - iw - 10, y: K.h - ih - 10, w: iw, h: ih };
        gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);

        // --- overview of eye space
        K.viewport(full, [0.043, 0.055, 0.1]);
        const tgt = [0, 0, -6], OV = m4.mul(m4.perspective(45, full.w / full.h, 0.1, 200), m4.lookAt(v3.add(tgt, orb.eye()), tgt, [0, 1, 0]));
        drawScene(OV);
        const cb = box([-0.2, -0.15, -0.15], [0.2, 0.15, 0.25]);
        K.draw(gl.TRIANGLES, cb.pos, OV, { nor: cb.nor, color: [0.9, 0.9, 0.95, 1], lit: true });
        const dir = arrowMesh([0, 0, 0], [0, 0, -1.2], 0.025, 0.18); K.draw(gl.TRIANGLES, dir.pos, OV, { nor: dir.nor, color: [0.35, 0.55, 1, 1], lit: true });
        if (pr.ok) {
          // volume corners: inverse(P) maps the NDC cube back to eye space
          const inv = m4.inverse(pr.P);
          const C = NDC.map((p) => { const q = m4.apply(inv, [...p, 1]); return [q[0] / q[3], q[1] / q[3], q[2] / q[3]]; });
          const lines = []; EDGES.forEach(([a, b]) => lines.push(...C[a], ...C[b]));
          if (S.mode !== 'ortho') [0, 1, 2, 3].forEach((i) => lines.push(0, 0, 0, ...C[i]));
          K.draw(gl.LINES, lines, OV, { color: [1, 0.85, 0.3, 1] });
          gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
          const quad = (a, b, c, d) => [...C[a], ...C[b], ...C[c], ...C[a], ...C[c], ...C[d]];
          K.draw(gl.TRIANGLES, quad(0, 1, 2, 3), OV, { color: [1, 0.85, 0.3, 0.2] });
          K.draw(gl.TRIANGLES, quad(4, 5, 6, 7), OV, { color: [1, 0.55, 0.2, 0.12] });
          gl.depthMask(true); gl.disable(gl.BLEND);
          K.label('near', K.project(OV, C[3], full), '#fde047', 4, -4); K.label('far', K.project(OV, C[7], full), '#fb923c', 4, -4);
        }
        // readout point on the -z axis
        const pm = box([-0.1, -0.1, -0.1], [0.1, 0.1, 0.1]);
        K.draw(gl.TRIANGLES, pm.pos, m4.mul(OV, m4.translate(0, 0, -S.d)), { nor: pm.nor, color: [0.2, 0.9, 0.9, 1], lit: true });
        K.label('d', K.project(OV, [0, 0, -S.d], full), '#22d3ee', 8, -6);
        K.label('camera', K.project(OV, [0, 0.2, 0], full), '#e5e7eb', -50, -6);
        K.ctx.font = '12px system-ui, sans-serif'; K.ctx.fillStyle = 'rgba(255,255,255,.6)'; K.ctx.fillText('Eye-space overview: drag to orbit, scroll to zoom', 10, 18);

        // --- the image produced by P (viewport is 4:3)
        K.viewport(inset, [0.09, 0.1, 0.16]);
        if (pr.ok) drawScene(pr.P);
        gl.disable(gl.SCISSOR_TEST);
        const c = K.ctx; c.strokeStyle = '#fde047'; c.lineWidth = 2; c.strokeRect(inset.x, inset.y, inset.w, inset.h);
        c.font = '600 12px system-ui, sans-serif'; c.fillStyle = '#fde047'; c.fillText('Image: P only (4:3 viewport)', inset.x + 6, inset.y + 16);
        if (!pr.ok) { c.fillStyle = '#f87171'; c.fillText('Invalid volume (need l<r, b<t, 0<n<f)', inset.x + 8, inset.y + inset.h / 2); }
        numbers(pr);
      }

      // ---------------------------------------------------------------- panel
      L.ui.select(panel, 'Projection', [['ortho', 'ortho(l, r, b, t, near, far)'], ['persp', 'perspective(fovy, aspect, near, far)'], ['frustum', 'frustum(l, r, b, t, near, far)']], S.mode, (x) => { S.mode = x; show(); request(); });
      const boxes = {};
      const group = (key, defs) => {
        const b = document.createElement('div'); b.style.cssText = 'display:flex;flex-direction:column;gap:10px'; panel.appendChild(b); boxes[key] = b;
        defs.forEach(([k, label, min, max, step, unit]) => L.ui.slider(b, { label, min, max, step, value: S[key][k], unit: unit || '' }, (x) => { S[key][k] = x; request(); }));
      };
      group('o', [['l', 'left', -6, 0, 0.05], ['r', 'right', 0, 6, 0.05], ['b', 'bottom', -5, 0, 0.05], ['t', 'top', 0, 5, 0.05], ['n', 'near', -2, 10, 0.05], ['f', 'far', 1, 20, 0.1]]);
      group('p', [['fovy', 'fovy', 10, 150, 1, '°'], ['aspect', 'aspect', 0.5, 2.5, 0.01], ['n', 'near', 0.05, 6, 0.05], ['f', 'far', 1, 20, 0.1]]);
      group('fr', [['l', 'left', -2, 1, 0.05], ['r', 'right', -1, 2, 0.05], ['b', 'bottom', -1.5, 1, 0.05], ['t', 'top', -1, 1.5, 0.05], ['n', 'near', 0.05, 6, 0.05], ['f', 'far', 1, 20, 0.1]]);
      function show() { for (const k in boxes) boxes[k].style.display = (k === { ortho: 'o', persp: 'p', frustum: 'fr' }[S.mode]) ? 'flex' : 'none'; }
      show();
      L.ui.html(panel, '<b>Depth readout</b>');
      L.ui.slider(panel, { label: 'point at distance d (eye z = −d)', min: 0.1, max: 20, step: 0.05, value: S.d }, (x) => { S.d = x; request(); });
      const out = L.ui.html(panel, '');

      function numbers(pr) {
        const clip = m4.apply(pr.P, [0, 0, -S.d, 1]), zn = clip[2] / clip[3], inside = Math.abs(zn) <= 1;
        let h = `<div style="font-family:var(--mono);font-size:12.5px">${pr.call}</div>` + L.ui.matrix(pr.P, 'P', 3);
        h += `<div style="font-size:13px;line-height:1.6">Point (0, 0, ${fmt(-S.d)}, 1) →
          z<sub>clip</sub> = ${fmt(clip[2], 4)}, w<sub>clip</sub> = ${fmt(clip[3], 4)}<br>
          z<sub>ndc</sub> = z<sub>clip</sub> / w = <b>${fmt(zn, 4)}</b>, window depth (z<sub>ndc</sub>+1)/2 = ${fmt((zn + 1) / 2, 4)}
          ${inside ? '' : '<br><b style="color:var(--bad)">|z<sub>ndc</sub>| &gt; 1: outside the view volume, clipped</b>'}</div>`;
        if (!pr.ok) h += `<div class="note">The volume is invalid for these parameters.</div>`;
        out.innerHTML = h;
        plot(pr, zn);
      }

      // SVG plot of z_ndc as a function of eye distance d
      function plot(pr, znPt) {
        const W = 560, Hh = 230, ml = 48, mr = 14, mt = 14, mb = 36, dMax = 20;
        const X = (d) => ml + (d / dMax) * (W - ml - mr), Y = (z) => mt + (1 - (Math.max(-1.6, Math.min(1.6, z)) + 1.6) / 3.2) * (Hh - mt - mb);
        const zOf = (d) => { const c = m4.apply(pr.P, [0, 0, -d, 1]); return c[2] / c[3]; };
        let path = ''; if (pr.ok) { for (let i = 0; i <= 400; i++) { const d = 0.02 + (i / 400) * (dMax - 0.02); path += (i ? 'L' : 'M') + X(d).toFixed(1) + ' ' + Y(zOf(d)).toFixed(1); } }
        const ticksX = [0, 5, 10, 15, 20].map((d) => `<line x1="${X(d)}" y1="${Hh - mb}" x2="${X(d)}" y2="${Hh - mb + 4}" style="stroke:var(--muted)"/><text x="${X(d)}" y="${Hh - mb + 16}" text-anchor="middle">${d}</text>`).join('');
        const ticksY = [-1, -0.5, 0, 0.5, 1].map((z) => `<line x1="${ml}" y1="${Y(z)}" x2="${W - mr}" y2="${Y(z)}" style="stroke:var(--border)"/><text x="${ml - 6}" y="${Y(z) + 4}" text-anchor="end">${z}</text>`).join('');
        const half = S.mode === 'ortho' ? (pr.n + pr.f) / 2 : (2 * pr.f * pr.n) / (pr.f + pr.n);
        const vl = (d, t, col) => `<line x1="${X(d)}" y1="${mt}" x2="${X(d)}" y2="${Hh - mb}" style="stroke:${col};stroke-dasharray:5 4"/><text x="${X(d) + 3}" y="${mt + 10}" style="fill:${col}">${t}</text>`;
        info.innerHTML = `<svg viewBox="0 0 ${W} ${Hh}" style="width:100%;max-width:${W}px;font:11px system-ui,sans-serif;fill:var(--text);background:var(--surface);border:1px solid var(--border);border-radius:10px">
          ${ticksY}${ticksX}
          <line x1="${ml}" y1="${Hh - mb}" x2="${W - mr}" y2="${Hh - mb}" style="stroke:var(--text)"/><line x1="${ml}" y1="${mt}" x2="${ml}" y2="${Hh - mb}" style="stroke:var(--text)"/>
          ${pr.ok ? vl(pr.n, 'near', '#ca8a04') + vl(pr.f, 'far', '#ea580c') : ''}
          ${pr.ok ? `<line x1="${X(pr.n)}" y1="${Y(-1)}" x2="${X(pr.f)}" y2="${Y(1)}" style="stroke:var(--muted);stroke-dasharray:2 4"/>` : ''}
          <path d="${path}" style="fill:none;stroke:var(--accent);stroke-width:2.5"/>
          ${pr.ok ? `<circle cx="${X(Math.min(dMax, S.d))}" cy="${Y(znPt)}" r="5" style="fill:#0891b2"/>` : ''}
          <text x="${(ml + W - mr) / 2}" y="${Hh - 6}" text-anchor="middle">eye distance d = −z_e</text>
          <text x="12" y="${(mt + Hh - mb) / 2}" transform="rotate(-90 12 ${(mt + Hh - mb) / 2})" text-anchor="middle">z_ndc</text>
        </svg>
        <div class="meta" style="font-size:13px">Solid: z<sub>ndc</sub>(d) for the current matrix. Dotted: a linear mapping for comparison. ${pr.ok ? `z<sub>ndc</sub> = 0 at d = ${fmt(half, 3)}, so the nearer half of the depth range covers only d ∈ [${fmt(pr.n)}, ${fmt(half)}] (${fmt(100 * (half - pr.n) / (pr.f - pr.n), 1)}% of the distance from near to far).` : ''}</div>`;
      }

      const ro = new ResizeObserver(request); ro.observe(canvas);
      render();
      return () => { cancelAnimationFrame(raf); ro.disconnect(); orb.dispose(); K.dispose(); };
    },
  });
})();
