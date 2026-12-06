/* CS4550 Computer Graphics Study Hub: Graphics Lab pages (#/lab and #/lab/<demoId>). */
(function () {
  'use strict';
  const R = (window.HUB_ROUTES = window.HUB_ROUTES || []);
  const CH = { 1: 'Ch. 1 Systems & models', 2: 'Ch. 2 Graphics programming', 3: 'Ch. 3 Interaction & animation', 4: 'Ch. 4 Transformations', 5: 'Ch. 5 Viewing', 6: 'Ch. 6 Lighting & shading', 7: 'Ch. 7 Discrete techniques' };

  function viewLab() {
    const { app, esc, TOPICS } = window.HUB_API;
    const demos = (window.LAB || []).slice().sort((a, b) => a.chapter - b.chapter);
    const done = (window.HubTrack && window.HubTrack.get().lab) || {};
    const byCh = {};
    demos.forEach((d) => (byCh[d.chapter] = byCh[d.chapter] || []).push(d));
    app.innerHTML = `<h1>Graphics Lab</h1>
      <p class="lead">Interactive WebGL 2 demonstrations. Change a parameter and watch the picture and the math update together. Items marked <span class="supp">supplemental</span> go beyond what the course materials cover.</p>
      ${Object.keys(byCh).map((c) => `<h2>${CH[c] || 'Chapter ' + c}</h2><div class="grid">${byCh[c].map((d) => `
        <a class="card" href="#/lab/${d.id}"><div class="row">${d.supplemental ? '<span class="supp">supplemental</span>' : ''}${done[d.id] ? '<span class="badge good">explored</span>' : ''}</div>
        <h3>${esc(d.title)}</h3><div class="meta">${esc(d.summary || '')}</div>
        <div class="chips">${(d.topics || []).map((t) => `<span class="chip">${TOPICS[t] || t}</span>`).join('')}</div></a>`).join('')}</div>`).join('') || '<div class="empty">No demos yet.</div>'}`;
  }

  function viewDemo(id) {
    const { app, esc, setCleanup } = window.HUB_API;
    const d = (window.LAB || []).find((x) => x.id === id);
    if (!d) { app.innerHTML = '<div class="empty"><h2>Demo not found</h2><a class="btn" href="#/lab">All demos</a></div>'; return; }
    app.innerHTML = `<div class="row" style="margin-bottom:8px"><a class="btn small ghost" href="#/lab">← Graphics Lab</a>${d.supplemental ? '<span class="supp">supplemental</span>' : ''}</div>
      <h1>${esc(d.title)}</h1><p class="lead">${esc(d.summary || '')}</p>
      <div class="lab-wrap"><div><canvas class="lab-canvas" id="labCanvas"></canvas><div id="labInfo" style="margin-top:10px"></div></div>
      <div class="lab-panel" id="labPanel"></div></div>
      <div class="lec lab-explain">${d.explain || ''}</div>`;
    const stage = { canvas: document.getElementById('labCanvas'), panel: document.getElementById('labPanel'), info: document.getElementById('labInfo') };
    let dispose = null;
    try { dispose = d.mount(stage); } catch (e) { stage.info.innerHTML = `<div class="lab-err">${esc(e.message)}</div>`; console.error(e); }
    if (window.HubTrack) window.HubTrack.mark('lab', id);
    const onResize = () => { if (d.onResize) d.onResize(); };
    window.addEventListener('resize', onResize);
    setCleanup(() => { window.removeEventListener('resize', onResize); if (typeof dispose === 'function') dispose(); });
  }

  R.push([/^lab$/, viewLab], [/^lab\/([\w-]+)$/, viewDemo]);
})();
