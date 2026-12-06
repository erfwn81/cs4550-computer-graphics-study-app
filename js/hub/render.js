/* CS4550 Computer Graphics Study Hub: shared rendering helpers (math, code, slides).
   Used by the website and by the offline build tools (tools/*.js), so it must stay dependency-free
   apart from the vendored KaTeX and highlight.js. */
(function () {
  'use strict';

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /** Typeset $...$ and $$...$$ inside an element with KaTeX (no-op if KaTeX is missing). */
  function math(el) {
    if (!el || typeof window.renderMathInElement !== 'function') return;
    window.renderMathInElement(el, {
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\[', right: '\\]', display: true }, { left: '$', right: '$', display: false }],
      throwOnError: false, ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
    });
  }

  /** Syntax-highlight <pre class="code" data-lang="glsl|javascript"> blocks. */
  function code(el) {
    if (!el || !window.hljs) return;
    el.querySelectorAll('pre.code:not([data-hl])').forEach((pre) => {
      const lang = pre.dataset.lang || (pre.classList.contains('glsl') ? 'glsl' : 'javascript');
      try { pre.innerHTML = window.hljs.highlight(pre.textContent, { language: lang, ignoreIllegals: true }).value; } catch (e) { /* leave plain */ }
      pre.dataset.hl = '1'; pre.classList.add('hljs');
    });
  }

  /** Typeset everything in an element. */
  function typeset(el) { code(el); math(el); }

  /** Code block HTML from raw source. */
  const codeBlock = (src, lang = 'javascript') => `<pre class="code" data-lang="${lang}">${esc(src)}</pre>`;

  /** Narration for a slide as an array: one entry per reveal state (0 = no steps shown). */
  function notesOf(slide) {
    if (Array.isArray(slide.notes)) return slide.notes;
    return slide.notes ? [slide.notes] : [''];
  }

  /**
   * One slide as HTML. The slide is laid out on a fixed 1600 x 900 canvas; callers scale it.
   * meta: { deckTitle, chapter, index, total, theme: 'light'|'dark', reveal: number|null }
   * reveal = how many `.step` elements are visible (null = all).
   */
  function slideHTML(slide, meta) {
    const layout = slide.layout || 'bullets';
    const n = meta.index + 1;
    const foot = `<div class="sl-foot"><span>${esc(meta.deckTitle || '')}</span><span>${n} / ${meta.total}</span></div>`;
    let inner;
    if (layout === 'title') {
      inner = `<div class="sl-titlewrap"><div class="sl-kicker">${esc(meta.chapter || 'CS4550 Computer Graphics')}</div>
        <h1 class="sl-h1">${slide.title}</h1><div class="sl-sub">${slide.body || ''}</div>
        <div class="sl-brand">CS4550 Computer Graphics Study Hub</div></div>`;
    } else if (layout === 'section') {
      inner = `<div class="sl-section"><div class="sl-kicker">${esc(meta.chapter || '')}</div><h1 class="sl-h1">${slide.title}</h1><div class="sl-sub">${slide.body || ''}</div></div>`;
    } else {
      const tag = { example: 'Worked example', quiz: 'Check yourself', summary: 'Summary', tip: 'Exam tip', mistake: 'Common mistake', code: 'Code', math: 'Math', compare: 'Compare', diagram: 'Diagram' }[layout];
      inner = `<header class="sl-head"><h2>${slide.title}</h2>${tag ? `<span class="sl-tag sl-tag-${layout}">${tag}</span>` : ''}</header>
        <div class="sl-body sl-${layout}">${slide.body || ''}</div>${foot}`;
    }
    const cls = `slide theme-${meta.theme || 'light'} layout-${layout}`;
    const html = `<div class="${cls}" data-reveal="${meta.reveal == null ? 'all' : meta.reveal}">${inner}</div>`;
    return html;
  }

  /** Apply a reveal count to a rendered slide element (step-by-step builds). */
  function applyReveal(slideEl, reveal) {
    const steps = slideEl.querySelectorAll('.step');
    steps.forEach((s, i) => s.classList.toggle('step-hidden', reveal != null && i >= reveal));
    return steps.length;
  }

  window.HubRender = { esc, math, code, typeset, codeBlock, slideHTML, applyReveal, notesOf };
})();
