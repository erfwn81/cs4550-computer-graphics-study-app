# CS4550 Computer Graphics Study Hub

An offline, single-page study app built from the CS4550 course folder: slide-style notes, every weekly
quiz rebuilt with the correct answers and explanations, the real Exam 1 (Oct 8), Practice Exam 1
(midterm), Practice Exam 2 (final), nine generated practice exams (2 midterm, 7 final), a random-exam builder, mistake review,
flags, per-topic progress and dark mode.

## Run locally

No install or build step is needed.

- **Easiest:** double-click `index.html`. It opens in your browser and works from `file://`.
- **Local server (optional):**
  ```bash
  cd CS4550-Study-App
  python3 -m http.server 8000
  # open http://localhost:8000
  ```

Progress is saved in your browser's localStorage. To move it to another browser, use About → Export progress.

## Study Hub sections

| Route | What it is |
|---|---|
| `#/` | Dashboard: continue learning, coverage, weak/strong topics, recommendations, recently viewed (old home: `#/classic`) |
| `#/lectures`, `#/lectures/<id>[/<sectionId>]` | Lecture library and full lecture pages (`js/hub/lectures.js`) |
| `#/slides`, `#/slides/<deckId>[/<n>]` | Slide library and viewer; `deckId` = `ch5`, `ch5-review` or an explainer id, `n` is 1-based (`js/hub/viewer.js`) |
| `#/videos[/<id>?t=<sec>]`, `#/audio[/<id>]` | Video lectures and audio lessons listed in `media/manifest.js` (`js/hub/media.js`) |
| `#/lab[/<id>]` | Graphics Lab WebGL demos (`js/hub/lab.js`) |
| `#/final[/<tab>]` | Final Exam center from `js/data/final.js` (`js/hub/finalview.js`) |
| `#/practice`, `#/progress` | Practice hub and the full progress page with export/import (`js/hub/dashboard.js`) |
| `#/drill/<questionId>` | Up to 5 more questions on the same topic as a missed question (`js/hub/links.js`) |

Hub progress (lectures, slides, bookmarks, media positions, lab demos, recently viewed) is stored under the
localStorage key `cs4550-hub:v1`, separate from the quiz progress key `cs4550-study:v1`. Progress → Export
saves both in one file; Import accepts that file or an older quiz-only export. Lecture practice questions are
registered as question sets `lec-<chapterId>` so mistakes and topic progress include them.
Video captions (`.vtt`) and transcript files only load when the site is served over http(s); browsers block them for `file://`.

## Deploy to GitHub Pages

```bash
cd CS4550-Study-App
git init && git add . && git commit -m "CS4550 study app"
git branch -M main
git remote add origin https://github.com/<your-username>/cs4550-study.git
git push -u origin main
```
Then go to GitHub → repo **Settings → Pages → Build and deployment → Source: Deploy from a branch →
`main` / `(root)`**. The site appears at `https://<your-username>.github.io/cs4550-study/`.
`.nojekyll` is included so Pages serves the files as-is.

> Course materials and exam photos are copyrighted by the instructor/publisher. A **private** repo keeps
> the source private. On free GitHub plans, Pages sites are public even when the repo is private (private
> Pages needs a paid plan), so keep the site unlisted or only use it locally if that matters.

## Structure

```
CS4550-Study-App/
├── index.html            # shell + nav; loads scripts in order
├── css/styles.css        # light/dark theme, slides, quiz runner
├── js/
│   ├── helpers.js        # matrix/fraction HTML helpers used by the data files
│   ├── app.js            # router, quiz runner (practice/exam modes), notes viewer, builder, storage
│   └── data/
│       ├── quizzes.js    # Week 1–6, 8–11, 14 quizzes
│       ├── exams.js      # Exam 1 (Oct 8), Practice Exam 1, Practice Exam 2
│       ├── generated.js  # 4 generated exams (100 new questions)
│       ├── finals.js     # 5 more generated finals C–G (150 new questions)
│       └── notes.js      # 14 slide decks + cheat sheet
└── assets/img/           # figures extracted from the quiz/exam PDFs
```

## Question format

```js
{ topic: 'transforms', q: 'HTML question', imgs: ['assets/img/x.png'], code: 'optional code',
  opts: ['A', 'B', 'C'], a: 1, exp: 'explanation', pick: 0 /* your Canvas pick if it was wrong */,
  lowConfidence: true /* optional */ }
```
To add questions, append to any set in `js/data/*.js`. Ids are assigned by position, so add new
questions at the end of a set to keep saved progress lined up.
