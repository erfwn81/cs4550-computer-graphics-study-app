#!/usr/bin/env python3
"""Build downloadable slide documents for one chapter: PDF, PowerPoint (with speaker notes) and a notes file.

Usage:  python3 tools/build-docs.py ch5 [--work /tmp/docs]
Slides are rendered with tools/render-slides.js (light theme, final build state) and embedded as images,
so equations, code highlighting and diagrams look exactly like the website. The PowerPoint keeps the
narration as speaker notes. PDF/PPTX go to <work>/out (uploaded as release assets); the notes Markdown
goes to media/notes/ in the repo.
"""
import argparse, json, os, re, subprocess
from pptx import Presentation
from pptx.util import Emu
from reportlab.pdfgen import canvas as pdfcanvas

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(r.stderr[-3000:]); raise SystemExit('failed: ' + ' '.join(cmd[:3]))
    return r.stdout

def strip(h): return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', h or '')).strip()

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('ch'); ap.add_argument('--work', default='/tmp/docs'); a = ap.parse_args()
    ch = a.ch; png = os.path.join(a.work, ch); out = os.path.join(a.work, 'out'); notes_dir = os.path.join(ROOT, 'media', 'notes')
    for d in (png, out, notes_dir): os.makedirs(d, exist_ok=True)
    js = f"""const vm=require('vm'),fs=require('fs');const ctx={{window:{{SLIDES:{{}}}}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync('{ROOT}/js/data/slides/{ch}.js','utf8'),ctx);process.stdout.write(JSON.stringify(ctx.window.SLIDES['{ch}']));"""
    D = json.loads(run(['node', '-e', js]))
    if not os.path.exists(os.path.join(png, 'report.json')):
        run(['node', os.path.join(ROOT, 'tools/render-slides.js'), ch, '--theme', 'light', '--out', png])
    decks = [(ch, 'main', D['title'], D['slides'])]
    if D.get('review'): decks.append((f'{ch}-review', 'review', D['review']['title'], D['review']['slides']))
    decks += [(e['id'], e['id'], e['title'], e['slides']) for e in D.get('explainers', [])]
    made = []
    for deck_id, kind, title, slides in decks:
        imgs = []
        for i in range(len(slides)):
            p = os.path.join(png, f'{kind}-{i + 1:02d}.png'); j = p[:-4] + '.jpg'
            if not os.path.exists(j): run(['convert', p, '-quality', '86', j])
            imgs.append(j)
        notes = [' '.join(s['notes']) if isinstance(s.get('notes'), list) else (s.get('notes') or '') for s in slides]
        # PDF: one 16:9 page per slide
        pdf = os.path.join(out, f'{deck_id}-slides.pdf'); W, H = 960, 540
        c = pdfcanvas.Canvas(pdf, pagesize=(W, H)); c.setTitle(title); c.setAuthor('CS4550 Computer Graphics Study Hub')
        for im in imgs: c.drawImage(im, 0, 0, W, H); c.showPage()
        c.save()
        # PPTX: full-bleed slide image + speaker notes
        prs = Presentation(); prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)
        prs.core_properties.title = title; prs.core_properties.author = 'CS4550 Computer Graphics Study Hub'
        blank = prs.slide_layouts[6]
        for im, s, n in zip(imgs, slides, notes):
            sl = prs.slides.add_slide(blank)
            sl.shapes.add_picture(im, 0, 0, prs.slide_width, prs.slide_height)
            sl.notes_slide.notes_text_frame.text = f"{strip(s.get('title'))}\n\n{n}"
        pptx = os.path.join(out, f'{deck_id}-slides.pptx'); prs.save(pptx)
        # Notes / lecture transcript (Markdown, small: kept in the repo)
        md = os.path.join(notes_dir, f'{deck_id}.md')
        with open(md, 'w') as f:
            f.write(f'# {title}\n\nSpeaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.\n\n')
            for i, (s, n) in enumerate(zip(slides, notes), 1): f.write(f"## {i}. {strip(s.get('title'))}\n\n{n}\n\n")
        made.append({'deck': deck_id, 'pdf': os.path.basename(pdf), 'pdfSize': os.path.getsize(pdf), 'pptx': os.path.basename(pptx),
                     'pptxSize': os.path.getsize(pptx), 'notes': f'media/notes/{deck_id}.md'})
        print(deck_id, 'pdf', os.path.getsize(pdf) // 1024, 'KB; pptx', os.path.getsize(pptx) // 1024, 'KB', flush=True)
    os.makedirs(os.path.join(ROOT, 'media', 'meta'), exist_ok=True)
    json.dump(made, open(os.path.join(ROOT, 'media', 'meta', f'{ch}-docs.json'), 'w'), indent=1)

if __name__ == '__main__':
    main()
