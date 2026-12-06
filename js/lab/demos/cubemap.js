/* Graphics Lab demo (Ch. 7): environment (reflection) mapping with a procedural cube map and a skybox. */
(function () {
  'use strict';
  const L = window.LabCore;
  const { m4, v3, ui } = L;
  const f = ui.fmt;
  const vs = (a) => `(${f(a[0])}, ${f(a[1])}, ${f(a[2])})`;
  const MONO = 'font-family:var(--mono);font-size:12.5px;line-height:1.55;white-space:pre-wrap;margin:0';

  const OBJ_VS = `#version 300 es
in vec4 aPosition;
in vec3 aNormal;
uniform mat4 uModel, uView, uProjection;
out vec3 vWorldPos;
out vec3 vWorldN;
void main() {
  vec4 wp = uModel * aPosition;
  vWorldPos = wp.xyz;
  vWorldN = mat3(uModel) * aNormal;   // uModel is a pure rotation, so it is its own normal matrix
  gl_Position = uProjection * uView * wp;
}`;
  // Reflection (or refraction) direction is computed in WORLD coordinates, the frame the cube map is defined in.
  const OBJ_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
in vec3 vWorldN;
uniform samplerCube uCube;
uniform vec3 uEye;          // camera position, world coordinates
uniform int uRefract;       // 0 reflect, 1 refract
uniform float uEta;         // n1 / n2
uniform float uReflectivity;
uniform int uPick;          // 1: output the lookup direction as a color (probe pass)
out vec4 fColor;
void main() {
  vec3 N = normalize(vWorldN);
  vec3 I = normalize(vWorldPos - uEye);            // from the eye to the surface
  vec3 R = reflect(I, N);                          // R = I - 2 (N.I) N
  if (uRefract == 1) { vec3 T = refract(I, N, uEta); if (dot(T, T) > 0.0) R = T; }  // total internal reflection keeps R
  if (uPick == 1) { fColor = vec4(R * 0.5 + 0.5, 1.0); return; }
  vec3 env = texture(uCube, R).rgb;
  fColor = vec4(mix(vec3(0.55, 0.57, 0.6), env, uReflectivity), 1.0);
}`;
  // Skybox: a full-screen quad at depth 1; each pixel looks up the cube map along its view ray.
  const SKY_VS = `#version 300 es
in vec2 aPosition;
out vec2 vNdc;
void main() { vNdc = aPosition; gl_Position = vec4(aPosition, 1.0, 1.0); }`;
  const SKY_FS = `#version 300 es
precision highp float;
in vec2 vNdc;
uniform samplerCube uCube;
uniform mat4 uInvViewProj;   // inverse(P * V) with the translation removed from V
uniform int uPick;
out vec4 fColor;
void main() {
  vec4 t = uInvViewProj * vec4(vNdc, 1.0, 1.0);
  vec3 dir = normalize(t.xyz / t.w);
  fColor = (uPick == 1) ? vec4(dir * 0.5 + 0.5, 0.0) : texture(uCube, dir);
}`;

  const FACES = [['+X', '#dc2626'], ['-X', '#0e7490'], ['+Y', '#16a34a'], ['-Y', '#7e22ce'], ['+Z', '#2563eb'], ['-Z', '#ea580c']];

  // smooth surfaces of revolution about y; profile goes bottom -> top so n = (y' cos, -r', -y' sin) points outward
  function lathe(profile, nu = 64, nv = 64) {
    const P = [], N = [];
    const pt = (i, j) => {
      const s = i / nv, ph = (j / nu) * 2 * Math.PI, e = 1e-4;
      const [r, y] = profile(s), [r1, y1] = profile(Math.min(1, s + e)), [r0, y0] = profile(Math.max(0, s - e));
      const dr = r1 - r0, dy = y1 - y0;
      const p = [r * Math.cos(ph), y, -r * Math.sin(ph)];
      const n = v3.norm([dy * Math.cos(ph), -dr, -dy * Math.sin(ph)]);
      return { p, n };
    };
    for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) {
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
      for (const q of [a, b, c, a, c, d]) { P.push(...q.p); N.push(...q.n); }
    }
    return { positions: new Float32Array(P), normals: new Float32Array(N), count: P.length / 3 };
  }
  function torus(R = 0.75, r = 0.32, nu = 72, nv = 36) {
    const P = [], N = [];
    const pt = (i, j) => {
      const a = (j / nu) * 2 * Math.PI, b = (i / nv) * 2 * Math.PI;
      const n = [Math.cos(b) * Math.cos(a), Math.sin(b), -Math.cos(b) * Math.sin(a)];
      return { p: [(R + r * Math.cos(b)) * Math.cos(a), r * Math.sin(b), -(R + r * Math.cos(b)) * Math.sin(a)], n };
    };
    for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) {
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
      for (const q of [a, b, c, a, c, d]) { P.push(...q.p); N.push(...q.n); }
    }
    return { positions: new Float32Array(P), normals: new Float32Array(N), count: P.length / 3 };
  }
  // pot-like profile: Catmull-Rom spline through (radius, height) points
  const POT = [[0, -0.75], [0.45, -0.75], [0.7, -0.6], [0.88, -0.25], [0.86, 0.1], [0.65, 0.4], [0.42, 0.5], [0.45, 0.6], [0.3, 0.66], [0.1, 0.72], [0.12, 0.85], [0, 0.9]];
  function potProfile(s) {
    const n = POT.length - 1, x = Math.min(n - 1e-9, s * n), i = Math.floor(x), t = x - i;
    const p = (k) => POT[Math.max(0, Math.min(n, k))];
    const p0 = p(i - 1), p1 = p(i), p2 = p(i + 1), p3 = p(i + 2);
    return [0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t * t * t));
  }

  /** Which face a direction selects (largest |component|) and the face coordinates (s, t), per the WebGL/OpenGL table. */
  function cubeFace(R) {
    const [x, y, z] = R, ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
    let face, sc, tc, ma;
    if (ax >= ay && ax >= az) { ma = ax; if (x > 0) { face = '+X'; sc = -z; tc = -y; } else { face = '-X'; sc = z; tc = -y; } }
    else if (ay >= az) { ma = ay; if (y > 0) { face = '+Y'; sc = x; tc = z; } else { face = '-Y'; sc = x; tc = -z; } }
    else { ma = az; if (z > 0) { face = '+Z'; sc = x; tc = -y; } else { face = '-Z'; sc = -x; tc = -y; } }
    return { face, s: (sc / ma + 1) / 2, t: (tc / ma + 1) / 2, ma };
  }

  L.register({
    id: 'cubemap',
    title: 'Environment Mapping with a Cube Map',
    chapter: 7,
    topics: ['envmap', 'texture'],
    supplemental: false,
    summary: 'A mirror-like object reflects a six-face procedural cube map; click to probe the reflection vector and the face it selects.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>The environment is a cube map: six square images, one per face of a cube surrounding the scene, labelled +X, -X, +Y, -Y, +Z, -Z. The background (skybox) shows the map directly; the object shows it by <b>reflection</b>. Click any pixel: the readout gives the lookup direction for that pixel, which face is sampled and the $(s,t)$ coordinates on that face.</p>
<h2>The math</h2>
<p>For the view direction $I$ (from the eye to the surface point) and unit normal $N$, the reflection direction is</p>
<p>$$R = I - 2(N\cdot I)\,N,$$</p>
<p>which is the textbook $r = 2(l\cdot n)n - l$ with $l = -I$. The fragment shader calls <code>texture(uCube, R)</code>: a <code>samplerCube</code> is indexed by a <b>direction</b>, not by $(s,t)$. The hardware picks the face from the component of $R$ with the largest magnitude (for $R=(0.3,-0.2,0.9)$ that is $+Z$) and divides the other two components by it to get face coordinates. $R$ must be computed in the same frame as the cube map (here world coordinates), otherwise the reflection would rotate with the camera.</p>
<p>In WebGL 2 the map is created with <code>gl.bindTexture(gl.TEXTURE_CUBE_MAP, t)</code> and six calls <code>gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, ...)</code>. The cube map convention is left-handed when viewed from inside, so the face images here are mirrored before upload so that labels read correctly in the skybox; in the mirror-like object they appear reversed, as in a real mirror.</p>
<p><span class="supp">supplemental</span> Refraction uses Snell's law through <code>refract(I, N, eta)</code> with $\eta = n_1/n_2$ (about $1/1.5 \approx 0.67$ for air into glass). Only the first surface is modelled.</p>
<h2>Try this</h2><ul>
<li>Orbit around the sphere: the reflection changes with the eye position even though the object and the environment do not move.</li>
<li>Click the middle of the sphere, then near its edge. At the center $R$ points straight back toward the camera, so you see the face behind you; at the edge $R$ grazes the surface and points almost along $I$, so you see what is behind the sphere.</li>
<li>Switch to the cube: flat faces reflect like flat mirrors, and the image jumps at the edges where $N$ changes abruptly.</li>
<li>Try refraction (supplemental) with $\eta$ near 1: the object becomes almost invisible.</li></ul>
<h2>Exam connection</h2>
<p>Know that environment mapping approximates reflections by assuming the environment is infinitely far away (only the direction of $R$ matters, not the surface position), how the face is selected from $R$, the WebGL 2 cube-map texture target and <code>samplerCube</code>, and why the reflection vector is computed per fragment in the fragment shader.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const gl = L.context(canvas);
      const cam = L.orbit(canvas, { yaw: 30, pitch: 10, dist: 3.6 });
      const objProg = L.program(gl, OBJ_VS, OBJ_FS);
      const skyProg = L.program(gl, SKY_VS, SKY_FS);
      const bufs = [], vaos = [];
      function makeMesh(mesh) {
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        bufs.push(L.attribute(gl, objProg, 'aPosition', mesh.positions, 3), L.attribute(gl, objProg, 'aNormal', mesh.normals, 3));
        gl.bindVertexArray(null); vaos.push(vao); return { vao, count: mesh.count };
      }
      const meshes = {
        sphere: makeMesh(lathe((s) => [Math.sin(Math.PI * s), -Math.cos(Math.PI * s)], 96, 64)),
        cube: makeMesh(L.meshes.cube(1.4)),
        torus: makeMesh(torus()),
        pot: makeMesh(lathe(potProfile, 96, 120)),
      };
      const skyVao = gl.createVertexArray(); gl.bindVertexArray(skyVao);
      bufs.push(L.attribute(gl, skyProg, 'aPosition', [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], 2));
      gl.bindVertexArray(null);

      // ---------------------------------------------------------------- cube map from six labelled procedural faces
      const cube = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, cube);
      FACES.forEach(([label, color], i) => {
        const src = L.images.face(label, color, 256);
        const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
        g.translate(256, 0); g.scale(-1, 1); g.drawImage(src, 0, 0); // mirror (see explanation)
        gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      });
      gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
      gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      const S = { obj: 'sphere', refract: false, eta: 0.67, refl: 1, spin: false, sky: true, angle: 0 };
      ui.select(panel, 'Object', [['sphere', 'Sphere'], ['cube', 'Cube'], ['torus', 'Torus'], ['pot', 'Pot (lathe surface)']], S.obj, (v) => (S.obj = v));
      ui.select(panel, 'Lookup vector', [['reflect', 'Reflection R = reflect(I, N)'], ['refract', 'Refraction T = refract(I, N, η) (supplemental)']], 'reflect', (v) => (S.refract = v === 'refract'));
      ui.slider(panel, { label: 'η = n1/n2 (refraction, supplemental)', min: 0.5, max: 1, step: 0.01, value: S.eta }, (v) => (S.eta = v));
      ui.slider(panel, { label: 'Reflectivity (mix with gray)', min: 0, max: 1, step: 0.01, value: S.refl }, (v) => (S.refl = v));
      ui.checkbox(panel, 'Rotate object', S.spin, (v) => (S.spin = v));
      ui.checkbox(panel, 'Show skybox background', S.sky, (v) => (S.sky = v));
      ui.html(panel, `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;font:600 12px var(--mono);text-align:center;color:#fff">${FACES.map(([l, c]) => `<div style="background:${c};border-radius:6px;padding:3px">${l}</div>`).join('')}</div>`);
      ui.html(panel, '<span style="font-size:13px;color:var(--muted)">Drag to orbit, wheel to zoom, click a pixel to probe.</span>');
      info.innerHTML = `<pre style="${MONO}">Click a pixel to read its lookup direction.</pre>`;

      let V = m4.identity(), P = m4.identity(), M = m4.identity(), eye = [0, 0, 1];
      function draw(pick) {
        gl.clearColor(0.043, 0.055, 0.1, pick ? 0 : 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_CUBE_MAP, cube);
        gl.useProgram(objProg.program);
        gl.uniformMatrix4fv(objProg.uniform('uModel'), false, M);
        gl.uniformMatrix4fv(objProg.uniform('uView'), false, V);
        gl.uniformMatrix4fv(objProg.uniform('uProjection'), false, P);
        gl.uniform3fv(objProg.uniform('uEye'), eye);
        gl.uniform1i(objProg.uniform('uCube'), 0);
        gl.uniform1i(objProg.uniform('uRefract'), S.refract ? 1 : 0);
        gl.uniform1f(objProg.uniform('uEta'), S.eta);
        gl.uniform1f(objProg.uniform('uReflectivity'), S.refl);
        gl.uniform1i(objProg.uniform('uPick'), pick ? 1 : 0);
        const m = meshes[S.obj]; gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.count);
        if (S.sky || pick) {
          const Vr = V.slice(); Vr[12] = Vr[13] = Vr[14] = 0; // rotation only: the sky is infinitely far away
          gl.useProgram(skyProg.program);
          gl.uniformMatrix4fv(skyProg.uniform('uInvViewProj'), false, m4.inverse(m4.mul(P, Vr)));
          gl.uniform1i(skyProg.uniform('uCube'), 0);
          gl.uniform1i(skyProg.uniform('uPick'), pick ? 1 : 0);
          gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(skyVao); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.depthFunc(gl.LESS);
        }
        gl.bindVertexArray(null);
      }

      // ---------------------------------------------------------------- probe: render directions into an offscreen framebuffer, read one pixel
      let downAt = null;
      const onDown = (e) => { downAt = [e.clientX, e.clientY]; };
      const onUp = (e) => {
        if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 4) return;
        const r = canvas.getBoundingClientRect();
        const px = Math.floor(((e.clientX - r.left) / r.width) * canvas.width), py = Math.floor((1 - (e.clientY - r.top) / r.height) * canvas.height);
        const fb = gl.createFramebuffer(), ct = gl.createTexture(), db = gl.createRenderbuffer();
        gl.bindTexture(gl.TEXTURE_2D, ct); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindRenderbuffer(gl.RENDERBUFFER, db); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, canvas.width, canvas.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ct, 0);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, db);
        draw(true);
        const px4 = new Uint8Array(4); gl.readPixels(px, py, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px4);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(ct); gl.deleteRenderbuffer(db);
        const R = v3.norm([0, 1, 2].map((i) => (px4[i] / 255) * 2 - 1));
        const onObj = px4[3] > 127;
        // the eye ray through this pixel (world coordinates)
        const nx = (px + 0.5) / canvas.width * 2 - 1, ny = (py + 0.5) / canvas.height * 2 - 1;
        const inv = m4.inverse(m4.mul(P, V)); const a = m4.apply(inv, [nx, ny, -1, 1]), b = m4.apply(inv, [nx, ny, 1, 1]);
        const I = v3.norm(v3.sub([b[0] / b[3], b[1] / b[3], b[2] / b[3]], [a[0] / a[3], a[1] / a[3], a[2] / a[3]]));
        const cf = cubeFace(R);
        let txt = `Pixel (${px}, ${py}) hits ${onObj ? 'the object' : 'the background (skybox)'}\nview direction I = ${vs(I)}\n`;
        if (onObj && !S.refract) {
          const N = v3.norm(v3.sub(R, I)); // R - I = -2(N.I)N is parallel to N
          txt += `normal N = ${vs(N)}   N·I = ${f(v3.dot(N, I), 3)}\nR = I - 2(N·I)N = ${vs(R)}\n`;
        } else if (onObj) txt += `refracted T = refract(I, N, ${S.eta.toFixed(2)}) = ${vs(R)}   (supplemental)\n`;
        else txt += `lookup direction = view direction = ${vs(R)}\n`;
        txt += `largest |component| = ${f(cf.ma, 3)}  →  face ${cf.face}\nface coordinates (s, t) = (${f(cf.s, 3)}, ${f(cf.t, 3)})   (directions read back with 8-bit precision)`;
        info.innerHTML = `<pre style="${MONO}">${txt}</pre>`;
      };
      canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointerup', onUp);

      gl.enable(gl.DEPTH_TEST);
      let lastT = 0;
      const stop = L.loop((t) => {
        const aspect = L.resize(canvas, gl);
        if (S.spin) S.angle += (t - lastT) * 25; lastT = t;
        eye = cam.eye();
        V = m4.lookAt(eye, [0, 0, 0], [0, 1, 0]); P = m4.perspective(50, aspect, 0.1, 50);
        M = m4.mul(m4.rotateY(S.angle), m4.rotateX(S.obj === 'cube' ? 20 : 0));
        draw(false);
      });

      return () => {
        stop(); cam.dispose();
        canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp);
        gl.deleteTexture(cube);
        bufs.forEach((b) => b && gl.deleteBuffer(b)); vaos.forEach((v) => gl.deleteVertexArray(v)); gl.deleteVertexArray(skyVao);
        gl.deleteProgram(objProg.program); gl.deleteProgram(skyProg.program);
      };
    },
  });
})();
