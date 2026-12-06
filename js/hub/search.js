/* CS4550 Computer Graphics Study Hub: search over lectures, slides, lab demos, formulas and the WebGL reference.
   app.js's search view inserts HubSearch.html(term) above its own note and question results. */
(function () {
  'use strict';
  const U = window.HubUtil;
  let index = null;

  // Built on the first search only; plain-text copies keep matching cheap.
  function build() {
    index = [];
    const add = (group, title, hash, body, extra = '') => index.push({ group, title: U.text(title), hash, extra, hay: `${U.text(title)} ${U.text(body)}`.toLowerCase(), body: U.text(body) });
    U.lectures().forEach((l) => {
      const lt = U.text(l.title);
      add('Lectures', lt, `#/lectures/${l.id}`, `${l.summary || ''} ${l.intro || ''}`, `Chapter ${l.num || U.chNum(l.id)}`);
      (l.sections || []).forEach((s) => add('Lectures', s.title, `#/lectures/${l.id}/${encodeURIComponent(s.id)}`, s.html, lt));
      (l.definitions || []).forEach((d) => add('Definitions', d.term, `#/lectures/${l.id}`, d.def, lt));
      (l.math || []).forEach((m) => add('Formulas', m.title, `#/lectures/${l.id}`, `${m.explain || ''} ${m.tex || ''}`, lt));
    });
    U.decks().forEach((d) => d.slides.forEach((s, i) => {
      const notes = Array.isArray(s.notes) ? s.notes.join(' ') : s.notes || '';
      add('Slides', s.title || `Slide ${i + 1}`, `#/slides/${d.id}/${i + 1}`, `${s.body || ''} ${notes}`, `${U.text(d.title)} · slide ${i + 1}`);
    }));
    U.labDemos().forEach((d) => add('Graphics Lab', d.title, `#/lab/${d.id}`, `${d.summary || ''} ${(d.topics || []).join(' ')}`, 'Interactive demo'));
    const F = window.FINAL || {};
    (Array.isArray(F.formulas) ? F.formulas : []).forEach((f) => add('Formulas', f.title, '#/final/formulas', `${f.note || ''} ${f.tex || ''} ${f.group || ''}`, 'Final formula sheet'));
    (Array.isArray(F.webgl) ? F.webgl : []).forEach((w) => add('WebGL reference', w.name, '#/final/webgl', `${w.what || ''} ${w.params || ''} ${w.example || ''} ${w.gotcha || ''}`, w.group || 'WebGL'));
    (Array.isArray(F.guide) ? F.guide : []).forEach((g) => add('Final study guide', g.title, '#/final/guide', g.html, 'Final exam'));
  }

  function snippet(body, t) {
    const i = body.toLowerCase().indexOf(t); if (i < 0) return U.esc(body.slice(0, 140)) + (body.length > 140 ? '…' : '');
    const a = Math.max(0, i - 60), b = Math.min(body.length, i + t.length + 80);
    return `${a ? '…' : ''}${U.esc(body.slice(a, i))}<mark>${U.esc(body.slice(i, i + t.length))}</mark>${U.esc(body.slice(i + t.length, b))}${b < body.length ? '…' : ''}`;
  }

  function html(term) {
    const t = String(term || '').trim().toLowerCase();
    if (t.length < 2) return '';
    if (!index) build();
    const words = t.split(/\s+/);
    const hits = index.filter((x) => words.every((w) => x.hay.includes(w)))
      .map((x) => ({ x, s: (x.title.toLowerCase().includes(t) ? 3 : 0) + (x.hay.includes(t) ? 1 : 0) })).sort((a, b) => b.s - a.s).map((h) => h.x);
    if (!hits.length) return `<section class="hub-search"><h2>Study Hub (0)</h2><p class="meta">No matches in lectures, slides, lab demos, formulas or the WebGL reference.</p></section>`;
    const groups = {}; hits.forEach((h) => (groups[h.group] = groups[h.group] || []).push(h));
    const order = ['Lectures', 'Definitions', 'Formulas', 'Slides', 'Graphics Lab', 'WebGL reference', 'Final study guide'];
    return `<section class="hub-search"><h2>Study Hub (${hits.length})</h2>${order.filter((g) => groups[g]).map((g) => `
      <h3>${g} <span class="meta">(${groups[g].length})</span></h3>
      ${groups[g].slice(0, 8).map((h) => `<a class="hs-item" href="${h.hash}"><b>${U.esc(h.title)}</b>${h.extra ? ` <span class="meta">${U.esc(h.extra)}</span>` : ''}<div class="hs-snip">${snippet(h.body, words[0])}</div></a>`).join('')}
      ${groups[g].length > 8 ? `<p class="meta">${groups[g].length - 8} more. Refine the search to narrow down.</p>` : ''}`).join('')}</section>`;
  }

  window.HubSearch = { html };
})();
