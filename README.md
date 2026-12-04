# Physical AI for Absolute Beginners

By **Lentin Joseph**, Co-Founder of RUNTIME Robotics and author of 11 books on ROS & Robotics.

A 60-minute interactive talk on how robots learn to **see, think and move**. It's a website that works as your slide deck on stage and as a self-study page afterwards.

**Live site:** https://runtimerobotics.github.io/physical-ai-absolute-beginners/

- A 60-minute talk: **47 live slides** in 12 chapters, plus 40 **extra** slides (deeper theory, technology, more videos and demos) that are hidden while presenting and always shown in read mode ([speaker-notes.md](speaker-notes.md))
- 34 robot videos, each checked to be embeddable — including the full LeRobot loop on video (record a dataset → train → test) from Hugging Face and Seeed Studio ([data/videos.json](data/videos.json))
- Traditional robotics vs Physical AI: a side-by-side comparison, the same task coded both ways, and a "move the cup" demo
- Optional beginner theory: how AI learns, four types of learning, how a neural network sees, rewards and generalisation, tokens and transformers, pre-training vs fine-tuning, and a glossary of key terms
- Optional technology deep-dives: the Physical AI stack, edge vs cloud compute, where training data comes from, parallel simulation training, world models, diffusion policies, and safety technology
- Robot foundation models chapter: LLM → VLM → VLA, inside a VLA, NVIDIA Isaac GR00T, VLAs you can name (RT-2, OpenVLA, π0/π0.5/π*0.6, GR00T, Figure Helix, Gemini Robotics, SmolVLA), the LeRobot project and workflow, robot arms to start with (SO-101, Seeed reBot Arm B601-DM, Trossen WidowX), and where ROS 2 fits
- 11 interactive demos: Digital-or-Physical quiz, traditional robot vs Physical AI ("move the cup"), how a network learns, Sense→Think→Act, object detection, imitation learning, reinforcement learning, sim-to-real, VLA (vision-language-action), diffusion policy, plus the company map, charts, career cards and skill tree
- Interactive pages for the industry, jobs and skills:
  - map of 44 companies, 13 of them Indian, each with its source
  - valuation and funding charts
  - 12 career cards
  - a skill tree linked to free courses

No build step, no framework, no tracking. It's plain HTML, CSS and JavaScript.

## Run it locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. Opening `index.html` straight from disk won't work, because the browser blocks `fetch()` of the data files.

## Presenting

| Key | Action |
|-----|--------|
| Space / → / PageDown (clicker) | Reveal the next teaching step, then advance |
| ← / PageUp | Hide the previous step, then go back |
| **G** | Choose a slide from the list (or use the picker in the top bar) |
| **O** | Slide overview |
| **N** | Show or hide speaker notes (also the "Notes" button in the top bar). In read mode it hides the notes under every slide for a clean handout |
| **S** | Presenter window: notes, live previews of the current and next slide, timer that turns red when you're behind |
| **R** | Restart the demo on this slide |
| **K** | Pause or resume animations |
| **F** | Fullscreen |
| **P** | Print or save as PDF (all steps shown) |
| **B** / **L** / **T** | Black screen / laser pointer / on-screen timer |
| **X** | Show or hide the extra slides (hidden by default, so → / ← walk the 60-minute talk; also the "Extras" chip in the top bar) |
| **V** | Read as one scrolling page with notes (phones open this way) |
| **?** | Shortcut help |

The layout and keys follow the [ROS 2 workshop slides](https://runtimerobotics.github.io/ros2_workshop_slides/): top bar with chapter and slide picker, eyebrow headers, numbered chapter dividers, and dimmed teaching steps with a step counter. Slides sit on a 16:9 stage that scales to any screen.

Each slide has its own link, for example `#s5-5` for the reinforcement learning demo, or `#12` for slide 12. Add `?read` to the URL to open in read mode.

## Pre-talk checklist

- [ ] Test the venue internet and open the site on the venue computer.
- [ ] In `data/videos.json`, set `start`/`end` seconds for each clip so each plays 20–60 s.
- [ ] Find the Optimus timestamp in the Tesla shareholder-meeting video (`HuN0vGI3xok`), or swap in another clip.
- [ ] Click through every video once on the venue network so it's cached.
- [ ] Backup: print to PDF in read mode (Ctrl+P). Demos won't work in the PDF, but the slides will.
- [ ] Test the clicker (it sends PageUp/PageDown).
- [ ] Open the presenter window (S) on your laptop screen and the main window on the projector.
- [ ] Check the top bar says "Extras: hidden" (the default) so the live talk is the 47-slide, 60-minute version.
- [ ] Re-check the valuations in `data/companies.json` the week of the talk.

## Publish to GitHub Pages

```bash
git init && git add . && git commit -m "Physical AI for Absolute Beginners talk"
gh repo create physical-ai-absolute-beginners --public --source . --push
gh api -X POST repos/runtimerobotics/physical-ai-absolute-beginners/pages -f "source[branch]=main" -f "source[path]=/"
```

Make the QR code (optional; until you do, the slides show the URL as text):

```bash
npx qrcode -t svg -o assets/qr.svg "https://runtimerobotics.github.io/physical-ai-absolute-beginners/"
```

## Editing

- **Slides and notes:** `index.html`. Each slide is a `<section class="slide">` with an `<aside class="notes">`. After editing the notes, run `python3 tools/notes.py` to regenerate `speaker-notes.md`. Mark a slide optional with `class="slide optional"`.
- **Videos:** add an `id` to `data/videos.json`, then put `<figure class="yt" data-v="ID"></figure>` on a slide.
- **Data:** `data/companies.json`, `market.json`, `careers.json` and `skills.json`. Every figure has a source and a date.
- **Demos:** `js/demos/<name>.js` default-exports `init(el)`. Mount one with `<div class="demo" data-demo="name"></div>`.
- **Tests:** `node tests/demos.test.mjs` checks the demo maths (sim-to-real, Q-learning, imitation, perceptron, traditional vs AI pick, diffusion).

## Licence

Code: MIT. Text, diagrams and demos: CC BY 4.0. three.js (MIT, `vendor/three/`) powers the 3D arm on the cover; it is bundled so the cover works offline. Videos are embedded from YouTube and belong to their owners. See the credits slide (`#s12-4`).
