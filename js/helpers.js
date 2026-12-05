/* Shared helpers used by the data files (loaded first, classic script so the app works from file://). */
(function () {
  'use strict';

  /** Render a matrix as an HTML table with bracket styling. Cells may contain HTML. */
  function M(rows) {
    const body = rows
      .map((r) => '<tr>' + r.map((c) => `<td>${c}</td>`).join('') + '</tr>')
      .join('');
    return `<table class="matrix"><tbody>${body}</tbody></table>`;
  }

  /** Inline fraction. */
  function frac(n, d) {
    return `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
  }

  const R2 = '&radic;2';
  const R3 = '&radic;3';

  window.CG = { M, frac, R2, R3 };
})();
