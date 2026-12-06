/* Graphics Lab demo (Ch. 7): texture mapping parameters: wrap modes, magnification/minification filters, mipmaps. */
(function () {
  'use strict';
  const L = window.LabCore;
  const { m4, ui } = L;

  const VS = `#version 300 es
in vec4 aPosition;
in vec2 aTexCoord;
uniform mat4 uModelView, uProjection;
uniform float uUVScale;
out vec2 vTexCoord;
void main() {
  vTexCoord = aTexCoord * uUVScale;   // values outside [0,1] exercise the wrap mode
  gl_Position = uProjection * uModelView * aPosition;
}`;
  const FS = `#version 300 es
precision highp float;
in vec2 vTexCoord;
uniform sampler2D uTexture;
out vec4 fColor;
void main() { fColor = texture(uTexture, vTexCoord); }`;

  const WRAPS = ['REPEAT', 'CLAMP_TO_EDGE', 'MIRRORED_REPEAT'];
  const MAGS = ['LINEAR', 'NEAREST'];
  const MINS = ['LINEAR_MIPMAP_LINEAR', 'NEAREST_MIPMAP_LINEAR', 'LINEAR_MIPMAP_NEAREST', 'NEAREST_MIPMAP_NEAREST', 'LINEAR', 'NEAREST'];
  // distinct colors for mip levels 0..8 (256x256 down to 1x1)
  const MIP_COLORS = [[230, 230, 230], [239, 68, 68], [249, 115, 22], [234, 179, 8], [34, 197, 94], [6, 182, 212], [59, 130, 246], [168, 85, 247], [236, 72, 153]];
  const SIZE = 256;

  L.register({
    id: 'texture',
    title: 'Texture Mapping: Wrap Modes, Filters and Mipmaps',
    chapter: 7,
    topics: ['texture', 'buffers'],
    supplemental: false,
    summary: 'Change WebGL 2 texture parameters live and see wrapping, magnification, minification aliasing and mipmapping.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>A procedural image is uploaded with <code>texImage2D</code> and mapped onto a quad, a cube, or a large ground plane that recedes toward the horizon. The panel shows the exact <code>gl.texParameteri</code> calls for the current settings. Textures travel down the pixel pipeline and meet the geometry pipeline at the <b>rasterizer</b>: each fragment carries interpolated texture coordinates $(s,t)$, and the fragment shader looks up a color with <code>texture(sampler, vTexCoord)</code>.</p>
<h2>The math</h2>
<p><b>Wrapping</b> decides what happens when $s$ or $t$ leaves $[0,1]$. <code>REPEAT</code> uses the fractional part $s - \lfloor s\rfloor$; <code>CLAMP_TO_EDGE</code> uses $\min(\max(s, \tfrac{1}{2N}), 1-\tfrac{1}{2N})$ for an $N$-texel-wide image, so the border texels are stretched; <code>MIRRORED_REPEAT</code> flips every other copy. The uv-scale slider multiplies the coordinates, so a scale of 3 sends $s, t \in [0, 3]$.</p>
<p><b>Magnification</b> (one texel covers many pixels) uses <code>NEAREST</code> (blocky) or <code>LINEAR</code> (bilinear average of the 4 nearest texels). <b>Minification</b> (many texels fall in one pixel) causes aliasing and moire on the distant ground. A <b>mipmap</b> stores the image at $N, N/2, N/4, \dots, 1$, which costs only $\tfrac13$ more memory ($\tfrac14 + \tfrac1{16} + \dots = \tfrac13$). The GPU picks a level from how many texels map to one pixel, roughly $\lambda = \log_2(\text{texels per pixel})$. In the filter names, the first word is the filter <i>within</i> a level and the second is the filter <i>between</i> levels: <code>LINEAR_MIPMAP_LINEAR</code> (trilinear) blends bilinear samples from the two nearest levels.</p>
<h2>Try this</h2><ul>
<li>Choose the ground plane with stripes or checker and MIN = <code>NEAREST</code> or <code>LINEAR</code>: the distance shimmers with moire when you drag. Switch to <code>LINEAR_MIPMAP_LINEAR</code>: the far field becomes a smooth gray.</li>
<li>Pick the texture "Mip levels in color": every level is a different color, so you can see which level the GPU chooses at each distance. With <code>..._MIPMAP_NEAREST</code> the bands have hard edges; with <code>..._MIPMAP_LINEAR</code> they blend.</li>
<li>On the quad, set the uv scale to 3 and try each wrap mode on S and T separately.</li>
<li>Zoom in with the wheel and switch MAG between <code>NEAREST</code> and <code>LINEAR</code>.</li></ul>
<h2>Exam connection</h2>
<p>Know the WebGL 2 sequence: <code>createTexture</code>, <code>bindTexture</code>, <code>texImage2D</code>, <code>generateMipmap</code>, <code>texParameteri</code>, <code>activeTexture</code> plus <code>uniform1i</code> for the sampler. Be able to explain magnification versus minification, why mipmaps reduce aliasing, what each filter name means, and where the texture (pixel) pipeline merges with the geometry pipeline (the rasterizer / fragment processing).</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const gl = L.context(canvas);
      const cam = L.orbit(canvas, { yaw: 25, pitch: 15, dist: 3.2 });
      const prog = L.program(gl, VS, FS);
      const bufs = [], vaos = [];
      function makeMesh(mesh) {
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        bufs.push(L.attribute(gl, prog, 'aPosition', mesh.positions, 3), L.attribute(gl, prog, 'aTexCoord', mesh.uvs, 2));
        gl.bindVertexArray(null); vaos.push(vao); return { vao, count: mesh.count };
      }
      const meshes = { quad: makeMesh(L.meshes.plane(2, 2)), cube: makeMesh(L.meshes.cube(1.4)), ground: makeMesh(L.meshes.plane(80, 80)) };
      const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
      const S = { scene: 'quad', image: 'uvGrid', wrapS: 'REPEAT', wrapT: 'REPEAT', scale: 1, mag: 'LINEAR', min: 'LINEAR_MIPMAP_LINEAR', aniso: false };
      let tex = null;

      // ---------------------------------------------------------------- texture creation
      function buildTexture() {
        if (tex) gl.deleteTexture(tex);
        if (S.image === 'mips') {
          // manual mip chain: level k is (256 >> k) square, each level a different color
          tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
          for (let k = 0; SIZE >> k >= 1; k++) {
            const n = SIZE >> k, px = new Uint8Array(n * n * 4), [r, g, b] = MIP_COLORS[k];
            for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
              const dark = (Math.floor((x * 8) / n) + Math.floor((y * 8) / n)) % 2 && n >= 8; // 8x8 checker inside each level
              const i = (y * n + x) * 4, s = dark ? 0.6 : 1;
              px[i] = r * s; px[i + 1] = g * s; px[i + 2] = b * s; px[i + 3] = 255;
            }
            gl.texImage2D(gl.TEXTURE_2D, k, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
          }
        } else {
          tex = L.texture(gl, L.images[S.image](SIZE)); // uploads level 0 and calls generateMipmap
        }
        applyParams();
      }
      function applyParams() {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl[S.wrapS]);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl[S.wrapT]);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl[S.mag]);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl[S.min]);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, S.aniso ? Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 1);
        showCode();
      }

      // ---------------------------------------------------------------- controls
      const opt = (a) => a.map((x) => [x, x]);
      ui.select(panel, 'Scene', [['quad', 'Quad (2 x 2)'], ['cube', 'Cube'], ['ground', 'Ground plane to the horizon']], S.scene, (v) => { S.scene = v; });
      ui.select(panel, 'Texture image', [['uvGrid', 'uv grid'], ['checker', 'Checkerboard'], ['bricks', 'Bricks'], ['stripes', 'Stripes'], ['mips', 'Mip levels in color (manual chain)']], S.image, (v) => { S.image = v; buildTexture(); });
      ui.select(panel, 'TEXTURE_WRAP_S', opt(WRAPS), S.wrapS, (v) => { S.wrapS = v; applyParams(); });
      ui.select(panel, 'TEXTURE_WRAP_T', opt(WRAPS), S.wrapT, (v) => { S.wrapT = v; applyParams(); });
      ui.slider(panel, { label: 'uv scale (coordinates go 0 to s)', min: 0.5, max: 4, step: 0.1, value: S.scale }, (v) => { S.scale = v; showCode(); });
      ui.select(panel, 'TEXTURE_MAG_FILTER', opt(MAGS), S.mag, (v) => { S.mag = v; applyParams(); });
      ui.select(panel, 'TEXTURE_MIN_FILTER', opt(MINS), S.min, (v) => { S.min = v; applyParams(); });
      if (aniso) ui.checkbox(panel, 'Anisotropic filtering 8x <span class="supp">supplemental</span>', S.aniso, (v) => { S.aniso = v; applyParams(); });
      ui.html(panel, '<span style="font-size:13px;color:var(--muted)">Drag to orbit, wheel to zoom. On the ground plane, drag left/right to turn.</span>');

      function showCode() {
        const upload = S.image === 'mips'
          ? `// manual mip chain: one texImage2D per level\nfor (let k = 0; k &lt;= 8; k++)\n  gl.texImage2D(gl.TEXTURE_2D, k, gl.RGBA, 256 &gt;&gt; k, 256 &gt;&gt; k, 0,\n                gl.RGBA, gl.UNSIGNED_BYTE, levelPixels[k]);`
          : `gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);\ngl.generateMipmap(gl.TEXTURE_2D);`;
        const rep = S.scene === 'ground' ? `${(S.scale * 40).toFixed(0)}` : S.scale.toFixed(1);
        info.innerHTML = `<pre class="code" data-lang="javascript" style="font-size:12px">const texture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, texture);
${upload}
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.${S.wrapS});
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.${S.wrapT});
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.${S.mag});
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.${S.min});${aniso && S.aniso ? '\n// supplemental: ext.TEXTURE_MAX_ANISOTROPY_EXT = 8' : ''}
// texture coordinates on this object run from 0 to ${rep}</pre>`;
      }
      buildTexture();

      // ---------------------------------------------------------------- render loop
      gl.enable(gl.DEPTH_TEST);
      const stop = L.loop(() => {
        const aspect = L.resize(canvas, gl);
        gl.clearColor(0.043, 0.055, 0.1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        let V, model = m4.identity(), uv = S.scale;
        if (S.scene === 'ground') {
          // low camera looking toward the horizon; drag turns around the y axis
          V = m4.mul(m4.lookAt([0, 0.8, 0], [0, 0.35, -4], [0, 1, 0]), m4.rotateY(cam.yaw));
          model = m4.rotateX(-90); uv = S.scale * 40;
        } else V = m4.lookAt(cam.eye(), [0, 0, 0], [0, 1, 0]);
        gl.useProgram(prog.program);
        gl.uniformMatrix4fv(prog.uniform('uModelView'), false, m4.mul(V, model));
        gl.uniformMatrix4fv(prog.uniform('uProjection'), false, m4.perspective(50, aspect, 0.05, 100));
        gl.uniform1f(prog.uniform('uUVScale'), uv);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(prog.uniform('uTexture'), 0);
        const mesh = meshes[S.scene];
        gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.count); gl.bindVertexArray(null);
      });

      return () => {
        stop(); cam.dispose();
        if (tex) gl.deleteTexture(tex);
        bufs.forEach((b) => b && gl.deleteBuffer(b)); vaos.forEach((v) => gl.deleteVertexArray(v));
        gl.deleteProgram(prog.program);
      };
    },
  });
})();
