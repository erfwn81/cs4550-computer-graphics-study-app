/* CS4550 Study App: hash-routed single-page app, no build step, no network.
   State (answers, flags, settings) persists in localStorage. */
(function () {
  'use strict';

  // ---------------------------------------------------------------- data model
  const TOPICS = {
    intro: 'Intro & systems', pipeline: 'Pipeline', webgl: 'WebGL API', shaders: 'Shaders & GLSL',
    primitives: 'Primitives', interaction: 'Interaction & animation', geometry: 'Geometry',
    transforms: 'Transformations', viewing: 'Viewing & camera', projection: 'Projections',
    hsr: 'Hidden surfaces', lighting: 'Lighting', shading: 'Shading', buffers: 'Buffers',
    texture: 'Texture mapping', envmap: 'Environment maps', bump: 'Bump mapping',
  };

  /** Every question set, normalized with stable ids: `${setId}-${index}`. */
  const SETS = [];
  const QINDEX = new Map();

  /** Deterministic PRNG (mulberry32) so generated questions get a stable, unbiased option order. */
  function seeded(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hash = (str) => [...str].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

  function registerSet(set, group) {
    const s = { ...set, group };
    s.questions = set.questions.map((q0, i) => {
      let q = q0;
      // Generated questions were authored with the answer first; permute their options once, stably.
      if (group === 'generated' && !q0.fixed) {
        const rnd = seeded(hash(`${set.id}-${i}`));
        const order = q0.opts.map((_, k) => k);
        for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
        q = { ...q0, opts: order.map((k) => q0.opts[k]), a: order.indexOf(q0.a) };
      }
      const nq = { ...q, id: `${set.id}-${i}`, setId: set.id, num: i + 1, critical: !!(set.critical || q.critical) };
      QINDEX.set(nq.id, nq);
      return nq;
    });
    SETS.push(s);
  }
  window.QUIZZES.forEach((s) => registerSet(s, 'quiz'));
  window.EXAMS.forEach((s) => registerSet(s, 'exam'));
  window.GENERATED.forEach((s) => registerSet(s, 'generated'));
  (window.HUB_EXTRA_SETS || []).forEach((s) => registerSet(s, 'lecture')); // lecture practice (js/hub/track.js)
  const setById = (id) => SETS.find((s) => s.id === id);

  // ---------------------------------------------------------------- persistence
  const STORE_KEY = 'cs4550-study:v1';
  const defaultState = () => ({ answers: {}, flags: {}, notes: {}, settings: { theme: null, shuffle: false }, history: [] });
  let state;
  try { state = Object.assign(defaultState(), JSON.parse(localStorage.getItem(STORE_KEY) || '{}')); } catch (e) { state = defaultState(); }
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage full / private mode */ } };

  /** Record one answer; keeps lifetime counts and the latest result (drives "mistakes"). */
  function recordAnswer(qid, correct) {
    const a = state.answers[qid] || { tries: 0, right: 0 };
    a.tries += 1; if (correct) a.right += 1; a.last = correct; a.at = Date.now();
    state.answers[qid] = a; save();
  }

  // ---------------------------------------------------------------- utilities
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const LETTERS = 'ABCDEFGH';
  function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const stripTags = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent || ''; };
  const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  function setProgress(set) {
    const qs = set.questions; let done = 0, right = 0;
    qs.forEach((q) => { const a = state.answers[q.id]; if (a) { done++; if (a.last) right++; } });
    return { total: qs.length, done, right };
  }

  // ---------------------------------------------------------------- theme
  function applyTheme() {
    const t = state.settings.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = t;
    $('#themeBtn').textContent = t === 'dark' ? '☀️' : '🌙';
  }
  $('#themeBtn').addEventListener('click', () => {
    state.settings.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme();
  });

  // ---------------------------------------------------------------- lightbox
  document.addEventListener('click', (e) => {
    const img = e.target.closest('img[data-zoom]');
    if (img) { const lb = document.createElement('div'); lb.className = 'lightbox'; lb.innerHTML = `<img src="${img.src}" alt="">`; lb.onclick = () => lb.remove(); document.body.appendChild(lb); }
  });

  // ---------------------------------------------------------------- views
  const app = $('#app');
  let cleanup = null; // per-view teardown (timers, key handlers)

  function card({ href, title, meta, badges = '', prog, critical }) {
    const bar = prog ? `<div class="progress"><span style="width:${pct(prog.done, prog.total)}%"></span></div>` : '';
    return `<a class="card ${critical ? 'critical' : ''}" href="${href}"><div class="row">${badges}</div><h3>${title}</h3><div class="meta">${meta}</div>${bar}</a>`;
  }
  function setCard(s) {
    const p = setProgress(s);
    const badges = (s.critical ? '<span class="badge star">⭐ Midterm-critical</span>' : '') + (s.generated ? '<span class="badge gen">Generated</span>' : '') +
      (p.done ? `<span class="badge ${pct(p.right, p.done) >= 70 ? 'good' : 'bad'}">${pct(p.right, p.done)}% correct</span>` : '');
    const meta = `${s.questions.length} questions${s.archiveDate ? ` · in archive (${s.archiveDate})` : ''}${s.subtitle ? ' · ' + esc(s.subtitle) : ''}`;
    return card({ href: `#/set/${s.id}`, title: esc(s.title), meta, badges, prog: p, critical: s.critical });
  }

  function viewHome(classic) {
    if (window.HUB_HOME && !classic) return window.HUB_HOME();
    const all = [...QINDEX.values()];
    const answered = all.filter((q) => state.answers[q.id]);
    const right = answered.filter((q) => state.answers[q.id].last);
    const mistakes = answered.length - right.length;
    const crit = all.filter((q) => q.critical);
    const flags = Object.keys(state.flags).filter((k) => state.flags[k] && QINDEX.has(k)).length;
    const decksSeen = window.NOTES.filter((d) => state.notes[d.id]).length;
    app.innerHTML = `
      <div class="hero">
        <h1>CS 4550 Computer Graphics: Study Hub</h1>
        <p>Every quiz, both practice exams, your real Exam 1, and ${window.GENERATED.length} generated exams, with answers and explanations. Progress saves in this browser.</p>
        <div class="row">
          <a class="btn primary" href="#/set/exam1">⭐ Retake Exam 1 (Oct 8)</a>
          <a class="btn" href="#/critical">Midterm-critical drill</a>
          <a class="btn" href="#/notes/cheatsheet/0">Cheat sheet</a>
        </div>
      </div>
      <div class="stats">
        <div class="stat"><b>${all.length}</b><span>questions in bank</span></div>
        <div class="stat"><b>${answered.length}</b><span>answered at least once</span></div>
        <div class="stat"><b>${pct(right.length, answered.length)}%</b><span>accuracy (latest attempt)</span></div>
        <div class="stat"><b>${mistakes}</b><span>to review (<a href="#/mistakes">practice</a>)</span></div>
        <div class="stat"><b>${flags}</b><span>flagged (<a href="#/flagged">practice</a>)</span></div>
        <div class="stat"><b>${decksSeen}/${window.NOTES.length}</b><span>note decks opened</span></div>
      </div>
      <h2>Start here</h2>
      <div class="grid">
        ${card({ href: '#/critical', title: '⭐ Midterm-critical drill', meta: `${crit.length} questions: Exam 1 (Oct 8) plus the Week 8, 9, 10 quizzes from the archive (Oct 19–31).`, critical: true })}
        ${card({ href: '#/notes', title: '📘 Study notes', meta: `${window.NOTES.length} slide decks covering Ch. 1–7, plus an exam cheat sheet.` })}
        ${card({ href: '#/quizzes', title: '📝 Weekly quizzes', meta: `${window.QUIZZES.length} quizzes rebuilt with the correct answers.` })}
        ${card({ href: '#/exams', title: '🎓 Exams', meta: `Exam 1, Practice Exam 1 (midterm), Practice Exam 2 (final), and ${window.GENERATED.length} generated exams.` })}
        ${card({ href: '#/custom', title: '🎲 Build a random exam', meta: 'Pick topics, sources and length for unlimited practice.' })}
        ${card({ href: '#/topics', title: '📊 Progress by topic', meta: 'See your weak areas and drill them.' })}
      </div>
      <div class="footer">Answers to quiz items you got right come from the Canvas grading. Items you missed were resolved from the textbook and the instructor key; uncertain ones are labeled. <a href="#/about">How this was built</a></div>`;
  }

  function viewList(group, title, lead) {
    const sets = SETS.filter((s) => (Array.isArray(group) ? group.includes(s.group) : s.group === group));
    app.innerHTML = `<h1>${title}</h1><p class="lead">${lead}</p><div class="grid">${sets.map(setCard).join('')}</div>`;
  }

  function viewExams() {
    const real = SETS.filter((s) => s.group === 'exam');
    const gen = SETS.filter((s) => s.group === 'generated');
    app.innerHTML = `<h1>Exams</h1><p class="lead">Each exam runs in <b>Practice mode</b> (instant feedback) or <b>Exam mode</b> (timed, graded at the end).</p>
      <h2>From your course</h2><div class="grid">${real.map(setCard).join('')}</div>
      <h2>Generated midterm practice</h2><p class="lead">New questions written in the style of the course to drill the same concepts.</p><div class="grid">${gen.filter((s) => s.kind !== 'final').map(setCard).join('')}</div>
      <h2>Generated final practice</h2><p class="lead">Whole-course finals, weighted toward Ch. 5–7 like Practice Exam 2.</p><div class="grid">${gen.filter((s) => s.kind === 'final').map(setCard).join('')}</div>`;
  }

  /** Set landing page: choose mode, see per-question status. */
  function viewSet(id) {
    const s = setById(id); if (!s) return viewNotFound();
    const p = setProgress(s);
    const mins = Math.max(10, Math.round(s.questions.length * 1.2));
    app.innerHTML = `
      <div class="row">${s.critical ? '<span class="badge star">⭐ Midterm-critical</span>' : ''}${s.generated ? '<span class="badge gen">Generated</span>' : ''}</div>
      <h1>${esc(s.title)}</h1>
      <p class="lead">${esc(s.subtitle || '')} ${s.questions.length} questions.${p.done ? ` Answered ${p.done}, ${pct(p.right, p.done)}% correct on the latest try.` : ''}</p>
      ${s.note ? `<div class="note">${esc(s.note)}</div>` : ''}
      <div class="row">
        <a class="btn primary" href="#/run/${s.id}/practice">▶ Practice mode</a>
        <a class="btn" href="#/run/${s.id}/exam">⏱ Exam mode (${mins} min)</a>
        ${p.done - p.right > 0 ? `<a class="btn" href="#/run/${s.id}/wrong">↻ Redo my ${p.done - p.right} wrong</a>` : ''}
        <label class="chk"><input type="checkbox" id="shuf" ${state.settings.shuffle ? 'checked' : ''}> Shuffle answer options</label>
      </div>
      <h2>Questions</h2>
      ${s.questions.map((q) => { const a = state.answers[q.id]; const b = a ? (a.last ? '<span class="badge good">✓</span>' : '<span class="badge bad">✗</span>') : '';
        return `<div class="list-q"><div class="row"><b>Q${q.num}</b> <span class="badge">${TOPICS[q.topic] || q.topic}</span>${q.lowConfidence ? '<span class="badge">key uncertain</span>' : ''}${b}</div><div>${stripTags(q.q).slice(0, 220)}</div></div>`; }).join('')}`;
    $('#shuf').onchange = (e) => { state.settings.shuffle = e.target.checked; save(); };
  }

  // ---------------------------------------------------------------- runner
  /**
   * Runs a list of questions.
   * mode 'practice': reveal answer + explanation immediately.
   * mode 'exam'    : timed, no feedback until submit; then results + review.
   */
  function runQuestions({ title, questions, mode, backHref, minutes }) {
    if (!questions.length) { app.innerHTML = `<div class="empty"><h2>Nothing here yet</h2><p>No questions match. Answer some questions first, or pick different filters.</p><a class="btn" href="${backHref}">Back</a></div>`; return; }
    // Per-question option order (shuffled once per session if enabled).
    const items = questions.map((q) => ({ q, order: state.settings.shuffle ? shuffle(q.opts.map((_, i) => i)) : q.opts.map((_, i) => i), chosen: null, checked: false }));
    let idx = 0;
    let remaining = mode === 'exam' ? (minutes || Math.max(10, Math.round(questions.length * 1.2))) * 60 : 0;
    let timer = null;
    const started = Date.now();

    function finish() {
      if (timer) clearInterval(timer);
      items.forEach((it) => { if (!it.checked && it.chosen !== null) { it.checked = true; recordAnswer(it.q.id, it.chosen === it.q.a); } });
      const answered = items.filter((it) => it.chosen !== null);
      const right = items.filter((it) => it.chosen === it.q.a).length;
      state.history.unshift({ title, mode, right, total: items.length, at: Date.now(), secs: Math.round((Date.now() - started) / 1000) });
      state.history = state.history.slice(0, 50); save();
      renderResults(right, answered.length);
    }

    function renderResults(right, answeredCount) {
      if (cleanup) cleanup(); cleanup = null;
      const p = pct(right, items.length);
      const byTopic = {};
      items.forEach((it) => { const t = it.q.topic; byTopic[t] = byTopic[t] || { r: 0, n: 0 }; byTopic[t].n++; if (it.chosen === it.q.a) byTopic[t].r++; });
      const bars = Object.entries(byTopic).sort((a, b) => a[1].r / a[1].n - b[1].r / b[1].n).map(([t, v]) => {
        const pp = pct(v.r, v.n); const col = pp >= 80 ? 'var(--good)' : pp >= 50 ? 'var(--warn)' : 'var(--bad)';
        return `<div class="bar"><span>${TOPICS[t] || t}</span><div class="track"><span style="width:${pp}%;background:${col}"></span></div><b>${v.r}/${v.n}</b></div>`; }).join('');
      const wrongIds = items.filter((it) => it.chosen !== it.q.a).map((it) => it.q.id);
      app.innerHTML = `
        <h1>Results: ${esc(title)}</h1>
        <div class="row" style="gap:24px;align-items:center">
          <div class="score-ring" style="--p:${p}"><span>${p}%</span></div>
          <div><div><b>${right}</b> of <b>${items.length}</b> correct${answeredCount < items.length ? ` (${items.length - answeredCount} unanswered)` : ''}</div>
            <div class="meta">Time: ${fmtTime(Math.round((Date.now() - started) / 1000))}</div>
            <div class="row" style="margin-top:10px">
              ${wrongIds.length ? `<button class="btn primary" id="redoWrong">↻ Retry the ${wrongIds.length} I missed</button>` : ''}
              <a class="btn" href="${backHref}">Back</a><a class="btn ghost" href="#/">Home</a></div></div>
        </div>
        <h2>By topic</h2><div class="topic-bars">${bars}</div>
        <h2>Review</h2>
        ${items.map((it, i) => reviewItem(it, i)).join('')}`;
      const rb = $('#redoWrong');
      if (rb) rb.onclick = () => runQuestions({ title: `${title} · missed`, questions: wrongIds.map((id) => QINDEX.get(id)), mode: 'practice', backHref });
      window.scrollTo(0, 0);
    }

    function reviewItem(it, i) {
      const q = it.q; const ok = it.chosen === q.a;
      const opts = q.opts.map((o, oi) => {
        const cls = oi === q.a ? 'correct' : oi === it.chosen ? 'incorrect' : '';
        return `<div class="opt ${cls}" style="cursor:default"><span class="key">${LETTERS[oi]}</span><span>${o}</span></div>`; }).join('');
      return `<div class="review-item ${ok ? 'good' : 'bad'}"><div class="qtop"><b>Q${i + 1}</b><span class="badge">${TOPICS[q.topic] || q.topic}</span><span>${esc(setById(q.setId).title)} #${q.num}</span>${it.chosen === null ? '<span class="badge bad">unanswered</span>' : ''}</div>
        <div class="qtext">${q.q}</div>${imgs(q)}${q.code ? `<pre class="code">${esc(q.code)}</pre>` : ''}<div class="opts">${opts}</div>
        <div class="explain ${ok ? 'good' : 'bad'}">${q.exp}${hint(q)}${ok ? '' : studyLinks(q, it.chosen)}</div></div>`;
    }

    const imgs = (q) => (q.imgs && q.imgs.length ? `<div class="qimgs">${q.imgs.map((s) => `<img src="${s}" alt="question figure" loading="lazy" data-zoom>`).join('')}</div>` : '');
    // Hub extension point: links to the lecture, slide, video chapter and lab demo for a missed question.
    const studyLinks = (q, chosen) => (window.HubLinks ? window.HubLinks.forQuestion(q, chosen) : '');
    function hint(q) {
      let h = '';
      if (q.pick !== undefined) h += `<div class="hint">On Canvas you picked "${stripTags(q.opts[q.pick])}" and it was marked wrong.</div>`;
      if (q.lowConfidence) h += '<div class="hint">⚠ No official key was posted for this one. This is the best-supported answer; check it with the professor if it matters.</div>';
      return h;
    }

    function render() {
      const it = items[idx]; const q = it.q; const set = setById(q.setId);
      const reveal = mode === 'practice' && it.checked;
      const navBtns = items.map((x, i) => {
        let c = i === idx ? 'current ' : '';
        if (mode === 'practice' && x.checked) c += x.chosen === x.q.a ? 'right' : 'wrong'; else if (x.chosen !== null) c += 'answered';
        if (state.flags[x.q.id]) c += ' flagged';
        return `<button class="${c}" data-i="${i}" title="Question ${i + 1}">${i + 1}</button>`; }).join('');
      const opts = it.order.map((oi, pos) => {
        let cls = '';
        if (reveal) { if (oi === q.a) cls = 'correct'; else if (oi === it.chosen) cls = 'incorrect'; } else if (oi === it.chosen) cls = 'selected';
        return `<button class="opt ${cls}" data-oi="${oi}" ${reveal ? 'disabled' : ''}><span class="key">${LETTERS[pos]}</span><span>${q.opts[oi]}</span></button>`; }).join('');
      const ok = it.chosen === q.a;
      const answeredCount = items.filter((x) => x.chosen !== null).length;
      app.innerHTML = `
        <div class="runner-head"><a class="btn small ghost" href="${backHref}">← Back</a><span class="title">${esc(title)}</span>
          <span class="badge">${mode === 'exam' ? 'Exam mode' : 'Practice mode'}</span>
          <span class="spacer"></span>${mode === 'exam' ? `<span class="timer" id="timer">${fmtTime(remaining)}</span>` : ''}
          <span class="meta">${answeredCount}/${items.length} answered</span></div>
        <div class="qnav">${navBtns}</div>
        <div class="qcard">
          <div class="qtop"><b>Question ${idx + 1} of ${items.length}</b><span class="badge">${TOPICS[q.topic] || q.topic}</span>
            <span>${esc(set.title)} #${q.num}</span>${q.critical ? '<span class="badge star">⭐ midterm</span>' : ''}${set.generated ? '<span class="badge gen">generated</span>' : ''}
            <span class="spacer"></span><button class="btn small ghost" id="flag">${state.flags[q.id] ? '★ Flagged' : '☆ Flag'}</button></div>
          <div class="qtext">${q.q}</div>${imgs(q)}${q.code ? `<pre class="code">${esc(q.code)}</pre>` : ''}
          <div class="opts">${opts}</div>
          ${reveal ? `<div class="explain ${ok ? 'good' : 'bad'}"><div class="verdict">${ok ? '✓ Correct' : `✗ Not quite. Correct answer: ${LETTERS[it.order.indexOf(q.a)]}`}</div>${q.exp}${hint(q)}${ok ? '' : studyLinks(q, it.chosen)}</div>` : ''}
        </div>
        <div class="runner-foot">
          <button class="btn" id="prev" ${idx === 0 ? 'disabled' : ''}>← Previous</button>
          <span class="meta"><span class="kbd">1</span>–<span class="kbd">6</span> choose · <span class="kbd">Enter</span> next · <span class="kbd">F</span> flag</span>
          <div class="row">
            ${mode === 'exam' ? '<button class="btn" id="submit">Submit exam</button>' : ''}
            ${idx < items.length - 1 ? '<button class="btn primary" id="next">Next →</button>' : (mode === 'practice' ? '<button class="btn primary" id="done">See results</button>' : '')}
          </div>
        </div>`;

      app.querySelectorAll('.qnav button').forEach((b) => (b.onclick = () => { idx = +b.dataset.i; render(); }));
      app.querySelectorAll('.opt:not([disabled])').forEach((b) => (b.onclick = () => choose(+b.dataset.oi)));
      $('#flag').onclick = () => { state.flags[q.id] = !state.flags[q.id]; save(); render(); };
      const nx = $('#next'); if (nx) nx.onclick = () => { idx++; render(); window.scrollTo(0, 0); };
      $('#prev').onclick = () => { if (idx > 0) { idx--; render(); } };
      const sb = $('#submit'); if (sb) sb.onclick = () => { const un = items.filter((x) => x.chosen === null).length; if (!un || confirmInline(`${un} unanswered. Submit anyway?`)) finish(); };
      const dn = $('#done'); if (dn) dn.onclick = finish;
      if (window.HubRender) window.HubRender.typeset(app);
    }

    // Avoid blocking native dialogs: a second click within 3 s confirms.
    let confirmArmed = 0;
    function confirmInline(msg) {
      const sb = $('#submit');
      if (Date.now() - confirmArmed < 3000) return true;
      confirmArmed = Date.now(); if (sb) sb.textContent = msg + ' (click again)';
      return false;
    }

    function choose(oi) {
      const it = items[idx];
      if (mode === 'practice') {
        if (it.checked) return;
        it.chosen = oi; it.checked = true; recordAnswer(it.q.id, oi === it.q.a);
      } else { it.chosen = oi; }
      render();
    }

    function onKey(e) {
      if (e.target.matches('input, textarea, select')) return;
      const it = items[idx];
      if (/^[1-8]$/.test(e.key)) { const pos = +e.key - 1; if (pos < it.order.length) choose(it.order[pos]); }
      else if (e.key === 'Enter' || e.key === 'ArrowRight') { if (idx < items.length - 1) { idx++; render(); } else if (mode === 'practice' && e.key === 'Enter') finish(); }
      else if (e.key === 'ArrowLeft') { if (idx > 0) { idx--; render(); } }
      else if (e.key.toLowerCase() === 'f') { state.flags[it.q.id] = !state.flags[it.q.id]; save(); render(); }
    }
    document.addEventListener('keydown', onKey);
    if (mode === 'exam') {
      timer = setInterval(() => { remaining--; const t = $('#timer'); if (t) t.textContent = fmtTime(Math.max(0, remaining)); if (remaining <= 0) finish(); }, 1000);
    }
    cleanup = () => { document.removeEventListener('keydown', onKey); if (timer) clearInterval(timer); };
    render();
  }

  function viewRun(id, mode) {
    const s = setById(id); if (!s) return viewNotFound();
    let qs = s.questions;
    if (mode === 'wrong') { qs = qs.filter((q) => state.answers[q.id] && !state.answers[q.id].last); mode = 'practice'; }
    runQuestions({ title: s.title, questions: qs, mode, backHref: `#/set/${s.id}` });
  }

  function viewPool(kind) {
    const all = [...QINDEX.values()];
    let qs, title;
    if (kind === 'critical') { qs = shuffle(all.filter((q) => q.critical)); title = '⭐ Midterm-critical drill'; }
    else if (kind === 'mistakes') { qs = all.filter((q) => state.answers[q.id] && !state.answers[q.id].last); title = 'Review my mistakes'; }
    else { qs = all.filter((q) => state.flags[q.id]); title = 'Flagged questions'; }
    runQuestions({ title, questions: qs, mode: 'practice', backHref: '#/' });
  }

  // ---------------------------------------------------------------- custom exam builder
  function viewCustom() {
    const groups = { quiz: 'Weekly quizzes', exam: 'Exam 1 + Practice Exams', generated: 'Generated exams' };
    app.innerHTML = `<h1>Build a random exam</h1><p class="lead">Questions are drawn at random from the whole bank (${QINDEX.size} questions).</p>
      <fieldset><legend>Topics</legend><div class="row">${Object.entries(TOPICS).map(([k, v]) => `<label class="chk"><input type="checkbox" name="topic" value="${k}" checked> ${v}</label>`).join('')}</div>
        <div class="row" style="margin-top:8px"><button class="btn small" id="allT">All</button><button class="btn small" id="noneT">None</button>
        <button class="btn small" id="midT">Midterm topics</button><button class="btn small" id="finT">Final topics</button></div></fieldset>
      <fieldset><legend>Sources</legend><div class="row">${Object.entries(groups).map(([k, v]) => `<label class="chk"><input type="checkbox" name="src" value="${k}" checked> ${v}</label>`).join('')}
        <label class="chk"><input type="checkbox" id="critOnly"> ⭐ Midterm-critical only</label><label class="chk"><input type="checkbox" id="unseen"> Unanswered only</label></div></fieldset>
      <fieldset><legend>Format</legend><div class="row">Questions <input type="number" id="count" value="30" min="5" max="200" style="width:80px">
        <select id="mode"><option value="exam">Exam mode (timed)</option><option value="practice">Practice mode</option></select>
        Minutes <input type="number" id="mins" value="40" min="5" max="240" style="width:80px"></div></fieldset>
      <div class="row"><button class="btn primary" id="go">Start</button><span class="meta" id="avail"></span></div>`;
    const MID = ['intro', 'pipeline', 'webgl', 'shaders', 'primitives', 'interaction', 'geometry', 'transforms', 'viewing'];
    const FIN = ['viewing', 'projection', 'hsr', 'lighting', 'shading', 'buffers', 'texture', 'envmap', 'bump'];
    const boxes = () => [...app.querySelectorAll('input[name=topic]')];
    const setT = (list) => { boxes().forEach((b) => (b.checked = list === null ? true : list.includes(b.value))); update(); };
    $('#allT').onclick = () => setT(null); $('#noneT').onclick = () => setT([]); $('#midT').onclick = () => setT(MID); $('#finT').onclick = () => setT(FIN);
    function pool() {
      const topics = boxes().filter((b) => b.checked).map((b) => b.value);
      const srcs = [...app.querySelectorAll('input[name=src]')].filter((b) => b.checked).map((b) => b.value);
      const crit = $('#critOnly').checked, unseen = $('#unseen').checked;
      return [...QINDEX.values()].filter((q) => topics.includes(q.topic) && srcs.includes(setById(q.setId).group) && (!crit || q.critical) && (!unseen || !state.answers[q.id]));
    }
    function update() { $('#avail').textContent = `${pool().length} questions match`; }
    app.addEventListener('change', update); update();
    cleanup = () => app.removeEventListener('change', update);
    $('#go').onclick = () => {
      const n = Math.max(1, +$('#count').value || 30);
      runQuestions({ title: 'Random exam', questions: shuffle(pool()).slice(0, n), mode: $('#mode').value, minutes: +$('#mins').value || 40, backHref: '#/custom' });
    };
  }

  // ---------------------------------------------------------------- topics
  function viewTopics() {
    const rows = Object.entries(TOPICS).map(([k, v]) => {
      const qs = [...QINDEX.values()].filter((q) => q.topic === k);
      const ans = qs.filter((q) => state.answers[q.id]); const r = ans.filter((q) => state.answers[q.id].last).length;
      return { k, v, n: qs.length, a: ans.length, r };
    });
    app.innerHTML = `<h1>Progress by topic</h1><p class="lead">Accuracy on the latest attempt for each question. Click a topic to drill it.</p>
      <div class="topic-bars">${rows.map((x) => { const p = pct(x.r, x.a); const col = !x.a ? 'var(--border)' : p >= 80 ? 'var(--good)' : p >= 50 ? 'var(--warn)' : 'var(--bad)';
        return `<div class="bar"><a href="#/topic/${x.k}">${x.v}</a><div class="track"><span style="width:${x.a ? p : 100}%;background:${col}"></span></div><b>${x.a ? p + '%' : '—'}</b></div><div class="meta" style="margin:-4px 0 6px 180px">${x.a}/${x.n} answered</div>`; }).join('')}</div>`;
  }
  function viewTopic(k) {
    const qs = shuffle([...QINDEX.values()].filter((q) => q.topic === k));
    runQuestions({ title: `Topic: ${TOPICS[k] || k}`, questions: qs, mode: 'practice', backHref: '#/topics' });
  }

  // ---------------------------------------------------------------- notes
  function viewNotes() {
    app.innerHTML = `<h1>Study notes</h1><p class="lead">Slide-style summaries of the lectures and textbook. Use ← → to move between slides.</p>
      <div class="grid">${window.NOTES.map((d) => card({ href: `#/notes/${d.id}/0`, title: esc(d.title), meta: `${esc(d.chapter)} · ${d.slides.length} slides`, critical: d.critical,
        badges: (d.critical ? '<span class="badge star">⭐ Midterm-critical</span>' : '') + (state.notes[d.id] ? '<span class="badge good">opened</span>' : '') })).join('')}</div>`;
  }
  function viewDeck(id, n) {
    const d = window.NOTES.find((x) => x.id === id); if (!d) return viewNotFound();
    n = Math.min(Math.max(0, n | 0), d.slides.length - 1);
    state.notes[id] = true; save();
    const s = d.slides[n];
    const images = [s.img, ...(s.imgs || [])].filter(Boolean);
    const topicQs = [...QINDEX.values()].filter((q) => d.topics.includes(q.topic)).length;
    app.innerHTML = `
      <div class="deck-head"><a class="btn small ghost" href="#/notes">← All decks</a><b>${esc(d.title)}</b><span class="meta">${esc(d.chapter)}</span><span class="spacer"></span>
        ${topicQs ? `<a class="btn small" href="#/deckq/${d.id}">Practice these topics (${topicQs})</a>` : ''}</div>
      <div class="slide">
        <h2>${s.t}</h2>
        ${s.b ? `<ul>${s.b.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
        ${s.html ? `<div class="mathrow">${s.html}</div>` : ''}
        ${s.code ? `<pre class="code">${esc(s.code)}</pre>` : ''}
        ${images.length ? `<div class="media">${images.map((src) => `<img src="${src}" alt="" data-zoom loading="lazy">`).join('')}</div>` : ''}
      </div>
      <div class="slide-nav">
        <a class="btn ${n === 0 ? 'ghost' : ''}" href="#/notes/${id}/${Math.max(0, n - 1)}">← Prev</a>
        <div class="dots">${d.slides.map((_, i) => `<button class="${i === n ? 'on' : ''}" data-i="${i}" title="Slide ${i + 1}"></button>`).join('')}</div>
        ${n < d.slides.length - 1 ? `<a class="btn primary" href="#/notes/${id}/${n + 1}">Next →</a>` : nextDeckBtn(d)}
      </div><p class="meta" style="text-align:center">Slide ${n + 1} / ${d.slides.length}</p>`;
    app.querySelectorAll('.dots button').forEach((b) => (b.onclick = () => (location.hash = `#/notes/${id}/${b.dataset.i}`)));
    const onKey = (e) => {
      if (e.key === 'ArrowRight' && n < d.slides.length - 1) location.hash = `#/notes/${id}/${n + 1}`;
      if (e.key === 'ArrowLeft' && n > 0) location.hash = `#/notes/${id}/${n - 1}`;
    };
    document.addEventListener('keydown', onKey);
    cleanup = () => document.removeEventListener('keydown', onKey);
  }
  function nextDeckBtn(d) {
    const i = window.NOTES.indexOf(d); const nx = window.NOTES[i + 1];
    return nx ? `<a class="btn primary" href="#/notes/${nx.id}/0">Next deck: ${esc(nx.title)} →</a>` : '<a class="btn primary" href="#/notes">Done</a>';
  }
  function viewDeckQuestions(id) {
    const d = window.NOTES.find((x) => x.id === id); if (!d) return viewNotFound();
    runQuestions({ title: `Practice: ${d.title}`, questions: shuffle([...QINDEX.values()].filter((q) => d.topics.includes(q.topic))), mode: 'practice', backHref: `#/notes/${id}/0` });
  }

  // ---------------------------------------------------------------- search
  function viewSearch(term) {
    const t = term.trim().toLowerCase();
    const hits = t.length < 2 ? [] : [...QINDEX.values()].filter((q) => (stripTags(q.q) + ' ' + q.opts.map(stripTags).join(' ') + ' ' + stripTags(q.exp) + ' ' + (q.code || '')).toLowerCase().includes(t));
    const noteHits = t.length < 2 ? [] : window.NOTES.flatMap((d) => d.slides.map((s, i) => ({ d, s, i }))).filter(({ s }) => (stripTags(s.t) + ' ' + (s.b || []).map(stripTags).join(' ') + ' ' + (s.code || '')).toLowerCase().includes(t));
    app.innerHTML = `<h1>Search: “${esc(term)}”</h1>${window.HubSearch ? window.HubSearch.html(term) : ''}
      <h2>Notes (${noteHits.length})</h2>${noteHits.slice(0, 30).map(({ d, s, i }) => `<div class="list-q"><a href="#/notes/${d.id}/${i}"><b>${esc(d.title)}</b>: ${stripTags(s.t)}</a></div>`).join('') || '<p class="meta">No matches.</p>'}
      <h2>Questions (${hits.length})</h2>
      ${hits.length ? `<button class="btn primary" id="practiceHits">Practice these ${hits.length}</button>` : ''}
      ${hits.slice(0, 60).map((q) => `<div class="list-q"><div class="row"><span class="badge">${esc(setById(q.setId).title)} #${q.num}</span><span class="badge">${TOPICS[q.topic]}</span></div>${stripTags(q.q).slice(0, 240)}</div>`).join('') || '<p class="meta">No matches.</p>'}`;
    const ph = $('#practiceHits'); if (ph) ph.onclick = () => runQuestions({ title: `Search: ${term}`, questions: hits, mode: 'practice', backHref: '#/' });
  }
  $('#search').addEventListener('keydown', (e) => { if (e.key === 'Enter') location.hash = `#/search/${encodeURIComponent(e.target.value)}`; });

  // ---------------------------------------------------------------- about / reset
  function viewAbout() {
    app.innerHTML = `<h1>About this app</h1>
      <p>Built from the files in your CS4550-Amini folder: the slides and chapter PDFs, the Canvas quiz printouts (Weeks 1–6, 8–11, 14), Practice Exam 1 and 2, and the CS4550 question archive (your photos of the Oct 8 Exam 1 plus the Sept–Oct quiz screenshots).</p>
      <ul><li><b>Answer keys:</b> where Canvas marked your answer correct, that answer is the key. Where you were marked wrong, the key was worked out from the textbook. When the professor’s key disagrees with the book (for example, where the pixel pipeline merges), the professor’s key wins and the explanation says so.</li>
      <li><b>Practice exams:</b> the printouts were unanswered, so their keys were derived from the textbook, the archive and the instructor’s posted solutions for free-response items.</li>
      <li><b>Uncertain items</b> are labeled "key uncertain".</li>
      <li><b>Generated exams</b> are new questions written for practice. They are not from Canvas.</li></ul>
      <p>Everything runs offline in your browser. Progress is stored in this browser’s localStorage.</p>
      <div class="row"><button class="btn" id="export">Export progress</button><button class="btn" id="reset">Reset all progress</button><span class="meta" id="msg"></span></div>`;
    $('#export').onclick = () => { const blob = new Blob([JSON.stringify(window.HubTrack ? window.HubTrack.exportAll() : state, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'cs4550-progress.json'; a.click(); };
    let armed = 0;
    $('#reset').onclick = (e) => { if (Date.now() - armed < 3000) { state = defaultState(); save(); applyTheme(); $('#msg').textContent = 'Progress cleared.'; } else { armed = Date.now(); e.target.textContent = 'Click again to confirm'; } };
  }
  function viewNotFound() { app.innerHTML = '<div class="empty"><h2>Not found</h2><a class="btn" href="#/">Home</a></div>'; }

  // ---------------------------------------------------------------- router
  const routes = [
    [/^$/, () => viewHome()],
    [/^classic$/, () => viewHome(true)],
    [/^notes$/, viewNotes],
    [/^notes\/([\w-]+)\/(\d+)$/, (id, n) => viewDeck(id, +n)],
    [/^deckq\/([\w-]+)$/, viewDeckQuestions],
    [/^quizzes$/, () => viewList('quiz', 'Weekly quizzes', 'All Canvas quizzes rebuilt. Your original Canvas pick is shown for items you missed. Week 7 had no quiz (that week was Exam 1).')],
    [/^exams$/, viewExams],
    [/^set\/([\w-]+)$/, viewSet],
    [/^run\/([\w-]+)\/(practice|exam|wrong)$/, viewRun],
    [/^(critical|mistakes|flagged)$/, viewPool],
    [/^custom$/, viewCustom],
    [/^topics$/, viewTopics],
    [/^topic\/(\w+)$/, viewTopic],
    [/^search\/(.*)$/, (t) => viewSearch(decodeURIComponent(t))],
    [/^about$/, viewAbout],
    ...(window.HUB_ROUTES || []),
  ];
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    const path = location.hash.replace(/^#\/?/, '');
    document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#/' + path.split('/')[0]));
    for (const [re, fn] of routes) { const m = path.match(re); if (m) { fn(...m.slice(1)); if (window.HubRender) window.HubRender.typeset(app); if (window.HubTrack) window.HubTrack.visit(path); window.scrollTo(0, 0); return; } }
    viewNotFound();
  }
  // Public API for the Study Hub modules in js/hub/ (loaded before this file, called lazily).
  window.HUB_API = { app, get state() { return state; }, save, esc, pct, stripTags, setById, SETS, QINDEX, TOPICS, card, setCard, setProgress, runQuestions, recordAnswer,
    setCleanup: (fn) => { cleanup = fn; } };
  window.addEventListener('hashchange', route);
  applyTheme();
  route();
})();
