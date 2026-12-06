/* CS4550 Computer Graphics Study Hub: Graphics Lab core.
   Small, dependency-free WebGL 2 toolkit shared by every demo in js/lab/demos/.
   Conventions match the course (MV.js style): column vectors, angles in degrees, M = T * R * S applies S first.
   Matrices are stored as Float32Array(16) in column-major order, ready for gl.uniformMatrix4fv(loc, false, m). */
(function () {
  'use strict';
  const LAB = (window.LAB = window.LAB || []);
  const rad = (d) => (d * Math.PI) / 180;

  // ------------------------------------------------------------------ vectors
  const v3 = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    scale: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: (a) => Math.hypot(a[0], a[1], a[2]),
    norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  };

  // ------------------------------------------------------------------ 4x4 matrices (column-major)
  // m[c*4 + r] is row r, column c.
  const m4 = {
    identity: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
    get: (m, r, c) => m[c * 4 + r],
    /** a * b (apply b first, then a). Any number of arguments: mul(A, B, C) = A*B*C. */
    mul(...ms) {
      return ms.reduce((a, b) => {
        const o = new Float32Array(16);
        for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
          let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
          o[c * 4 + r] = s;
        }
        return o;
      });
    },
    /** Build from rows (easier to read): fromRows([[...4],[...4],[...4],[...4]]). */
    fromRows(rows) { const o = new Float32Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = rows[r][c]; return o; },
    rows(m) { return [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => m[c * 4 + r])); },
    translate: (x, y, z) => m4.fromRows([[1, 0, 0, x], [0, 1, 0, y], [0, 0, 1, z], [0, 0, 0, 1]]),
    scale: (x, y, z) => m4.fromRows([[x, 0, 0, 0], [0, y, 0, 0], [0, 0, z, 0], [0, 0, 0, 1]]),
    rotateX(d) { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return m4.fromRows([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1]]); },
    rotateY(d) { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return m4.fromRows([[c, 0, s, 0], [0, 1, 0, 0], [-s, 0, c, 0], [0, 0, 0, 1]]); },
    rotateZ(d) { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return m4.fromRows([[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]); },
    /** Rotation by d degrees about an arbitrary axis (Rodrigues), like MV.js rotate(angle, axis). */
    rotate(d, axis) {
      const [x, y, z] = v3.norm(axis); const c = Math.cos(rad(d)), s = Math.sin(rad(d)), t = 1 - c;
      return m4.fromRows([[t * x * x + c, t * x * y - s * z, t * x * z + s * y, 0], [t * x * y + s * z, t * y * y + c, t * y * z - s * x, 0], [t * x * z - s * y, t * y * z + s * x, t * z * z + c, 0], [0, 0, 0, 1]]);
    },
    shearX(dDeg) { return m4.fromRows([[1, 1 / Math.tan(rad(dDeg)), 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]); },
    /** Textbook lookAt: n = normalize(eye - at), u = normalize(up x n), v = n x u. */
    lookAt(eye, at, up) {
      const n = v3.norm(v3.sub(eye, at)); const u = v3.norm(v3.cross(up, n)); const v = v3.cross(n, u);
      return m4.fromRows([[u[0], u[1], u[2], -v3.dot(u, eye)], [v[0], v[1], v[2], -v3.dot(v, eye)], [n[0], n[1], n[2], -v3.dot(n, eye)], [0, 0, 0, 1]]);
    },
    ortho(l, r, b, t, n, f) {
      return m4.fromRows([[2 / (r - l), 0, 0, -(r + l) / (r - l)], [0, 2 / (t - b), 0, -(t + b) / (t - b)], [0, 0, -2 / (f - n), -(f + n) / (f - n)], [0, 0, 0, 1]]);
    },
    frustum(l, r, b, t, n, f) {
      return m4.fromRows([[2 * n / (r - l), 0, (r + l) / (r - l), 0], [0, 2 * n / (t - b), (t + b) / (t - b), 0], [0, 0, -(f + n) / (f - n), -2 * f * n / (f - n)], [0, 0, -1, 0]]);
    },
    perspective(fovy, aspect, n, f) { const t = n * Math.tan(rad(fovy) / 2); return m4.frustum(-t * aspect, t * aspect, -t, t, n, f); },
    transpose(m) { const o = new Float32Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = m[r * 4 + c]; return o; },
    inverse(m) {
      const a = m, o = new Float32Array(16);
      const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5];
      const b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6], b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12];
      const b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
      let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!det) return m4.identity(); det = 1 / det;
      o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * det; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * det; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * det; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * det;
      o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * det; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * det; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * det; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * det;
      o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * det; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * det; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * det; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * det;
      o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * det; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * det; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * det; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * det;
      return o;
    },
    /** Normal matrix: transpose(inverse(upper-left 3x3 of modelView)) as Float32Array(9), column-major. */
    normalMatrix(mv) { const i = m4.transpose(m4.inverse(mv)); return new Float32Array([i[0], i[1], i[2], i[4], i[5], i[6], i[8], i[9], i[10]]); },
    /** Apply to a 4-vector (column vector). */
    apply(m, p) { const o = [0, 0, 0, 0]; for (let r = 0; r < 4; r++) o[r] = m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r] * p[3]; return o; },
  };

  // ------------------------------------------------------------------ WebGL helpers
  function compile(gl, type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error((type === gl.VERTEX_SHADER ? 'Vertex' : 'Fragment') + ' shader: ' + log); }
    return s;
  }
  /** Compile and link; returns { program, attrib(name), uniform(name) }. Throws Error with the GLSL log. */
  function program(gl, vsSrc, fsSrc) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vsSrc)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Link: ' + gl.getProgramInfoLog(p));
    const uc = {};
    return { program: p, attrib: (n) => gl.getAttribLocation(p, n), uniform: (n) => (n in uc ? uc[n] : (uc[n] = gl.getUniformLocation(p, n))) };
  }
  /** Upload a Float32 attribute buffer and hook it to an attribute (skips if the attribute was optimized away). */
  function attribute(gl, prog, name, data, size) {
    const loc = prog.attrib(name); if (loc < 0) return null;
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data instanceof Float32Array ? data : new Float32Array(data), gl.STATIC_DRAW);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(loc);
    return buf;
  }
  /** Create a WebGL 2 context sized to the canvas' CSS size (handles devicePixelRatio). */
  function context(canvas, opts = {}) {
    const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true, ...opts });
    if (!gl) throw new Error('WebGL 2 is not available in this browser.');
    resize(canvas, gl);
    return gl;
  }
  function resize(canvas, gl) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr) || 640, h = Math.round(canvas.clientHeight * dpr) || 480;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    if (gl) gl.viewport(0, 0, w, h);
    return w / h;
  }
  /** Texture from a canvas/image. */
  function texture(gl, source, { wrap = gl.REPEAT, min = gl.LINEAR_MIPMAP_LINEAR, mag = gl.LINEAR, flipY = true, mipmap = true } = {}) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flipY);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    if (mipmap) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    return t;
  }

  // ------------------------------------------------------------------ procedural images (original, no copyrighted textures)
  const images = {
    checker(size = 256, n = 8, a = '#f5f5f5', b = '#3b3f58') {
      const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); const s = size / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? b : a; g.fillRect(i * s, j * s, s, s); }
      return c;
    },
    uvGrid(size = 256) {
      const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
      const grd = g.createLinearGradient(0, size, size, 0); grd.addColorStop(0, '#1e3a8a'); grd.addColorStop(1, '#be185d'); g.fillStyle = grd; g.fillRect(0, 0, size, size);
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { const p = (i * size) / 8; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, size); g.moveTo(0, p); g.lineTo(size, p); g.stroke(); }
      g.fillStyle = '#fff'; g.font = `bold ${size / 8}px sans-serif`; g.fillText('(0,0)', 6, size - 8); g.fillText('(1,1)', size - size / 2.6, size / 7); g.fillStyle = '#fde047'; g.fillText('F', size / 2 - size / 20, size / 2 + size / 20);
      return c;
    },
    bricks(size = 256) {
      const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.fillStyle = '#d6d3d1'; g.fillRect(0, 0, size, size);
      const bh = size / 8, bw = size / 4; g.fillStyle = '#9a3412';
      for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) { const x = k * bw + (r % 2 ? bw / 2 : 0); g.fillRect(x + 2, r * bh + 2, bw - 4, bh - 4); }
      return c;
    },
    stripes(size = 256, n = 32) {
      const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
      for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#111' : '#eee'; g.fillRect((i * size) / n, 0, size / n, size); }
      return c;
    },
    /** A cube-map face: solid color, label and grid so the face is identifiable. */
    face(label, color, size = 256) {
      const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, size, size);
      g.strokeStyle = 'rgba(255,255,255,.35)'; for (let i = 1; i < 4; i++) { const p = (i * size) / 4; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, size); g.moveTo(0, p); g.lineTo(size, p); g.stroke(); }
      g.fillStyle = '#fff'; g.font = `bold ${size / 4}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, size / 2, size / 2);
      return c;
    },
  };

  // ------------------------------------------------------------------ meshes (positions vec3, normals vec3, uvs vec2; non-indexed triangles)
  const meshes = {
    cube(s = 1) {
      const h = s / 2; const P = [], N = [], T = [];
      const faces = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
      for (const [n, u, v] of faces) {
        const corner = (a, b) => [0, 1, 2].map((i) => (n[i] + a * u[i] + b * v[i]) * h);
        const q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
        for (const [a, b] of q) { P.push(...corner(a, b)); N.push(...n); T.push((a + 1) / 2, (b + 1) / 2); }
      }
      return { positions: new Float32Array(P), normals: new Float32Array(N), uvs: new Float32Array(T), count: P.length / 3 };
    },
    sphere(r = 1, lat = 32, lon = 48) {
      const P = [], N = [], T = [];
      const pt = (i, j) => { const th = (i / lat) * Math.PI, ph = (j / lon) * 2 * Math.PI; const n = [Math.sin(th) * Math.cos(ph), Math.cos(th), -Math.sin(th) * Math.sin(ph)]; return { p: v3.scale(n, r), n, t: [j / lon, 1 - i / lat] }; };
      for (let i = 0; i < lat; i++) for (let j = 0; j < lon; j++) {
        const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
        for (const q of [a, b, c, a, c, d]) { P.push(...q.p); N.push(...q.n); T.push(...q.t); }
      }
      return { positions: new Float32Array(P), normals: new Float32Array(N), uvs: new Float32Array(T), count: P.length / 3 };
    },
    plane(w = 2, h = 2, uvScale = 1) {
      const x = w / 2, y = h / 2; const s = uvScale;
      return { positions: new Float32Array([-x, -y, 0, x, -y, 0, x, y, 0, -x, -y, 0, x, y, 0, -x, y, 0]), normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), uvs: new Float32Array([0, 0, s, 0, s, s, 0, 0, s, s, 0, s]), count: 6 };
    },
  };

  // ------------------------------------------------------------------ UI helpers (all controls go in the right-hand panel)
  const fmt = (x, d = 2) => (Math.abs(x) < 5e-7 ? 0 : x).toFixed(d);
  const ui = {
    slider(panel, { label, min, max, step = 1, value, unit = '', digits }, onInput) {
      const l = document.createElement('label');
      const d = digits != null ? digits : (String(step).split('.')[1] || '').length;
      l.innerHTML = `<span>${label}</span><output>${(+value).toFixed(d)}${unit}</output><input type="range" min="${min}" max="${max}" step="${step}" value="${value}">`;
      const inp = l.querySelector('input'), out = l.querySelector('output');
      inp.addEventListener('input', () => { out.textContent = (+inp.value).toFixed(d) + unit; onInput(+inp.value); });
      panel.appendChild(l);
      return { get value() { return +inp.value; }, set(v) { inp.value = v; out.textContent = (+v).toFixed(d) + unit; onInput(+v); }, el: l };
    },
    select(panel, label, options, value, onChange) {
      const l = document.createElement('label'); l.style.display = 'block';
      l.innerHTML = `<span>${label}</span><select>${options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${v}" ${v === value ? 'selected' : ''}>${t}</option>`; }).join('')}</select>`;
      const s = l.querySelector('select'); s.addEventListener('change', () => onChange(s.value)); panel.appendChild(l);
      return { get value() { return s.value; }, el: l };
    },
    checkbox(panel, label, checked, onChange) {
      const l = document.createElement('label'); l.style.display = 'flex'; l.style.gap = '8px';
      l.innerHTML = `<input type="checkbox" ${checked ? 'checked' : ''}><span>${label}</span>`;
      const c = l.querySelector('input'); c.addEventListener('change', () => onChange(c.checked)); panel.appendChild(l);
      return { get value() { return c.checked; }, el: l };
    },
    button(panel, label, onClick) { const b = document.createElement('button'); b.className = 'btn small'; b.textContent = label; b.onclick = onClick; panel.appendChild(b); return b; },
    html(panel, html) { const d = document.createElement('div'); d.innerHTML = html; panel.appendChild(d); return d; },
    /** HTML for a 4x4 (or rows x cols) matrix given as row arrays or a column-major Float32Array(16). */
    matrix(m, label = '', digits = 2) {
      const rows = Array.isArray(m) ? m : m4.rows(m);
      return `<div class="row" style="align-items:center;gap:6px">${label ? `<span style="font-family:var(--mono);font-size:13px">${label} =</span>` : ''}<span class="matrix-wrap"><table class="matrix">${rows.map((r) => `<tr>${r.map((x) => `<td>${fmt(x, digits)}</td>`).join('')}</tr>`).join('')}</table></span></div>`;
    },
    fmt,
  };

  /** Simple orbit control: drag to rotate, wheel to zoom. Returns state {yaw, pitch, dist} and a dispose(). */
  function orbit(canvas, init = { yaw: 30, pitch: 20, dist: 4 }, onChange = () => {}) {
    const s = { ...init }; let down = null;
    const pd = (e) => { down = { x: e.clientX, y: e.clientY, yaw: s.yaw, pitch: s.pitch }; canvas.setPointerCapture(e.pointerId); };
    const pm = (e) => { if (!down) return; s.yaw = down.yaw + (e.clientX - down.x) * 0.5; s.pitch = Math.max(-89, Math.min(89, down.pitch + (e.clientY - down.y) * 0.5)); onChange(s); };
    const pu = () => { down = null; };
    const wh = (e) => { e.preventDefault(); s.dist = Math.max(1.5, Math.min(20, s.dist * (e.deltaY > 0 ? 1.1 : 0.9))); onChange(s); };
    canvas.addEventListener('pointerdown', pd); canvas.addEventListener('pointermove', pm); canvas.addEventListener('pointerup', pu); canvas.addEventListener('wheel', wh, { passive: false });
    s.eye = () => { const y = rad(s.yaw), p = rad(s.pitch); return [s.dist * Math.cos(p) * Math.sin(y), s.dist * Math.sin(p), s.dist * Math.cos(p) * Math.cos(y)]; };
    s.dispose = () => { canvas.removeEventListener('pointerdown', pd); canvas.removeEventListener('pointermove', pm); canvas.removeEventListener('pointerup', pu); canvas.removeEventListener('wheel', wh); };
    return s;
  }

  /** Animation loop helper that stops when disposed. */
  function loop(fn) { let id = 0, alive = true; const t0 = performance.now(); const f = (t) => { if (!alive) return; fn((t - t0) / 1000); id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => { alive = false; cancelAnimationFrame(id); }; }

  /**
   * Register a demo.
   * { id, title, chapter: 1-7, topics: [...], supplemental: false, summary, explain: html,
   *   mount(stage) -> cleanup }   stage = { canvas, panel, info, gl? } (see js/hub/lab.js)
   */
  function register(demo) { LAB.push(demo); }

  window.LabCore = { m4, v3, rad, compile, program, attribute, context, resize, texture, images, meshes, ui, orbit, loop, register };
})();
