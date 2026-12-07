/* CS4550 Computer Graphics Study Hub: Final Exam center (#/final and #/final/<tab>), rendered from window.FINAL. */
(function () {
  'use strict';
  const U = window.HubUtil;
  const T = () => window.HubTrack;
  const TABS = [
    ['overview', 'Overview'], ['guide', 'Study guide'], ['formulas', 'Formula sheet'], ['webgl', 'WebGL reference'], ['traps', 'True/False traps'],
    ['strategies', 'Strategies'], ['plan', 'Review plan'], ['practice', 'Practice'], ['weak', 'Weak topics'], ['media', 'Review media'],
  ];
  const NEEDS_FINAL = new Set(['overview', 'guide', 'formulas', 'webgl', 'traps', 'strategies', 'plan']);
  const FINAL_CHAPTERS = ['ch5', 'ch6', 'ch7'];
  const F = () => (window.FINAL && typeof window.FINAL === 'object' ? window.FINAL : null);
  const arr = (x) => (Array.isArray(x) ? x : []);
  const chId = (c) => (typeof c === 'number' ? `ch${c}` : String(c || ''));
  const chLink = (c) => { const id = chId(c); const l = U.lecture(id); return l ? `<a href="#/lectures/${id}">Ch. ${l.num || U.chNum(id)}</a>` : U.esc(c == null ? '' : /^ch\d+$/.test(id) ? `Ch. ${U.chNum(id)}` : id); };

  function view(tab) {
    const H = window.HUB_API; tab = TABS.some((t) => t[0] === tab) ? tab : 'overview';
    const fin = F();
    const body = !fin && NEEDS_FINAL.has(tab)
      ? U.emptyState('Final exam content not available', 'The final-exam study material (coverage, study guide, formula sheet, WebGL reference and traps) has not been loaded. Practice exams, weak-topic recommendations and review media still work.', '<a class="btn" href="#/final/practice">Practice</a><a class="btn" href="#/final/weak">Your weak topics</a>')
      : RENDER[tab](fin || {});
    H.app.innerHTML = `<div class="final-head"><h1>Final Exam center</h1>
      <p class="lead">Everything for the cumulative final in one place, weighted toward Chapters 5–7.</p></div>
      <nav class="tabs" aria-label="Final exam sections">${TABS.map(([k, n]) => `<a href="#/final/${k}" ${k === tab ? 'aria-current="page" class="on"' : ''}>${n}</a>`).join('')}</nav>
      <div class="final-body" id="finalBody">${body}</div>`;
    const cleanup = WIRE[tab] && (fin || !NEEDS_FINAL.has(tab)) ? WIRE[tab](fin || {}) : null;
    if (cleanup) H.setCleanup(cleanup);
    T().recent({ title: `Final exam: ${TABS.find((t) => t[0] === tab)[1]}`, hash: `#/final/${tab}`, kind: 'final', group: 'final' });
  }

  // Coverage weights may be labels ('high'|'medium'|'low') or numbers.
  const wnum = (w) => { const L = { high: 3, medium: 2, low: 1 }; return w in L ? L[w] : (+w || 0); };
  function fmtWeight(w, all) {
    if (typeof w === 'string' && isNaN(+w)) return U.esc(w);
    const n = +w; if (isNaN(n)) return U.esc(w);
    if (all.every((x) => +x <= 1)) return `${Math.round(n * 100)}%`;
    const sum = all.reduce((a, b) => a + (+b || 0), 0);
    return sum > 90 && sum < 110 ? `${Math.round(n)}%` : U.esc(w);
  }

  const RENDER = {
    overview(f) {
      const cov = arr(f.coverage).slice().sort((a, b) => wnum(b.weight) - wnum(a.weight));
      const weights = cov.map((c) => c.weight); const max = Math.max(...weights.map(wnum), 1e-9);
      return `<div class="note"><b>Coverage is inferred, not known.</b> These weights are estimated from past quizzes, Exam 1 and Practice Exam 2. The real final may weigh topics differently, so study everything.</div>
        <div class="table-wrap"><table class="hub-table cov"><thead><tr><th scope="col">Topic</th><th scope="col">Chapter</th><th scope="col">Estimated weight</th><th scope="col">Evidence</th></tr></thead><tbody>
        ${cov.map((c) => `<tr><td><b>${U.rich(c.topic)}</b>${c.note ? `<div class="meta">${U.rich(c.note)}</div>` : ''}</td><td>${chLink(c.chapter)}</td>
          <td><div class="wbar"><span style="width:${Math.round((100 * wnum(c.weight)) / max)}%"></span></div><span class="meta">${fmtWeight(c.weight, weights)}</span></td><td>${U.rich(c.evidence || '')}</td></tr>`).join('')}
        </tbody></table></div>
        <h2>Where to go next</h2>
        <div class="grid">${TABS.slice(1).map(([k, n]) => `<a class="card" href="#/final/${k}"><h3>${n}</h3><div class="meta">${({ guide: 'Condensed notes per topic.', formulas: 'Printable formula sheet.', webgl: 'Searchable WebGL API table.', traps: 'Flashcards for tricky true/false statements.', strategies: 'How to approach the exam.', plan: 'Day-by-day review schedule.', practice: 'Course exams and generated finals.', weak: 'Based on your quiz answers.', media: 'Videos and audio for Ch. 5–7.' })[k]}</div></a>`).join('')}</div>`;
    },
    guide(f) {
      const g = arr(f.guide); const H = window.HUB_API;
      if (!g.length) return '<p class="meta">No study guide entries yet.</p>';
      return `<div class="lec-layout"><nav class="toc" aria-label="Guide topics"><div class="toc-h">Topics</div>${g.map((x, i) => `<a href="#/final/guide" data-jump="fg-${i}">${U.rich(x.title)}</a>`).join('')}</nav>
        <div class="lec">${g.map((x, i) => `<section class="guide-item"><h2 id="fg-${i}">${U.rich(x.title)}</h2>
          <div class="chips">${x.chapter != null ? `<span class="chip static">${chLink(x.chapter)}</span>` : ''}${arr(x.topics).map((t) => `<a class="chip" href="#/topic/${encodeURIComponent(t)}" title="Drill this topic">${U.esc(H.TOPICS[t] || t)}</a>`).join('')}</div>${x.html || ''}</section>`).join('')}</div></div>`;
    },
    formulas(f) {
      const fs = arr(f.formulas); const groups = [...new Set(fs.map((x) => x.group || 'General'))];
      return `<div class="row no-print" style="margin-bottom:10px"><button class="btn" id="printFs">Print formula sheet</button><span class="meta">Prints just the formulas on a clean page.</span></div>
        <div class="formula-sheet print-area">${groups.map((gname) => `<h3 class="fs-group">${U.rich(gname)}</h3>${fs.filter((x) => (x.group || 'General') === gname).map((x) => `<div class="fs-item"><h4>${U.rich(x.title)}</h4><div class="fs-tex">$$${x.tex || ''}$$</div>${x.note ? `<div class="meta">${U.rich(x.note)}</div>` : ''}</div>`).join('')}`).join('')}</div>`;
    },
    webgl(f) {
      const rows = arr(f.webgl); const groups = [...new Set(rows.map((r) => r.group || 'Other'))];
      return `<div class="row filter-row"><label class="sr-only" for="wgQ">Filter WebGL reference</label><input id="wgQ" class="search wide" type="search" placeholder="Filter: name, purpose, parameter…">
        <label class="sr-only" for="wgG">Group</label><select id="wgG"><option value="">All groups</option>${groups.map((g) => `<option>${U.esc(g)}</option>`).join('')}</select><span class="meta" id="wgN"></span></div>
        <div class="table-wrap"><table class="hub-table webgl"><thead><tr><th scope="col">Function</th><th scope="col">What it does</th><th scope="col">Parameters</th><th scope="col">Example</th><th scope="col">Gotcha</th></tr></thead><tbody>
        ${rows.map((r) => `<tr data-g="${U.esc(r.group || 'Other')}" data-s="${U.esc(U.text([r.name, r.group, r.what, r.params, r.example, r.gotcha].join(' ')).toLowerCase())}">
          <td><code>${U.esc(U.text(r.name))}</code><div class="meta">${U.esc(r.group || '')}</div></td><td>${U.rich(r.what || '')}</td><td>${U.rich(r.params || '')}</td>
          <td>${r.example ? `<code class="ex">${U.esc(r.example)}</code>` : ''}</td><td>${U.rich(r.gotcha || '')}</td></tr>`).join('')}</tbody></table></div>`;
    },
    traps(f) {
      if (!arr(f.traps).length) return '<p class="meta">No true/false traps yet.</p>';
      return `<div class="row" style="margin-bottom:10px"><button class="btn small" id="tpMode">Show as list</button><button class="btn small ghost" id="tpShuffle">Shuffle</button><button class="btn small ghost" id="tpReset">Reset my scores</button><span class="meta" id="tpScore"></span></div>
        <div id="tpArea"></div>`;
    },
    strategies(f) {
      const s = arr(f.strategies); return s.length ? `<div class="lec">${s.map((x) => `<div class="strategy card"><h3>${U.rich(x.title)}</h3>${x.html || ''}</div>`).join('')}</div>` : '<p class="meta">No strategies yet.</p>';
    },
    plan(f) {
      const p = arr(f.plan); if (!p.length) return '<p class="meta">No review plan yet.</p>';
      return `<ol class="plan">${p.map((d) => `<li class="card"><div class="row"><span class="badge gen">${U.esc(d.day)}</span><b>${U.rich(d.focus || '')}</b></div>
        ${Array.isArray(d.tasks) ? `<ul>${d.tasks.map((t) => `<li>${U.rich(t)}</li>`).join('')}</ul>` : d.tasks ? `<p>${U.rich(d.tasks)}</p>` : ''}</li>`).join('')}</ol>`;
    },
    practice() {
      const H = window.HUB_API;
      const course = H.SETS.filter((s) => s.group === 'exam');
      const gen = H.SETS.filter((s) => s.group === 'generated' && s.kind === 'final');
      const lec = H.SETS.filter((s) => s.group === 'lecture' && FINAL_CHAPTERS.includes(s.lecture));
      const finalTopics = ['viewing', 'projection', 'hsr', 'lighting', 'shading', 'buffers', 'texture', 'envmap', 'bump'];
      const tag = (k) => `<span class="origin-badge ${k === 'course' ? 'course' : 'gen'}">${k === 'course' ? 'From your course' : 'Generated'}</span>`;
      const withTag = (s, k) => H.setCard(s).replace('<div class="row">', `<div class="row">${tag(k)}`);
      return `<h2>From your course ${tag('course')}</h2><p class="lead">Real assessments. Practice Exam 2 is the instructor's final review.</p>
        <div class="grid">${course.sort((a, b) => (b.id === 'pe2') - (a.id === 'pe2')).map((s) => withTag(s, 'course')).join('')}
          <a class="card" href="#/quizzes"><div class="row">${tag('course')}</div><h3>Weekly quizzes</h3><div class="meta">Every Canvas quiz with corrected answers.</div></a></div>
        <h2>Generated finals ${tag('gen')}</h2><p class="lead">New whole-course finals written in the course style, weighted toward Ch. 5–7. Not from Canvas.</p>
        <div class="grid">${gen.map((s) => withTag(s, 'gen')).join('') || '<p class="meta">None available.</p>'}</div>
        ${lec.length ? `<h2>Lecture practice (Ch. 5–7) ${tag('gen')}</h2><div class="grid">${lec.map((s) => withTag(s, 'gen').replace(`href="#/set/${s.id}"`, `href="#/practice/lecture/${s.lecture}"`)).join('')}</div>` : ''}
        <h2>Topic drills</h2><p class="lead">All questions on one final topic, from every source (course and generated), in practice mode.</p>
        <div class="chips">${finalTopics.map((t) => `<a class="chip" href="#/topic/${t}">${U.esc(H.TOPICS[t])}</a>`).join('')}<a class="chip" href="#/custom">Build a random final-topics exam</a></div>`;
    },
    weak() {
      const { weak, strong } = T().weakStrong(); const recs = T().recommend(5);
      const stats = T().topicStats().filter((t) => t.answered);
      return `${!stats.length ? '<div class="note">Answer some quiz or exam questions first. Recommendations are based on your latest answer to each question.</div>' : ''}
        <h2>Weak topics</h2>${weak.length ? `<div class="topic-bars">${weak.map(bar).join('')}</div>` : '<p class="meta">No weak topics yet (a topic counts as weak below 70% with at least 3 answers).</p>'}
        <h2>Strong topics</h2>${strong.length ? `<div class="chips">${strong.map((t) => `<span class="chip static">${U.esc(t.name)} · ${Math.round(t.acc * 100)}%</span>`).join('')}</div>` : '<p class="meta">None yet (85% or better with at least 3 answers).</p>'}
        <h2>Recommended next lessons</h2>${recs.length ? `<div class="grid">${recs.map(recCard).join('')}</div>` : `<p class="meta">Lectures are not available yet. Drill your weak topics directly: ${weak.map((t) => `<a href="#/topic/${t.topic}">${U.esc(t.name)}</a>`).join(', ') || 'see <a href="#/topics">Progress by topic</a>'}.</p>`}
`;
    },
    media() {
      const M = U.media(); const vs = M.videos.filter((v) => FINAL_CHAPTERS.includes(v.chapter)); const as = M.audio.filter((a) => FINAL_CHAPTERS.includes(a.chapter));
      const rev = (k) => (k === 'review' ? 0 : k === 'explainer' ? 1 : 2);
      return `<p class="lead">Cumulative review media for the final-heavy chapters (5–7). Quick reviews are listed first.</p>
        <h2>Videos</h2>${vs.length ? `<div class="grid">${vs.sort((a, b) => rev(a.kind) - rev(b.kind)).map((v) => `<a class="card" href="#/videos/${encodeURIComponent(v.id)}"><div class="row"><span class="badge">${U.esc(v.kind || 'video')}</span><span class="meta">${U.fmtDur(v.duration)}</span></div><h3>${U.esc(v.title)}</h3></a>`).join('')}</div>` : '<div class="not-rendered">No videos for Chapters 5–7 have been published yet.</div>'}
        <h2>Audio</h2>${as.length ? `<div class="grid">${as.map((a) => `<a class="card" href="#/audio/${encodeURIComponent(a.id)}"><div class="row"><span class="badge">audio</span><span class="meta">${U.fmtDur(a.duration)}</span></div><h3>${U.esc(a.title)}</h3></a>`).join('')}</div>` : '<div class="not-rendered">No audio lessons for Chapters 5–7 have been published yet.</div>'}
        <h2>Slides</h2><div class="chips">${U.decks().filter((d) => FINAL_CHAPTERS.includes(d.chapter) && d.kind !== 'explainer').map((d) => `<a class="chip" href="#/slides/${d.id}">${U.rich(d.title)}</a>`).join('') || '<span class="meta">Slide decks for Chapters 5–7 are not available yet.</span>'}</div>`;
    },
  };

  function bar(t) {
    const p = Math.round(t.acc * 100); const col = p >= 80 ? 'var(--good)' : p >= 50 ? 'var(--warn)' : 'var(--bad)';
    return `<div class="bar"><a href="#/topic/${t.topic}">${U.esc(t.name)}</a><div class="track"><span style="width:${p}%;background:${col}"></span></div><b>${p}%</b></div>`;
  }
  function recCard(r) {
    return `<a class="card ${r.weak ? 'rec-weak' : ''}" href="${r.href}"><div class="row"><span class="badge">Ch. ${r.lecture.num || U.chNum(r.lecture.id)}</span>${r.weak ? '<span class="badge bad">weak topic</span>' : ''}</div>
      <h3>${U.rich(r.lecture.title)}</h3><div class="meta">${U.esc(r.reason)}</div></a>`;
  }

  const WIRE = {
    guide() {
      const toc = document.querySelector('#finalBody .toc');
      const h = (e) => { const a = e.target.closest('[data-jump]'); if (!a) return; e.preventDefault(); const el = document.getElementById(a.dataset.jump); if (el) el.scrollIntoView({ behavior: 'smooth' }); };
      if (toc) toc.addEventListener('click', h);
      return null;
    },
    formulas() { const b = document.getElementById('printFs'); if (b) b.onclick = () => { document.body.classList.add('print-formulas'); window.print(); setTimeout(() => document.body.classList.remove('print-formulas'), 500); }; return () => document.body.classList.remove('print-formulas'); },
    webgl() {
      const q = document.getElementById('wgQ'), g = document.getElementById('wgG'), n = document.getElementById('wgN');
      const rows = [...document.querySelectorAll('.hub-table.webgl tbody tr')];
      const apply = () => {
        const terms = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean); let shown = 0;
        rows.forEach((r) => { const ok = (!g.value || r.dataset.g === g.value) && terms.every((t) => r.dataset.s.includes(t)); r.hidden = !ok; if (ok) shown++; });
        n.textContent = `${shown} of ${rows.length}`;
      };
      q.addEventListener('input', apply); g.addEventListener('change', apply); apply();
      return null;
    },
    traps(f) {
      const traps = arr(f.traps); const tr = T();
      let order = traps.map((_, i) => i), pos = 0, revealed = false, list = false;
      const area = document.getElementById('tpArea');
      const score = () => { const s = tr.get().traps; const keys = Object.keys(s).filter((k) => +k < traps.length); const r = keys.filter((k) => s[k]).length; document.getElementById('tpScore').textContent = keys.length ? `Self-score: ${r}/${keys.length} right` : 'Rate yourself after each reveal.'; };
      const verdict = (t) => { const v = String(t.verdict).toLowerCase(); const isT = t.verdict === true || v === 'true' || v === 't'; return `<span class="badge ${isT ? 'good' : 'bad'} verdict-badge">${isT ? 'TRUE' : 'FALSE'}</span>`; };
      function render() {
        if (list) {
          area.innerHTML = `<ol class="trap-list">${traps.map((t) => `<li class="card"><div>${U.rich(t.statement)}</div><details><summary>Verdict</summary>${verdict(t)} ${U.rich(t.why || '')}${t.source ? ` <span class="origin-badge ref">${U.esc(t.source)}</span>` : ''}</details></li>`).join('')}</ol>`;
        } else {
          const i = order[pos]; const t = traps[i]; const mine = tr.get().traps[i];
          area.innerHTML = `<div class="flashcard card" aria-live="polite">
            <div class="row"><span class="meta">Card ${pos + 1} / ${traps.length}</span>${mine != null ? `<span class="badge ${mine ? 'good' : 'bad'}">last time: ${mine ? 'right' : 'wrong'}</span>` : ''}</div>
            <div class="fc-statement">${U.rich(t.statement)}</div>
            <p class="meta">True or false? Decide, then reveal.</p>
            ${revealed ? `<div class="fc-answer">${verdict(t)} <div>${U.rich(t.why || '')}</div>${t.source ? `<span class="origin-badge ref">${U.esc(t.source)}</span>` : ''}</div>
              <div class="row"><button class="btn small" data-a="right">I got it right</button><button class="btn small" data-a="wrong">I got it wrong</button></div>` : '<button class="btn primary" data-a="reveal">Reveal answer</button>'}
            <div class="row fc-nav"><button class="btn small ghost" data-a="prev" ${pos === 0 ? 'disabled' : ''}>← Previous</button><span class="spacer"></span><button class="btn small ghost" data-a="next" ${pos >= traps.length - 1 ? 'disabled' : ''}>Next →</button></div></div>`;
          window.HubRender.typeset(area);
        }
        if (list) window.HubRender.typeset(area);
        score();
      }
      area.addEventListener('click', (e) => {
        const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
        if (a === 'reveal') revealed = true;
        else if (a === 'right' || a === 'wrong') { tr.scoreTrap(order[pos], a === 'right'); if (pos < traps.length - 1) { pos++; revealed = false; } }
        else if (a === 'prev') { pos = Math.max(0, pos - 1); revealed = false; }
        else if (a === 'next') { pos = Math.min(traps.length - 1, pos + 1); revealed = false; }
        render(); const nb = area.querySelector('[data-a="reveal"], [data-a="right"]'); if (nb) nb.focus();
      });
      document.getElementById('tpMode').onclick = (e) => { list = !list; e.target.textContent = list ? 'Flashcard mode' : 'Show as list'; render(); };
      document.getElementById('tpShuffle').onclick = () => { for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; } pos = 0; revealed = false; render(); };
      document.getElementById('tpReset').onclick = () => { traps.forEach((_, i) => delete tr.get().traps[i]); tr.save(); render(); };
      render();
      return null;
    },
  };

  window.HubFinal = { recCard, bar };
  (window.HUB_ROUTES = window.HUB_ROUTES || []).push([/^final$/, () => view('overview')], [/^final\/([\w-]+)$/, view]);
})();
