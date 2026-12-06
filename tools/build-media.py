#!/usr/bin/env python3
"""Build narrated videos and podcast audio for one chapter.

Pipeline (all local, free tools):
  1. Export the chapter's slide data (js/data/slides/<ch>.js) to JSON with Node.
  2. Render every slide and every build step to 1920x1080 PNG (tools/render-slides.js, dark theme).
  3. Synthesize the narration sentence by sentence with Kokoro TTS (ONNX, runs on CPU).
  4. Assemble H.264/AAC MP4s with FFmpeg, plus WebVTT captions, chapter markers and transcripts.
  5. Synthesize the two-speaker podcast to MP3 with a timestamped JSON transcript.

Usage:  python3 tools/build-media.py ch5 [--work /tmp/media] [--only lecture,review,explainers,podcast]
Requires: node, Playwright + Chrome (for rendering), ffmpeg, pip packages kokoro-onnx soundfile numpy,
and the Kokoro model files (kokoro-v1.0.onnx, voices-v1.0.bin) in $KOKORO_DIR (default /home/user/tts).
Large outputs (mp4/mp3) go to <work>/<ch>/out and are uploaded as GitHub release assets, not committed.
Small outputs (captions, transcripts, posters, chapter metadata) are written into the repo under media/.
"""
import argparse, hashlib, json, os, re, subprocess, sys
import numpy as np
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 24000
VOICE_NARRATOR = 'af_heart'
VOICE_A, VOICE_B = 'am_michael', 'af_heart'   # podcast: A = teacher, B = student

# Spoken forms for acronyms/symbols that TTS tends to mispronounce.
SAY = [(r'\bGLSL\b', 'G L S L'), (r'\bNDC\b', 'N D C'), (r'\bRGB\b', 'R G B'), (r'\bRGBA\b', 'R G B A'), (r'\bCMY\b', 'C M Y'),
       (r'\bGPU\b', 'G P U'), (r'\bCPU\b', 'C P U'), (r'\bAPI\b', 'A P I'), (r'\bFBO\b', 'F B O'), (r'\bLCD\b', 'L C D'),
       (r'\bCRT\b', 'C R T'), (r'\bMV\.js\b', 'M V dot J S'), (r'\bWebGL\b', 'Web G L'), (r'\bOpenGL\b', 'Open G L'),
       (r'\bES\b', 'E S'), (r'\bvec([234])\b', r'vec \1'), (r'\bmat([34])\b', r'mat \1'), (r'\bgl\.', 'G L dot '),
       (r'\be\.g\.', 'for example'), (r'\bi\.e\.', 'that is'), (r'\bvs\.?\b', 'versus')]

def spoken(t):
    for a, b in SAY:
        t = re.sub(a, b, t)
    return t

def sentences(text):
    text = re.sub(r'\s+', ' ', text).strip()
    parts = re.split(r'(?<=[.!?])\s+(?=[A-Z0-9"(])', text)
    out = []
    for p in parts:  # keep chunks short for the TTS model
        while len(p) > 380:
            cut = p.rfind(', ', 0, 380)
            cut = cut if cut > 120 else 380
            out.append(p[:cut + 1].strip()); p = p[cut + 1:].strip()
        if p: out.append(p)
    return out

class TTS:
    def __init__(self, cache):
        from kokoro_onnx import Kokoro
        d = os.environ.get('KOKORO_DIR', '/home/user/tts')
        self.k = Kokoro(os.path.join(d, 'kokoro.onnx'), os.path.join(d, 'voices.bin'))
        self.cache = cache; os.makedirs(cache, exist_ok=True)
    def say(self, text, voice, speed=1.0):
        key = hashlib.sha1(f'{voice}|{speed}|{text}'.encode()).hexdigest()
        p = os.path.join(self.cache, key + '.wav')
        if os.path.exists(p):
            a, _ = sf.read(p, dtype='float32'); return a
        a, sr = self.k.create(spoken(text), voice=voice, speed=speed, lang='en-us')
        assert sr == SR
        a = a.astype('float32'); sf.write(p, a, SR); return a

