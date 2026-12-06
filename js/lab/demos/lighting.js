/* Graphics Lab demo (Ch. 6): the Phong reflection model, term by term, with a numeric probe. */
(function () {
  'use strict';
  const L = window.LabCore;
  const { m4, v3, ui } = L;
  const f = ui.fmt;
  const vs = (a) => `(${f(a[0])}, ${f(a[1])}, ${f(a[2])})`;
  const MONO = 'font-family:var(--mono);font-size:12.5px;line-height:1.55;white-space:pre-wrap;margin:0';

  const VS = `#version 300 es
in vec4 aPosition;
in vec3 aNormal;
uniform mat4 uModelView, uProjection;
uniform mat3 uNormalMatrix;
out vec3 vPos;   // eye-space position
out vec3 vN;     // eye-space normal
void main() {
  vec4 p = uModelView * aPosition;
  vPos = p.xyz;
  vN = uNormalMatrix * aNormal;
  gl_Position = uProjection * p;
}`;

  // Per-fragment Phong / Blinn-Phong in eye coordinates (camera at the origin, so v = normalize(-p)).
  const FS = `#version 300 es
precision highp float;
in vec3 vPos;
in vec3 vN;
uniform vec4 uLightPos;     // eye coords; w = 1 point light, w = 0 directional
uniform vec3 uLightColor;   // La = Ld = Ls
uniform vec3 uMatColor;     // material color (ambient + diffuse)
uniform float uKa, uKd, uKs, uAlpha;
uniform vec3 uAtten;        // a, b, c in 1/(a + b d + c d^2)
uniform int uBlinn;
uniform vec3 uTerms;        // 1/0 switches for ambient, diffuse, specular
out vec4 fColor;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 l; float att = 1.0;
  if (uLightPos.w == 0.0) l = normalize(uLightPos.xyz);
  else {
    vec3 d = uLightPos.xyz - vPos; float dist = length(d);
    l = d / dist;
    att = 1.0 / (uAtten.x + uAtten.y * dist + uAtten.z * dist * dist);
  }
  vec3 v = normalize(-vPos);
  float ln = dot(l, n);
  float s;
  if (uBlinn == 1) { vec3 h = normalize(l + v); s = pow(max(dot(n, h), 0.0), uAlpha); }
  else { vec3 r = 2.0 * ln * n - l; s = pow(max(dot(r, v), 0.0), uAlpha); }
  if (ln <= 0.0) s = 0.0;   // light behind the surface: no highlight
  vec3 ambient  = uKa * uLightColor * uMatColor;
  vec3 diffuse  = att * uKd * uLightColor * uMatColor * max(ln, 0.0);
  vec3 specular = att * uKs * uLightColor * s;
  fColor = vec4(uTerms.x * ambient + uTerms.y * diffuse + uTerms.z * specular, 1.0);
}`;

  const LINE_VS = `#version 300 es
in vec3 aPosition;
in vec3 aColor;
uniform mat4 uMVP;
out vec3 vColor;
void main() { vColor = aColor; gl_Position = uMVP * vec4(aPosition, 1.0); gl_PointSize = 12.0; }`;
  const LINE_FS = `#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 fColor;
void main() { fColor = vec4(vColor, 1.0); }`;

  const COLORS = { n: [1, 1, 1], l: [1, 0.85, 0.2], v: [0.3, 0.9, 1], r: [1, 0.35, 0.9], h: [0.4, 1, 0.4] };

  L.register({
    id: 'lighting',
    title: 'Phong Lighting Model',
    chapter: 6,
    topics: ['lighting', 'shading', 'shaders'],
    supplemental: false,
    summary: 'Ambient, diffuse and specular terms of the Phong model, with a probe that shows every vector and dot product.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>An object lit by one light source using the Phong reflection model, evaluated per fragment in eye coordinates. The light is the yellow dot (point light) or the yellow arrow (directional light). Click anywhere on the object to move the <b>probe</b>. The readout under the canvas shows the unit vectors at that point and the numeric value of each term. The arrows drawn at the probe are $n$ (white), $l$ (yellow), $v$ (cyan), $r$ (magenta) and, in Blinn-Phong mode, $h$ (green).</p>
<h2>The math</h2>
<p>All vectors are unit length and start at the surface point: $n$ is the normal, $l$ points toward the light, $v$ points toward the viewer, and $r$ is $l$ mirrored about $n$.</p>
<p>$$I = k_aL_a + \frac{1}{a+bd+cd^2}\left(k_dL_d\max(l\cdot n,0) + k_sL_s\max(r\cdot v,0)^{\alpha}\right),\qquad r = 2(l\cdot n)\,n - l$$</p>
<p>Blinn-Phong replaces $r\cdot v$ by $n\cdot h$ with the halfway vector $h = (l+v)/|l+v|$. Because the angle between $n$ and $h$ is about half the angle between $r$ and $v$, Blinn-Phong needs a larger exponent (roughly $4\alpha$) to give the same highlight size.</p>
<p>A point light has homogeneous position $(x,y,z,1)$ and $l$ changes across the surface; a directional light is $(x,y,z,0)$, so $l$ is the same everywhere and distance attenuation does not apply. Normals are transformed with the normal matrix $N = \left((MV)_{3\times3}^{-1}\right)^T$. In this demo $L_a = L_d = L_s$ is the light color, $k_a$ and $k_d$ are multiplied by the material color, and the specular term uses the light color only (a white highlight).</p>
<h2>Try this</h2><ul>
<li>Turn off ambient and diffuse to see the specular lobe alone, then raise $\alpha$ from 5 to 200 and watch it shrink.</li>
<li>Move the light behind the object: $l\cdot n &lt; 0$, so the diffuse and specular terms are clamped to 0 and only ambient remains.</li>
<li>Switch to Blinn-Phong with the same $\alpha$: the highlight gets bigger. Compare $r\cdot v$ and $n\cdot h$ in the probe readout.</li>
<li>Pick the plane, switch between point and directional light. With a directional light every point has the same $l$, so the diffuse shade is uniform on the flat plane.</li>
<li>Set $c = 0.3$ to see quadratic falloff with distance.</li></ul>
<h2>Exam connection</h2>
<p>Expect to compute $r = 2(l\cdot n)n - l$ and the three terms for given vectors, explain why $\max(\cdot,0)$ is needed, compare Phong with Blinn-Phong (cheaper: $h$ needs no reflection, and for a distant light and viewer it is constant), and say why $w=0$ means a light at infinity.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const gl = L.context(canvas);
      const cam = L.orbit(canvas, { yaw: 25, pitch: 20, dist: 4.2 });
      const prog = L.program(gl, VS, FS);
      const lineProg = L.program(gl, LINE_VS, LINE_FS);
      const buffers = [];
      const vaos = [];

      function makeMesh(mesh) {
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        buffers.push(L.attribute(gl, prog, 'aPosition', mesh.positions, 3), L.attribute(gl, prog, 'aNormal', mesh.normals, 3));
        gl.bindVertexArray(null); vaos.push(vao);
        return { vao, count: mesh.count };
      }
      const objects = {
        sphere: { ...makeMesh(L.meshes.sphere(1, 48, 64)), model: m4.identity() },
        cube: { ...makeMesh(L.meshes.cube(1.6)), model: m4.identity() },
        plane: { ...makeMesh(L.meshes.plane(3, 3)), model: m4.rotateX(-90) }, // lies in y = 0, normal +y
      };

      // dynamic line buffer for vectors and the light marker
      const lineVao = gl.createVertexArray(); gl.bindVertexArray(lineVao);
      const lineBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf);
      gl.bufferData(gl.ARRAY_BUFFER, 4096, gl.DYNAMIC_DRAW);
      const lp = lineProg.attrib('aPosition'), lc = lineProg.attrib('aColor');
      gl.vertexAttribPointer(lp, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(lp);
      gl.vertexAttribPointer(lc, 3, gl.FLOAT, false, 24, 12); gl.enableVertexAttribArray(lc);
      gl.bindVertexArray(null);

      const S = {
        obj: 'sphere', type: 'point', lx: 2.2, ly: 2.2, lz: 1.2, animate: false,
        amb: true, dif: true, spe: true, blinn: false,
        ka: 0.15, kd: 0.8, ks: 0.6, alpha: 32,
        lr: 1, lg: 1, lb: 1, mr: 0.2, mg: 0.45, mb: 0.95,
        a: 1, b: 0, c: 0, vectors: true,
        probe: { p: [0.42, 0.58, 0.7], n: v3.norm([0.42, 0.58, 0.7]) },
      };
      S.probe.p = S.probe.n.slice();

      // ---------------------------------------------------------------- controls
      const head = (t) => ui.html(panel, `<strong>${t}</strong>`);
      head('Scene');
      ui.select(panel, 'Object', [['sphere', 'Sphere'], ['cube', 'Cube'], ['plane', 'Plane (y = 0)']], S.obj, (v) => { S.obj = v; S.probe = defaultProbe(v); });
      ui.select(panel, 'Light type', [['point', 'Point light (w = 1)'], ['dir', 'Directional light (w = 0)']], S.type, (v) => (S.type = v));
      ui.slider(panel, { label: 'Light x', min: -4, max: 4, step: 0.1, value: S.lx }, (v) => (S.lx = v));
      ui.slider(panel, { label: 'Light y', min: -4, max: 4, step: 0.1, value: S.ly }, (v) => (S.ly = v));
      ui.slider(panel, { label: 'Light z', min: -4, max: 4, step: 0.1, value: S.lz }, (v) => (S.lz = v));
      ui.checkbox(panel, 'Animate light (orbit about y)', S.animate, (v) => (S.animate = v));
      head('Terms');
      ui.checkbox(panel, 'Ambient  k<sub>a</sub>L<sub>a</sub>', S.amb, (v) => (S.amb = v));
      ui.checkbox(panel, 'Diffuse  k<sub>d</sub>L<sub>d</sub> max(l·n, 0)', S.dif, (v) => (S.dif = v));
      ui.checkbox(panel, 'Specular  k<sub>s</sub>L<sub>s</sub> max(r·v, 0)<sup>α</sup>', S.spe, (v) => (S.spe = v));
      ui.select(panel, 'Specular model', [['phong', 'Phong: (r·v)^α'], ['blinn', 'Blinn-Phong: (n·h)^α']], 'phong', (v) => (S.blinn = v === 'blinn'));
      ui.checkbox(panel, 'Draw vectors at probe', S.vectors, (v) => (S.vectors = v));
      head('Material');
      ui.slider(panel, { label: 'k_a (ambient)', min: 0, max: 1, step: 0.01, value: S.ka }, (v) => (S.ka = v));
      ui.slider(panel, { label: 'k_d (diffuse)', min: 0, max: 1, step: 0.01, value: S.kd }, (v) => (S.kd = v));
      ui.slider(panel, { label: 'k_s (specular)', min: 0, max: 1, step: 0.01, value: S.ks }, (v) => (S.ks = v));
      ui.slider(panel, { label: 'Shininess α', min: 1, max: 200, step: 1, value: S.alpha }, (v) => (S.alpha = v));
      ui.slider(panel, { label: 'Material R', min: 0, max: 1, step: 0.01, value: S.mr }, (v) => (S.mr = v));
      ui.slider(panel, { label: 'Material G', min: 0, max: 1, step: 0.01, value: S.mg }, (v) => (S.mg = v));
      ui.slider(panel, { label: 'Material B', min: 0, max: 1, step: 0.01, value: S.mb }, (v) => (S.mb = v));
      head('Light color and attenuation');
      ui.slider(panel, { label: 'Light R', min: 0, max: 1, step: 0.01, value: S.lr }, (v) => (S.lr = v));
      ui.slider(panel, { label: 'Light G', min: 0, max: 1, step: 0.01, value: S.lg }, (v) => (S.lg = v));
      ui.slider(panel, { label: 'Light B', min: 0, max: 1, step: 0.01, value: S.lb }, (v) => (S.lb = v));
      ui.slider(panel, { label: 'a (constant)', min: 0.1, max: 2, step: 0.05, value: S.a }, (v) => (S.a = v));
      ui.slider(panel, { label: 'b (linear)', min: 0, max: 1, step: 0.01, value: S.b }, (v) => (S.b = v));
      ui.slider(panel, { label: 'c (quadratic)', min: 0, max: 0.5, step: 0.01, value: S.c }, (v) => (S.c = v));
      ui.html(panel, '<span style="font-size:13px;color:var(--muted)">Drag to orbit, wheel to zoom, click the object to move the probe.</span>');

      function defaultProbe(obj) {
        if (obj === 'cube') return { p: [0.3, 0.8, 0.2], n: [0, 1, 0] };
        if (obj === 'plane') return { p: [0.4, 0, 0.5], n: [0, 1, 0] };
        const n = v3.norm([0.42, 0.58, 0.7]); return { p: n.slice(), n };
      }

      // ---------------------------------------------------------------- picking (click without dragging)
      let downAt = null, P = m4.identity(), V = m4.identity();
      const onDown = (e) => { downAt = [e.clientX, e.clientY]; };
      const onUp = (e) => {
        if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 4) return;
        const r = canvas.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = 1 - ((e.clientY - r.top) / r.height) * 2;
        const inv = m4.inverse(m4.mul(P, V));
        const a = m4.apply(inv, [nx, ny, -1, 1]), b = m4.apply(inv, [nx, ny, 1, 1]);
        const o = [a[0] / a[3], a[1] / a[3], a[2] / a[3]];
        const d = v3.norm(v3.sub([b[0] / b[3], b[1] / b[3], b[2] / b[3]], o));
        const hit = intersect(S.obj, o, d); if (hit) S.probe = hit;
      };
      canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointerup', onUp);

      function intersect(obj, o, d) {
        if (obj === 'sphere') {
          const bq = v3.dot(o, d), c = v3.dot(o, o) - 1, disc = bq * bq - c; if (disc < 0) return null;
          const t = -bq - Math.sqrt(disc); if (t < 0) return null; const p = v3.add(o, v3.scale(d, t)); return { p, n: v3.norm(p) };
        }
        if (obj === 'plane') {
          if (Math.abs(d[1]) < 1e-6) return null; const t = -o[1] / d[1]; if (t < 0) return null;
          const p = v3.add(o, v3.scale(d, t)); if (Math.abs(p[0]) > 1.5 || Math.abs(p[2]) > 1.5) return null;
          return { p, n: [0, o[1] >= 0 ? 1 : -1, 0] };
        }
        // cube: slab method, half size 0.8
        let tmin = -Infinity, tmax = Infinity, axis = 0;
        for (let i = 0; i < 3; i++) {
          if (Math.abs(d[i]) < 1e-9) { if (Math.abs(o[i]) > 0.8) return null; continue; }
          let t1 = (-0.8 - o[i]) / d[i], t2 = (0.8 - o[i]) / d[i]; if (t1 > t2) [t1, t2] = [t2, t1];
          if (t1 > tmin) { tmin = t1; axis = i; } tmax = Math.min(tmax, t2);
        }
        if (tmin > tmax || tmin < 0) return null;
        const p = v3.add(o, v3.scale(d, tmin)); const n = [0, 0, 0]; n[axis] = Math.sign(p[axis]); return { p, n };
      }

      // ---------------------------------------------------------------- probe math (world coordinates, same formulas as the shader)
      function probeMath(lightWorld, eye) {
        const { p, n } = S.probe;
        let l, att = 1, dist = 0;
        if (S.type === 'dir') l = v3.norm(lightWorld);
        else { const dv = v3.sub(lightWorld, p); dist = v3.len(dv); l = v3.scale(dv, 1 / dist); att = 1 / (S.a + S.b * dist + S.c * dist * dist); }
        const v = v3.norm(v3.sub(eye, p));
        const ln = v3.dot(l, n);
        const r = v3.sub(v3.scale(n, 2 * ln), l);
        const h = v3.norm(v3.add(l, v));
        const rv = v3.dot(r, v), nh = v3.dot(n, h);
        let s = Math.pow(Math.max(S.blinn ? nh : rv, 0), S.alpha); if (ln <= 0) s = 0;
        const Lc = [S.lr, S.lg, S.lb], M = [S.mr, S.mg, S.mb];
        const amb = Lc.map((x, i) => S.ka * x * M[i]);
        const dif = Lc.map((x, i) => att * S.kd * x * M[i] * Math.max(ln, 0));
        const spe = Lc.map((x) => att * S.ks * x * s);
        const tot = [0, 1, 2].map((i) => Math.min(1, (S.amb ? amb[i] : 0) + (S.dif ? dif[i] : 0) + (S.spe ? spe[i] : 0)));
        return { p, n, l, v, r, h, ln, rv, nh, s, att, dist, amb, dif, spe, tot };
      }

      let lastInfo = '';
      function renderInfo(m) {
        const on = (x) => (x ? '' : '  (off)');
        const html = `<pre style="${MONO}">Probe p = ${vs(m.p)}   (world coordinates)
n = ${vs(m.n)}      l = ${vs(m.l)}
v = ${vs(m.v)}      r = 2(l·n)n - l = ${vs(m.r)}${S.blinn ? `\nh = (l+v)/|l+v| = ${vs(m.h)}` : ''}
l·n = ${f(m.ln, 3)}   r·v = ${f(m.rv, 3)}   n·h = ${f(m.nh, 3)}   ${S.blinn ? 'max(n·h,0)' : 'max(r·v,0)'}^${S.alpha} = ${f(m.s, 4)}
${S.type === 'point' ? `distance d = ${f(m.dist)}   attenuation 1/(a+bd+cd²) = ${f(m.att, 3)}` : 'directional light (w = 0): no attenuation'}
ambient  k_a L_a           = ${vs(m.amb)}${on(S.amb)}
diffuse  k_d L_d max(l·n,0) = ${vs(m.dif)}${on(S.dif)}
specular k_s L_s (...)^α    = ${vs(m.spe)}${on(S.spe)}
I (clamped to 1)            = ${vs(m.tot)}</pre>`;
        if (html !== lastInfo) { info.innerHTML = html; lastInfo = html; }
      }

      // ---------------------------------------------------------------- render loop
      gl.enable(gl.DEPTH_TEST);
      const stop = L.loop((t) => {
        const aspect = L.resize(canvas, gl);
        gl.clearColor(0.043, 0.055, 0.1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const eye = cam.eye();
        V = m4.lookAt(eye, [0, 0, 0], [0, 1, 0]); P = m4.perspective(45, aspect, 0.1, 100);
        let light = [S.lx, S.ly, S.lz];
        if (S.animate) { const c = Math.cos(t * 0.8), s = Math.sin(t * 0.8); light = [c * S.lx + s * S.lz, S.ly, -s * S.lx + c * S.lz]; }
        const w = S.type === 'point' ? 1 : 0;
        const lightEye = m4.apply(V, [...light, w]); // light is given in world coordinates; shader works in eye coordinates

        const o = objects[S.obj]; const mv = m4.mul(V, o.model);
        gl.useProgram(prog.program);
        gl.uniformMatrix4fv(prog.uniform('uModelView'), false, mv);
        gl.uniformMatrix4fv(prog.uniform('uProjection'), false, P);
        gl.uniformMatrix3fv(prog.uniform('uNormalMatrix'), false, m4.normalMatrix(mv));
        gl.uniform4fv(prog.uniform('uLightPos'), lightEye);
        gl.uniform3f(prog.uniform('uLightColor'), S.lr, S.lg, S.lb);
        gl.uniform3f(prog.uniform('uMatColor'), S.mr, S.mg, S.mb);
        gl.uniform1f(prog.uniform('uKa'), S.ka); gl.uniform1f(prog.uniform('uKd'), S.kd);
        gl.uniform1f(prog.uniform('uKs'), S.ks); gl.uniform1f(prog.uniform('uAlpha'), S.alpha);
        gl.uniform3f(prog.uniform('uAtten'), S.a, S.b, S.c);
        gl.uniform1i(prog.uniform('uBlinn'), S.blinn ? 1 : 0);
        gl.uniform3f(prog.uniform('uTerms'), +S.amb, +S.dif, +S.spe);
        gl.bindVertexArray(o.vao); gl.drawArrays(gl.TRIANGLES, 0, o.count);

        // vectors at the probe point and the light marker (always on top)
        const m = probeMath(light, eye);
        const data = [];
        const seg = (a, b, c) => data.push(...a, ...c, ...b, ...c);
        const k = 0.7, p = m.p;
        if (S.vectors) {
          seg(p, v3.add(p, v3.scale(m.n, k)), COLORS.n);
          seg(p, v3.add(p, v3.scale(m.l, k)), COLORS.l);
          seg(p, v3.add(p, v3.scale(m.v, k)), COLORS.v);
          if (S.blinn) seg(p, v3.add(p, v3.scale(m.h, k)), COLORS.h); else seg(p, v3.add(p, v3.scale(m.r, k)), COLORS.r);
        }
        if (S.type === 'dir') { const dn = v3.norm(light); seg(v3.scale(dn, 3.2), v3.scale(dn, 2.2), COLORS.l); }
        const nAll = data.length / 6;
        data.push(...p, 1, 0.3, 0.3); // probe point
        if (S.type === 'point') data.push(...light, ...COLORS.l);
        gl.useProgram(lineProg.program);
        gl.uniformMatrix4fv(lineProg.uniform('uMVP'), false, m4.mul(P, V));
        gl.bindVertexArray(lineVao); gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(data));
        gl.disable(gl.DEPTH_TEST);
        gl.drawArrays(gl.LINES, 0, nAll);
        gl.drawArrays(gl.POINTS, nAll, data.length / 6 - nAll);
        gl.enable(gl.DEPTH_TEST);
        gl.bindVertexArray(null);
        renderInfo(m);
      });

      return () => {
        stop(); cam.dispose();
        canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp);
        buffers.forEach((b) => b && gl.deleteBuffer(b)); gl.deleteBuffer(lineBuf);
        vaos.forEach((v) => gl.deleteVertexArray(v)); gl.deleteVertexArray(lineVao);
        gl.deleteProgram(prog.program); gl.deleteProgram(lineProg.program);
      };
    },
  });
})();
