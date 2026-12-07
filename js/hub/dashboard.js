/* CS4550 Computer Graphics Study Hub: dashboard (home), Practice hub (#/practice), Progress page (#/progress)
   and the top-bar navigation behavior (mobile menu, Practice dropdown). The classic home stays at #/classic. */
(function () {
  'use strict';
  const U = window.HubUtil;
  const T = () => window.HubTrack;
  const PRACTICE_ROUTES = ['practice', 'quizzes', 'exams', 'critical', 'custom', 'notes', 'mistakes', 'flagged', 'set', 'run', 'topic', 'deckq', 'drill'];
  const KIND_LABEL = { lecture: 'Lecture', slides: 'Slides', video: 'Video', audio: 'Audio', final: 'Final exam', page: 'Page', lab: 'Lab' };

  // ---------------------------------------------------------------- shared bits
  function quizStats() {
    const H = window.HUB_API; const all = [...H.QINDEX.values()];
    const answered = all.filter((q) => H.state.answers[q.id]); const right = answered.filter((q) => H.state.answers[q.id].last).length;
    return { total: all.length, answered: answered.length, right, mistakes: answered.length - right, flags: Object.keys(H.state.flags).filter((k) => H.state.flags[k] && H.QINDEX.has(k)).length };
  }
  /** Best exam-mode score per practice exam, from the quiz app's history. */
  function bestScores() {
    const H = window.HUB_API; const best = {};
    (H.state.history || []).forEach((h) => {
      if (!h.total || h.mode !== 'exam') return; const p = Math.round((100 * h.right) / h.total);
      if (!best[h.title] || p > best[h.title].p) best[h.title] = { title: h.title, p, right: h.right, total: h.total, at: h.at };
    });
    return Object.values(best).sort((a, b) => b.p - a.p);
  }
  const stat = (big, label, sub = '') => `<div class="stat"><b>${big}</b><span>${label}</span>${sub ? `<div class="meta">${sub}</div>` : ''}</div>`;
  const recCard = (r) => `<a class="card ${r.weak ? 'rec-weak' : ''}" href="${r.href}"><div class="row"><span class="badge">Ch. ${r.lecture.num || U.chNum(r.lecture.id)}</span>${r.weak ? '<span class="badge bad">weak topic</span>' : ''}</div><h3>${U.rich(r.lecture.title)}</h3><div class="meta">${U.esc(r.reason)}</div></a>`;
  function topicBar(t) {
    const p = Math.round(t.acc * 100); const col = p >= 80 ? 'var(--good)' : p >= 50 ? 'var(--warn)' : 'var(--bad)';
    return `<div class="bar"><a href="#/topic/${t.topic}">${U.esc(t.name)}</a><div class="track"><span style="width:${p}%;background:${col}"></span></div><b>${p}%</b></div>`;
  }
  const recentList = (items) => (items.length ? `<ul class="recent">${items.map((r) => `<li><a href="${U.esc(r.hash)}"><span class="badge">${U.esc(KIND_LABEL[r.kind] || 'Page')}</span> ${U.esc(r.title)}</a><span class="meta">${ago(r.at)}</span></li>`).join('')}</ul>` : '<p class="meta">Nothing yet. Pages you open show up here.</p>');
  function ago(t) { const s = (Date.now() - t) / 1000; if (s < 90) return 'just now'; if (s < 3600) return `${Math.round(s / 60)} min ago`; if (s < 86400) return `${Math.round(s / 3600)} h ago`; return `${Math.round(s / 86400)} d ago`; }

  // ---------------------------------------------------------------- dashboard
  function viewDashboard() {
    const H = window.HUB_API; const tr = T(); const s = tr.summary(); const q = quizStats();
    const recent = tr.get().recent.filter((r) => r.hash && r.hash !== '#/');
    const cont = recent.filter((r) => ['lecture', 'slides', 'video', 'audio'].includes(r.kind)).slice(0, 3);
    const { weak, strong } = tr.weakStrong(); const recs = tr.recommend(4); const best = bestScores();
    const first = U.lectures()[0];
    const links = [
      ['#/lectures', 'Lectures', `${s.lectures.total || 'No'} full chapter lectures`], ['#/slides', 'Slides', `${U.decks().length} decks with notes`],
      ['#/videos', 'Videos', s.videos.total ? `${s.videos.total} video lectures` : 'Not published yet'], ['#/audio', 'Audio', s.audio.total ? `${s.audio.total} audio lessons` : 'Not published yet'],
      ['#/lab', 'Graphics Lab', `${s.lab.total} interactive demos`], ['#/final', 'Final Exam', 'Coverage, formulas, traps, plan'],
      ['#/quizzes', 'Quizzes', `${H.SETS.filter((x) => x.group === 'quiz').length} weekly quizzes`], ['#/exams', 'Exams', 'Course and generated exams'],
      ['#/critical', 'Midterm pool', 'Midterm-critical drill'], ['#/custom', 'Random exam', 'Build your own exam'],
      ['#/notes', 'Study notes', `${(window.NOTES || []).length} note decks + cheat sheet`], ['#/progress', 'Progress', 'All your metrics'],
    ];
    H.app.innerHTML = `
      <section class="dash-hero">
        <div><h1>CS4550 Computer Graphics Study Hub</h1>
          <p>Lectures, slides, video and audio lessons, interactive WebGL demos and every practice exam for CS 4550, in one place. Your progress stays in this browser.</p></div>
        <div class="row">${first ? `<a class="btn primary" href="${cont[0] ? U.esc(cont[0].hash) : '#/lectures/' + first.id}">${cont[0] ? 'Continue' : 'Start Chapter 1'}</a>` : '<a class="btn primary" href="#/notes">Study notes</a>'}
          <a class="btn" href="#/final">Final Exam center</a><a class="btn" href="#/mistakes">Review mistakes (${q.mistakes})</a></div>
      </section>
      <div class="dash-cols">
        <section class="panel"><h2>Continue learning</h2>
          ${cont.length ? cont.map((r) => `<a class="continue" href="${U.esc(r.hash)}"><span class="badge gen">${U.esc(KIND_LABEL[r.kind])}</span><span class="ct">${U.esc(r.title)}</span><span class="meta">${ago(r.at)}</span></a>`).join('')
            : `<p class="meta">You haven't opened a lecture, deck or video yet.</p>${first ? `<a class="continue" href="#/lectures/${first.id}"><span class="badge gen">Lecture</span><span class="ct">${U.rich(first.title)}</span></a>` : '<a class="continue" href="#/notes"><span class="badge gen">Notes</span><span class="ct">Open the study notes</span></a>'}`}
        </section>
        <section class="panel"><h2>Recommended next</h2>
          ${recs.length ? `<div class="rec-list">${recs.map((r) => `<a class="continue" href="${r.href}"><span class="badge ${r.weak ? 'bad' : ''}">Ch. ${r.lecture.num || U.chNum(r.lecture.id)}</span><span class="ct">${U.rich(r.lecture.title)}<span class="meta"> · ${U.esc(r.reason)}</span></span></a>`).join('')}</div>`
            : weak.length ? `<div class="chips">${weak.slice(0, 5).map((t) => `<a class="chip" href="#/topic/${t.topic}">Drill ${U.esc(t.name)} (${Math.round(t.acc * 100)}%)</a>`).join('')}</div>` : '<p class="meta">Answer a few quiz questions and finish some lectures to get recommendations.</p>'}
        </section>
      </div>
      <h2>Course coverage</h2>
      <div class="stats">
        ${stat(`${s.lectures.done}/${s.lectures.total}`, 'lectures completed')}
        ${stat(`${s.slides.seen}/${s.slides.total}`, 'slides reviewed')}
        ${stat(s.videos.total ? `${s.videos.done}/${s.videos.total}` : '—', 'videos watched', s.videos.total ? `${s.videos.started} started` : 'not published yet')}
        ${stat(s.audio.total ? `${s.audio.done}/${s.audio.total}` : '—', 'audio lessons', s.audio.total ? `${s.audio.started} started` : 'not published yet')}
        ${stat(`${s.lab.done}/${s.lab.total}`, 'lab demos explored')}
        ${stat(`${H.pct(q.right, q.answered)}%`, 'quiz accuracy', `${q.answered}/${q.total} answered`)}
      </div>
      ${best.length ? `<h3 class="sub-h">Best exam-mode scores</h3><div class="chips">${best.slice(0, 6).map((b) => `<span class="chip static">${U.esc(b.title)}: <b>${b.p}%</b></span>`).join('')}</div>` : ''}
      <div class="dash-cols">
        <section class="panel"><h2>Weak topics</h2>${weak.length ? `<div class="topic-bars">${weak.slice(0, 6).map(topicBar).join('')}</div>` : '<p class="meta">None yet. A topic is weak below 70% (3+ answers).</p>'}</section>
        <section class="panel"><h2>Strong topics</h2>${strong.length ? `<div class="topic-bars">${strong.slice(0, 6).map(topicBar).join('')}</div>` : '<p class="meta">None yet. A topic is strong at 85%+ (3+ answers).</p>'}</section>
      </div>
      <h2>Go to</h2>
      <div class="quick">${links.map(([h, t, m]) => `<a class="card quick-link" href="${h}"><h3>${t}</h3><div class="meta">${U.esc(m)}</div></a>`).join('')}</div>
      <div class="dash-cols">
        <section class="panel"><h2>Recently viewed</h2>${recentList(recent.slice(0, 8))}</section>
        <section class="panel"><h2>Classic shortcuts</h2><div class="chips">
          <a class="chip" href="#/set/exam1">Retake Exam 1 (Oct 8)</a><a class="chip" href="#/notes/cheatsheet/0">Cheat sheet</a>
          <a class="chip" href="#/flagged">Flagged questions (${q.flags})</a><a class="chip" href="#/topics">Progress by topic</a><a class="chip" href="#/classic">Classic home</a><a class="chip" href="#/about">About</a></div></section>
      </div>`;
  }

  // ---------------------------------------------------------------- practice hub
  function viewPractice() {
    const H = window.HUB_API; const q = quizStats();
    const lec = H.SETS.filter((s) => s.group === 'lecture');
    const crit = [...H.QINDEX.values()].filter((x) => x.critical).length;
    H.app.innerHTML = `<h1>Practice</h1><p class="lead">${q.total} questions in the bank. Practice mode gives instant feedback with links back to the lecture, slide and video for every miss.</p>
      <div class="grid">
        ${H.card({ href: '#/quizzes', title: 'Weekly quizzes', meta: `${H.SETS.filter((s) => s.group === 'quiz').length} Canvas quizzes with corrected answers.`, badges: '<span class="origin-badge course">From your course</span>' })}
        ${H.card({ href: '#/exams', title: 'Exams', meta: 'Exam 1, Practice Exams 1 and 2, and generated midterms and finals.', badges: '<span class="origin-badge course">From your course</span><span class="origin-badge gen">Generated</span>' })}
        ${H.card({ href: '#/critical', title: 'Midterm-critical drill', meta: `${crit} questions from Exam 1 and the Week 8–10 quizzes.`, critical: true })}
        ${H.card({ href: '#/custom', title: 'Random exam', meta: 'Pick topics, sources and length.' })}
        ${H.card({ href: '#/mistakes', title: 'Review my mistakes', meta: `${q.mistakes} questions you got wrong last time.` })}
        ${H.card({ href: '#/flagged', title: 'Flagged questions', meta: `${q.flags} flagged.` })}
        ${H.card({ href: '#/notes', title: 'Study notes', meta: 'Slide-style summaries and the exam cheat sheet.' })}
        ${H.card({ href: '#/final/practice', title: 'Final exam practice', meta: 'Practice Exam 2, generated finals and topic drills.' })}
      </div>
      ${lec.length ? `<h2>Lecture practice <span class="origin-badge gen">Generated</span></h2><div class="grid">${lec.map((s) => H.setCard(s).replace(`href="#/set/${s.id}"`, `href="#/practice/lecture/${s.lecture}"`)).join('')}</div>` : ''}
      <h2>Drill one topic</h2><div class="chips">${Object.entries(H.TOPICS).map(([k, v]) => `<a class="chip" href="#/topic/${k}">${U.esc(v)}</a>`).join('')}</div>`;
  }

  // ---------------------------------------------------------------- progress
  function viewProgress() {
    const H = window.HUB_API; const tr = T(); const s = tr.summary(); const q = quizStats();
    const stats = tr.topicStats(); const best = bestScores(); const M = U.media();
    const ls = U.lectures(); const ds = U.decks();
    H.app.innerHTML = `<h1>Progress</h1><p class="lead">Everything is stored only in this browser. Export a file to move it to another device.</p>
      <div class="stats">
        ${stat(`${s.lectures.done}/${s.lectures.total}`, 'lectures completed')}${stat(`${s.slides.seen}/${s.slides.total}`, 'slides reviewed')}
        ${stat(s.videos.total ? `${s.videos.done}/${s.videos.total}` : '—', 'videos watched')}${stat(s.audio.total ? `${s.audio.done}/${s.audio.total}` : '—', 'audio lessons')}
        ${stat(`${s.lab.done}/${s.lab.total}`, 'lab demos explored')}${stat(`${H.pct(q.right, q.answered)}%`, 'quiz accuracy', `${q.answered}/${q.total} answered · <a href="#/mistakes">${q.mistakes} to review</a>`)}
      </div>
      <h2>Quiz accuracy by topic</h2>
      <div class="topic-bars">${stats.map((t) => t.answered ? topicBar(t) : `<div class="bar"><a href="#/topic/${t.topic}">${U.esc(t.name)}</a><div class="track"></div><b>—</b></div>`).join('')}</div>
      <p class="meta"><a href="#/topics">Classic topic view</a> · click a topic to drill it.</p>
      ${best.length ? `<h2>Best exam-mode scores</h2><div class="table-wrap"><table class="hub-table"><thead><tr><th scope="col">Exam</th><th scope="col">Best</th><th scope="col">Score</th></tr></thead><tbody>${best.map((b) => `<tr><td>${U.esc(b.title)}</td><td><b>${b.p}%</b></td><td>${b.right}/${b.total}</td></tr>`).join('')}</tbody></table></div>` : ''}
      <h2>Lectures</h2>
      ${ls.length ? `<div class="table-wrap"><table class="hub-table"><thead><tr><th scope="col">Lecture</th><th scope="col">Sections read</th><th scope="col">Status</th></tr></thead><tbody>${ls.map((l) => { const p = tr.lectureProgress(l);
        return `<tr><td><a href="#/lectures/${l.id}">Ch. ${l.num || U.chNum(l.id)}: ${U.rich(l.title)}</a></td><td><div class="wbar"><span style="width:${p.pct}%"></span></div><span class="meta">${p.read}/${p.total}</span></td><td>${p.done ? '<span class="badge good">completed</span>' : p.visited ? '<span class="badge gen">started</span>' : '<span class="meta">not started</span>'}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="meta">Lectures are not available yet.</p>'}
      <h2>Slides</h2>
      ${ds.length ? `<div class="table-wrap"><table class="hub-table"><thead><tr><th scope="col">Deck</th><th scope="col">Viewed</th><th scope="col">Bookmarks</th></tr></thead><tbody>${ds.map((d) => { const st = tr.slideState(d.id); const n = st.seen.filter((i) => i < d.slides.length).length;
        return `<tr><td><a href="#/slides/${d.id}">${U.rich(d.title)}</a></td><td><div class="wbar"><span style="width:${Math.round((100 * n) / d.slides.length)}%"></span></div><span class="meta">${n}/${d.slides.length}</span></td><td>${st.bm.length ? st.bm.map((i) => `<a href="#/slides/${d.id}/${i + 1}">★${i + 1}</a>`).join(' ') : '<span class="meta">none</span>'}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="meta">Slide decks are not available yet.</p>'}
      <h2>Video and audio</h2>
      ${M.videos.length || M.audio.length ? `<div class="table-wrap"><table class="hub-table"><thead><tr><th scope="col">Item</th><th scope="col">Position</th><th scope="col">Time listened</th><th scope="col">Status</th></tr></thead><tbody>${M.videos.map((v) => ['video', v]).concat(M.audio.map((a) => ['audio', a])).map(([k, m]) => { const st = tr.mediaState(k, m.id) || {};
        return `<tr><td><a href="#/${k === 'video' ? 'videos' : 'audio'}/${encodeURIComponent(m.id)}">${U.esc(m.title)}</a></td><td>${st.pos ? `${U.fmtDur(st.pos)} / ${U.fmtDur(st.dur || m.duration)}` : '<span class="meta">—</span>'}</td><td>${st.watched ? U.fmtDur(st.watched) : '<span class="meta">—</span>'}</td><td>${st.done ? '<span class="badge good">completed</span>' : st.pos ? '<span class="badge gen">in progress</span>' : ''}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="meta">No video or audio has been published yet.</p>'}
      <h2>Recently viewed</h2>${recentList(tr.get().recent)}
      <h2>Your data</h2>
      <div class="row"><button class="btn" id="hubExport">Export all progress</button>
        <label class="btn" for="hubImport">Import progress file</label><input type="file" id="hubImport" accept="application/json,.json" class="sr-only">
        <button class="btn ghost" id="hubReset">Reset lecture/slide/media progress</button><span class="meta" id="hubMsg" role="status"></span></div>
      <p class="meta">Export includes quiz answers, flags and history plus lecture, slide, video, audio and lab progress. Quiz progress can also be reset from <a href="#/about">About</a>.</p>`;

    const msg = document.getElementById('hubMsg');
    document.getElementById('hubExport').onclick = () => {
      const blob = new Blob([JSON.stringify(tr.exportAll(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'cs4550-study-hub-progress.json'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000); msg.textContent = 'Progress file downloaded.';
    };
    document.getElementById('hubImport').onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then((txt) => { const r = tr.importAll(JSON.parse(txt)); msg.textContent = `Imported ${[r.study && 'quiz progress', r.hub && 'hub progress'].filter(Boolean).join(' and ')}.`; setTimeout(viewProgress, 900); })
        .catch((err) => { msg.textContent = `Import failed: ${err.message}`; });
    };
    let armed = 0;
    document.getElementById('hubReset').onclick = (e) => {
      if (Date.now() - armed < 3000) { tr.reset(); msg.textContent = 'Hub progress cleared.'; setTimeout(viewProgress, 700); }
      else { armed = Date.now(); e.target.textContent = 'Click again to confirm'; }
    };
    tr.recent({ title: 'Progress', hash: '#/progress', kind: 'page' });
  }

  // ---------------------------------------------------------------- navigation behavior
  function initNav() {
    const bar = document.querySelector('.topbar'); const toggle = document.getElementById('navToggle');
    const dropBtn = document.querySelector('.nav-drop-btn'); const menu = document.getElementById('practiceMenu');
    // The skip link must not change the hash (the router would treat it as a route).
    const skip = document.querySelector('.skip');
    if (skip) skip.addEventListener('click', (e) => { e.preventDefault(); const m = document.getElementById('app'); if (m) m.focus(); });
    if (!bar) return;
    const setMenu = (open) => { bar.classList.toggle('open', open); if (toggle) toggle.setAttribute('aria-expanded', open); };
    const setDrop = (open) => { if (!menu) return; menu.hidden = !open; dropBtn.setAttribute('aria-expanded', open); };
    if (toggle) toggle.addEventListener('click', () => setMenu(!bar.classList.contains('open')));
    if (dropBtn) dropBtn.addEventListener('click', (e) => { e.stopPropagation(); setDrop(menu.hidden); if (!menu.hidden) { const a = menu.querySelector('a'); if (a && e.detail === 0) a.focus(); } });
    document.addEventListener('click', (e) => { if (menu && !menu.hidden && !e.target.closest('.nav-drop')) setDrop(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (menu && !menu.hidden) { setDrop(false); dropBtn.focus(); } if (bar.classList.contains('open')) setMenu(false); } });
    const sync = () => {
      setMenu(false); setDrop(false);
      const seg = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0];
      if (dropBtn) dropBtn.classList.toggle('active', PRACTICE_ROUTES.includes(seg));
      const prog = document.querySelector('.nav a[href="#/progress"]'); if (prog && seg === 'topics') prog.classList.add('active');
      document.querySelectorAll('.nav a').forEach((a) => { if (a.classList.contains('active')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    };
    // Run after app.js's router has marked the active link.
    window.addEventListener('hashchange', () => setTimeout(sync, 0));
    setTimeout(sync, 0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initNav); else initNav();

  window.HUB_HOME = viewDashboard;
  (window.HUB_ROUTES = window.HUB_ROUTES || []).push([/^practice$/, viewPractice], [/^progress$/, viewProgress]);
  window.HubDash = { recCard };
})();