def silence(sec): return np.zeros(int(SR * sec), dtype='float32')

def ts(t, vtt=True):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f'{int(h):02d}:{int(m):02d}:{s:06.3f}'

def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode: print(r.stdout[-2000:], r.stderr[-4000:]); raise SystemExit(f'failed: {cmd[:3]}')
    return r.stdout

def export_deck(ch, work):
    js = f"""const vm=require('vm'),fs=require('fs');const ctx={{window:{{SLIDES:{{}},LECTURES:[]}}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync('{ROOT}/js/data/slides/{ch}.js','utf8'),ctx);process.stdout.write(JSON.stringify(ctx.window.SLIDES['{ch}']));"""
    return json.loads(run(['node', '-e', js]))

def notes_of(s):
    n = s.get('notes', '')
    return n if isinstance(n, list) else [n]

def build_video(ch, kind, title, slides, png_dir, out_dir, tts, media_dir):
    vid = f'{ch}-lecture' if kind == 'main' else f'{ch}-review' if kind == 'review' else kind
    segs, audio, t = [], [], 0.0
    cues, chapters, transcript = [], [], []
    for i, s in enumerate(slides):
        notes = notes_of(s)
        base = os.path.join(png_dir, f'{kind}-{i + 1:02d}')
        has_steps = os.path.exists(base + '-s0.png')
        chapters.append({'t': round(t, 2), 'title': re.sub('<[^>]+>', '', s.get('title', '')), 'slide': i})
        transcript.append(f"[{ts(t)[3:8]}] {re.sub('<[^>]+>', '', s.get('title', ''))}")
        for r, text in enumerate(notes):
            img = f'{base}-s{r}.png' if has_steps else base + '.png'
            if not os.path.exists(img): img = base + '.png' if os.path.exists(base + '.png') else f'{base}-s{len(notes) - 1}.png'
            seg_audio = [silence(0.45 if r == 0 else 0.25)]
            st = t + len(seg_audio[0]) / SR
            for sen in sentences(text):
                a = tts.say(sen, VOICE_NARRATOR)
                cues.append((st, st + len(a) / SR, sen))
                seg_audio += [a, silence(0.18)]
                st += len(a) / SR + 0.18
            if not text.strip(): seg_audio.append(silence(1.5))
            seg = np.concatenate(seg_audio)
            dur = len(seg) / SR
            segs.append((img, dur)); audio.append(seg); t += dur
            if text.strip(): transcript.append(text.strip())
    audio = np.concatenate(audio + [silence(1.0)]); t += 1.0
    segs[-1] = (segs[-1][0], segs[-1][1] + 1.0)
    wav = os.path.join(out_dir, vid + '.wav'); sf.write(wav, audio, SR)
    lst = os.path.join(out_dir, vid + '.txt')
    with open(lst, 'w') as f:
        for img, d in segs: f.write(f"file '{img}'\nduration {d:.3f}\n")
        f.write(f"file '{segs[-1][0]}'\n")
    mp4 = os.path.join(out_dir, vid + '.mp4')
    run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-i', wav,
         '-vf', 'fps=12,scale=1920:1080:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-tune', 'stillimage', '-crf', '30',
         '-c:a', 'aac', '-b:a', '80k', '-ac', '1', '-movflags', '+faststart', '-metadata', f'title={title}',
         '-metadata', 'artist=CS4550 Computer Graphics Study Hub', '-shortest', mp4])
    os.remove(wav)
    # captions, transcript, poster, metadata (small files kept in the repo)
    with open(os.path.join(media_dir, 'captions', vid + '.vtt'), 'w') as f:
        f.write('WEBVTT\n\n')
        for k, (a, b, txt) in enumerate(cues, 1): f.write(f'{k}\n{ts(a)} --> {ts(b)}\n{txt}\n\n')
    with open(os.path.join(media_dir, 'transcripts', vid + '.txt'), 'w') as f: f.write(title + '\n\n' + '\n\n'.join(transcript) + '\n')
    first = os.path.join(png_dir, f'{kind}-01.png')
    if not os.path.exists(first): first = os.path.join(png_dir, f'{kind}-01-s0.png')
    run(['convert', first, '-resize', '960x540', '-quality', '78', os.path.join(media_dir, 'posters', vid + '.jpg')])
    return {'id': vid, 'chapter': ch, 'kind': 'lecture' if kind == 'main' else 'review' if kind == 'review' else 'explainer',
            'title': title, 'file': os.path.basename(mp4), 'duration': round(t, 1), 'size': os.path.getsize(mp4),
            'poster': f'media/posters/{vid}.jpg', 'vtt': f'media/captions/{vid}.vtt', 'transcript': f'media/transcripts/{vid}.txt', 'chapters': chapters}

