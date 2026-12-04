# Physical AI for Absolute Beginners: Slide-by-Slide Outline

> Original plan. The built deck adds chapter dividers and five technical slides (Inside a VLA, VLAs you can name, LeRobot, Where ROS 2 fits, Your Physical AI toolbox) — 69 slides in total. Current order and notes: [speaker-notes.md](speaker-notes.md).

60 minutes · 13 sections · 53 slides · 8 interactive demos · videos in [data/videos.json](data/videos.json)
Data: [companies](data/companies.json) · [market](data/market.json) · [careers](data/careers.json)

Legend: 🎬 video · 🕹️ interactive demo · 🖼️ image/diagram · ❓ audience question · ⏱ running time at end of section

---

## 1. Hook & welcome (4 min) ⏱ 4:00

| # | On screen | Visual | Speaker notes |
|---|-----------|--------|---------------|
| 1.1 | **Robots just got real** | 🎬 60 s montage: Figure 03 at F1 Las Vegas · Unitree H2-X kung fu · Atlas on a Roll · Digit 5 | Let it play, no talking. |
| 1.2 | "None of this was possible 3 years ago." | 🖼️ freeze-frame grid of the 4 robots | ❓ "Who has seen a robot in real life this week?" (hands up — then: "Your washing machine counts.") |
| 1.3 | Title + your name + QR to site | 🖼️ QR code | "Everything today is on this site. You can replay every demo later." |
| 1.4 | Today's journey | 🖼️ 6-step roadmap: What → How it works → How it learns → Who's building → Jobs → Your first step | Promise: no math, no code needed. |

## 2. What is AI? What is *Physical* AI? (5 min) ⏱ 9:00

| # | On screen | Visual | Notes |
|---|-----------|--------|-------|
| 2.1 | AI = software that learns patterns from examples | 🖼️ ChatGPT / photo-app icons | Analogy: a child learning "dog" from many dogs. |
| 2.2 | **Digital AI** thinks. **Physical AI** thinks *and acts* | 🖼️ split screen: chatbot ↔ robot arm | Physical AI = AI with a body: sensors + motors. |
| 2.3 | Physical AI is already on the road | 🎬 Waymo driverless ride (30 s) | A car is a robot on wheels. |
| 2.4 | **Quiz: Digital or Physical?** | 🕹️ drag 8 cards (Siri, robot vacuum, Netflix recommendations, drone, Google Translate, Waymo, ChatGPT, surgical robot) into two bins | Audience shouts answers; reveal. |

## 3. The robot recipe: Sense → Think → Act (6 min) ⏱ 15:00

| # | On screen | Visual | Notes |
|---|-----------|--------|-------|
| 3.1 | Every robot does 3 things, over and over | 🖼️ animated loop: eyes → brain → muscles | Analogy: you catching a ball. |
| 3.2 | Sense = eyes, ears, skin | 🖼️ icons: camera, LiDAR, touch, IMU (balance) | IMU = robot's inner ear. |
| 3.3 | Think = decide what to do | 🖼️ brain icon with "if/then" vs "learned" | |
| 3.4 | Act = motors move the body | 🖼️ motor → joint animation | |
| 3.5 | **Try it: be the obstacle** | 🕹️ drag a box in front of a little robot; watch the loop light up S→T→A as it steers around | Slow it down with the speed slider. |
| 3.6 | Autonomous vs remote-controlled | 🎬 CNET Atlas demo (40 s) | Many demos are part-teleoperated — be a critical viewer. |

## 4. How robots see (5 min) ⏱ 20:00

| # | On screen | Visual | Notes |
|---|-----------|--------|-------|
| 4.1 | A camera sees numbers, not "cups" | 🕹️ zoom into a photo until pixels show their RGB numbers | |
| 4.2 | AI turns pixels into things | 🕹️ webcam (or sample image) with object-detection boxes | Runs in the browser; fallback image if no camera. |
| 4.3 | Depth: how far is it? | 🖼️ LiDAR point cloud + depth camera colour map | Bats & echoes analogy. |
| 4.4 | Seeing in a home it's never visited | 🎬 Figure Helix 2.5 — 30 unfamiliar homes (40 s) | Generalisation = the hard part. |

