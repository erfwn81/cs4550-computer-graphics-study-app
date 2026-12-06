/* Graphics Lab demo (Ch. 7): bump / normal mapping with a procedural height field, tangent frames and (supplemental) real displacement. */
(function () {
  'use strict';
  const L = window.LabCore;
  const { m4, v3, ui } = L;
  const f = ui.fmt;
  const vs = (a) => `(${f(a[0])}, ${f(a[1])}, ${f(a[2])})`;
  const MONO = 'font-family:var(--mono);font-size:12.5px;line-height:1.55;white-space:pre-wrap;margin:0';
  const NMAP = 256;      // normal-map resolution
  const K = 0.04;        // height scale used to turn slopes dh/du into normals

  const VS = `#version 300 es
in vec4 aPosition;
in vec3 aNormal;
in vec3 aTangent;      // direction of increasing u on the surface
in vec2 aTexCoord;
uniform mat4 uModelView, uProjection;
uniform mat3 uNormalMatrix;
uniform sampler2D uNormalMap;   // rgb = encoded normal, a = height
uniform vec2 uUVScale;
uniform float uDisp;            // > 0 only for real displacement (supplemental)
out vec3 vPos;
out vec3 vN;
out vec3 vT;
out vec2 vUV;
void main() {
  vUV = aTexCoord * uUVScale;
  float h = textureLod(uNormalMap, vUV, 0.0).a;
  vec4 p = aPosition + vec4(aNormal * h * uDisp, 0.0);   // moves geometry: changes the silhouette
  vec4 e = uModelView * p;
  vPos = e.xyz;
  vN = uNormalMatrix * aNormal;
  vT = mat3(uModelView) * aTangent;   // tangents transform like edge vectors
  gl_Position = uProjection * e;
}`;
  const FS = `#version 300 es
precision highp float;
in vec3 vPos;
in vec3 vN;
in vec3 vT;
in vec2 vUV;
uniform sampler2D uNormalMap;
uniform bool uBump;
uniform float uStrength;
uniform vec4 uLightPos;     // eye coordinates
uniform int uView;          // 0 shaded, 1 raw normal-map RGB, 2 height
out vec4 fColor;
void main() {
  vec4 tx = texture(uNormalMap, vUV);
  if (uView == 1) { fColor = vec4(tx.rgb, 1.0); return; }
  if (uView == 2) { fColor = vec4(vec3(tx.a), 1.0); return; }
  // tangent frame (t, b, n) in eye coordinates
  vec3 N = normalize(vN);
  vec3 T = normalize(vT - dot(vT, N) * N);   // Gram-Schmidt: make t exactly perpendicular to n
  vec3 B = cross(N, T);
  // decode the tangent-space normal from RGB: [0,1] -> [-1,1], then scale the tilt
  vec3 nt = tx.rgb * 2.0 - 1.0;
  nt = normalize(vec3(nt.xy * uStrength, nt.z));
  vec3 n = uBump ? normalize(nt.x * T + nt.y * B + nt.z * N) : N;
  vec3 l = normalize(uLightPos.xyz - vPos), v = normalize(-vPos);
  float ln = dot(l, n);
  vec3 r = 2.0 * ln * n - l;
  float s = ln > 0.0 ? pow(max(dot(r, v), 0.0), 30.0) : 0.0;
  vec3 base = vec3(0.78, 0.62, 0.48);
  fColor = vec4(0.12 * base + 0.85 * base * max(ln, 0.0) + 0.35 * s, 1.0);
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

  // ---------------------------------------------------------------- procedural height fields on the unit square (periodic)
  const fract = (x) => x - Math.floor(x);
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const HEIGHTS = {
    bumps(u, v) { const cu = fract(u * 4) - 0.5, cv = fract(v * 4) - 0.5, d2 = cu * cu + cv * cv, r = 0.38; return d2 < r * r ? Math.sqrt(r * r - d2) / r : 0; },
    ridges(u, v) { return 0.5 - 0.5 * Math.cos(2 * Math.PI * (6 * u + 0.35 * Math.sin(2 * Math.PI * v))); },
    bricks(u, v) {
      const y = v * 4, row = Math.floor(y), fy = fract(y), fx = fract(u * 2 + (row % 2 ? 0.5 : 0));
      const e = Math.min(Math.min(fx, 1 - fx) * 2, Math.min(fy, 1 - fy)); // distance to mortar, in brick heights
      return smooth(0.05, 0.14, e);
    },
  };
  /** RGBA bytes: rgb = (n + 1)/2 for the tangent-space normal n = normalize(-K dh/du, -K dh/dv, 1); a = height. */
  function normalMap(kind) {
    const h = HEIGHTS[kind], N = NMAP, H = new Float32Array(N * N), out = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = h((x + 0.5) / N, (y + 0.5) / N);
    const at = (x, y) => H[((y + N) % N) * N + ((x + N) % N)];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const du = (at(x + 1, y) - at(x - 1, y)) * N / 2, dv = (at(x, y + 1) - at(x, y - 1)) * N / 2; // central differences
      const n = v3.norm([-K * du, -K * dv, 1]), i = (y * N + x) * 4;
      out[i] = Math.round((n[0] * 0.5 + 0.5) * 255); out[i + 1] = Math.round((n[1] * 0.5 + 0.5) * 255); out[i + 2] = Math.round((n[2] * 0.5 + 0.5) * 255);
      out[i + 3] = Math.round(at(x, y) * 255);
    }
    return out;
  }

  // ---------------------------------------------------------------- meshes with tangents: grid(nu, nv, fn(u, v) -> {p, n, t})
  function grid(nu, nv, fn, out = { P: [], N: [], T: [], UV: [] }) {
    for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) {
      for (const [a, b] of [[j, i], [j + 1, i], [j + 1, i + 1], [j, i], [j + 1, i + 1], [j, i + 1]]) {
        const u = a / nu, v = b / nv, s = fn(u, v);
        out.P.push(...s.p); out.N.push(...s.n); out.T.push(...s.t); out.UV.push(u, v);
      }
    }
    return out;
  }
  const sphereFn = (u, v) => {
    const th = (1 - v) * Math.PI, ph = 2 * Math.PI * u;
    const n = [Math.sin(th) * Math.cos(ph), Math.cos(th), -Math.sin(th) * Math.sin(ph)];
    return { p: n, n, t: [-Math.sin(ph), 0, -Math.cos(ph)] }; // t = d/du (normalized); b = n x t points toward +v (north)
  };
  const planeFn = (u, v) => ({ p: [2 * u - 1, 2 * v - 1, 0], n: [0, 0, 1], t: [1, 0, 0] });
  // cube faces (n, U, V) with n x U = V, so the tangent is U and the bitangent is V
  const CUBE = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
  const cubeFaceFn = ([n, U, V]) => (u, v) => ({ p: [0, 1, 2].map((k) => 0.7 * (n[k] + (2 * u - 1) * U[k] + (2 * v - 1) * V[k])), n, t: U });
  function buildMesh(obj, fine) {
    let o;
    if (obj === 'sphere') o = fine ? grid(256, 128, sphereFn) : grid(48, 32, sphereFn);
    else if (obj === 'plane') o = fine ? grid(160, 160, planeFn) : grid(1, 1, planeFn);
    else { o = { P: [], N: [], T: [], UV: [] }; CUBE.forEach((fc) => grid(fine ? 48 : 1, fine ? 48 : 1, cubeFaceFn(fc), o)); }
    return o;
  }
  // texture tiles per unit of (u, v) and object units per tile (to match displacement depth to the normal map slopes)
  const UVSCALE = { sphere: [4, 2], plane: [2, 2], cube: [1, 1] };
  const TILE_LEN = { sphere: Math.PI / 2, plane: 1, cube: 1.4 };

  L.register({
    id: 'bump',
    title: 'Bump and Normal Mapping',
    chapter: 7,
    topics: ['bump', 'texture', 'lighting'],
    supplemental: false,
    summary: 'Fake surface relief by perturbing normals from a height field, see the tangent frame, decode a normal from RGB, and compare with real displacement.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>A smooth object whose <b>normals</b> are perturbed per fragment from a procedural height field $h(u,v)$ (bumps, ridges or bricks). The geometry is untouched: on the plane it is literally two triangles. Lighting uses the perturbed normal, so the fake relief responds to the moving light. At the probe point the tangent frame is drawn: $t$ (red), $b$ (green), $n$ (blue) and the perturbed normal $n'$ (yellow). The side-by-side view (supplemental) compares bump mapping with real displacement of a finely tessellated mesh.</p>
<h2>The math</h2>
<p>The height field is turned into a <b>normal map</b> once, on the CPU: in tangent space the unperturbed normal is $(0,0,1)$ and</p>
<p>$$n_t = \text{normalize}\left(-k\frac{\partial h}{\partial u},\; -k\frac{\partial h}{\partial v},\; 1\right),$$</p>
<p>with the derivatives taken by central differences. Each component in $[-1,1]$ is stored as a color in $[0,1]$: $\text{rgb} = (n_t+1)/2$, which is why normal maps look mostly light blue ($n_t\approx(0,0,1)\mapsto(0.5,0.5,1)$). The shader decodes $n_t = 2\,\text{rgb} - 1$ and moves it to eye space with the tangent frame</p>
<p>$$n' = n_{t,x}\,t + n_{t,y}\,b + n_{t,z}\,n,\qquad b = n\times t,$$</p>
<p>where $t$ points along increasing $u$ on the surface. Equivalently (the textbook's approach) the light and view vectors can be rotated into tangent space with the matrix whose rows are $t, b, n$; the dot products are the same. The textbook derives the same result from the displaced surface $p' = p + h(u,v)\,n$: its normal $p'_u \times p'_v$ is approximately $n$ plus two correction terms proportional to $\partial h/\partial u$ and $\partial h/\partial v$, built from the surface partial derivatives $p_u$ and $p_v$.</p>
<p>Bump mapping changes only shading. The <b>silhouette stays smooth</b> and the bumps cast no shadows and never occlude each other. <span class="supp">supplemental</span> Displacement mapping really moves vertices along $n$ by $h$ (here in the vertex shader with <code>textureLod</code>), which needs many vertices and changes the outline. On the cube each face moves along its own normal, so cracks open at the edges.</p>
<h2>Try this</h2><ul>
<li>Animate the light and watch the bumps: the lit side of each bump follows the light, as if the surface were truly rough.</li>
<li>Toggle bump mapping off: the plane goes back to one flat shade, because it really is two flat triangles.</li>
<li>Set View to "normal map RGB": reddish areas tilt toward $+t$, greenish toward $+b$. Move the probe and compare the RGB bytes with the decoded vector.</li>
<li>Choose the side-by-side view on the sphere with strength 3: the displaced sphere has a bumpy outline, the bump-mapped one stays perfectly round.</li></ul>
<h2>Exam connection</h2>
<p>Know what bump mapping changes (normals used in lighting, per fragment) and what it does not (geometry, silhouette, shadows), how a normal is encoded in an RGB texture and decoded, what the tangent, bitangent and normal vectors are and why lighting must be done in one consistent frame (tangent space or eye space), and that bump mapping is a fragment-shader technique that needs texture coordinates.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const oldAspect = canvas.style.aspectRatio;
      const gl = L.context(canvas);
      const cam = L.orbit(canvas, { yaw: 25, pitch: 20, dist: 3.6 });
      const prog = L.program(gl, VS, FS);
      const lineProg = L.program(gl, LINE_VS, LINE_FS);
      const S = { obj: 'sphere', pattern: 'bumps', bump: true, strength: 1.5, view: 'single', shade: 0, az: 35, el: 35, animate: true, frame: true, pu: 0.08, pv: 0.55 };

      // ------------------------------------------------------------ GPU resources
      const meshCache = {};
      function mesh(obj, fine) {
        const key = obj + (fine ? ':fine' : '');
        if (meshCache[key]) return meshCache[key];
        const o = buildMesh(obj, fine), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        const bufs = [L.attribute(gl, prog, 'aPosition', o.P, 3), L.attribute(gl, prog, 'aNormal', o.N, 3), L.attribute(gl, prog, 'aTangent', o.T, 3), L.attribute(gl, prog, 'aTexCoord', o.UV, 2)];
        gl.bindVertexArray(null);
        return (meshCache[key] = { vao, bufs, count: o.P.length / 3 });
      }
      let nmData = null;
      const tex = gl.createTexture();
      function buildMap() {
        nmData = normalMap(S.pattern);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NMAP, NMAP, 0, gl.RGBA, gl.UNSIGNED_BYTE, nmData);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      }
      buildMap();
      const lineVao = gl.createVertexArray(); gl.bindVertexArray(lineVao);
      const lineBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf); gl.bufferData(gl.ARRAY_BUFFER, 2048, gl.DYNAMIC_DRAW);
      const lp = lineProg.attrib('aPosition'), lc = lineProg.attrib('aColor');
      gl.vertexAttribPointer(lp, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(lp);
      gl.vertexAttribPointer(lc, 3, gl.FLOAT, false, 24, 12); gl.enableVertexAttribArray(lc);
      gl.bindVertexArray(null);

      // ------------------------------------------------------------ controls
      ui.select(panel, 'Object', [['sphere', 'Sphere'], ['plane', 'Plane (2 triangles)'], ['cube', 'Cube (12 triangles)']], S.obj, (v) => { S.obj = v; });
      ui.select(panel, 'Height function h(u, v)', [['bumps', 'Bumps (domes)'], ['ridges', 'Wavy ridges'], ['bricks', 'Bricks (mortar grooves)']], S.pattern, (v) => { S.pattern = v; buildMap(); });
      ui.checkbox(panel, 'Bump mapping on', S.bump, (v) => (S.bump = v));
      ui.slider(panel, { label: 'Bump strength (scales n_t.xy)', min: 0, max: 3, step: 0.05, value: S.strength }, (v) => (S.strength = v));
      ui.select(panel, 'Display', [['0', 'Shaded (Phong)'], ['1', 'Normal map RGB'], ['2', 'Height map h']], '0', (v) => (S.shade = +v));
      ui.select(panel, 'View', [['single', 'Bump mapping only'], ['compare', 'Side by side: bump | real displacement (supplemental)']], S.view, (v) => { S.view = v; canvas.style.aspectRatio = v === 'compare' ? '2 / 1' : oldAspect; });
      ui.html(panel, '<strong>Light</strong>');
      const azS = ui.slider(panel, { label: 'Light azimuth', min: -180, max: 180, step: 1, value: S.az, unit: '°' }, (v) => (S.az = v));
      ui.slider(panel, { label: 'Light elevation', min: -80, max: 80, step: 1, value: S.el, unit: '°' }, (v) => (S.el = v));
      ui.checkbox(panel, 'Animate light', S.animate, (v) => (S.animate = v));
      ui.html(panel, '<strong>Probe (tangent frame)</strong>');
      ui.checkbox(panel, 'Draw t, b, n and n\' at the probe', S.frame, (v) => (S.frame = v));
      ui.slider(panel, { label: 'Probe u', min: 0, max: 1, step: 0.005, value: S.pu, digits: 3 }, (v) => (S.pu = v));
      ui.slider(panel, { label: 'Probe v', min: 0, max: 1, step: 0.005, value: S.pv, digits: 3 }, (v) => (S.pv = v));
      ui.html(panel, '<span style="font-size:13px;color:var(--muted)">Drag to orbit, wheel to zoom. On the cube the probe is on the +z face.</span>');

      // ------------------------------------------------------------ probe math (object = world coordinates here)
      function probe(lightW) {
        const fn = S.obj === 'sphere' ? sphereFn : S.obj === 'plane' ? planeFn : cubeFaceFn(CUBE[4]);
        const s = fn(S.pu, S.pv), n = v3.norm(s.n), t = v3.norm(v3.sub(s.t, v3.scale(n, v3.dot(s.t, n)))), b = v3.cross(n, t);
        const [su, sv] = UVSCALE[S.obj];
        const tu = fract(S.pu * su), tv = fract(S.pv * sv);
        const x = Math.min(NMAP - 1, Math.floor(tu * NMAP)), y = Math.min(NMAP - 1, Math.floor(tv * NMAP)), i = (y * NMAP + x) * 4;
        const rgba = [nmData[i], nmData[i + 1], nmData[i + 2], nmData[i + 3]];
        const dec = [0, 1, 2].map((k) => (rgba[k] / 255) * 2 - 1);
        const nt = v3.norm([dec[0] * S.strength, dec[1] * S.strength, dec[2]]);
        const nw = v3.norm(v3.add(v3.add(v3.scale(t, nt[0]), v3.scale(b, nt[1])), v3.scale(n, nt[2])));
        const l = v3.norm(v3.sub(lightW, s.p));
        return { p: s.p, n, t, b, tu, tv, x, y, rgba, dec, nt, nw, l, ln: v3.dot(l, n), lnb: v3.dot(l, nw) };
      }
      let lastInfo = '';
      function showInfo(m) {
        const html = `<pre style="${MONO}">Probe (u, v) = (${S.pu.toFixed(3)}, ${S.pv.toFixed(3)})  → texture coords (${m.tu.toFixed(3)}, ${m.tv.toFixed(3)}), texel (${m.x}, ${m.y})
RGBA bytes = (${m.rgba.join(', ')})     height h = ${(m.rgba[3] / 255).toFixed(3)}
decode n_t = 2·rgb/255 - 1 = ${vs(m.dec)}
strength ${S.strength.toFixed(2)}: n_t = normalize(${f(m.dec[0] * S.strength)}, ${f(m.dec[1] * S.strength)}, ${f(m.dec[2])}) = ${vs(m.nt)}
tangent frame:  t = ${vs(m.t)}   n = ${vs(m.n)}
                b = n × t = ${vs(m.b)}
n' = n_t.x·t + n_t.y·b + n_t.z·n = ${vs(m.nw)}
l = ${vs(m.l)}
diffuse factor  max(l·n, 0) = ${f(Math.max(m.ln, 0), 3)} (smooth)
                max(l·n', 0) = ${f(Math.max(m.lnb, 0), 3)} (bump mapped)</pre>`;
        if (html !== lastInfo) { info.innerHTML = html; lastInfo = html; }
      }

      // ------------------------------------------------------------ render
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.SCISSOR_TEST);
      let lastT = 0;
      const stop = L.loop((time) => {
        L.resize(canvas, gl);
        if (S.animate) {
          S.az = ((S.az + (time - lastT) * 40 + 180) % 360) - 180;
          azS.el.querySelector('input').value = S.az; azS.el.querySelector('output').textContent = Math.round(S.az) + '°';
        }
        lastT = time;
        const a = L.rad(S.az), e = L.rad(S.el);
        const lightW = [3 * Math.cos(e) * Math.sin(a), 3 * Math.sin(e), 3 * Math.cos(e) * Math.cos(a)];
        const eye = cam.eye(), V = m4.lookAt(eye, [0, 0, 0], [0, 1, 0]);
        const W = canvas.width, H = canvas.height, compare = S.view === 'compare';
        const views = compare ? [{ x: 0, w: Math.floor(W / 2), disp: false }, { x: Math.floor(W / 2), w: W - Math.floor(W / 2), disp: true }] : [{ x: 0, w: W, disp: false }];
        const m = probe(lightW);
        for (const vw of views) {
          gl.viewport(vw.x, 0, vw.w, H); gl.scissor(vw.x, 0, vw.w, H);
          gl.clearColor(0.043 + (vw.disp ? 0.015 : 0), 0.055, 0.1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          const P = m4.perspective(45, vw.w / H, 0.1, 50);
          gl.useProgram(prog.program);
          gl.uniformMatrix4fv(prog.uniform('uModelView'), false, V);
          gl.uniformMatrix4fv(prog.uniform('uProjection'), false, P);
          gl.uniformMatrix3fv(prog.uniform('uNormalMatrix'), false, m4.normalMatrix(V));
          gl.uniform4fv(prog.uniform('uLightPos'), m4.apply(V, [...lightW, 1]));
          gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(prog.uniform('uNormalMap'), 0);
          gl.uniform2fv(prog.uniform('uUVScale'), UVSCALE[S.obj]);
          gl.uniform1i(prog.uniform('uBump'), S.bump || vw.disp ? 1 : 0);
          gl.uniform1f(prog.uniform('uStrength'), S.strength);
          gl.uniform1i(prog.uniform('uView'), S.shade);
          // displacement depth that matches the normal map's slopes: d = K * strength * (object units per tile)
          gl.uniform1f(prog.uniform('uDisp'), vw.disp ? K * S.strength * TILE_LEN[S.obj] : 0);
          const me = mesh(S.obj, vw.disp);
          gl.bindVertexArray(me.vao); gl.drawArrays(gl.TRIANGLES, 0, me.count);

          // tangent frame at the probe + light marker
          const data = [], k = 0.45, seg = (p, d, c) => data.push(...p, ...c, ...v3.add(p, v3.scale(d, k)), ...c);
          if (S.frame && !vw.disp) { seg(m.p, m.t, [1, 0.3, 0.3]); seg(m.p, m.b, [0.3, 1, 0.3]); seg(m.p, m.n, [0.35, 0.55, 1]); seg(m.p, m.nw, [1, 0.9, 0.2]); }
          const nl = data.length / 6; data.push(...lightW, 1, 0.9, 0.3);
          gl.useProgram(lineProg.program); gl.uniformMatrix4fv(lineProg.uniform('uMVP'), false, m4.mul(P, V));
          gl.bindVertexArray(lineVao); gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(data));
          gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.LINES, 0, nl); gl.drawArrays(gl.POINTS, nl, 1); gl.enable(gl.DEPTH_TEST);
          gl.bindVertexArray(null);
        }
        showInfo(m);
      });

      return () => {
        stop(); cam.dispose(); canvas.style.aspectRatio = oldAspect;
        Object.values(meshCache).forEach((c) => { c.bufs.forEach((b) => b && gl.deleteBuffer(b)); gl.deleteVertexArray(c.vao); });
        gl.deleteTexture(tex); gl.deleteBuffer(lineBuf); gl.deleteVertexArray(lineVao);
        gl.deleteProgram(prog.program); gl.deleteProgram(lineProg.program);
      };
    },
  });
})();
