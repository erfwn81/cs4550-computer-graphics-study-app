# Maintaining the CS4550 Computer Graphics Study Hub

The site is a static app with no build step. It works when you open `index.html` directly and when it is served by GitHub Pages.

## Layout

| Path | What it is |
|---|---|
| `index.html` | Loads every script in order. Hub modules load before `js/app.js`. |
| `js/app.js` | Original app: quizzes, exams, runner, notes, search, progress. Exposes `window.HUB_API` and accepts `window.HUB_ROUTES`. |
| `js/data/quizzes.js`, `exams.js` | Questions from the real course assessments. Edit them only with evidence, and record every change in `docs/ANSWER_KEY_AUDIT.md`. |
| `js/data/generated.js`, `finals.js`, `final.js` | Generated practice exams and drills, plus the Final Exam center data (`window.FINAL`). |
| `js/data/lectures/chN.js`, `js/data/slides/chN.js` | Lecture pages and slide decks, one pair per chapter. The format is in `docs/CONTENT_SPEC.md`. |
| `js/hub/*.js` | Hub sections: dashboard, lectures, slide viewer, video/audio, Final Exam center, lab pages, search, progress tracking (`HubTrack`) and wrong-answer links (`HubLinks`). |
| `js/lab/core.js`, `js/lab/demos/*.js` | Graphics Lab toolkit (WebGL 2, column-major matrices) and the 20 demos. |
| `media/manifest.js` | List of rendered videos, audio and downloads. Generated; do not edit by hand. |
| `media/captions`, `media/transcripts`, `media/notes`, `media/posters`, `media/meta` | Small media files that stay in this repo. |
| `vendor/` | KaTeX and highlight.js, with their licenses. |
| `tools/` | Validation, rendering and media build scripts. |

Progress is stored in the browser's localStorage under two keys: `cs4550-study:v1` for quizzes and `cs4550-hub:v1` for the hub. Nothing is sent to a server.

## Editing content

1. Edit `js/data/lectures/chN.js` or `js/data/slides/chN.js`.
2. Run `node tools/validate-content.js chN`. It must print OK.
3. Run `node tools/render-slides.js chN --out /tmp/slides/chN` and fix any OVERFLOW lines it prints.

## Rebuilding media

Large files (MP4, MP3, PDF, PPTX) are not committed here. They are published to the media repo, which is served by GitHub Pages. Rebuild them with these commands:

```bash
pip install kokoro-onnx soundfile numpy python-pptx reportlab
# Kokoro model files (free, Apache-2.0) in /home/user/tts or $KOKORO_DIR:
#   https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0  (kokoro-v1.0.onnx, voices-v1.0.bin)
python3 tools/build-media.py ch5        # videos + captions + podcast for one chapter (~15-25 min of CPU time)
python3 tools/build-docs.py ch5         # PDF + PPTX + speaker notes
python3 tools/build-manifest.py --base https://erfwn81.github.io/cs4550-study-hub-media/
```

The build writes MP4/MP3 files to `/tmp/media/chN/out` and PDF/PPTX files to `/tmp/docs/out`. Copy them to the media repo:

* videos go in `video/`
* audio goes in `audio/`
* slide documents go in `slides/`

Then push the media repo and commit `media/` in this repo.

## Deploying

Work on the `dev` branch and test it locally. When it is ready, merge `dev` into `main` (fast-forward) and push. GitHub Pages publishes `main` within a minute or two.
