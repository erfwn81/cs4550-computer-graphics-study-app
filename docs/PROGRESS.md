# Study Hub progress manifest

Last updated: December 7, 2026. Status is one of: **Done** (built and tested), **Partial**, **Blocked** (needs an action from the owner), or **Not available** (the tool does not exist in this environment).

## Content

| Item | Status | Notes |
|---|---|---|
| Lecture pages, chapters 1–7 | Done | Objectives, prerequisites, explanations, math (KaTeX), definitions, worked examples, WebGL code, common mistakes, exam concepts, practice with solutions, takeaways, references. Validated by `tools/validate-content.js`. |
| Slide decks | Done | 7 main decks (275 slides), 7 review decks (71 slides), 21 explainer decks. Web viewer: fullscreen, keyboard navigation, thumbnails, bookmarks, progress, speaker notes. |
| PDF, PPTX and speaker notes | Done | 35 decks. Notes are in `media/notes/`. PDF/PPTX files are large, so they are served from the media repo (see Hosting). |
| Narrated videos | Done (rendered) | For each chapter: a full lecture, a quick review and 3 explainers (35 videos). Kokoro TTS voice (free, open source). No background music. Captions (`media/captions/*.vtt`), transcripts and chapter markers are included. |
| Audio lessons (podcast) | Done (rendered) | One two-voice episode per chapter. The player has speed control, resume, a transcript and a download link. |
| Graphics Lab | Done | 20 interactive WebGL 2 demos, from the Sierpinski gasket to bump mapping. |
| Wrong-answer study links | Done | Each missed question links to its lecture section, slide, video timestamp, lab demo and a short drill. Professor questions are not rewritten. |
| Answer-key audit | Done | `docs/ANSWER_KEY_AUDIT.md`. One fix: the Week 10 Q6 hint, which claimed a wrong pick the printout does not show. |
| Final Exam center | Done | Study guide, formula sheet, WebGL reference, true/false traps, strategy, drills. Course questions and generated questions are labeled separately. No topic is promised to appear on the exam. |
| Generated exams | Done | 2 generated midterms and 7 generated finals (A–G). |
| Dashboard, search, bookmarks, recently viewed, continue learning, dark mode, mobile layout | Done | Progress is stored only in the browser (localStorage). |

## Testing

- `node tools/validate-content.js` passes for all 7 chapters.
- The Playwright route sweep loaded 79 routes, including all 20 lab demos, with no console errors, on desktop and mobile.

## Hosting

| Item | Status | Notes |
|---|---|---|
| Site (main branch, GitHub Pages) | Done | https://erfwn81.github.io/cs4550-computer-graphics-study-app/ |
| Large media (MP4, MP3, PDF, PPTX, about 0.5 GB) | Blocked | These files are kept out of the site repo on purpose. They go in a separate public repo, `erfwn81/cs4550-study-hub-media`, served by GitHub Pages. This session cannot create repos, releases or Pages settings, so the owner has to create that repo. After that, run `tools/build-manifest.py` (see `docs/MAINTAINING.md`). Until then, the Videos and Audio pages say the media is not published yet. |

## Not available here

- **NotebookLM, Gemini, AI image generation:** no connector exists in this environment. The alternatives used are the Kokoro TTS videos and podcasts, SVG and WebGL visuals, and the Graphics Lab.
- **Paid APIs:** none were used. Everything was built with free tools.

## Branding

- No AI-assistant branding remains in the files or the UI. Commits on `dev` and later have no AI co-author trailers.
- Two older commits on `main` (`14af124`, `57ab883`) still carry co-author trailers in their messages. Removing them means rewriting history and force-pushing, which the owner has not approved. The safe option is to leave them as they are.
