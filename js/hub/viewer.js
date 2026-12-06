/* CS4550 Computer Graphics Study Hub: slide library (#/slides) and slide viewer (#/slides/<deckId>[/<n>], n is 1-based). */
(function () {
  'use strict';
  const U = window.HubUtil;
  const T = () => window.HubTrack;
  const siteTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

  function deckCard(d, big) {
    const st = T().slideState(d.id); const seen = st.seen.filter((i) => i < d.slides.length).length;
    const kind = { main: 'Lecture deck', review: 'Quick review', explainer: 'Explainer' }[d.kind];
    return `<a class="card deck-card ${big ? 'big' : ''}" href="#/slides/${d.id}${st.last ? '/' + (st.last + 1) : ''}">
      <div class="thumb" data-thumb="${d.id}:0" aria-hidden="true"></div>
      <div class="row"><span class="badge ${d.kind === 'main' ? 'gen' : ''}">${kind}</span><span class="meta">${d.slides.length} slides</span>
        ${st.bm.length ? `<span class="badge star">★ ${st.bm.length}</span>` : ''}${seen ? `<span class="badge good">${seen}/${d.slides.length} viewed</span>` : ''}</div>
      <h3>${U.rich(d.title)}</h3>
      <div class="progress"><span style="width:${Math.round((100 * seen) / d.slides.length)}%"></span></div></a>`;
  }

  function viewLibrary() {
    const H = window.HUB_API; const ds = U.decks();
    if (!ds.length) {
      H.app.innerHTML = `<h1>Slides</h1>${U.emptyState('Slide decks are not available yet', 'The chapter slide files have not been added to this site yet. The original study notes are still available.', '<a class="btn" href="#/notes">Study notes</a>')}`;
      return;
    }
    const chapters = [...new Set(ds.map((d) => d.chapter))];
    H.app.innerHTML = `<h1>Slides</h1><p class="lead">Every chapter deck with step-by-step builds and speaker notes, plus a quick-review deck and explainers for the hardest ideas.
      Keyboard: <span class="kbd">→</span>/<span class="kbd">Space</span> next, <span class="kbd">←</span> previous, <span class="kbd">F</span> fullscreen, <span class="kbd">T</span> thumbnails, <span class="kbd">N</span> notes, <span class="kbd">B</span> bookmark.</p>
      ${chapters.map((ch) => { const g = ds.filter((d) => d.chapter === ch); const main = g.find((d) => d.kind === 'main');
        return `<h2>${U.rich((main || g[0]).label)}</h2><div class="grid deck-grid">${g.map((d) => deckCard(d, d.kind === 'main')).join('')}</div>`; }).join('')}`;
    H.setCleanup(U.lazyThumbs(H.app));
    T().recent({ title: 'Slide library', hash: '#/slides', kind: 'page' });
  }

  function viewDeck(id, nStr) {
    const H = window.HUB_API; const d = U.deck(id); const tr = T();
    if (!d) { H.app.innerHTML = U.emptyState('Slide deck not found', U.decks().length ? 'There is no deck with this id.' : 'Slide decks have not been added yet.', '<a class="btn" href="#/slides">All decks</a>'); return; }
    const total = d.slides.length;
    let idx = Math.min(Math.max(0, (nStr ? +nStr : 1) - 1 || 0), total - 1);
    let reveal = 0, steps = 0;
    let theme = tr.pref('slideTheme') || siteTheme();
    let showNotes = tr.pref('slideNotes') !== false, showThumbs = false, fakeFs = false;
    const video = U.videoForDeck(d);
    const downloads = U.media().downloads.filter((x) => x.deck === d.id);
    const lec = U.lecture(d.chapter);

    H.app.innerHTML = `
      <div class="deck-head"><a class="btn small ghost" href="#/slides">← All decks</a><b>${U.rich(d.title)}</b><span class="meta">${U.rich(d.label)}</span><span class="spacer"></span>
        ${lec ? `<a class="btn small" href="#/lectures/${lec.id}">Read the lecture</a>` : ''}
        ${video ? `<a class="btn small" id="watchVid" href="#/videos/${encodeURIComponent(video.id)}">▶ Watch the video of this deck</a>` : ''}</div>
      <div class="viewer" id="viewer" tabindex="-1">
        <div class="viewer-stage" id="stage" role="region" aria-roledescription="slide" aria-label="Slide"></div>
        <div class="viewer-bar" role="toolbar" aria-label="Slide controls">
          <button class="btn small" id="vPrev" aria-label="Previous (Left arrow)">←</button>
          <button class="btn small primary" id="vNext" aria-label="Next (Right arrow or Space)">Next →</button>
          <button class="btn small ghost" id="vBm" aria-pressed="false" title="Bookmark (B)">☆ Bookmark</button>
          <button class="btn small ghost" id="vNotes" aria-pressed="${showNotes}" title="Speaker notes (N)">Notes</button>
          <button class="btn small ghost" id="vThumbs" aria-pressed="false" title="Thumbnails (T)">Thumbnails</button>
          <button class="btn small ghost" id="vTheme" title="Slide theme">${theme === 'dark' ? 'Light slides' : 'Dark slides'}</button>
          <button class="btn small ghost" id="vFs" title="Fullscreen (F)">⛶ Fullscreen</button>
          <span class="count" id="vCount" aria-live="polite"></span>
        </div>
        <div class="viewer-progress" aria-hidden="true"><span id="vProg"></span></div>
        <div class="viewer-notes" id="vNotesPanel"><h4>Speaker notes</h4><div id="vNotesText"></div></div>
        <div class="viewer-bms" id="vBms"></div>
        <div class="thumbs" id="vThumbGrid" hidden></div>
        ${downloads.length ? `<div class="downloads"><b>Downloads:</b> ${downloads.map((x) => `<a class="chip" href="${U.esc(x.url)}" download>${U.esc({ pdf: 'PDF', pptx: 'PowerPoint', notes: 'Speaker notes' }[x.kind] || x.kind)}${x.size ? ` <span class="meta">${U.esc(fmtSize(x.size))}</span>` : ''}</a>`).join(' ')}</div>` : ''}
      </div>`;

    const $ = (s) => document.getElementById(s.slice(1));
    const stage = $('#stage'), viewer = $('#viewer');

    function scale() { const s = stage.querySelector('.slide'); if (s) s.style.transform = `scale(${stage.clientWidth / 1600})`; }

    function render() {
      const s = d.slides[idx];
      stage.innerHTML = window.HubRender.slideHTML(s, { deckTitle: d.title, chapter: d.label, index: idx, total, theme, reveal });
      const el = stage.firstElementChild; window.HubRender.typeset(el);
      steps = window.HubRender.applyReveal(el, reveal);
      scale(); update();
      tr.slideSeen(d.id, idx);
      U.replaceHash(`#/slides/${d.id}/${idx + 1}`);
      if (showThumbs) markThumb();
    }
    function update() {
      const s = d.slides[idx]; const notes = window.HubRender.notesOf(s);
      $('#vNotesText').innerHTML = `<p>${U.esc(notes[Math.min(reveal, notes.length - 1)] || 'No notes for this slide.')}</p>`;
      $('#vNotesPanel').hidden = !showNotes;
      $('#vCount').textContent = `Slide ${idx + 1} / ${total}${steps ? ` · step ${reveal}/${steps}` : ''}`;
      $('#vProg').style.width = `${((idx + 1) / total) * 100}%`;
      const bm = tr.slideState(d.id).bm.includes(idx);
      $('#vBm').textContent = bm ? '★ Bookmarked' : '☆ Bookmark'; $('#vBm').setAttribute('aria-pressed', bm);
      $('#vPrev').disabled = idx === 0 && reveal === 0;
      $('#vNext').disabled = idx === total - 1 && reveal >= steps;
      stage.setAttribute('aria-label', `Slide ${idx + 1} of ${total}: ${U.text(s.title)}`);
      const vl = $('#watchVid');
      if (vl && video) { const c = chapterFor(video, idx); vl.href = `#/videos/${encodeURIComponent(video.id)}${c ? `?t=${Math.floor(c.t || 0)}` : ''}`; }
      renderBms();
    }
    function renderBms() {
      const bms = tr.slideState(d.id).bm.filter((i) => i < total);
      $('#vBms').innerHTML = bms.length ? `<b>Bookmarks:</b> ${bms.map((i) => `<button class="chip" data-go="${i}">★ ${i + 1}. ${U.esc(U.text(d.slides[i].title)).slice(0, 48)}</button>`).join(' ')}` : '';
    }
    function go(i, rev = 0) { idx = Math.min(Math.max(0, i), total - 1); reveal = rev; render(); }
    function next() { if (reveal < steps) { reveal++; window.HubRender.applyReveal(stage.firstElementChild, reveal); update(); } else if (idx < total - 1) go(idx + 1, 0); }
    function prev() {
      if (reveal > 0) { reveal--; window.HubRender.applyReveal(stage.firstElementChild, reveal); update(); return; }
      if (idx > 0) { idx--; reveal = 1e6; render(); reveal = steps; window.HubRender.applyReveal(stage.firstElementChild, reveal); update(); }
    }

    // Thumbnails (rendered lazily when the grid is opened)
    let thumbsCleanup = null;
    function toggleThumbs(on = !showThumbs) {
      showThumbs = on; const g = $('#vThumbGrid'); g.hidden = !on; $('#vThumbs').setAttribute('aria-pressed', on);
      if (on && !g.childElementCount) {
        const bm = tr.slideState(d.id).bm;
        g.innerHTML = d.slides.map((s, i) => `<button class="thumb" data-thumb="${d.id}:${i}" data-theme="${theme}" data-go="${i}" aria-label="Go to slide ${i + 1}: ${U.esc(U.text(s.title))}"><span class="tnum">${i + 1}</span>${bm.includes(i) ? '<span class="tbm">★</span>' : ''}</button>`).join('');
        thumbsCleanup = U.lazyThumbs(g);
      }
      if (on) markThumb();
    }
    function markThumb() { $('#vThumbGrid').querySelectorAll('.thumb').forEach((t) => t.classList.toggle('active', +t.dataset.go === idx)); }

    function setFs(on) {
      if (on) {
        if (viewer.requestFullscreen && !fakeFs) viewer.requestFullscreen().catch(() => { fakeFs = true; viewer.classList.add('fs'); scale(); });
        else { fakeFs = true; viewer.classList.add('fs'); }
      } else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else { fakeFs = false; viewer.classList.remove('fs'); }
      setTimeout(scale, 50);
    }
    const isFs = () => !!document.fullscreenElement || fakeFs;
    const onFsChange = () => { viewer.classList.toggle('fs', !!document.fullscreenElement || fakeFs); setTimeout(scale, 30); };

    function toggleBookmark() { const on = tr.toggleBookmark(d.id, idx); const t = $('#vThumbGrid').querySelector(`[data-go="${idx}"]`); if (t) { const b = t.querySelector('.tbm'); if (on && !b) t.insertAdjacentHTML('beforeend', '<span class="tbm">★</span>'); if (!on && b) b.remove(); } update(); }
    function toggleNotes() { showNotes = !showNotes; tr.pref('slideNotes', showNotes); $('#vNotes').setAttribute('aria-pressed', showNotes); update(); }

    $('#vPrev').onclick = prev; $('#vNext').onclick = next; $('#vBm').onclick = toggleBookmark; $('#vNotes').onclick = toggleNotes;
    $('#vThumbs').onclick = () => toggleThumbs(); $('#vFs').onclick = () => setFs(!isFs());
    $('#vTheme').onclick = (e) => {
      theme = theme === 'dark' ? 'light' : 'dark'; tr.pref('slideTheme', theme); e.target.textContent = theme === 'dark' ? 'Light slides' : 'Dark slides';
      const g = $('#vThumbGrid'); if (thumbsCleanup) thumbsCleanup(); thumbsCleanup = null; g.innerHTML = '';
      const keep = reveal; render(); reveal = Math.min(keep, steps); window.HubRender.applyReveal(stage.firstElementChild, reveal); update();
      if (showThumbs) toggleThumbs(true);
    };
    viewer.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) { go(+b.dataset.go); if (isFs()) return; stage.scrollIntoView({ block: 'nearest' }); } });
    stage.addEventListener('click', (e) => { if (e.target.closest('a, button, input')) return; const r = stage.getBoundingClientRect(); if (e.clientX - r.left < r.width * 0.3) prev(); else next(); });

    function onKey(e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select, [contenteditable]')) return;
      const k = e.key; let used = true;
      if ((k === ' ' || k === 'Enter') && e.target.closest('button, a, summary')) return; // let the focused control handle it
      if (k === 'ArrowRight' || k === ' ' || k === 'PageDown') next();
      else if (k === 'ArrowLeft' || k === 'PageUp') prev();
      else if (k === 'Home') go(0);
      else if (k === 'End') go(total - 1);
      else if (k === 'f' || k === 'F') setFs(!isFs());
      else if (k === 't' || k === 'T') toggleThumbs();
      else if (k === 'b' || k === 'B') toggleBookmark();
      else if (k === 'n' || k === 'N') toggleNotes();
      else if (k === 'Escape' && fakeFs) setFs(false);
      else used = false;
      if (used) e.preventDefault();
    }
    // Swipe left/right on touch screens.
    let tx = null, ty = 0;
    const onTs = (e) => { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } };
    const onTe = (e) => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) { e.preventDefault(); if (dx < 0) next(); else prev(); } };
    stage.addEventListener('touchstart', onTs, { passive: true });
    stage.addEventListener('touchend', onTe);

    document.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFsChange);
    let ro = null;
    if ('ResizeObserver' in window) { ro = new ResizeObserver(scale); ro.observe(stage); } else window.addEventListener('resize', scale);

    render();
    tr.recent({ title: `${U.text(d.title)} (slides)`, hash: `#/slides/${d.id}`, kind: 'slides', group: `slides-${d.id}` });
    H.setCleanup(() => {
      document.removeEventListener('keydown', onKey); document.removeEventListener('fullscreenchange', onFsChange);
      if (ro) ro.disconnect(); else window.removeEventListener('resize', scale);
      if (thumbsCleanup) thumbsCleanup();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    });
  }

  /** The video chapter that covers slide index i (chapters list the 0-based slide they start at). */
  function chapterFor(v, i) {
    const chs = (v.chapters || []).filter((c) => typeof c.slide === 'number' && c.slide <= i);
    return chs.sort((a, b) => b.slide - a.slide)[0] || null;
  }
  function fmtSize(s) { if (typeof s === 'string') return s; const mb = s / 1048576; return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(s / 1024))} KB`; }

  window.HubViewer = { chapterFor, fmtSize };
  (window.HUB_ROUTES = window.HUB_ROUTES || []).push(
    [/^slides$/, viewLibrary],
    [/^slides\/([\w-]+)(?:\/(\d+))?$/, viewDeck],
  );
})();
