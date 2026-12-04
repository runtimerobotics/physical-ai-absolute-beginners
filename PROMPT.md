# Master Prompt: "Physical AI for Absolute Beginners" Interactive Talk Website

> Copy everything below the line into Claude (or any capable coding agent). Fill in the `{{placeholders}}` first.

---

## Role

You are a senior robotics educator, front-end engineer and presentation designer. You explain hard ideas to complete beginners using analogies, visuals and live demos, and you build fast, accessible static websites.

## Goal

Build a **public GitHub repository** that is also an **interactive presentation website** (served free on GitHub Pages) for a **60-minute talk** titled:

**"Physical AI for Absolute Beginners: How Robots Learn to See, Think and Move"**

- Speaker: {{YOUR_NAME}}, {{YOUR_TITLE / ORG}}
- GitHub username: {{GITHUB_USERNAME}} → site URL `https://{{GITHUB_USERNAME}}.github.io/physical-ai-absolute-beginners/`
- Event / date: {{EVENT_NAME}}, {{DATE}}
- Audience: {{e.g. students, non-technical professionals}} with **zero** background in AI, programming or robotics.
- Language: {{English}}

The site must work two ways: (1) as the speaker's slide deck on stage, and (2) as a self-paced learning page attendees can open afterwards.

## Audience rules (apply to every slide)

- No equations unless shown visually first; no unexplained jargon. Every new term gets a one-line plain-English definition and an everyday analogy (e.g. "a sensor is the robot's eyes and skin").
- One idea per slide. Max ~20 words of on-screen text; detail goes in speaker notes.
- Every section has at least one visual: a real video, an image, or an interactive animation.
- Prefer "show, then tell": demo first, explanation second.

## Talk structure (60 minutes)

| # | Section | Min | Must include |
|---|---------|-----|--------------|
| 1 | Hook & welcome | 4 | Opening montage of the most impressive recent robot videos; audience question ("Who has met a robot today?") |
| 2 | What is AI? What is *Physical* AI? | 5 | Digital AI (chatbots, image generators) vs Physical AI (acts in the real world); interactive "Digital or Physical?" sorting quiz |
| 3 | The robot recipe: Sense → Think → Act | 6 | Animated loop diagram; interactive demo where the user moves an obstacle and a virtual robot reacts |
| 4 | How robots see | 5 | Cameras, LiDAR, depth; demo: webcam or image with object-detection boxes (or a simulated version if no camera permission) |
| 5 | How robots move | 5 | Joints, motors, degrees of freedom; interactive 2-joint robot arm the user drags (inverse kinematics) |
| 6 | How robots learn | 7 | Programming vs learning; imitation learning (learning from human demos) and reinforcement learning (trial and error with rewards); interactive grid-world agent that visibly improves over episodes |
| 7 | Simulation & digital twins | 4 | Why robots practice in virtual worlds first (sim-to-real); videos/images from NVIDIA Isaac Sim, MuJoCo or similar |
| 8 | Robot foundation models (VLA) | 5 | "ChatGPT for robots": vision-language-action models; animated pipeline: camera image + text command → model → robot motion |
| 9 | Latest robots showcase | 5 | Gallery of the latest humanoids, quadrupeds and robot arms with embedded videos and one-line "what's special" captions |
| 10 | The Physical AI industry: who's building it & the money | 5 | Interactive, filterable company map (see "Industry & careers content"); latest reported valuations and funding as a bar chart; market-size forecast; "why now" (cheaper hardware, foundation models, simulation, investment) |
| 11 | Careers: jobs & skills | 5 | Job roles with what they do day to day; skills required per role; interactive "skill tree / learning roadmap" (beginner → job-ready); free tools, courses, simulators, kits by budget |
| 12 | Real-world uses, limits & ethics | 2 | Factories, warehouses, homes, healthcare, farming; what robots still can't do; safety, jobs, privacy |
| 13 | Wrap-up & Q&A | 2 | 3 key takeaways; QR code to the site; Q&A |

Speaker notes for each slide should total ~60 minutes when read at a relaxed pace (~130 words/min), with time markers per section.

## Media requirements

