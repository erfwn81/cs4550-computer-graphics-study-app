#!/usr/bin/env node
/* Validate lecture and slide data files.
   Usage: node tools/validate-content.js ch5   (checks js/data/lectures/ch5.js and js/data/slides/ch5.js)
   Checks: required fields, quiz answer indices, KaTeX parse of every $...$ / $$...$$, notes length, word counts.
   KaTeX for Node is looked up in KATEX_PATH or /home/user/tools/node_modules/katex. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
let katex = null;
try { katex = require(process.env.KATEX_PATH || '/home/user/tools/node_modules/katex'); } catch (e) { console.warn('KaTeX not found: math not checked'); }

const id = process.argv[2];
if (!id) { console.error('usage: validate-content.js <chapterId>'); process.exit(1); }
const root = path.resolve(__dirname, '..');
const ctx = { window: { LECTURES: [], SLIDES: {} } };
vm.createContext(ctx);
const errs = []; const warns = [];
const load = (f) => { const p = path.join(root, f); if (!fs.existsSync(p)) { errs.push('missing ' + f); return; } try { vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: f }); } catch (e) { errs.push(`${f}: ${e.message}`); } };
load(`js/data/lectures/${id}.js`);
load(`js/data/slides/${id}.js`);

const words = (s) => String(s || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
function checkMath(where, html) {
  if (!katex || !html) return;
  const s = String(html);
  const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g; let m;
  while ((m = re.exec(s))) {
    const tex = m[1] || m[2];
    try { katex.renderToString(tex, { displayMode: !!m[1], throwOnError: true }); } catch (e) { errs.push(`${where}: KaTeX error in "${tex.slice(0, 60)}": ${e.message.split('\n')[0]}`); }
  }
}
const TOPICS = ['intro', 'pipeline', 'webgl', 'shaders', 'primitives', 'interaction', 'geometry', 'transforms', 'viewing', 'projection', 'hsr', 'lighting', 'shading', 'buffers', 'texture', 'envmap', 'bump'];

const L = ctx.window.LECTURES.find((l) => l.id === id);
if (!L) errs.push('lecture not registered in window.LECTURES');
else {
  for (const k of ['title', 'num', 'weeks', 'topics', 'summary', 'objectives', 'prereqs', 'intro', 'sections', 'definitions', 'math', 'examples', 'code', 'mistakes', 'exam', 'practice', 'takeaways', 'refs']) if (L[k] == null) errs.push('lecture missing ' + k);
  (L.topics || []).forEach((t) => { if (!TOPICS.includes(t)) errs.push('unknown topic ' + t); });
  (L.sections || []).forEach((s, i) => { if (!s.id || !s.title || !s.html) errs.push(`section ${i} missing id/title/html`); if (s.topic && !TOPICS.includes(s.topic)) errs.push(`section ${s.id} unknown topic`); checkMath(`section ${s.id}`, s.html); });
  (L.math || []).forEach((m, i) => { checkMath(`math ${i}`, '$$' + m.tex + '$$'); checkMath(`math ${i} explain`, m.explain); });
  (L.examples || []).forEach((e, i) => { checkMath(`example ${i}`, [e.problem, ...(e.steps || []), e.answer].join(' ')); });
  (L.practice || []).forEach((q, i) => {
    if (!Array.isArray(q.opts) || q.opts.length < 2) errs.push(`practice ${i} opts`);
    if (!(Number.isInteger(q.a) && q.a >= 0 && q.a < (q.opts || []).length)) errs.push(`practice ${i} bad answer index`);
    if (!q.solution) errs.push(`practice ${i} missing solution`);
    if (q.topic && !TOPICS.includes(q.topic)) errs.push(`practice ${i} unknown topic`);
    checkMath(`practice ${i}`, [q.q, ...(q.opts || []), q.solution].join(' '));
  });
  ['intro'].forEach((k) => checkMath(k, L[k]));
  const lw = words(L.intro) + (L.sections || []).reduce((a, s) => a + words(s.html), 0);
  console.log(`lecture: ${L.sections.length} sections, ${lw} words of explanation, ${L.examples.length} examples, ${L.practice.length} practice questions`);
}

const D = ctx.window.SLIDES[id];
if (!D) errs.push('slides not registered in window.SLIDES[id]');
else {
  const deckCheck = (name, slides, minN, maxN) => {
    if (!Array.isArray(slides)) { errs.push(`${name}: no slides`); return 0; }
    if (slides.length < minN || slides.length > maxN) warns.push(`${name}: ${slides.length} slides (expected ${minN}-${maxN})`);
    let w = 0;
    slides.forEach((s, i) => {
      if (!s.title) errs.push(`${name} slide ${i + 1}: missing title`);
      const notes = Array.isArray(s.notes) ? s.notes : [s.notes];
      if (!notes.join('').trim()) errs.push(`${name} slide ${i + 1}: missing notes`);
      if (/[<>$\\]/.test(notes.join(' '))) errs.push(`${name} slide ${i + 1}: notes must be plain spoken English (no HTML, $, or backslashes)`);
      const steps = (String(s.body || '').match(/class="[^"]*\bstep\b/g) || []).length;
      if (Array.isArray(s.notes) && s.notes.length !== steps + 1) errs.push(`${name} slide ${i + 1}: notes array has ${s.notes.length} entries but slide has ${steps} .step elements (need steps+1)`);
      checkMath(`${name} slide ${i + 1}`, s.body);
      w += words(notes.join(' '));
    });
    return w;
  };
  const mw = deckCheck('main', D.slides, 20, 45);
  console.log(`main deck: ${D.slides.length} slides, ${mw} narration words (~${Math.round(mw / 150)} min)`);
  if (D.review) { const rw = deckCheck('review', D.review.slides, 6, 18); console.log(`review: ${D.review.slides.length} slides, ${rw} words (~${Math.round(rw / 150)} min)`); } else errs.push('missing review');
  (D.explainers || []).forEach((e) => { if (!e.id || !e.title) errs.push('explainer missing id/title'); if (e.topic && !TOPICS.includes(e.topic)) errs.push('explainer unknown topic'); const w = deckCheck('explainer ' + e.id, e.slides, 3, 14); console.log(`explainer ${e.id}: ${e.slides.length} slides, ~${Math.round(w / 150)} min`); });
  if (!D.audio || !Array.isArray(D.audio.script)) errs.push('missing audio.script');
  else {
    const aw = D.audio.script.reduce((a, t) => a + words(t.text), 0);
    D.audio.script.forEach((t, i) => { if (!['A', 'B'].includes(t.speaker)) errs.push(`audio line ${i}: speaker must be A or B`); if (/[<>$\\]/.test(t.text)) errs.push(`audio line ${i}: plain text only`); });
    console.log(`audio: ${D.audio.script.length} lines, ${aw} words (~${Math.round(aw / 150)} min)`);
  }
}
warns.forEach((w) => console.log('WARN', w));
errs.forEach((e) => console.log('ERROR', e));
console.log(errs.length ? `FAILED with ${errs.length} errors` : 'OK');
process.exit(errs.length ? 1 : 0);
