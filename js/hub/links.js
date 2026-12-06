/* CS4550 Computer Graphics Study Hub: "study this" links under a wrong answer (window.HubLinks)
   and the #/drill/<questionId> route that practices a few more questions on the same concept. */
(function () {
  'use strict';
  const U = window.HubUtil;

  // Keyword sets are built once per item, on first use.
  let secIndex = null, slideIndex = null;
  function sections() {
    if (!secIndex) {
      secIndex = [];
      U.lectures().forEach((l) => (l.sections || []).forEach((s) => {
        secIndex.push({ l, s, topic: s.topic, title: U.keySet(s.title), body: U.keySet(`${s.title} ${s.html || ''}`) });
      }));
    }
    return secIndex;
  }
  function slides() {
    if (!slideIndex) {
      slideIndex = [];
      U.decks().filter((d) => d.kind === 'main').forEach((d) => d.slides.forEach((s, i) => {
        const notes = Array.isArray(s.notes) ? s.notes.join(' ') : s.notes || '';
        slideIndex.push({ d, i, topic: s.topic, title: U.keySet(s.title), body: U.keySet(`${s.title} ${s.body || ''} ${notes}`) });
      }));
    }
    return slideIndex;
  }
  const best = (items, score) => { let top = null, ts = -1; items.forEach((x) => { const v = score(x); if (v > ts) { ts = v; top = x; } }); return top; };

  /** Pick the study targets for a question. Exported for tests and other views. */
  function targets(q) {
    const H = window.HUB_API;
    const qk = U.keySet(`${q.q} ${q.opts && q.opts[q.a] != null ? q.opts[q.a] : ''} ${q.code || ''}`);
    const out = {};

    // 1. Lecture section: sections tagged with the question's topic, best keyword overlap (titles count double).
    let secs = sections().filter((x) => x.topic === q.topic);
    if (!secs.length) secs = sections().filter((x) => (x.l.topics || []).includes(q.topic));
    if (q.lecture) secs = secs.filter((x) => x.l.id === q.lecture).concat(secs.filter((x) => x.l.id !== q.lecture));
    const sec = best(secs, (x) => 2 * U.overlap(qk, x.title) + U.overlap(qk, x.body));
    if (sec) out.section = sec;
    const lecId = sec ? sec.l.id : q.lecture || (U.lectures().find((l) => (l.topics || []).includes(q.topic)) || {}).id;

    // 2. Slide in a main deck: same topic, prefer the lecture's own chapter.
    let sls = slides().filter((x) => x.topic === q.topic);
    if (!sls.length && lecId) sls = slides().filter((x) => x.d.id === lecId);
    const slide = best(sls, (x) => 2 * U.overlap(qk, x.title) + U.overlap(qk, x.body) + (x.d.id === lecId ? 1.5 : 0));
    if (slide) out.slide = slide;

    // 3. Video chapter of the lecture video for that deck (chapters carry the 0-based slide index they start at).
    const ch = slide ? slide.d.chapter : lecId;
    const vid = ch && U.media().videos.find((v) => v.chapter === ch && v.kind === 'lecture');
    if (vid) {
      const chs = Array.isArray(vid.chapters) ? vid.chapters : [];
      let c = null;
      if (slide) c = chs.filter((x) => typeof x.slide === 'number' && x.slide <= slide.i).sort((a, b) => b.slide - a.slide)[0] || null;
      if (!c && chs.length) { const sc = best(chs, (x) => U.overlap(qk, U.keySet(x.title))); if (sc && U.overlap(qk, U.keySet(sc.title))) c = sc; }
      out.video = { v: vid, c };
    }

    // 4. Lab demo with the same topic.
    const demo = best(U.labDemos().filter((d) => (d.topics || []).includes(q.topic)), (d) => U.overlap(qk, U.keySet(`${d.title} ${d.summary || ''}`)));
    if (demo) out.demo = demo;

    out.more = H ? drillPool(q).length : 0;
    return out;
  }

  /** Up to 5 other questions on the same topic: ones answered wrong first, then never seen, then the rest. */
  function drillPool(q) {
    const H = window.HUB_API; const st = H.state;
    const others = [...H.QINDEX.values()].filter((x) => x.topic === q.topic && x.id !== q.id);
    const tier = (x) => { const a = st.answers[x.id]; return !a ? 1 : a.last ? 2 : 0; };
    return others.map((x) => ({ x, k: tier(x) + Math.random() * 0.5 })).sort((a, b) => a.k - b.k).slice(0, 5).map((o) => o.x);
  }

  function whyBlock(q, chosen) {
    const w = q.whyWrong; if (!w) return '';
    const mine = Array.isArray(w) || typeof w === 'object' ? w[chosen] : w;
    const right = q.whyRight || (Array.isArray(w) || typeof w === 'object' ? w[q.a] : '');
    if (!mine && !right) return '';
    return `<h4>Why your answer is wrong / why the right one is right</h4>${mine ? `<p>${U.rich(mine)}</p>` : ''}${right ? `<p>${U.rich(right)}</p>` : ''}`;
  }

  function forQuestion(q, chosen) {
    try {
      const H = window.HUB_API; const t = targets(q);
      const links = [];
      if (t.section) links.push(`<a class="chip" href="#/lectures/${t.section.l.id}/${encodeURIComponent(t.section.s.id)}"><b>Lecture</b> ${U.esc(U.text(t.section.s.title))}</a>`);
      if (t.slide) links.push(`<a class="chip" href="#/slides/${t.slide.d.id}/${t.slide.i + 1}"><b>Slide</b> ${U.esc(U.text(t.slide.d.slides[t.slide.i].title))}</a>`);
      if (t.video) links.push(`<a class="chip" href="#/videos/${encodeURIComponent(t.video.v.id)}${t.video.c ? `?t=${Math.floor(t.video.c.t || 0)}` : ''}"><b>Video</b> ${t.video.c ? `${U.fmtDur(t.video.c.t)} ${U.esc(t.video.c.title)}` : U.esc(t.video.v.title)}</a>`);
      if (t.demo) links.push(`<a class="chip" href="#/lab/${t.demo.id}"><b>Lab</b> ${U.esc(t.demo.title)}</a>`);
      if (t.more) links.push(`<a class="chip more" href="#/drill/${encodeURIComponent(q.id)}">${t.more} more question${t.more > 1 ? 's' : ''} on this concept</a>`);
      const why = whyBlock(q, chosen);
      if (!links.length && !why) return '';
      return `<div class="wrong-help">${why}${links.length ? `<h4>Study this <span class="meta">(${U.esc(H.TOPICS[q.topic] || q.topic)})</span></h4><div class="chips">${links.join('')}</div>` : ''}</div>`;
    } catch (e) { console.error(e); return ''; }
  }

  function viewDrill(id) {
    const H = window.HUB_API; const q = H.QINDEX.get(decodeURIComponent(id));
    if (!q) { H.app.innerHTML = U.emptyState('Question not found', 'This question is no longer in the bank.', '<a class="btn" href="#/topics">Progress by topic</a>'); return; }
    const t = targets(q);
    const back = t.section ? `#/lectures/${t.section.l.id}/${t.section.s.id}` : `#/topic/${q.topic}`;
    H.runQuestions({ title: `More on ${H.TOPICS[q.topic] || q.topic}`, questions: drillPool(q), mode: 'practice', backHref: back });
  }

  window.HubLinks = { forQuestion, targets, drillPool };
  (window.HUB_ROUTES = window.HUB_ROUTES || []).push([/^drill\/(.+)$/, viewDrill]);
})();