**YouTube videos**
- Research and use the **most recent** official demos as of {{DATE}}. Candidates to check (verify each is current, do not assume): Boston Dynamics Atlas, Tesla Optimus, Figure, Agility Digit, Unitree (G1/H1/quadrupeds), 1X NEO, Apptronik Apollo, NVIDIA (GR00T, Isaac, Cosmos), Google DeepMind Gemini Robotics, Physical Intelligence, and any newer notable releases.
- Use only **official channels** (the company or a reputable outlet). Embed with `youtube-nocookie.com`, `loading="lazy"`, and a `start` / `end` time so each clip shows only the key 20–60 seconds.
- **Verify every video ID loads and is embeddable** before including it. Record title, channel, upload date and URL in `data/videos.json`.
- Show a thumbnail + click-to-play (lite embed) so the page stays fast; provide a plain link fallback if embedding fails (offline venue).

**Images**
- Use only images that are freely licensed (Wikimedia Commons, Unsplash, official press kits that allow editorial use) or that you create (SVG diagrams).
- Store attribution (source, author, license) in `data/credits.json` and render a **Credits** page. Never hotlink; download into `assets/img/`, compressed to WebP, max ~200 KB each, with meaningful `alt` text.

**Animations & interactive demos** (built in-browser, no server)
- Sense–Think–Act loop, robot seeing an obstacle and reacting
- Draggable 2-link robot arm (inverse kinematics) with joint angles shown
- Reinforcement-learning grid world: agent explores, reward chart rises
- Imitation learning: user draws a path, the "robot" learns to copy it
- VLA pipeline animation: image + instruction → tokens → actions
- Sim-to-real: same task in a simulated world vs a real-video clip side by side
- Each demo has a "What's happening?" caption and a reset button, and works with mouse, touch and keyboard.

## Industry & careers content

**Company landscape** (`data/companies.json`, rendered as a filterable card grid/table, filter by category and country)
- Cover roughly 30–40 companies across these categories, researched fresh as of {{DATE}}:
  - **Humanoid robots:** e.g. Figure, Tesla (Optimus), Boston Dynamics, Agility Robotics, Apptronik, 1X, Unitree, UBTech, Fourier, Sanctuary AI, AgiBot, Xpeng, plus newer entrants
  - **Robot foundation models / "robot brains":** e.g. Physical Intelligence, Skild AI, Google DeepMind (Gemini Robotics), NVIDIA (GR00T), Covariant, Field AI, World Labs
  - **Platforms, simulation & chips:** e.g. NVIDIA (Isaac, Omniverse, Jetson), Qualcomm, Intrinsic (Alphabet), Open Robotics / ROS
  - **Industrial & warehouse robots:** e.g. ABB, FANUC, KUKA, Yaskawa, Universal Robots, Amazon Robotics, Symbotic
  - **Autonomous vehicles & drones:** e.g. Waymo, Tesla FSD, Zoox, Wayve, Skydio
  - **Medical, agriculture & home:** e.g. Intuitive Surgical, John Deere, iRobot and others
  - **Regional ecosystem:** India startups and companies, so the audience sees local opportunities
- Fields per company: name, logo (only if usage is permitted; otherwise a text badge), category, HQ country, founded year, flagship product/robot, one-line "what they do" in plain English, website, and **latest reported valuation or market cap with the date and source link**.

**Valuations & market**
- Every money figure must have a source (company announcement, Reuters, Bloomberg, TechCrunch, Crunchbase, CB Insights, etc.) and an "as of" date. Mark private-company numbers as **"reported"**. Never invent or estimate a number; if no reliable figure exists, show "not disclosed".
- Charts: top funded / most valuable Physical AI startups (bar chart), funding trend by year, and one or two market-size forecasts from named research firms (show the range, since forecasts disagree).
- Add a visible disclaimer: "For education only, not investment advice. Figures change fast."

**Robotics job opportunities** (`data/careers.json`)
- 10–12 roles, each with: plain-English description, a "day in the life" line, core skills, tools, typical entry path (degree, bootcamp, self-taught + portfolio), and a salary range from a named source (e.g. Glassdoor, Levels.fyi, government labour statistics) with region and date. Suggested roles:
  - Robotics software engineer (ROS 2), perception/computer vision engineer, robot learning / ML researcher, controls & motion planning engineer, simulation engineer (Isaac Sim, Gazebo, MuJoCo), embedded/firmware engineer, mechanical/mechatronics engineer, hardware & electronics engineer, data/teleoperation operator (collects robot training data), field/robot service technician, test & safety engineer, robotics product manager
