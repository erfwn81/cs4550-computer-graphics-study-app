/* Graphics Lab demo: affine transformations T, R, S, shear and the order of composition (Chapter 4). */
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

  // ---------------------------------------------------------------- the "F" (asymmetric, so reflections and rotations are obvious)
  const F_MESH = merge(box([0, 0, 0], [0.3, 1.5, 0.3]), box([0.3, 1.2, 0], [1, 1.5, 0.3]), box([0.3, 0.6, 0], [0.75, 0.9, 0.3]));
  const TRACK = [1, 1.5, 0.3, 1]; // tracked vertex: top-right-front corner of the top arm
  const ORDERS = [['TRS', 'T · R · S (scale first)'], ['TSR', 'T · S · R'], ['RTS', 'R · T · S'], ['RST', 'R · S · T'], ['STR', 'S · T · R'], ['SRT', 'S · R · T (translate first)']];

  L.register({
    id: 'transforms',
    title: 'Translate, rotate, scale, shear: and the order matters',
    chapter: 4,
    topics: ['transforms'],
    supplemental: false,
    summary: 'Build M from T, R, S and shear, change the multiplication order, and watch one vertex move through the matrices.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>An asymmetric letter <b>F</b> sits at the origin of the world axes (x red, y green, z blue). The faint copy is the untransformed model. Each slider changes one elementary matrix, and the panel shows $T$, $R$, $S$, the shear $H$ and the composite $M$ they produce. The yellow cube marks one tracked vertex; its coordinates before and after are listed under the matrices. Drag the canvas to orbit and scroll to zoom.</p>
<h2>The math</h2>
<p>With column vectors, $p' = M p$, and the matrix <em>nearest the point acts first</em>. For the usual instance transform
$$M = T\,R\,S, \qquad p' = T\big(R\,(S\,p)\big),$$
the object is scaled about the origin first, rotated about the origin second, and moved into place last. Here $R = R_z(\theta_z)\,R_y(\theta_y)\,R_x(\theta_x)$, so the x rotation happens first. The shear used is the textbook $H_x(\theta)$, which adds $y\cot\theta$ to $x$ ($\theta = 90^\circ$ means no shear). It is applied before everything else: $M = (\text{order})\cdot H$.</p>
<p>Matrix multiplication is not commutative. $R\,T \ne T\,R$: in $R\,T$ the object is translated first and then rotated <em>about the world origin</em>, so it swings around the origin instead of turning in place. A negative scale factor is a reflection. It makes $\det M &lt; 0$, which turns counter-clockwise triangles into clockwise ones (relevant for back-face culling).</p>
<p>The upper-left 3&times;3 block of $M$ holds rotation, scale and shear. The last column holds the translation, and only for $M = T\cdot(\ldots)$ is that column exactly the translation slider values.</p>
<h2>Try this</h2>
<ul>
<li>Set $t_x = 2$ and $\theta_z = 90^\circ$. Compare the order T&middot;R&middot;S with R&middot;T&middot;S: in the second, the F ends up near $(0, 2)$ because the translation was rotated too.</li>
<li>Set $s_x = -1$. The F is mirrored and $\det M$ becomes negative.</li>
<li>Use a non-uniform scale ($s_x = 2$) with a rotation, then swap T&middot;R&middot;S for T&middot;S&middot;R. Scaling after rotating stretches along the <em>world</em> x axis, which shears the rotated shape.</li>
<li>Follow the tracked vertex: compute $M p$ by hand from the displayed $M$ and check it against the panel.</li>
</ul>
<h2>Exam connection</h2>
<p>Expect "which matrix product applies the scale first?" (the rightmost factor, $T R S$), "what does <code>translate(...)</code> followed by <code>rotate(...)</code> in MV.js code do?" (in <code>M = mult(translate(...), rotate(...))</code> the rotation is applied to the vertices first), and numeric questions asking for $M p$ for a given $M$ and point. Reflection is scaling by $-1$ along an axis.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const K = makeKit(canvas), gl = K.gl;
      const S = { t: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1], shear: 90, order: 'TRS', ghost: true, frame: true };
      let raf = 0; const request = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
      const orb = L.orbit(canvas, { yaw: 35, pitch: 20, dist: 9.5 }, request);

      function matrices() {
        const T = m4.translate(...S.t);
        const R = m4.mul(m4.rotateZ(S.r[2]), m4.rotateY(S.r[1]), m4.rotateX(S.r[0]));
        const Sc = m4.scale(...S.s);
        const H = m4.shearX(S.shear);
        const pick = { T, R, S: Sc };
        const M = m4.mul(...S.order.split('').map((k) => pick[k]), H);
        return { T, R, S: Sc, H, M };
      }
      const det3 = (m) => m[0] * (m[5] * m[10] - m[9] * m[6]) - m[4] * (m[1] * m[10] - m[9] * m[2]) + m[8] * (m[1] * m[6] - m[5] * m[2]);

      // grid and axis geometry are constant
      const grid = []; for (let i = -5; i <= 5; i++) { grid.push(i, 0, -5, i, 0, 5, -5, 0, i, 5, 0, i); }
      const axes = [arrowMesh([0, 0, 0], [3.2, 0, 0], 0.025), arrowMesh([0, 0, 0], [0, 3.2, 0], 0.025), arrowMesh([0, 0, 0], [0, 0, 3.2], 0.025)];
      const negAxes = [-5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0];
      const marker = box([-0.06, -0.06, -0.06], [0.06, 0.06, 0.06]);

      function render() {
        K.size();
        const vp = { x: 0, y: 0, w: K.w, h: K.h };
        K.viewport(vp, [0.043, 0.055, 0.1]);
        gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        const tgt = [0.5, 0.9, 0], V = m4.lookAt(L.v3.add(tgt, orb.eye()), tgt, [0, 1, 0]);
        const PV = m4.mul(m4.perspective(45, vp.w / vp.h, 0.1, 100), V);
        const { T, R, S: Sc, H, M } = matrices();

        K.draw(gl.LINES, grid, PV, { color: [0.25, 0.28, 0.38, 1] });
        K.draw(gl.LINES, negAxes, PV, { col: [0.5, 0.15, 0.15, 0.5, 0.15, 0.15, 0.1, 0.4, 0.15, 0.1, 0.4, 0.15, 0.15, 0.25, 0.55, 0.15, 0.25, 0.55] });
        [[0.9, 0.25, 0.25], [0.25, 0.8, 0.35], [0.3, 0.5, 1]].forEach((c, i) => K.draw(gl.TRIANGLES, axes[i].pos, PV, { nor: axes[i].nor, color: [...c, 1], lit: true }));

        // transformed F, its local frame and the tracked vertex
        K.draw(gl.TRIANGLES, F_MESH.pos, m4.mul(PV, M), { nor: F_MESH.nor, model: M, color: [0.98, 0.62, 0.2, 1], lit: true });
        const tp = m4.apply(M, TRACK);
        K.draw(gl.TRIANGLES, marker.pos, m4.mul(PV, m4.translate(tp[0], tp[1], tp[2])), { nor: marker.nor, color: [1, 0.92, 0.2, 1], lit: true });
        if (S.frame) {
          const o = m4.apply(M, [0, 0, 0, 1]);
          [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((e, i) => {
            const tip = m4.apply(M, [e[0], e[1], e[2], 1]);
            const a = arrowMesh(o.slice(0, 3), tip.slice(0, 3), 0.015, 0.12);
            K.draw(gl.TRIANGLES, a.pos, PV, { nor: a.nor, color: [[1, 0.55, 0.55], [0.55, 1, 0.6], [0.6, 0.75, 1]][i].concat(1), lit: true });
          });
        }
        // untransformed ghost (drawn last, translucent, no depth writes)
        if (S.ghost) {
          gl.depthMask(false);
          K.draw(gl.TRIANGLES, F_MESH.pos, PV, { nor: F_MESH.nor, color: [0.8, 0.8, 0.9, 0.18], lit: true });
          K.draw(gl.TRIANGLES, marker.pos, m4.mul(PV, m4.translate(TRACK[0], TRACK[1], TRACK[2])), { nor: marker.nor, color: [1, 0.92, 0.2, 0.45], lit: true });
          gl.depthMask(true);
        }
        K.label('x', K.project(PV, [3.35, 0, 0], vp), '#f87171'); K.label('y', K.project(PV, [0, 3.35, 0], vp), '#4ade80'); K.label('z', K.project(PV, [0, 0, 3.35], vp), '#60a5fa');
        K.label("M p", K.project(PV, tp, vp), '#fde047', 10, -8);
        if (S.ghost) K.label('p', K.project(PV, TRACK, vp), 'rgba(253,224,71,.7)', 10, -8);
        K.ctx.font = '12px system-ui, sans-serif'; K.ctx.fillStyle = 'rgba(255,255,255,.6)'; K.ctx.fillText('Drag to orbit, scroll to zoom', 10, 18);
        numbers(T, R, Sc, H, M, tp);
      }

      // ---------------------------------------------------------------- panel
      const sl = [];
      const add = (o, f) => { const s = L.ui.slider(panel, o, (x) => { f(x); request(); }); sl.push([s, o.value]); return s; };
      L.ui.select(panel, 'Composition order (M = … · H)', ORDERS, 'TRS', (x) => { S.order = x; request(); });
      L.ui.html(panel, '<b>Translate T</b>');
      ['x', 'y', 'z'].forEach((a, i) => add({ label: 't<sub>' + a + '</sub>', min: -4, max: 4, step: 0.1, value: 0 }, (x) => (S.t[i] = x)));
      L.ui.html(panel, '<b>Rotate R = R<sub>z</sub> R<sub>y</sub> R<sub>x</sub></b>');
      ['x', 'y', 'z'].forEach((a, i) => add({ label: 'θ<sub>' + a + '</sub>', min: -180, max: 180, step: 1, value: 0, unit: '°' }, (x) => (S.r[i] = x)));
      L.ui.html(panel, '<b>Scale S</b> (negative = reflection)');
      ['x', 'y', 'z'].forEach((a, i) => add({ label: 's<sub>' + a + '</sub>', min: -2, max: 2, step: 0.1, value: 1 }, (x) => (S.s[i] = Math.abs(x) < 1e-9 ? 0.0001 : x)));
      L.ui.html(panel, '<b>Shear H<sub>x</sub>(θ)</b>: x\' = x + y cot θ');
      add({ label: 'θ', min: 30, max: 150, step: 1, value: 90, unit: '°' }, (x) => (S.shear = x));
      L.ui.checkbox(panel, 'Show untransformed model (ghost)', true, (c) => { S.ghost = c; request(); });
      L.ui.checkbox(panel, 'Show object frame M·e<sub>x</sub>, M·e<sub>y</sub>, M·e<sub>z</sub>', true, (c) => { S.frame = c; request(); });
      L.ui.button(panel, 'Reset all', () => sl.forEach(([s, v]) => s.set(v)));
      const out = L.ui.html(panel, '');

      function numbers(T, R, Sc, H, M, tp) {
        const d = det3(M), ord = S.order.split('');
        const first = ['shear H', ...ord.slice().reverse().map((k) => ({ T: 'translate', R: 'rotate', S: 'scale' })[k])];
        out.innerHTML = L.ui.matrix(T, 'T') + L.ui.matrix(R, 'R') + L.ui.matrix(Sc, 'S') + (S.shear !== 90 ? L.ui.matrix(H, 'H') : '') +
          L.ui.matrix(M, `M = ${ord.join('·')}·H`) +
          `<div style="font-size:13px">Applied to the vertices in this order: ${first.join(' → ')}.<br>det(upper 3×3) = ${fmt(d, 3)}${d < 0 ? ' <b style="color:var(--bad)">(reflection: winding flips)</b>' : ''}</div>`;
        info.innerHTML = `<div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><span>Tracked vertex:</span>${L.ui.matrix(TRACK.map((x) => [x]), 'p')}${L.ui.matrix(tp.map((x) => [x]), 'M p')}</div>`;
      }

      const ro = new ResizeObserver(request); ro.observe(canvas);
      render();
      return () => { cancelAnimationFrame(raf); ro.disconnect(); orb.dispose(); K.dispose(); };
    },
  });
})();