## 5. How robots move (5 min) ⏱ 25:00

| # | On screen | Visual | Notes |
|---|-----------|--------|-------|
| 5.1 | Joints + motors = degrees of freedom | 🖼️ your arm vs robot arm, DoF counted | Human hand ≈ 27 DoF. |
| 5.2 | **Move the arm** | 🕹️ drag the gripper of a 2-joint arm; angles update live (inverse kinematics) | "The robot works out the angles for you." |
| 5.3 | Hands are the hardest part | 🎬 Unitree Dex5-S hand (22 DoF) + 1X "NEO's Hands" (30 s each) | |
| 5.4 | Balance: walking is falling, caught | 🖼️ animated centre-of-mass over feet | |

## 6. How robots learn (7 min) ⏱ 32:00

| # | On screen | Visual | Notes |
|---|-----------|--------|-------|
| 6.1 | Old way: write every rule. New way: learn from examples | 🖼️ rulebook vs examples | Why rules break in messy homes. |
| 6.2 | **Imitation learning**: watch and copy | 🕹️ draw a path with the mouse; the "robot" learns to copy it, then tries a new start point | Like learning to cook by watching mum. |
| 6.3 | Robots learning chores | 🎬 Physical Intelligence π*0.6 folding laundry (40 s) | 2.5 hours, unseen clothes. |
| 6.4 | **Reinforcement learning**: trial, error, reward | 🕹️ grid world: robot finds the battery; reward chart rises over episodes; "train 10 more" button | Like a dog getting treats. |
| 6.5 | Learning to move the whole body | 🎬 Atlas on a Roll — whole-body RL (30 s) | |
| 6.6 | Learning on its own | 🎬 1X "NEO is starting to learn on its own" (30 s) | |

## 7. Simulation & digital twins (4 min) ⏱ 36:00

| # | On screen | Visual | Notes |
|---|-----------|--------|-------|
| 7.1 | Practice in a video game first | 🖼️ sim robot vs real robot side by side | A robot can live 1,000 years of practice in a day. |
| 7.2 | **Sim vs real** | 🕹️ slider: add "reality" (friction, noise, lighting) and watch a sim policy succeed / fail | Sim-to-real gap. |
| 7.3 | Worlds made by AI | 🎬 NVIDIA Cosmos / GTC Taipei 2026 clip (45 s) | Synthetic data. |

## 8. Robot foundation models — "ChatGPT for robots" (5 min) ⏱ 41:00

| # | On screen | Visual | Notes |
|---|-----------|--------|-------|
| 8.1 | One brain, many tasks | 🖼️ many specialists → one generalist | |
| 8.2 | Vision + Language → Action (VLA) | 🕹️ animated pipeline: camera image + "put the apple in the bowl" → tokens → arm moves; user picks the command | |
| 8.3 | Gemini Robotics 2 | 🎬 Google official (40 s) | Whole body "feet to fingertips". |
| 8.4 | Open models anyone can use | 🎬 Unitree open-source foundation model (20 s) + π0.5 | Students can download these. |

## 9. Latest robots showcase (5 min) ⏱ 46:00

| # | On screen | Visual | Notes |
|---|-----------|--------|-------|
| 9.1 | **Robot gallery** | 🕹️ card grid: Figure 03, Atlas, Optimus, Digit 5, NEO, Unitree H2-X/G1, Apollo, AgiBot, Stretch — click to play clip | Speaker picks 3 live. |
| 9.2 | Humanoids at work | 🎬 Digit 5 (30 s) · Stretch 50 million boxes (20 s) | |
| 9.3 | Humanoids at home | 🎬 1X NEO Design (30 s) | ❓ "Would you let one in your house?" (live poll on site) |
| 9.4 | Hype check | 🖼️ "What's real vs demo" checklist | Teleoperation, edited clips, cherry-picking. |

