/* Graphics Lab demo: rasterization on a coarse pixel grid (Chapters 1-2).
   Drawn with the 2D canvas API so every pixel is visible: edge functions decide coverage at pixel centers,
   barycentric coordinates interpolate vertex colors, and DDA / Bresenham rasterize a line. */
(function () {
  'use strict';
  const { ui } = LabCore;

  // edge function: twice the signed area of triangle (a, b, p); > 0 when p is to the left of a->b (y up)
  const edge = (a, b, p) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);

  function dda(p0, p1) {
    const dx = p1.x - p0.x, dy = p1.y - p0.y, steps = Math.max(Math.abs(dx), Math.abs(dy));
    const out = []; if (steps === 0) return [{ x: p0.x, y: p0.y, fx: p0.x, fy: p0.y }];
    const xi = dx / steps, yi = dy / steps; let x = p0.x, y = p0.y;
    for (let k = 0; k <= steps; k++) { out.push({ x: Math.round(x), y: Math.round(y), fx: x, fy: y }); x += xi; y += yi; }
    return out;
  }
  // integer-only Bresenham for all octants; err tracks the (scaled) distance from the true line
  function bresenham(p0, p1) {
    let x = p0.x, y = p0.y; const dx = Math.abs(p1.x - x), dy = Math.abs(p1.y - y), sx = Math.sign(p1.x - x) || 1, sy = Math.sign(p1.y - y) || 1;
    let err = dx - dy; const out = [];
    for (let guard = 0; guard < 1000; guard++) {
      out.push({ x, y, err });
      if (x === p1.x && y === p1.y) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
    return out;
  }

  LabCore.register({
    id: 'raster',
    title: 'Rasterization: edge functions, barycentric color and line drawing',
    chapter: 2,
    topics: ['pipeline', 'primitives', 'shading'],
    supplemental: false,
    summary: 'Drag a triangle over a coarse pixel grid to see which pixel centers it covers, how vertex colors are interpolated, and how DDA and Bresenham draw a line.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>Each square is one pixel. The rasterizer tests the <b>center</b> of every pixel, $(i+\tfrac12,\ j+\tfrac12)$, against the triangle. Covered pixels become fragments and are filled; a white dot marks a covered center, a hollow dot an uncovered one. The fill color is the vertex colors blended with barycentric weights, which is exactly what happens to a <code>out</code>/<code>in</code> variable between the vertex and fragment shader. Window coordinates here have the origin at the bottom-left with $y$ up, as in WebGL.</p>
<h2>The math</h2>
<p>Edge function of the directed edge $a\to b$ at point $p$:
$$E_{ab}(p) = (b_x-a_x)(p_y-a_y) - (b_y-a_y)(p_x-a_x).$$
It is positive on the left of the edge, zero on it and negative on the right. A pixel center is inside when $E_{12}, E_{20}, E_{01}$ all have the same sign as the triangle's doubled area $2A = E_{01}(v_2)$.</p>
<p>Barycentric coordinates are the normalized edge functions:
$\lambda_0 = E_{12}(p)/2A,\ \lambda_1 = E_{20}(p)/2A,\ \lambda_2 = E_{01}(p)/2A$, with $\lambda_0+\lambda_1+\lambda_2 = 1$. The interpolated color is $c(p) = \lambda_0 c_0 + \lambda_1 c_1 + \lambda_2 c_2$.</p>
<p><b>DDA</b>: take $\text{steps} = \max(|\Delta x|, |\Delta y|)$ and add $(\Delta x, \Delta y)/\text{steps}$ each step, rounding to the nearest pixel. It needs floating-point adds. <b>Bresenham</b> makes the same choices with integers only: for $0 \le m \le 1$ the decision variable starts at $p_0 = 2\Delta y - \Delta x$; if $p_k &lt; 0$ keep $y$ and add $2\Delta y$, otherwise step $y$ and add $2\Delta y - 2\Delta x$. The demo uses the common all-octant form with an error term $e = \Delta x - \Delta y$.</p>
<h2>Try this</h2>
<ul>
<li>Drag a vertex so the triangle becomes a thin sliver: some pixels it passes through are not covered, because their centers lie outside. This is aliasing.</li>
<li>Increase the grid resolution: the staircase gets finer but never goes away.</li>
<li>Hover a pixel and check that $\lambda_0+\lambda_1+\lambda_2 = 1$, and that one $\lambda$ turns negative as soon as the center is outside.</li>
<li>Switch to the line modes and make the line steep: both algorithms swap the roles of $x$ and $y$, so the line has no gaps.</li>
</ul>
<h2>Exam connection</h2>
<p>Know that rasterization (scan conversion) turns primitives into fragments, that attributes are interpolated across the triangle (Gouraud-style color interpolation), and why Bresenham is preferred to DDA: integer additions only, no rounding. A typical question asks for the first few pixels of a Bresenham line from given endpoints.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const g = canvas.getContext('2d');
      const st = {
        N: 16, mode: 'triangle', interp: true, centers: true,
        // vertices in normalized grid units [0,1]^2 so changing resolution keeps the shape
        v: [{ x: 0.12, y: 0.15, c: [239, 68, 68] }, { x: 0.88, y: 0.32, c: [34, 197, 94] }, { x: 0.42, y: 0.9, c: [59, 130, 246] }],
        hover: null, drag: -1,
      };
      let geo = null; // cached layout for hit testing

      function layoutGrid() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const W = Math.round(canvas.clientWidth * dpr) || 640, H = Math.round(canvas.clientHeight * dpr) || 480;
        if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
        const cols = st.N, rows = Math.max(4, Math.round(st.N * H / W));
        const cs = Math.min((W - 20 * dpr) / cols, (H - 20 * dpr) / rows);
        const ox = (W - cs * cols) / 2, oy = (H - cs * rows) / 2;
        geo = { dpr, W, H, cols, rows, cs, ox, oy };
        return geo;
      }
      // grid coordinates (y up) <-> canvas pixels
      const toScreen = (x, y) => [geo.ox + x * geo.cs, geo.oy + (geo.rows - y) * geo.cs];
      const toGrid = (sx, sy) => ({ x: (sx - geo.ox) / geo.cs, y: geo.rows - (sy - geo.oy) / geo.cs });
      const verts = () => st.v.map((v) => ({ x: v.x * geo.cols, y: v.y * geo.rows, c: v.c }));
      const css = (c) => `rgb(${c.map(Math.round).join(',')})`;

      function draw() {
        layoutGrid();
        const { cols, rows, cs, dpr } = geo;
        g.fillStyle = '#0b0e1a'; g.fillRect(0, 0, geo.W, geo.H);
        const V = verts();
        const area2 = edge(V[0], V[1], V[2]);
        let covered = 0; const filled = new Map();

        if (st.mode === 'triangle') {
          for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
            const p = { x: i + 0.5, y: j + 0.5 };
            const e0 = edge(V[1], V[2], p), e1 = edge(V[2], V[0], p), e2 = edge(V[0], V[1], p);
            const inside = area2 !== 0 && (area2 > 0 ? e0 >= 0 && e1 >= 0 && e2 >= 0 : e0 <= 0 && e1 <= 0 && e2 <= 0);
            if (inside) {
              covered++;
              const l = [e0 / area2, e1 / area2, e2 / area2];
              filled.set(i + ',' + j, st.interp ? [0, 1, 2].map((k) => l[0] * V[0].c[k] + l[1] * V[1].c[k] + l[2] * V[2].c[k]) : V[2].c);
            }
          }
        } else {
          const snap = (v) => ({ x: Math.min(cols - 1, Math.max(0, Math.floor(v.x))), y: Math.min(rows - 1, Math.max(0, Math.floor(v.y))) });
          const pts = st.mode === 'dda' ? dda(snap(V[0]), snap(V[1])) : bresenham(snap(V[0]), snap(V[1]));
          pts.forEach((q, k) => { const t = pts.length > 1 ? k / (pts.length - 1) : 0; filled.set(q.x + ',' + q.y, [0, 1, 2].map((m) => V[0].c[m] * (1 - t) + V[1].c[m] * t)); });
          covered = pts.length; st.linePts = pts;
        }

        // pixels
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
          const [x, y] = toScreen(i, j + 1); const f = filled.get(i + ',' + j);
          g.fillStyle = f ? css(f) : '#161b2e'; g.fillRect(x, y, cs, cs);
        }
        // grid lines
        g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1;
        g.beginPath();
        for (let i = 0; i <= cols; i++) { const [x, y0] = toScreen(i, 0), [, y1] = toScreen(i, rows); g.moveTo(x + 0.5, y0); g.lineTo(x + 0.5, y1); }
        for (let j = 0; j <= rows; j++) { const [x0, y] = toScreen(0, j), [x1] = toScreen(cols, j); g.moveTo(x0, y + 0.5); g.lineTo(x1, y + 0.5); }
        g.stroke();
        // hovered pixel outline
        if (st.hover) { const [x, y] = toScreen(st.hover.i, st.hover.j + 1); g.strokeStyle = '#fde047'; g.lineWidth = 2 * dpr; g.strokeRect(x + 1, y + 1, cs - 2, cs - 2); }
        // pixel centers
        if (st.centers && cs > 9 * dpr) {
          for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
            const [x, y] = toScreen(i + 0.5, j + 0.5); const on = filled.has(i + ',' + j);
            g.beginPath(); g.arc(x, y, Math.max(1.5, cs * 0.08), 0, 2 * Math.PI);
            if (on) { g.fillStyle = '#fff'; g.fill(); } else { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.stroke(); }
          }
        }
        // ideal geometry
        g.strokeStyle = '#fff'; g.lineWidth = 1.5 * dpr; g.beginPath();
        const S = V.map((v) => toScreen(v.x, v.y));
        if (st.mode === 'triangle') { g.moveTo(...S[0]); g.lineTo(...S[1]); g.lineTo(...S[2]); g.closePath(); }
        else { const c0 = st.linePts[0], c1 = st.linePts[st.linePts.length - 1]; g.moveTo(...toScreen(c0.x + 0.5, c0.y + 0.5)); g.lineTo(...toScreen(c1.x + 0.5, c1.y + 0.5)); }
        g.stroke();
        // vertex handles
        const nV = st.mode === 'triangle' ? 3 : 2;
        for (let k = 0; k < nV; k++) {
          const [x, y] = S[k];
          g.beginPath(); g.arc(x, y, 8 * dpr, 0, 2 * Math.PI); g.fillStyle = css(V[k].c); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2 * dpr; g.stroke();
          g.font = `bold ${13 * dpr}px sans-serif`; g.textBaseline = 'bottom';
          const label = `v${k} (${V[k].x.toFixed(1)}, ${V[k].y.toFixed(1)})`, tw = g.measureText(label).width;
          const right = x + 10 * dpr + tw < geo.W - 4 * dpr; // flip the label to the left near the right edge
          const ly = y - 8 * dpr < 16 * dpr ? y + 24 * dpr : y - 8 * dpr;
          g.fillStyle = 'rgba(11,14,26,.75)'; g.fillRect(right ? x + 8 * dpr : x - 12 * dpr - tw, ly - 15 * dpr, tw + 4 * dpr, 16 * dpr);
          g.fillStyle = '#fff'; g.textAlign = right ? 'left' : 'right'; g.fillText(label, right ? x + 10 * dpr : x - 10 * dpr, ly);
        }
        writeInfo(V, area2, covered);
      }

      function writeInfo(V, area2, covered) {
        let h = '';
        if (st.mode === 'triangle') {
          h += `<div>Grid ${geo.cols} &times; ${geo.rows}. Triangle area = |2A|/2 = <b>${(Math.abs(area2) / 2).toFixed(2)}</b> pixels; covered pixel centers: <b>${covered}</b>. Winding: ${area2 > 0 ? 'counter-clockwise (2A &gt; 0)' : area2 < 0 ? 'clockwise (2A &lt; 0)' : 'degenerate'}.</div>`;
          if (st.hover) {
            const p = { x: st.hover.i + 0.5, y: st.hover.j + 0.5 };
            const E = [edge(V[1], V[2], p), edge(V[2], V[0], p), edge(V[0], V[1], p)];
            const l = E.map((e) => (area2 ? e / area2 : 0));
            const inside = l.every((x) => x >= 0);
            const c = [0, 1, 2].map((k) => l[0] * V[0].c[k] + l[1] * V[1].c[k] + l[2] * V[2].c[k]);
            h += `<table style="margin-top:6px;font-family:ui-monospace,Consolas,monospace;font-size:12.5px;border-collapse:collapse" class="lab-tbl"><tr><td>pixel (${st.hover.i}, ${st.hover.j})</td><td>center (${p.x}, ${p.y})</td><td>${inside ? '<b style="color:var(--good)">inside</b>' : '<b style="color:var(--bad)">outside</b>'}</td></tr>
              <tr><td>E<sub>12</sub> = ${E[0].toFixed(2)}</td><td>E<sub>20</sub> = ${E[1].toFixed(2)}</td><td>E<sub>01</sub> = ${E[2].toFixed(2)}</td></tr>
              <tr><td>&lambda;<sub>0</sub> = ${l[0].toFixed(3)}</td><td>&lambda;<sub>1</sub> = ${l[1].toFixed(3)}</td><td>&lambda;<sub>2</sub> = ${l[2].toFixed(3)}</td></tr>
              <tr><td colspan="3">2A = ${area2.toFixed(2)}, &Sigma;&lambda; = ${(l[0] + l[1] + l[2]).toFixed(3)}${inside ? `, color = (${c.map((x) => (x / 255).toFixed(2)).join(', ')}) <span style="display:inline-block;width:14px;height:14px;vertical-align:middle;border-radius:3px;background:${css(c)}"></span>` : ''}</td></tr></table>`;
          } else h += '<div class="meta">Hover a pixel to see its edge functions and barycentric coordinates. Drag the colored handles to move the vertices.</div>';
        } else {
          const pts = st.linePts, p0 = pts[0], p1 = pts[pts.length - 1];
          const dx = p1.x - p0.x, dy = p1.y - p0.y;
          h += `<div>${st.mode === 'dda' ? 'DDA' : 'Bresenham'} line from pixel (${p0.x}, ${p0.y}) to (${p1.x}, ${p1.y}): &Delta;x = ${dx}, &Delta;y = ${dy}, slope m = ${dx ? (dy / dx).toFixed(3) : '&infin;'}; <b>${pts.length}</b> pixels (max(|&Delta;x|, |&Delta;y|) + 1).</div>`;
          const shown = pts.slice(0, 16);
          h += `<table style="margin-top:6px;font-family:ui-monospace,Consolas,monospace;font-size:12.5px;border-collapse:collapse" class="lab-tbl"><tr><td>k</td>${shown.map((_, k) => `<td>${k}</td>`).join('')}</tr>`;
          if (st.mode === 'dda') {
            h += `<tr><td>x</td>${shown.map((q) => `<td>${q.fx.toFixed(2)}</td>`).join('')}</tr><tr><td>y</td>${shown.map((q) => `<td>${q.fy.toFixed(2)}</td>`).join('')}</tr>`;
            h += `<tr><td>pixel</td>${shown.map((q) => `<td>${q.x},${q.y}</td>`).join('')}</tr>`;
          } else {
            h += `<tr><td>pixel</td>${shown.map((q) => `<td>${q.x},${q.y}</td>`).join('')}</tr><tr><td>err</td>${shown.map((q) => `<td>${q.err}</td>`).join('')}</tr>`;
          }
          h += '</table>' + (pts.length > 16 ? `<div class="meta">first 16 of ${pts.length} steps</div>` : '');
          h += '<div class="meta">The line runs between the pixels containing v0 and v1.</div>';
        }
        info.innerHTML = h;
      }

      // ---------------- pointer interaction
      const pos = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]; };
      const onDown = (e) => {
        const [sx, sy] = pos(e); const V = verts(); const nV = st.mode === 'triangle' ? 3 : 2;
        let best = -1, bd = 18 * geo.dpr;
        for (let k = 0; k < nV; k++) { const [x, y] = toScreen(V[k].x, V[k].y); const d = Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; best = k; } }
        if (best >= 0) { st.drag = best; canvas.setPointerCapture(e.pointerId); }
      };
      const onMove = (e) => {
        const [sx, sy] = pos(e); const q = toGrid(sx, sy);
        if (st.drag >= 0) {
          st.v[st.drag].x = Math.min(1, Math.max(0, q.x / geo.cols)); st.v[st.drag].y = Math.min(1, Math.max(0, q.y / geo.rows));
        }
        const i = Math.floor(q.x), j = Math.floor(q.y);
        st.hover = i >= 0 && j >= 0 && i < geo.cols && j < geo.rows ? { i, j } : null;
        draw();
      };
      const onUp = () => { st.drag = -1; };
      const onLeave = () => { if (st.drag < 0) { st.hover = null; draw(); } };
      canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointerleave', onLeave);
      canvas.style.cursor = 'crosshair';

      // ---------------- controls
      const styleEl = document.createElement('style'); styleEl.textContent = '.lab-tbl td{padding:2px 7px;border:1px solid var(--border);text-align:center}';
      panel.appendChild(styleEl);
      ui.select(panel, 'What to rasterize', [['triangle', 'Triangle (edge functions)'], ['dda', 'Line v0→v1: DDA'], ['bresenham', 'Line v0→v1: Bresenham']], st.mode, (v) => { st.mode = v; draw(); });
      ui.slider(panel, { label: 'Grid resolution (pixels across)', min: 6, max: 48, step: 2, value: st.N }, (v) => { st.N = v; st.hover = null; draw(); });
      ui.checkbox(panel, 'Interpolate vertex colors (barycentric)', true, (v) => { st.interp = v; draw(); });
      ui.checkbox(panel, 'Show pixel centers', true, (v) => { st.centers = v; draw(); });
      ui.html(panel, '<div class="meta" style="font-size:13px">With interpolation off, every fragment gets v2\'s color, like the GLSL <code>flat</code> qualifier, which uses the last (provoking) vertex.</div>');
      ui.button(panel, 'Reset vertices', () => { st.v[0].x = 0.12; st.v[0].y = 0.15; st.v[1].x = 0.88; st.v[1].y = 0.32; st.v[2].x = 0.42; st.v[2].y = 0.9; draw(); });

      const ro = new ResizeObserver(() => draw()); ro.observe(canvas);
      draw();
      return () => {
        ro.disconnect();
        canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointerleave', onLeave);
      };
    },
  });
})();
