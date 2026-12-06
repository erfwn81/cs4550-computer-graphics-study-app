/* CS4550 Computer Graphics Study Hub: progress tracking (window.HubTrack) and shared helpers (window.HubUtil).
   Hub progress lives in its own localStorage key; the quiz app's key ('cs4550-study:v1') is only read here. */
(function () {
  'use strict';

  // ================================================================ shared helpers
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /** Content strings from the data files: keep them as HTML when they contain tags, otherwise escape. */
  const rich = (s) => { s = s == null ? '' : String(s); return /<\/?[a-z][\w-]*(\s[^>]*)?>/i.test(s) ? s : esc(s); };
  const text = (html) => String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const fmtDur = (s) => {
    s = Math.max(0, Math.round(+s || 0)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`;
  };
  const chNum = (id) => { const m = /^ch(\d+)/.exec(id || ''); return m ? +m[1] : 0; };

  const lectures = () => (Array.isArray(window.LECTURES) ? window.LECTURES.filter((l) => l && l.id).slice().sort((a, b) => (a.num || chNum(a.id)) - (b.num || chNum(b.id))) : []);
  const lecture = (id) => lectures().find((l) => l.id === id);

  /** Every slide deck: main chapter decks, their quick reviews and the explainers. */
  function decks() {
    const S = window.SLIDES && typeof window.SLIDES === 'object' ? window.SLIDES : {};
    const out = [];
    Object.keys(S).sort((a, b) => chNum(a) - chNum(b)).forEach((ch) => {
      const D = S[ch]; if (!D) return;
      const label = D.chapterLabel || D.title || ch;
      if (Array.isArray(D.slides) && D.slides.length) out.push({ id: ch, chapter: ch, kind: 'main', title: D.title || ch, label, slides: D.slides });
      if (D.review && Array.isArray(D.review.slides) && D.review.slides.length) out.push({ id: `${ch}-review`, chapter: ch, kind: 'review', title: D.review.title || `${ch} review`, label, slides: D.review.slides });
      (D.explainers || []).forEach((e) => { if (e && e.id && Array.isArray(e.slides) && e.slides.length) out.push({ id: e.id, chapter: ch, kind: 'explainer', title: e.title || e.id, label, topic: e.topic, slides: e.slides }); });
    });
    return out;
  }
  const deck = (id) => decks().find((d) => d.id === id);

  function media() {
    const M = window.MEDIA || {};
    return { videos: Array.isArray(M.videos) ? M.videos.filter((v) => v && v.id && v.src) : [], audio: Array.isArray(M.audio) ? M.audio.filter((a) => a && a.id && a.src) : [], downloads: Array.isArray(M.downloads) ? M.downloads.filter((d) => d && d.url) : [] };
  }
  /** The slide deck a video was narrated from (explicit item.deck, else by kind). */
  function deckForVideo(v) {
    if (v.deck && deck(v.deck)) return deck(v.deck);
    if (v.kind === 'lecture') return deck(v.chapter);
    if (v.kind === 'review') return deck(`${v.chapter}-review`);
    return deck(v.id) || decks().find((d) => d.kind === 'explainer' && d.chapter === v.chapter && d.title === v.title) || null;
  }
  /** The video narrated from a deck, if one was rendered. */
  function videoForDeck(d) {
    const vs = media().videos;
    return vs.find((v) => v.deck === d.id) || vs.find((v) => v.chapter === d.chapter && deckForVideo(v) && deckForVideo(v).id === d.id) || null;
  }
  const labDemos = () => (Array.isArray(window.LAB) ? window.LAB.filter((d) => d && d.id) : []);
  const labFor = (topics) => labDemos().filter((d) => (d.topics || []).some((t) => topics.includes(t)));

  const STOP = new Set('the a an and or of to in on for is are be by with as at from that this which what when where how why it its into than then there their these those can does do not no yes true false following best most each will would should could your you which one two using use used given about after before between both only also more less over under very such any all'.split(' '));
  const words = (s) => (text(s).toLowerCase().match(/[a-z][a-z0-9_]{2,}/g) || []).filter((w) => !STOP.has(w));
  const keySet = (s) => new Set(words(s));
  /** Light keyword-overlap score: how many of the query keywords occur in the target's keywords. */
  const overlap = (qset, tset) => { let n = 0; qset.forEach((w) => { if (tset.has(w)) n++; }); return n; };

  /** Lazy-render scaled slide thumbnails for every [data-thumb="deckId:index"] element under root. */
  function lazyThumbs(root) {
    const els = [...root.querySelectorAll('[data-thumb]')];
    const draw = (el) => {
      if (el.dataset.drawn) return; el.dataset.drawn = '1';
      const [id, i] = el.dataset.thumb.split(':'); const d = deck(id); if (!d || !window.HubRender) return;
      const k = Math.min(+i || 0, d.slides.length - 1);
      el.insertAdjacentHTML('afterbegin', window.HubRender.slideHTML(d.slides[k], { deckTitle: d.title, chapter: d.label, index: k, total: d.slides.length, theme: el.dataset.theme || 'light', reveal: null }));
      const s = el.querySelector('.slide'); window.HubRender.typeset(s); scale(el);
    };
    const scale = (el) => { const s = el.querySelector('.slide'); if (s) s.style.transform = `scale(${el.clientWidth / 1600})`; };
    let io = null, ro = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { draw(e.target); io.unobserve(e.target); } }), { rootMargin: '200px' });
      els.forEach((el) => io.observe(el));
    } else els.forEach(draw);
    if ('ResizeObserver' in window) { ro = new ResizeObserver((ents) => ents.forEach((e) => scale(e.target))); els.forEach((el) => ro.observe(el)); }
    return () => { if (io) io.disconnect(); if (ro) ro.disconnect(); };
  }

  /** Update the hash without a route change (absolute URL so a <base> element cannot redirect it). */
  const replaceHash = (h) => { try { history.replaceState(history.state, '', location.href.split('#')[0] + h); } catch (e) { /* ignore */ } };
  /** Empty-state block. */
  const emptyState = (title, body, actions = '') => `<div class="empty hub-empty"><h2>${esc(title)}</h2><p>${body}</p>${actions ? `<div class="row" style="justify-content:center">${actions}</div>` : ''}</div>`;

  window.HubUtil = { esc, rich, text, fmtDur, chNum, lectures, lecture, decks, deck, media, deckForVideo, videoForDeck, labDemos, labFor, words, keySet, overlap, lazyThumbs, emptyState, replaceHash };

  // Lecture practice questions become a regular question set ("lec-ch5", ids "lec-ch5-0"...) so the quiz runner,
  // mistakes review and topic progress handle them like every other question. app.js registers these sets.
  window.HUB_EXTRA_SETS = lectures().filter((l) => Array.isArray(l.practice) && l.practice.length).map((l) => ({
    id: `lec-${l.id}`, title: `Lecture ${l.num || chNum(l.id)} practice: ${text(l.title)}`, subtitle: 'Original practice questions from the lecture page', lecture: l.id,
    questions: l.practice.filter((p) => p && Array.isArray(p.opts)).map((p) => ({ ...p, topic: p.topic || (l.topics || [])[0] || 'intro', exp: p.exp || p.solution || '', lecture: l.id })),
  }));

  // ================================================================ progress store
  const KEY = 'cs4550-hub:v1';
  const blank = () => ({ v: 1, lectures: {}, slides: {}, videos: {}, audio: {}, lab: {}, traps: {}, recent: [], prefs: {}, lastPath: '' });
  let data;
  try { data = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { data = blank(); }
  let saveTimer = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage full or disabled */ } };
  const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 300); };
  window.addEventListener('pagehide', save);

  const lec = (id) => (data.lectures[id] = data.lectures[id] || { sections: {} });
  const sl = (id) => (data.slides[id] = data.slides[id] || { seen: [], bm: [], last: 0 });

  function recent(item) {
    if (!item || !item.hash) return;
    data.recent = [{ title: String(item.title || '').slice(0, 140), hash: item.hash, kind: item.kind || '', at: Date.now() }, ...data.recent.filter((r) => r.hash !== item.hash && !(item.group && r.group === item.group))].slice(0, 12);
    if (item.group) data.recent[0].group = item.group;
    saveSoon();
  }

  const API = {
    get: () => data,
    save,
    /** Generic "explored" flag, used by the Graphics Lab. */
    mark(kind, id) { if (!data[kind] || typeof data[kind] !== 'object') data[kind] = {}; data[kind][id] = data[kind][id] || Date.now(); saveSoon(); },
    visit(path) { data.lastPath = path; saveSoon(); },
    recent,

    // lectures
    lectureVisited(id) { lec(id).visited = Date.now(); saveSoon(); },
    markSection(id, sec) { const L = lec(id); if (!L.sections[sec]) { L.sections[sec] = Date.now(); saveSoon(); } },
    setComplete(id, on) { lec(id).done = on ? Date.now() : 0; save(); },
    isComplete: (id) => !!(data.lectures[id] && data.lectures[id].done),
    lectureProgress(l) {
      const L = data.lectures[l.id] || { sections: {} }; const secs = l.sections || [];
      const read = secs.filter((s) => L.sections && L.sections[s.id]).length;
      return { read, total: secs.length, done: !!L.done, visited: !!L.visited, pct: L.done ? 100 : secs.length ? Math.round((100 * read) / secs.length) : 0 };
    },

    // slides
    slideSeen(id, i) { const S = sl(id); if (!S.seen.includes(i)) S.seen.push(i); S.last = i; S.at = Date.now(); saveSoon(); },
    toggleBookmark(id, i) { const S = sl(id); const k = S.bm.indexOf(i); if (k >= 0) S.bm.splice(k, 1); else S.bm.push(i); S.bm.sort((a, b) => a - b); save(); return k < 0; },
    slideState: (id) => data.slides[id] || { seen: [], bm: [], last: 0 },

    // video & audio: pos = resume position, watched = seconds actually played, done = finished
    mediaProgress(kind, id, { pos, dur, played = 0, done }) {
      const box = kind === 'audio' ? data.audio : data.videos;
      const m = (box[id] = box[id] || { pos: 0, watched: 0, done: false });
      if (pos != null) m.pos = pos; if (dur) m.dur = dur; m.watched = (m.watched || 0) + played; m.at = Date.now();
      if (done || (m.dur && m.pos >= m.dur * 0.95)) m.done = true;
      saveSoon(); return m;
    },
    mediaState: (kind, id) => (kind === 'audio' ? data.audio : data.videos)[id] || null,

    // final-exam true/false traps: self-scored
    scoreTrap(i, right) { data.traps[i] = right ? 1 : 0; saveSoon(); },
    pref(k, v) { if (v === undefined) return data.prefs[k]; data.prefs[k] = v; saveSoon(); return v; },

    // ------------------------------------------------------------ analytics
    /** Accuracy per topic from the quiz app's latest-attempt answers. */
    topicStats() {
      const H = window.HUB_API; if (!H) return [];
      const st = H.state, out = {};
      Object.keys(H.TOPICS).forEach((k) => (out[k] = { topic: k, name: H.TOPICS[k], n: 0, answered: 0, right: 0 }));
      H.QINDEX.forEach((q) => {
        const o = out[q.topic]; if (!o) return; o.n++;
        const a = st.answers[q.id]; if (a) { o.answered++; if (a.last) o.right++; }
      });
      return Object.values(out).map((o) => ({ ...o, acc: o.answered ? o.right / o.answered : null }));
    },
    weakStrong() {
      const s = API.topicStats().filter((t) => t.answered >= 3);
      return { weak: s.filter((t) => t.acc < 0.7).sort((a, b) => a.acc - b.acc), strong: s.filter((t) => t.acc >= 0.85).sort((a, b) => b.acc - a.acc) };
    },
    /** Recommended next lessons: lectures that teach weak topics come first, then the next unread lecture in order. */
    recommend(limit = 4) {
      const stats = {}; API.topicStats().forEach((t) => (stats[t.topic] = t));
      const recs = [];
      lectures().forEach((l, order) => {
        const p = API.lectureProgress(l); if (p.done) return;
        let score = 0, weakTopic = null, worst = 1;
        (l.topics || []).forEach((t) => {
          const s = stats[t]; if (!s || s.answered < 2) return;
          const miss = 1 - s.acc; score += miss * Math.min(s.answered, 10);
          if (s.acc < worst) { worst = s.acc; weakTopic = t; }
        });
        if (score === 0) score = 0.01 * (lectures().length - order); // unread lectures, in course order
        if (p.read) score += 0.05; // started lectures are worth finishing
        let href = `#/lectures/${l.id}`; let reason;
        if (weakTopic && worst < 0.7) {
          const sec = (l.sections || []).find((s) => s.topic === weakTopic);
          if (sec) href = `#/lectures/${l.id}/${sec.id}`;
          reason = `${window.HUB_API.TOPICS[weakTopic] || weakTopic}: ${Math.round(worst * 100)}% on quizzes`;
        } else reason = p.read ? `${p.read}/${p.total} sections read` : 'Not started yet';
        recs.push({ lecture: l, score, href, reason, weak: !!(weakTopic && worst < 0.7) });
      });
      return recs.sort((a, b) => b.score - a.score).slice(0, limit);
    },
    summary() {
      const ls = lectures(); const ds = decks(); const M = media();
      const slidesTotal = ds.reduce((n, d) => n + d.slides.length, 0);
      const slidesSeen = ds.reduce((n, d) => n + ((data.slides[d.id] || {}).seen || []).filter((i) => i < d.slides.length).length, 0);
      return {
        lectures: { done: ls.filter((l) => API.isComplete(l.id)).length, total: ls.length },
        slides: { seen: slidesSeen, total: slidesTotal },
        videos: { done: M.videos.filter((v) => (data.videos[v.id] || {}).done).length, started: M.videos.filter((v) => data.videos[v.id]).length, total: M.videos.length },
        audio: { done: M.audio.filter((a) => (data.audio[a.id] || {}).done).length, started: M.audio.filter((a) => data.audio[a.id]).length, total: M.audio.length },
        lab: { done: labDemos().filter((d) => data.lab[d.id]).length, total: labDemos().length },
      };
    },

    // ------------------------------------------------------------ export / import / reset
    exportAll() {
      const H = window.HUB_API;
      return { app: 'CS4550 Computer Graphics Study Hub', exported: new Date().toISOString(), study: H ? H.state : null, hub: data };
    },
    importAll(obj) {
      if (!obj || typeof obj !== 'object') throw new Error('Not a progress file.');
      const hub = obj.hub || (obj.lectures && obj.slides ? obj : null);
      const study = obj.study || (obj.answers ? obj : null);
      if (!hub && !study) throw new Error('No progress found in this file.');
      if (hub) { data = Object.assign(blank(), hub); save(); }
      if (study && window.HUB_API) {
        const st = window.HUB_API.state;
        ['answers', 'flags', 'notes', 'history'].forEach((k) => { if (study[k]) st[k] = study[k]; });
        if (study.settings) st.settings = Object.assign(st.settings || {}, study.settings);
        window.HUB_API.save();
      }
      return { hub: !!hub, study: !!study };
    },
    reset() { data = blank(); save(); },
  };
  window.HubTrack = API;
})();
