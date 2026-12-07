/* CS4550 Computer Graphics Study Hub: video lectures (#/videos, #/videos/<id>?t=sec) and audio lessons (#/audio, #/audio/<id>).
   Only files listed in window.MEDIA (media/manifest.js) are shown; chapters without media say so plainly. */
(function () {
  'use strict';
  const U = window.HubUtil;
  const T = () => window.HubTrack;
  const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2];
  const KIND = { lecture: 'Full lecture', review: 'Quick review', explainer: 'Explainers' };
  const SPEAKER = { A: 'Teacher', B: 'Student' };

  /** Chapters 1-7 plus any chapter that content or media mentions. */
  function chapters() {
    const ids = new Set(['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7']);
    U.lectures().forEach((l) => ids.add(l.id)); U.decks().forEach((d) => ids.add(d.chapter));
    const M = U.media(); M.videos.concat(M.audio).forEach((m) => m.chapter && ids.add(m.chapter));
    return [...ids].sort((a, b) => U.chNum(a) - U.chNum(b)).map((id) => {
      const l = U.lecture(id); const S = (window.SLIDES || {})[id];
      return { id, title: l ? `Chapter ${l.num || U.chNum(id)}: ${U.text(l.title)}` : S ? U.text(S.chapterLabel || S.title) : `Chapter ${U.chNum(id) || id}` };
    });
  }
  const sizeTxt = (s) => (s ? ` · ${window.HubViewer ? window.HubViewer.fmtSize(s) : s}` : '');
  function progBadge(kind, id, dur) {
    const m = T().mediaState(kind, id); if (!m) return '';
    if (m.done) return '<span class="badge good">watched</span>';
    const d = m.dur || dur; return d ? `<span class="badge gen">${Math.round((100 * m.pos) / d)}%</span>` : '';
  }

  // ---------------------------------------------------------------- libraries
  function viewVideos() {
    const H = window.HUB_API; const vids = U.media().videos;
    H.app.innerHTML = `<h1>Video lectures</h1>
      <p class="lead">Narrated lectures built from the slide decks: the full lecture, a quick review and short explainers for each chapter. Captions, chapter markers, speed control and resume are built in.</p>
      ${vids.length ? '' : '<div class="note">Videos are not published on this site yet. Every chapter is listed below with its status; the slide decks and lectures are available now.</div>'}
      ${chapters().map((c) => {
        const vs = vids.filter((v) => v.chapter === c.id);
        if (!vs.length) return `<h2>${U.esc(c.title)}</h2><div class="not-rendered">Video not published yet for this chapter.${U.deck(c.id) ? ` <a href="#/slides/${c.id}">Open the slide deck</a> instead.` : ''}</div>`;
        return `<h2>${U.esc(c.title)}</h2>${['lecture', 'review', 'explainer'].map((k) => { const g = vs.filter((v) => v.kind === k); return g.length ? `<h3 class="kind-h">${KIND[k]}</h3><div class="grid">${g.map(videoCard).join('')}</div>` : ''; }).join('')}
          ${vs.filter((v) => !KIND[v.kind]).length ? `<div class="grid">${vs.filter((v) => !KIND[v.kind]).map(videoCard).join('')}</div>` : ''}`;
      }).join('')}`;
    T().recent({ title: 'Video lectures', hash: '#/videos', kind: 'page' });
  }
  function videoCard(v) {
    return `<a class="card media-card" href="#/videos/${encodeURIComponent(v.id)}">
      ${v.poster ? `<img class="poster" src="${U.esc(v.poster)}" alt="" loading="lazy">` : '<div class="poster ph" aria-hidden="true">▶</div>'}
      <div class="row">${progBadge('video', v.id, v.duration)}<span class="meta">${U.fmtDur(v.duration)}${(v.chapters || []).length ? ` · ${v.chapters.length} chapters` : ''}</span></div>
      <h3>${U.esc(v.title)}</h3></a>`;
  }

  function viewAudios() {
    const H = window.HUB_API; const auds = U.media().audio;
    H.app.innerHTML = `<h1>Audio lessons</h1>
      <p class="lead">Podcast-style conversations between a teacher and a student, one per chapter. They work without visuals, so you can review on a walk or a commute.</p>
      ${auds.length ? '' : '<div class="note">Audio lessons are not published on this site yet. Every chapter is listed below with its status.</div>'}
      ${chapters().map((c) => {
        const as = auds.filter((a) => a.chapter === c.id);
        return `<h2>${U.esc(c.title)}</h2>${as.length ? `<div class="grid">${as.map((a) => `<a class="card media-card" href="#/audio/${encodeURIComponent(a.id)}">
          <div class="row"><span class="badge">Audio</span>${progBadge('audio', a.id, a.duration)}<span class="meta">${U.fmtDur(a.duration)}</span></div><h3>${U.esc(a.title)}</h3></a>`).join('')}</div>`
          : '<div class="not-rendered">Audio not published yet for this chapter.</div>'}`;
      }).join('')}`;
    T().recent({ title: 'Audio lessons', hash: '#/audio', kind: 'page' });
  }

  // ---------------------------------------------------------------- transcripts
  const toSec = (s) => { if (typeof s === 'number') return s; const p = String(s).split(':').map(Number); return p.reduce((a, b) => a * 60 + b, 0); };
  function parseTranscript(raw, isJson) {
    if (isJson) {
      let arr = JSON.parse(raw); if (!Array.isArray(arr)) arr = arr.segments || arr.lines || [];
      return arr.map((x) => (typeof x === 'string' ? { text: x } : { t: x.t ?? x.start ?? x.time, speaker: x.speaker, text: x.text || '' }));
    }
    return raw.split(/\r?\n/).filter((l) => l.trim()).map((line) => {
      const m = /^\[?((?:\d+:)?\d{1,2}:\d{2}(?:\.\d+)?)\]?\s*[-–]?\s*(.*)$/.exec(line.trim());
      let t, rest = line.trim(); if (m) { t = toSec(m[1]); rest = m[2]; }
      const sp = /^([A-Z][\w .]{0,20}):\s+(.*)$/.exec(rest);
      return sp ? { t, speaker: sp[1], text: sp[2] } : { t, text: rest };
    });
  }
  function transcriptHTML(lines) {
    return lines.map((x) => `<p>${x.t != null && !isNaN(toSec(x.t)) ? `<button class="ts" data-t="${toSec(x.t)}" title="Jump to ${U.fmtDur(toSec(x.t))}">${U.fmtDur(toSec(x.t))}</button> ` : ''}${x.speaker ? `<span class="spk">${U.esc(SPEAKER[x.speaker] || x.speaker)}:</span> ` : ''}${U.esc(x.text)}</p>`).join('');
  }
  /** Load item.transcript (same-origin .txt or .json); file:// pages cannot fetch, so fall back to a link. */
  function loadTranscript(item, box, fallback) {
    const url = item.transcript;
    const showFallback = (msg) => {
      const fb = fallback();
      box.innerHTML = (msg ? `<p class="meta">${msg}</p>` : '') + (fb || (url ? '' : '<p class="meta">No transcript for this item.</p>'));
    };
    if (!url) { showFallback(''); return; }
    if (location.protocol === 'file:') { showFallback(`The transcript file can't be loaded when the site is opened from a local file. <a href="${U.esc(url)}" target="_blank" rel="noopener">Open the transcript</a>.`); return; }
    box.innerHTML = '<p class="meta">Loading transcript…</p>';
    fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then((raw) => { if (!box.isConnected) return; box.innerHTML = transcriptHTML(parseTranscript(raw, /\.json($|\?)/i.test(url))); })
      .catch(() => { if (box.isConnected) showFallback(`Transcript could not be loaded. <a href="${U.esc(url)}" target="_blank" rel="noopener">Open it directly</a>.`); });
  }

  // ---------------------------------------------------------------- shared player wiring
  function wirePlayer(kind, item, el, startAt) {
    const tr = T(); const st = tr.mediaState(kind, item.id);
    const rate = +tr.pref('mediaRate') || 1;
    const resumeEl = document.getElementById('resumeNote');
    let last = null, lastSave = 0, pending = 0;

    const onMeta = () => {
      el.playbackRate = rate;
      if (startAt != null) el.currentTime = Math.min(startAt, el.duration || startAt);
      else if (st && !st.done && st.pos > 5 && (!el.duration || st.pos < el.duration - 5)) {
        el.currentTime = st.pos;
        resumeEl.innerHTML = `Resumed at ${U.fmtDur(st.pos)}. <button class="btn small ghost" id="startOver">Start over</button>`;
        document.getElementById('startOver').onclick = () => { el.currentTime = 0; resumeEl.textContent = ''; };
      }
    };
    if (el.readyState >= 1) onMeta(); else el.addEventListener('loadedmetadata', onMeta, { once: true });
    const flush = (done) => { if (!el.duration && !pending && !done) return; tr.mediaProgress(kind, item.id, { pos: el.currentTime || 0, dur: el.duration || item.duration, played: pending, done }); pending = 0; lastSave = Date.now(); };
    el.addEventListener('timeupdate', () => {
      const t = el.currentTime;
      if (last != null && !el.seeking && !el.paused) { const dt = t - last; if (dt > 0 && dt < 2.5) pending += dt; }
      last = t;
      if (Date.now() - lastSave > 5000) flush(false);
      onTime(t);
    });
    el.addEventListener('seeking', () => { last = null; });
    el.addEventListener('pause', () => flush(false));
    el.addEventListener('ended', () => flush(true));
    el.addEventListener('error', () => { const e = document.getElementById('mediaErr'); if (e) e.innerHTML = `<div class="note">This ${kind} could not be loaded. Check your connection, or <a href="${U.esc(item.src)}" target="_blank" rel="noopener">open the file directly</a>.</div>`; });

    const speed = document.getElementById('speed');
    speed.innerHTML = SPEEDS.map((s) => `<button class="btn small ${s === rate ? 'primary' : 'ghost'}" data-rate="${s}" aria-pressed="${s === rate}">${s}×</button>`).join('');
    speed.addEventListener('click', (e) => {
      const b = e.target.closest('[data-rate]'); if (!b) return;
      el.playbackRate = +b.dataset.rate; tr.pref('mediaRate', +b.dataset.rate);
      speed.querySelectorAll('button').forEach((x) => { const on = x === b; x.classList.toggle('primary', on); x.classList.toggle('ghost', !on); x.setAttribute('aria-pressed', on); });
    });

    // Click-to-seek on chapter list and transcript timestamps.
    const seek = (t) => { el.currentTime = t; if (el.paused) el.play().catch(() => {}); };
    document.getElementById('mediaPage').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { e.preventDefault(); seek(+b.dataset.t); } });

    const chEls = [...document.querySelectorAll('.chapters [data-t]')];
    function onTime(t) {
      let cur = null; chEls.forEach((c) => { if (+c.dataset.t <= t + 0.25) cur = c; });
      chEls.forEach((c) => c.parentElement.classList.toggle('on', c === cur));
    }
    tr.recent({ title: item.title, hash: `#/${kind === 'audio' ? 'audio' : 'videos'}/${item.id}`, kind, group: `${kind}-${item.id}` });
    return () => { flush(false); el.pause(); };
  }

  // ---------------------------------------------------------------- video page
  function viewVideo(id, query) {
    const H = window.HUB_API; const v = U.media().videos.find((x) => x.id === decodeURIComponent(id));
    if (!v) { H.app.innerHTML = U.emptyState('Video not available', 'This video is not published yet, or the link is out of date.', '<a class="btn" href="#/videos">All videos</a><a class="btn" href="#/slides">Slides</a>'); return; }
    const params = new URLSearchParams(query || '');
    const startAt = params.has('t') ? Math.max(0, +params.get('t') || 0) : null;
    const d = U.deckForVideo(v); const l = U.lecture(v.chapter);
    const chs = (v.chapters || []).slice().sort((a, b) => a.t - b.t);
    H.app.innerHTML = `<div id="mediaPage">
      <div class="row" style="margin-bottom:6px"><a class="btn small ghost" href="#/videos">← Video lectures</a><span class="badge">${U.esc(KIND[v.kind] || 'Video')}</span><span class="meta">${U.fmtDur(v.duration)}</span></div>
      <h1>${U.esc(v.title)}</h1>
      <div class="media-layout">
        <div>
          <div class="player">
            <video id="media" controls preload="metadata" playsinline ${v.poster ? `poster="${U.esc(v.poster)}"` : ''} src="${U.esc(v.src)}">
              ${v.vtt && location.protocol !== 'file:' ? `<track kind="captions" srclang="en" label="English" default src="${U.esc(v.vtt)}">` : ''}
              Your browser cannot play this video. <a href="${U.esc(v.src)}">Download it</a>.
            </video>
            <div class="player-bar"><span class="speed" id="speed" role="group" aria-label="Playback speed"></span><span class="meta" id="resumeNote" aria-live="polite"></span><span class="spacer"></span>
              <a class="btn small ghost" href="${U.esc(v.src)}" download>Download${U.esc(sizeTxt(v.size))}</a></div>
          </div>
          <div id="mediaErr"></div>
          ${v.vtt && location.protocol === 'file:' ? `<p class="meta">Captions load when the site is served over http(s) (for example on GitHub Pages); browsers block them for local files. <a href="${U.esc(v.vtt)}" target="_blank" rel="noopener">Open the caption file</a>.</p>` : ''}
          <div class="row" style="margin:10px 0">${d ? `<a class="btn small" href="#/slides/${d.id}">Open the slides</a>` : ''}${l ? `<a class="btn small" href="#/lectures/${l.id}">Read the lecture</a>` : ''}</div>
          <h2>Transcript</h2><div class="transcript" id="transcript"></div>
        </div>
        <aside>
          <h2 style="margin-top:0">Chapters</h2>
          ${chs.length ? `<ul class="chapters">${chs.map((c) => `<li><button class="chap" data-t="${+c.t || 0}"><time>${U.fmtDur(c.t)}</time><span>${U.esc(c.title)}</span></button>${d && typeof c.slide === 'number' ? `<a class="meta" href="#/slides/${d.id}/${c.slide + 1}" title="Open this slide">slide ${c.slide + 1}</a>` : ''}</li>`).join('')}</ul>` : '<p class="meta">No chapter markers for this video.</p>'}
        </aside>
      </div></div>`;
    const el = document.getElementById('media');
    // Narration fallback: the video was narrated from the slide notes, aligned to chapters where they name a slide.
    loadTranscript(v, document.getElementById('transcript'), () => {
      if (!d) return '';
      const start = {}; chs.forEach((c) => { if (typeof c.slide === 'number' && start[c.slide] == null) start[c.slide] = c.t; });
      return `<p class="meta">Narration script from the slide notes${Object.keys(start).length ? ' (timestamps where chapters begin)' : ''}:</p>` + d.slides.map((s, i) => {
        const n = window.HubRender.notesOf(s).join(' ').trim(); if (!n) return '';
        return `<p>${start[i] != null ? `<button class="ts" data-t="${start[i]}">${U.fmtDur(start[i])}</button> ` : ''}<b>${U.esc(U.text(s.title))}.</b> ${U.esc(n)}</p>`;
      }).join('');
    });
    H.setCleanup(wirePlayer('video', v, el, startAt));
  }

  // ---------------------------------------------------------------- audio page
  function viewAudio(id) {
    const H = window.HUB_API; const a = U.media().audio.find((x) => x.id === decodeURIComponent(id));
    if (!a) { H.app.innerHTML = U.emptyState('Audio lesson not available', 'This audio lesson is not published yet, or the link is out of date.', '<a class="btn" href="#/audio">All audio lessons</a>'); return; }
    const l = U.lecture(a.chapter); const S = (window.SLIDES || {})[a.chapter];
    H.app.innerHTML = `<div id="mediaPage">
      <div class="row" style="margin-bottom:6px"><a class="btn small ghost" href="#/audio">← Audio lessons</a><span class="badge">Audio</span><span class="meta">${U.fmtDur(a.duration)}</span></div>
      <h1>${U.esc(a.title)}</h1>
      <div class="player audio-player">
        <audio id="media" controls preload="metadata" src="${U.esc(a.src)}">Your browser cannot play this audio. <a href="${U.esc(a.src)}">Download it</a>.</audio>
        <div class="player-bar"><span class="speed" id="speed" role="group" aria-label="Playback speed"></span><span class="meta" id="resumeNote" aria-live="polite"></span><span class="spacer"></span>
          <a class="btn small ghost" href="${U.esc(a.src)}" download>Download${U.esc(sizeTxt(a.size))}</a></div>
      </div>
      <div id="mediaErr"></div>
      <div class="row" style="margin:10px 0">${l ? `<a class="btn small" href="#/lectures/${l.id}">Read the lecture</a>` : ''}${U.deck(a.chapter) ? `<a class="btn small" href="#/slides/${a.chapter}">Open the slides</a>` : ''}</div>
      <h2>Transcript</h2><div class="transcript" id="transcript"></div></div>`;
    loadTranscript(a, document.getElementById('transcript'), () => {
      const script = S && S.audio && Array.isArray(S.audio.script) ? S.audio.script : null;
      return script ? transcriptHTML(script.map((x) => ({ speaker: x.speaker, text: x.text }))) : '';
    });
    H.setCleanup(wirePlayer('audio', a, document.getElementById('media'), null));
  }

  (window.HUB_ROUTES = window.HUB_ROUTES || []).push(
    [/^videos$/, viewVideos],
    [/^videos\/([^/?]+)(?:\?(.*))?$/, viewVideo],
    [/^audio$/, viewAudios],
    [/^audio\/([^/?]+)(?:\?(.*))?$/, viewAudio],
  );
})();