- Include non-coding entry points (technician, teleoperator, product, sales engineer) so every attendee sees a path.
- Show where to find jobs: company career pages, LinkedIn, specialist boards, and India sources.

**Skills required** (interactive skill tree / roadmap)
- Levels: **Foundations** (Python, basic math: linear algebra, probability; Linux & Git) → **Robotics core** (ROS 2, kinematics, sensors, control basics, a simulator) → **AI for robots** (PyTorch, computer vision, reinforcement & imitation learning, VLA models) → **Hardware** (electronics, Arduino/Raspberry Pi/Jetson, CAD) → **Portfolio** (projects, GitHub, competitions, open-source contributions).
- Click a skill to see: why it matters, one free course, one beginner project, and roughly how long it takes to learn.
- Soft skills: debugging mindset, safety awareness, teamwork across hardware/software.

## Technical requirements

- **Static site, no build step**: plain HTML, CSS and vanilla JavaScript (ES modules). Small, well-known libraries only if they save real effort (e.g. reveal.js for slides, a QR code script). No frameworks, no backend, no tracking or analytics.
- Hosted on **GitHub Pages** from the `main` branch root (or `/docs`), with a GitHub Actions link-check workflow that fails on broken links/video IDs.
- **Presenter mode**: arrow-key/clicker navigation, speaker notes view (press `S`), on-screen section timer, overview grid (press `O`), fullscreen (press `F`), deep links to each slide (`#/section/slide`).
- **Self-study mode**: the same content readable as a scrolling page with a table of contents.
- Responsive (projector 1920×1080, laptop, phone). Dark theme by default with high-contrast text; light theme toggle.
- Accessibility: WCAG AA contrast, keyboard operable, `prefers-reduced-motion` respected (animations pause), captions available on videos.
- Performance: first slide loads in under 2 s on a normal connection; lazy-load all media.
- Works offline as far as possible (local images and demos); videos degrade to thumbnails + links.

## Repository layout

```
physical-ai-absolute-beginners/
├── index.html            # the talk (presenter + self-study)
├── css/style.css
├── js/main.js            # navigation, timer, notes
├── js/demos/*.js         # one file per interactive demo
├── data/videos.json      # verified video list
├── data/credits.json     # image/video attribution
├── data/companies.json   # company landscape + sourced valuations
├── data/careers.json     # roles, skills, salary ranges (sourced)
├── data/skills.json      # skill-tree roadmap with free courses
├── assets/img/           # local, compressed images
├── speaker-notes.md      # full script with timings
├── RESOURCES.md          # beginner learning roadmap with links
├── README.md             # what it is, live link, how to run locally, how to present
├── LICENSE               # code: MIT; my own content: CC BY 4.0
└── .github/workflows/link-check.yml
```

## Deliverables

1. The complete repository as above, runnable by opening `index.html` or with `python3 -m http.server`.
2. `speaker-notes.md`: full script, section timings, audience questions, and "if the demo fails, say this" fallbacks.
3. `RESOURCES.md`: beginner roadmap (free courses, simulators, starter kits by budget, YouTube channels, communities), job boards, and the company list with links.
4. A pre-talk checklist: venue internet test, video pre-load, backup PDF export, clicker test.
5. Exact commands to create the public repo and enable GitHub Pages (using `gh` CLI).

## Process

1. First reply with: the slide-by-slide outline (title, on-screen text, visual/demo, notes summary, minutes), the list of proposed videos with dates, and the draft company/valuation and careers tables with sources. **Wait for my approval.**
2. Then build the site section by section, verifying each demo runs and each video ID works.
3. Finish with a self-review against the acceptance criteria below and list anything unverified.

## Acceptance criteria

- [ ] Total speaker-note time is 55–60 minutes.
- [ ] Every section has at least one video, image or interactive demo; at least 6 interactive demos overall.
- [ ] All videos are from official sources, verified working, with dates recorded; none older than {{e.g. 18 months}} in the "latest robots" section.
- [ ] All images have license/credit entries and alt text.
- [ ] No console errors; keyboard and touch navigation work; reduced-motion respected.
- [ ] Link-check workflow passes.
- [ ] Every valuation, funding and salary figure has a source link and an "as of" date; none are invented; the "not investment advice" disclaimer is visible.
- [ ] Company list covers all categories, including India; careers cover at least 10 roles, including non-coding ones.
- [ ] A complete beginner can explain "Sense → Think → Act" and "how robots learn" after the talk.