## 10. The Physical AI industry: who's building it & the money (5 min) ⏱ 51:00

| # | On screen | Visual | Notes |
|---|-----------|--------|-------|
| 10.1 | **Who's building it** | 🕹️ filterable company map (44 companies; filter by category / country / India) from companies.json | |
| 10.2 | The money | 🖼️ bar chart: Figure $39B · Skild $14B+ · Unitree $9B IPO · PI $5.6B · Apptronik $5B · Agility $2.5B | Every bar shows source + date. "Not investment advice." |
| 10.3 | Funding is exploding | 🖼️ robotics VC: Q3 2025 $4.3B → Q3 2026 $9.9B | Forecasts for 2035 differ 10× ($15B–$154B) — nobody knows. |
| 10.4 | **India's moment** | 🖼️ India map: Addverb, GreyOrange, Ati, CynLr, Unbox, Ottonomy, Genrobotics, Skylark; 🎬 Addverb (20 s) | ~$155–230M in 2026 vs ~$19B global = the opportunity. National Robotics Mission is still a proposal. |
| 10.5 | Why now? | 🖼️ 4 tiles: cheaper hardware · AI models · simulation · money | |

## 11. Careers: jobs & skills (5 min) ⏱ 56:00

| # | On screen | Visual | Notes |
|---|-----------|--------|-------|
| 11.1 | 12 jobs in robotics — 6 need no coding | 🕹️ flip cards from careers.json (role, day-in-the-life, skills) | Teleoperator = fastest way in. |
| 11.2 | Who builds a robot? | 🎬 Boston Dynamics "How We Build Atlas" (30 s) | Many teams, many skills. |
| 11.3 | Pay in India | 🖼️ fresher ₹4–8 LPA · with ROS + portfolio ₹6–12 LPA · ROS 5–8 yrs ~₹17.5 L; US for comparison | Ranges, sources shown. |
| 11.4 | **Your skill tree** | 🕹️ clickable roadmap: Foundations → Robotics core → AI for robots → Hardware → Portfolio; each node: why, free course, first project, time | |
| 11.5 | Your first step this week | 🖼️ 3 options by budget: free (sim in browser), ₹5k (Arduino kit), ₹50k+ (Jetson / robot arm) | e-Yantra, Smart India Hackathon, job boards. |

## 12. Real-world uses, limits & ethics (2 min) ⏱ 58:00

| # | On screen | Visual | Notes |
|---|-----------|--------|-------|
| 12.1 | Robots for good | 🎬 Bandicoot (Tata Trusts, 30 s) | Ends dangerous manual sewer cleaning — India-made. |
| 12.2 | What robots still can't do · safety · jobs · privacy | 🖼️ 4 icons; 🎬 Agility "Functional Safety" (optional) | Balanced, not scary. |

## 13. Wrap-up & Q&A (2 min) ⏱ 60:00

| # | On screen | Visual | Notes |
|---|-----------|--------|-------|
| 13.1 | 3 things to remember: Sense→Think→Act · robots learn from examples · there's a job for you | 🖼️ | |
| 13.2 | QR + "Questions?" | 🖼️ QR, links to RESOURCES.md | |

---

## Interactive demos (8)

1. Digital-or-Physical quiz (2.4)
2. Sense–Think–Act obstacle robot (3.5)
3. Pixels → objects / webcam detection (4.1–4.2)
4. Draggable 2-joint arm, inverse kinematics (5.2)
5. Imitation learning: draw-a-path (6.2)
6. Reinforcement learning grid world (6.4)
7. Sim-to-real "add reality" slider (7.2)
8. VLA pipeline: image + command → action (8.2)

Plus data-driven pages: company map (10.1), careers flip cards (11.1) and skill tree (11.4).

## Open items before building

- Set start/end times for each clip (rehearsal).
- Tesla Optimus: no dedicated official channel found; confirm an Optimus segment in the 2026 shareholder meeting video, or use a news clip.
- Apptronik and ISRO (Vyommitra) official videos not found yet.
- Fill in your name, event and date.
