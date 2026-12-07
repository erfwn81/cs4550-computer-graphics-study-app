/* CS4550 Computer Graphics Study Hub: lecture library (#/lectures) and lecture pages (#/lectures/<id>[/<sectionId>]). */
(function () {
  'use strict';
  const U = window.HubUtil;
  const T = () => window.HubTrack;
  const LETTERS = 'ABCDEFGH';
  // The spec uses `exam` both for 'midterm'|'final' and for the exam-concepts array; a literal with both keeps only the last one.
  const examGroup = (l) => (l.exam === 'midterm' || l.exam === 'final' ? l.exam : l.examGroup || ((l.num || U.chNum(l.id)) <= 4 ? 'midterm' : 'final'));
  const examPoints = (l) => (Array.isArray(l.exam) ? l.exam : Array.isArray(l.examPoints) ? l.examPoints : []);
  const isCourseSource = (s) => /quiz|exam|midterm|final|homework|canvas/i.test(s || '') && !/textbook|§/i.test(s || '');

  function lectureCard(l) {
    const p = T().lectureProgress(l); const H = window.HUB_API;
    return `<a class="card lec-card" href="#/lectures/${l.id}">
      <div class="row"><span class="badge">Ch. ${l.num || U.chNum(l.id)}</span>${l.weeks ? `<span class="meta">${U.esc(l.weeks)}</span>` : ''}
        ${p.done ? '<span class="badge good">completed</span>' : p.read ? `<span class="badge gen">${p.read}/${p.total} read</span>` : ''}</div>
      <h3>${U.rich(l.title)}</h3><div class="meta">${U.rich(l.summary || '')}</div>
      <div class="chips">${(l.topics || []).map((t) => `<span class="chip static">${U.esc(H.TOPICS[t] || t)}</span>`).join('')}</div>
      <div class="progress"><span style="width:${p.pct}%"></span></div></a>`;
  }

  function viewLibrary() {
    const H = window.HUB_API; const ls = U.lectures();
    if (!ls.length) {
      H.app.innerHTML = `<h1>Lectures</h1>${U.emptyState('Lecture content is not available yet', 'The chapter lecture files have not been added to this site yet. The original study notes are still available.', '<a class="btn" href="#/notes">Study notes</a><a class="btn" href="#/quizzes">Quizzes</a>')}`;
      return;
    }
    const groups = [['midterm', 'Midterm material (Ch. 1–4)'], ['final', 'Final material']];
    const other = [];
    const s = T().summary();
    H.app.innerHTML = `<h1>Lectures</h1>
      <p class="lead">Full lectures for every chapter: explanations, worked examples, WebGL code, common mistakes and practice questions. ${s.lectures.done}/${s.lectures.total} completed.</p>
      ${groups.map(([k, name]) => { const g = ls.filter((l) => examGroup(l) === k); return g.length ? `<h2>${name}</h2><div class="grid">${g.map(lectureCard).join('')}</div>` : ''; }).join('')}
      ${other.length ? `<h2>Other</h2><div class="grid">${other.map(lectureCard).join('')}</div>` : ''}`;
    T().recent({ title: 'Lecture library', hash: '#/lectures', kind: 'page' });
  }

  const secId = (id) => `sec-${String(id).replace(/[^\w-]/g, '_')}`;

  function viewLecture(id, section) {
    const H = window.HUB_API; const l = U.lecture(id);
    if (!l) { H.app.innerHTML = U.emptyState('Lecture not found', U.lectures().length ? 'There is no lecture with this id.' : 'Lecture content has not been added yet.', '<a class="btn" href="#/lectures">All lectures</a>'); return; }
    const M = U.media(); const tr = T();
    const deckMain = U.deck(l.id), deckRev = U.deck(`${l.id}-review`);
    const explainers = U.decks().filter((d) => d.kind === 'explainer' && d.chapter === l.id);
    const vids = M.videos.filter((v) => v.chapter === l.id);
    const auds = M.audio.filter((a) => a.chapter === l.id);
    const demos = U.labFor(l.topics || []);
    const set = H.setById(`lec-${l.id}`);
    const bankQs = [...H.QINDEX.values()].filter((q) => (l.topics || []).includes(q.topic) && H.setById(q.setId).group !== 'lecture');
    const done = tr.isComplete(l.id);
    const sections = l.sections || [];

    // Table of contents: fixed parts plus every section.
    const parts = [
      ['objectives', 'Learning objectives', (l.objectives || []).length], ['prereqs', 'Prerequisites', (l.prereqs || []).length], ['intro', 'Introduction', l.intro],
      ['sections', 'Lesson', sections.length], ['definitions', 'Definitions', (l.definitions || []).length], ['math', 'Key math', (l.math || []).length],
      ['examples', 'Worked examples', (l.examples || []).length], ['code', 'WebGL code', (l.code || []).length], ['mistakes', 'Common mistakes', (l.mistakes || []).length],
      ['exam', 'Exam-related concepts', examPoints(l).length], ['practice', 'Practice questions', (l.practice || []).length], ['takeaways', 'Key takeaways', (l.takeaways || []).length],
      ['refs', 'References', (l.refs || []).length], ['more', 'Keep going', true],
    ].filter((p) => p[2]);
    const toc = parts.map(([k, name]) => k === 'sections'
      ? sections.map((s) => `<a href="#/lectures/${l.id}/${encodeURIComponent(s.id)}" data-sec="${secId(s.id)}" class="toc-sec">${U.rich(s.title)}</a>`).join('')
      : `<a href="#/lectures/${l.id}" data-sec="lp-${k}">${name}</a>`).join('');

    const vidLink = (v) => `<a class="chip" href="#/videos/${encodeURIComponent(v.id)}">${{ lecture: 'Lecture video', review: 'Quick review video', explainer: 'Explainer video' }[v.kind] || 'Video'}: ${U.esc(v.title)} <span class="meta">${U.fmtDur(v.duration)}</span></a>`;
    const materials = [
      deckMain ? `<a class="chip" href="#/slides/${deckMain.id}">Slides (${deckMain.slides.length})</a>` : '',
      deckRev ? `<a class="chip" href="#/slides/${deckRev.id}">Quick review slides</a>` : '',
      ...explainers.map((d) => `<a class="chip" href="#/slides/${d.id}">Explainer: ${U.rich(d.title)}</a>`),
      ...vids.map(vidLink),
      ...auds.map((a) => `<a class="chip" href="#/audio/${encodeURIComponent(a.id)}">Podcast: ${U.esc(a.title)} <span class="meta">${U.fmtDur(a.duration)}</span></a>`),
    ].filter(Boolean).join('');

    const p = tr.lectureProgress(l);
    H.app.innerHTML = `
      <div class="row" style="margin-bottom:6px"><a class="btn small ghost" href="#/lectures">← All lectures</a><span class="badge">Chapter ${l.num || U.chNum(l.id)}</span>
        ${l.weeks ? `<span class="meta">${U.esc(l.weeks)}</span>` : ''}<span class="badge ${examGroup(l) === 'final' ? 'gen' : 'star'}">${examGroup(l) === 'final' ? 'Final material' : 'Midterm material'}</span></div>
      <h1>${U.rich(l.title)}</h1>
      ${l.summary ? `<p class="lead">${U.rich(l.summary)}</p>` : ''}
      <div class="lec-actions">
        <button class="btn ${done ? '' : 'primary'}" id="lecDone" aria-pressed="${done}">${done ? '✓ Completed' : 'Mark lecture complete'}</button>
        ${set && set.questions.length ? `<a class="btn" href="#/practice/lecture/${l.id}">Practice this lecture (${set.questions.length})</a>` : ''}
        ${bankQs.length ? `<a class="btn" href="#/practice/related/${l.id}">Related quiz questions (${bankQs.length})</a>` : ''}
        <span class="meta" id="lecProg">${p.read}/${p.total} sections read</span>
      </div>
      ${materials ? `<div class="chips materials" aria-label="Study materials">${materials}</div>` : '<p class="meta">Slides, video and audio for this chapter have not been added yet.</p>'}
      <div class="lec-layout">
        <nav class="toc" aria-label="On this page"><div class="toc-h">On this page</div>${toc}</nav>
        <article class="lec">
          ${(l.objectives || []).length ? `<h2 id="lp-objectives">Learning objectives</h2><ul class="objectives">${l.objectives.map((o) => `<li>${U.rich(o)}</li>`).join('')}</ul>` : ''}
          ${(l.prereqs || []).length ? `<h2 id="lp-prereqs">Prerequisites</h2><ul>${l.prereqs.map((x) => `<li>${x.link ? `<a href="${U.esc(x.link)}">${U.rich(x.text)}</a>` : U.rich(x.text)}</li>`).join('')}</ul>` : ''}
          ${l.intro ? `<h2 id="lp-intro">Introduction</h2><div class="intro">${l.intro}</div>` : ''}
          ${sections.map((s, i) => `<section class="lec-sec" data-id="${U.esc(s.id)}"><h2 id="${secId(s.id)}"><span class="secnum">${i + 1}.</span> ${U.rich(s.title)}</h2>${s.html || ''}<div class="sec-end" data-sec="${U.esc(s.id)}"></div></section>`).join('')}
          ${(l.definitions || []).length ? `<h2 id="lp-definitions">Definitions</h2><dl class="defs">${l.definitions.map((d) => `<dt>${U.rich(d.term)}</dt><dd>${U.rich(d.def)}</dd>`).join('')}</dl>` : ''}
          ${(l.math || []).length ? `<h2 id="lp-math">Key math</h2>${l.math.map((m) => `<div class="math-item"><h3>${U.rich(m.title)}</h3><div class="math-display">$$${m.tex}$$</div>${m.explain ? `<p>${U.rich(m.explain)}</p>` : ''}</div>`).join('')}` : ''}
          ${(l.examples || []).length ? `<h2 id="lp-examples">Worked examples</h2>${l.examples.map((ex, i) => exampleHTML(ex, i)).join('')}` : ''}
          ${(l.code || []).length ? `<h2 id="lp-code">WebGL code</h2>${l.code.map((c) => `<div class="code-item"><h3>${U.rich(c.title)}</h3>${window.HubRender.codeBlock(c.code || '', c.lang === 'glsl' ? 'glsl' : 'javascript')}${c.explain ? `<div class="code-explain">${U.rich(c.explain)}</div>` : ''}</div>`).join('')}` : ''}
          ${(l.mistakes || []).length ? `<h2 id="lp-mistakes">Common mistakes</h2>${l.mistakes.map((m) => `<div class="mistake"><div class="w"><b>Wrong:</b> ${U.rich(m.wrong)}</div><div class="r"><b>Right:</b> ${U.rich(m.right)}</div></div>`).join('')}` : ''}
          ${examPoints(l).length ? `<h2 id="lp-exam">Exam-related concepts</h2><ul class="exam-points">${examPoints(l).map((e) => `<li>${U.rich(e.point)} ${e.source ? `<span class="origin-badge ${isCourseSource(e.source) ? 'course' : 'ref'}">${U.esc(e.source)}</span>` : ''}</li>`).join('')}</ul>` : ''}
          ${(l.practice || []).length ? `<h2 id="lp-practice">Practice questions</h2>
            ${set ? `<p><a class="btn primary" href="#/practice/lecture/${l.id}">▶ Practice this lecture (${set.questions.length} questions, instant feedback)</a></p>` : ''}
            ${l.practice.map((q, i) => practiceHTML(q, i)).join('')}` : ''}
          ${(l.takeaways || []).length ? `<h2 id="lp-takeaways">Key takeaways</h2><ul class="takeaways">${l.takeaways.map((t) => `<li>${U.rich(t)}</li>`).join('')}</ul>` : ''}
          ${(l.refs || []).length ? `<h2 id="lp-refs">References</h2><ul class="refs">${l.refs.map((r) => `<li>${r.link ? `<a href="${U.esc(r.link)}">${U.rich(r.label)}</a>` : U.rich(r.label)}</li>`).join('')}</ul>` : ''}
          <h2 id="lp-more">Keep going</h2>
          <div class="grid">
            ${deckMain ? `<a class="card" href="#/slides/${deckMain.id}"><h3>Slide deck</h3><div class="meta">${deckMain.slides.length} slides with speaker notes and step-by-step builds.</div></a>` : ''}
            ${vids.length ? vids.map((v) => `<a class="card" href="#/videos/${encodeURIComponent(v.id)}"><h3>${U.esc(v.title)}</h3><div class="meta">Video · ${U.fmtDur(v.duration)}</div></a>`).join('') : '<div class="card"><h3>Video lecture</h3><div class="meta">Not published yet for this chapter.</div></div>'}
            ${auds.map((a) => `<a class="card" href="#/audio/${encodeURIComponent(a.id)}"><h3>${U.esc(a.title)}</h3><div class="meta">Audio lesson · ${U.fmtDur(a.duration)}</div></a>`).join('')}
            ${demos.map((d) => `<a class="card" href="#/lab/${d.id}"><div class="row"><span class="badge gen">Graphics Lab</span></div><h3>${U.esc(d.title)}</h3><div class="meta">${U.esc(d.summary || '')}</div></a>`).join('')}
            ${bankQs.length ? `<a class="card" href="#/practice/related/${l.id}"><div class="row"><span class="badge">Question bank</span></div><h3>${bankQs.length} related quiz and exam questions</h3><div class="meta">Practice questions from the course and generated exams on ${(l.topics || []).map((t) => U.esc(H.TOPICS[t] || t)).join(', ')}.</div></a>` : ''}
          </div>
          <div class="row" style="margin-top:22px">${nextPrev(l)}</div>
        </article>
      </div>`;

    // Mark complete
    const btn = document.getElementById('lecDone');
    btn.onclick = () => { const on = !tr.isComplete(l.id); tr.setComplete(l.id, on); btn.textContent = on ? '✓ Completed' : 'Mark lecture complete'; btn.classList.toggle('primary', !on); btn.setAttribute('aria-pressed', on); };

    // Worked examples: reveal one step at a time.
    H.app.querySelectorAll('.example').forEach((ex) => {
      const steps = [...ex.querySelectorAll('.ex-steps > li')]; const ans = ex.querySelector('.ex-answer');
      const next = ex.querySelector('.ex-next'), all = ex.querySelector('.ex-all'), reset = ex.querySelector('.ex-reset');
      let k = 0;
      const show = () => {
        steps.forEach((s, i) => { s.hidden = i >= k; });
        const finished = k >= steps.length; if (ans) ans.hidden = !finished;
        next.disabled = finished; all.disabled = finished; reset.hidden = k === 0;
        next.textContent = k === 0 ? 'Show first step' : k < steps.length ? `Show next step (${k + 1}/${steps.length})` : 'All steps shown';
      };
      next.onclick = () => { k = Math.min(steps.length, k + 1); show(); if (steps[k - 1]) steps[k - 1].focus({ preventScroll: true }); };
      all.onclick = () => { k = steps.length; show(); };
      reset.onclick = () => { k = 0; show(); };
      show();
    });

    // TOC: smooth in-page scrolling without re-rendering; remember the section in the URL.
    const toTarget = (sid, behavior) => { const el = document.getElementById(sid); if (el) el.scrollIntoView({ behavior, block: 'start' }); };
    H.app.querySelector('.toc').addEventListener('click', (e) => {
      const a = e.target.closest('a[data-sec]'); if (!a) return;
      e.preventDefault(); toTarget(a.dataset.sec, 'smooth');
      U.replaceHash(a.getAttribute('href'));
    });

    // Section reading progress: a section counts as read once its end has scrolled into view.
    let io = null; const tocLinks = [...H.app.querySelectorAll('.toc a[data-sec]')];
    const progEl = document.getElementById('lecProg');
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((ents) => ents.forEach((e) => {
        if (!e.isIntersecting) return;
        if (e.target.classList.contains('sec-end')) {
          tr.markSection(l.id, e.target.dataset.sec); io.unobserve(e.target);
          const pp = tr.lectureProgress(l); progEl.textContent = `${pp.read}/${pp.total} sections read`;
        } else {
          tocLinks.forEach((a) => a.classList.toggle('on', a.dataset.sec === e.target.id));
        }
      }), { rootMargin: '0px 0px -60% 0px' });
      H.app.querySelectorAll('.sec-end').forEach((el) => io.observe(el));
      H.app.querySelectorAll('.lec h2[id]').forEach((el) => io.observe(el));
    }

    tr.lectureVisited(l.id);
    const sec = section && sections.find((s) => s.id === decodeURIComponent(section));
    tr.recent({ title: sec ? `${U.text(l.title)}: ${U.text(sec.title)}` : U.text(l.title), hash: `#/lectures/${l.id}${sec ? '/' + sec.id : ''}`, kind: 'lecture', group: `lec-${l.id}` });
    // The router scrolls to the top after rendering; jump to the section afterwards.
    let t = 0;
    if (sec) t = setTimeout(() => toTarget(secId(sec.id), 'auto'), 30);
    H.setCleanup(() => { if (io) io.disconnect(); clearTimeout(t); });
  }

  function exampleHTML(ex, i) {
    const steps = ex.steps || [];
    return `<div class="example" id="${ex.id ? 'ex-' + U.esc(ex.id) : 'ex-' + i}">
      <h3>Example ${i + 1}: ${U.rich(ex.title)}</h3>
      <div class="ex-problem"><b>Problem.</b> ${ex.problem || ''}</div>
      <ol class="ex-steps">${steps.map((s) => `<li tabindex="-1">${s}</li>`).join('')}</ol>
      ${ex.answer ? `<div class="ex-answer callout good"><b>Answer.</b> ${ex.answer}</div>` : ''}
      <div class="row"><button class="btn small primary ex-next">Show first step</button><button class="btn small ex-all">Show all</button><button class="btn small ghost ex-reset">Hide steps</button></div>
    </div>`;
  }

  function practiceHTML(q, i) {
    return `<div class="practice-q"><div class="qtop"><b>Q${i + 1}</b>${q.topic ? `<span class="badge">${U.esc(window.HUB_API.TOPICS[q.topic] || q.topic)}</span>` : ''}</div>
      <div class="qtext">${q.q}</div>
      <ol class="popts" type="A">${(q.opts || []).map((o) => `<li>${o}</li>`).join('')}</ol>
      <details><summary>Reveal solution</summary><p><b>Answer: ${LETTERS[q.a] || '?'}.</b> ${q.opts && q.opts[q.a] != null ? q.opts[q.a] : ''}</p>${q.solution ? `<div>${q.solution}</div>` : ''}</details></div>`;
  }

  function nextPrev(l) {
    const ls = U.lectures(); const i = ls.indexOf(l);
    return `${i > 0 ? `<a class="btn" href="#/lectures/${ls[i - 1].id}">← ${U.rich(ls[i - 1].title)}</a>` : ''}<span class="spacer"></span>${i < ls.length - 1 ? `<a class="btn primary" href="#/lectures/${ls[i + 1].id}">Next: ${U.rich(ls[i + 1].title)} →</a>` : ''}`;
  }

  // Practice launchers (routes, so "Back" returns to the lecture with a real navigation).
  function practice(kind, id) {
    const H = window.HUB_API; const l = U.lecture(id);
    if (!l) { H.app.innerHTML = U.emptyState('Lecture not found', 'There is no lecture with this id.', '<a class="btn" href="#/lectures">All lectures</a>'); return; }
    if (kind === 'lecture') {
      const s = H.setById(`lec-${id}`);
      H.runQuestions({ title: s ? s.title : `Lecture practice: ${U.text(l.title)}`, questions: s ? s.questions : [], mode: 'practice', backHref: `#/lectures/${id}` });
    } else {
      const qs = [...H.QINDEX.values()].filter((q) => (l.topics || []).includes(q.topic) && H.setById(q.setId).group !== 'lecture');
      for (let k = qs.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [qs[k], qs[j]] = [qs[j], qs[k]]; }
      H.runQuestions({ title: `Related questions: ${U.text(l.title)}`, questions: qs.slice(0, 25), mode: 'practice', backHref: `#/lectures/${id}` });
    }
  }

  (window.HUB_ROUTES = window.HUB_ROUTES || []).push(
    [/^lectures$/, viewLibrary],
    [/^lectures\/([\w-]+)$/, (id) => viewLecture(id)],
    [/^lectures\/([\w-]+)\/([^/?]+)$/, viewLecture],
    [/^practice\/(lecture|related)\/([\w-]+)$/, practice],
  );
})();