def build_podcast(ch, D, out_dir, tts, media_dir):
    aid = f'{ch}-podcast'; parts, lines, t = [silence(0.4)], [], 0.4
    for line in D['audio']['script']:
        voice = VOICE_A if line['speaker'] == 'A' else VOICE_B
        st = t; seg = []
        for sen in sentences(line['text']):
            seg += [tts.say(sen, voice), silence(0.15)]
        seg.append(silence(0.35)); a = np.concatenate(seg); parts.append(a); t += len(a) / SR
        lines.append({'t': round(st, 2), 'speaker': 'Teacher' if line['speaker'] == 'A' else 'Student', 'text': line['text']})
    wav = os.path.join(out_dir, aid + '.wav'); sf.write(wav, np.concatenate(parts), SR)
    mp3 = os.path.join(out_dir, aid + '.mp3')
    run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '64k', '-ac', '1',
         '-metadata', f"title={D['audio'].get('title', aid)}", '-metadata', 'artist=CS4550 Computer Graphics Study Hub', mp3])
    os.remove(wav)
    with open(os.path.join(media_dir, 'transcripts', aid + '.json'), 'w') as f: json.dump(lines, f, indent=0)
    return {'id': aid, 'chapter': ch, 'title': D['audio'].get('title', aid), 'file': os.path.basename(mp3), 'duration': round(t, 1),
            'size': os.path.getsize(mp3), 'transcript': f'media/transcripts/{aid}.json'}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('ch'); ap.add_argument('--work', default='/tmp/media')
    ap.add_argument('--only', default='lecture,review,explainers,podcast'); a = ap.parse_args()
    only = set(a.only.split(',')); ch = a.ch
    work = os.path.join(a.work, ch); png = os.path.join(work, 'png'); out = os.path.join(work, 'out')
    media = os.path.join(ROOT, 'media')
    for d in (png, out, *(os.path.join(media, x) for x in ('captions', 'transcripts', 'posters', 'meta'))): os.makedirs(d, exist_ok=True)
    D = export_deck(ch, work)
    if only - {'podcast'} and not os.path.exists(os.path.join(png, 'report.json')):
        run(['node', os.path.join(ROOT, 'tools/render-slides.js'), ch, '--theme', 'dark', '--steps', '--out', png])
    tts = TTS(os.path.join(a.work, 'tts-cache'))
    meta_path = os.path.join(media, 'meta', ch + '.json')
    meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {'videos': [], 'audio': []}
    def put(lst, item): lst[:] = [x for x in lst if x['id'] != item['id']] + [item]
    if 'lecture' in only: put(meta['videos'], build_video(ch, 'main', D['title'], D['slides'], png, out, tts, media)); print(ch, 'lecture done', flush=True)
    if 'review' in only and D.get('review'): put(meta['videos'], build_video(ch, 'review', D['review']['title'], D['review']['slides'], png, out, tts, media)); print(ch, 'review done', flush=True)
    if 'explainers' in only:
        for e in D.get('explainers', []):
            put(meta['videos'], build_video(ch, e['id'], e['title'], e['slides'], png, out, tts, media)); print(ch, e['id'], 'done', flush=True)
    if 'podcast' in only and D.get('audio'): put(meta['audio'], build_podcast(ch, D, out, tts, media)); print(ch, 'podcast done', flush=True)
    json.dump(meta, open(meta_path, 'w'), indent=1)

if __name__ == '__main__':
    main()
