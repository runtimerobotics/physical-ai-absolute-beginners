# Speaker notes

Generated from the notes in `index.html` (press **S** during the talk to see them in a presenter window).
Times are when each section should *end*. Videos: play only 20–60 s; set start/end in `data/videos.json`.


## 1. Hook & welcome — ends at 4:00

- **1.1 Robots just got real**  
  Don't talk. Play 2–3 of these for ~15 seconds each: Figure 03 at the Las Vegas F1, Unitree kung fu, Atlas, Digit 5. Let the room react.
  If videos fail: say "Imagine a humanoid robot doing kung fu on stage — that happened in October" and move on.
- **1.2 None of this was possible 3 years ago.**  
  Ask for hands. Then: "If you used a washing machine, a lift, or a car with automatic braking — you met a robot. Today we'll see why robots are suddenly getting so much smarter."
- **1.3 Physical AI for Absolute Beginners**  
  Introduce yourself in one sentence. Point at the QR code: "Everything is on this website — every video and every demo. You can play with it later on your phone."
- **1.4 Today's journey**  
  "No maths. No code. If you can play a video game, you can follow today." Promise one thing they can do this week, at the end.

## 2. What is Physical AI? — ends at 9:00

- **2.1 AI = software that learns patterns from examples**  
  Keep it simple: AI does not follow a list of rules written by people. It learns from lots of examples. That's what ChatGPT and your phone's photo search do.
- **2.2 Digital AI thinks. Physical AI thinks and acts.**  
  Physical AI = AI with a body. That's why it is harder: the real world is messy, and mistakes have physical consequences. NVIDIA calls this "the next wave of AI".
- **2.3 Physical AI is already on the road**  
  Play ~30 s. "A self-driving car is a robot on wheels: it sees with cameras and lasers, decides, and steers. Waymo gives paid driverless rides in several US cities."
- **2.4 Quiz: Digital or Physical?**  
  Read each card aloud and let the audience shout. Trick ones: robot vacuum (physical), Google Translate (digital), surgical robot (physical).
  If the demo fails: just read the list and ask for hands.

## 3. Sense → Think → Act — ends at 15:00

- **3.1 Every robot does 3 things, over and over**  
  "You do this when you catch a ball: your eyes see it (sense), your brain predicts where it goes (think), your hands move (act) — many times a second." Robots run this loop 100s of times per second.
- **3.2 👀 Sense = the robot's eyes, ears and skin**  
  A sensor turns the world into numbers. Your phone has most of these: camera, motion sensor, even LiDAR on some iPhones.
- **3.3 🧠 Think = decide what to do next**  
  The "brain" is a computer, often a small one inside the robot (like NVIDIA Jetson). We'll see how the learned way works in Part 3.
- **3.4 🦾 Act = motors move the body**  
  Motors are the muscles. Each one gets a command many times per second: "turn 2 degrees". Batteries power everything — most humanoids run 2–4 hours per charge.
- **3.5 Try it: be the obstacle**  
  Drag the orange box in front of the robot. Watch Sense → Think → Act light up. Slow it down with the slider to show each step.
  If the demo fails: describe it — "the robot measures the distance, decides to change lane, then steers".
- **3.6 Is it really thinking by itself?**  
  Many robot videos are partly remote-controlled ("teleoperated") by a human. That's normal for collecting training data — but be a critical viewer. Look for words like "autonomous" or "1x speed".

## 4. How robots see — ends at 20:00

- **4.1 A camera sees numbers, not "cups"**  
  Zoom in until the pixels show their red-green-blue numbers. "This is all the robot gets: a grid of numbers. Finding 'apple' in there is the hard part."
- **4.2 AI turns pixels into things**  
  Press "Run AI". The boxes and labels are what an object-detection model outputs: what it is, where it is, and how sure it is (confidence). This demo is a simulation of the output so it runs anywhere.
- **4.3 How far away is it? Depth**  
  Close one eye and try to touch two fingertips together — harder! Depth matters for grabbing things.
- **4.4 Seeing in a home it has never visited**  
  Figure tested its robot in 30 homes it had never seen. "Generalisation" — working somewhere new — is the hardest problem in robotics.

## 5. How robots move — ends at 25:00

- **5.1 Joints + motors = degrees of freedom**  
  Ask everyone to wave: shoulder, elbow, wrist all moving together. More DoF = more flexible, but harder to control.
- **5.2 Move the arm**  
  Drag the target. The robot calculates the joint angles for you — this is called inverse kinematics: "I want my hand HERE, what angles do I need?"
  Keyboard: focus the canvas and use arrow keys.
- **5.3 Hands are the hardest part**  
  Holding an egg vs a hammer needs very different force. Hands need many motors in a tiny space plus touch sensors.
- **5.4 Walking is falling… and catching yourself**  
  Stand on one leg: feel the tiny corrections in your ankle? Robots do the same with their IMU balance sensor and fast motors.

## 6. How robots learn — ends at 32:00

- **6.1 Writing every rule doesn't work in the real world**  
  This shift — from programming to learning — is why robots got so much better since about 2023.
- **6.2 Imitation learning: watch and copy**  
  Draw a path. Press "Learn" then "Try from a new start" — the robot finds your path and follows it, even from a place you never showed it.
  Real robots learn this way from humans controlling them remotely (teleoperation). In India, robot data collection is becoming a job.
- **6.3 Robots learning chores**  
  Physical Intelligence's robot folds clothes it has never seen, for 2.5 hours non-stop. Laundry is a famous "impossible" robot task.
- **6.4 Reinforcement learning: trial, error, reward**  
  Press "Train 1 episode" a few times — it wanders randomly. Then "Train 100" and watch the reward chart climb. Then "Run best". Like training a dog with treats: good action → reward.
  If the demo fails: "imagine a robot trying a million times in a video game; each success gets points".
- **6.5 Learning to move the whole body**  
  Boston Dynamics combines classic control with reinforcement learning, trained in simulation, to make Atlas move smoothly.
- **6.6 Starting to learn on its own**  
  1X's home robot NEO collecting its own experience. The goal: robots that keep improving after they're delivered, like phone updates.

## 7. Simulation & digital twins — ends at 36:00

- **7.1 Practice in a video game first**  
  A robot can get years of practice in one day of simulation. Tools: NVIDIA Isaac Sim, MuJoCo (free), Gazebo (free).
- **7.2 The sim-to-real gap**  
  The "simple" robot learned one push strength in a perfect simulation. Slide "reality" up: friction changes, it misses. The "randomised" robot practised with many frictions and uses feedback — it still succeeds. That trick is called domain randomisation.
- **7.3 Worlds made by AI**  
  NVIDIA Cosmos generates realistic training videos and worlds ("world models") so robots can practise situations that are rare or dangerous in real life. Play a 45 s clip.

## 8. Robot foundation models — ends at 41:00

- **8.1 "ChatGPT for robots": one brain, many tasks**  
  This is what Skild AI, Physical Intelligence, Google DeepMind and NVIDIA GR00T are racing to build. It's why investors are putting billions in.
- **8.2 Vision + Language → Action (VLA)**  
  Pick a command and press Run. The camera image and your words go in, the model outputs action steps that move the arm. Same idea as ChatGPT predicting the next word — but it predicts the next movement.
- **8.3 Gemini Robotics 2**  
  Google DeepMind's model controls a humanoid "from feet to fingertips" and understands spoken instructions.
- **8.4 Open models anyone can download**  
  Unitree open-sourced a humanoid foundation model; Physical Intelligence open-sourced π0. Students can download and try these with Hugging Face LeRobot — links on the Resources page.

## 9. Latest robots — ends at 46:00

- **9.1 Robot gallery**  
  Pick 2–3 live depending on time. Figure 03, Boston Dynamics Atlas, Unitree H2-X, 1X NEO, Unitree's mass humanoid show, Tesla Optimus (shareholder meeting — check timestamp before the talk).
- **9.2 Humanoids at work**  
  Agility's Digit moves totes in real warehouses. Boston Dynamics' Stretch robot has moved 50 million boxes. Robots in warehouses are not the future — they're now.
- **9.3 Humanoids at home**  
  1X sells NEO to consumers. Ask for a show of hands: yes / no / only if it does the dishes. Talk privacy: a home robot has cameras.
- **9.4 Hype check ✅**  
  Teach the audience to be smart viewers. Robots are improving fast, but demos are marketing.

## 10. The industry & the money — ends at 51:00

- **10.1 Who's building Physical AI?**  
  Filter by "India" first — the audience will love seeing local names. Then "Humanoid robots". Badges show how reliable each figure is.
- **10.2 The money: biggest valuations**  
  Figure AI: $39B — a company that didn't exist 5 years ago. Unitree's IPO in Shanghai: priced at about $9B, then shares jumped ~460% on day one. Hover a bar for source and date.
- **10.3 Funding is exploding**  
  Robotics startups raised $9.9B in Q3 2026 vs $4.3B a year before (Crunchbase). Forecasts for the 2035 humanoid market range from $15B to $154B — nobody really knows, but everyone agrees it's growing.
- **10.4 🇮🇳 India's moment**  
  Names to mention: Addverb (Reliance-backed, building humanoids), GreyOrange, Ati Motors, CynLr, Unbox Robotics, Genrobotics (Bandicoot), Skylark Labs (in talks at $1B+). India is ~1% of global robotics funding — that gap is the opportunity. India is also becoming a "training ground" for robot data.
- **10.5 Why now?**  
  All four arrived at the same time, around 2023–2026. That's why it feels sudden.

## 11. Careers: jobs & skills — ends at 56:00

- **11.1 12 jobs in robotics — 6 need no coding**  
  Open 2–3 cards: Robot learning researcher (highest paid), Teleoperation operator (fastest way in, no degree), Field technician. Everyone in the room has a path.
- **11.2 Who builds a robot? A lot of people.**  
  Mechanical, electrical, software, AI, testing, factory workers, technicians. A humanoid is built by hundreds of people with different skills.
- **11.3 Pay in India 🇮🇳**  
  Biggest pay jump: learning ROS 2 and building real projects you can show on GitHub. Robot learning (AI) skills pay the most globally.
- **11.4 Your skill tree**  
  Click a skill to see why it matters, a free course, a first project and how long it takes. You don't need all of it — pick one column and start.
- **11.5 Your first step this week**  
  Give one concrete action: "Tonight, open the Resources page and install one simulator." Job boards: Naukri, LinkedIn, Wellfound, Instahyre, Internshala.

## 12. Uses, limits & ethics — ends at 58:00

- **12.1 Made in India: Bandicoot**  
  Genrobotics from Kerala built Bandicoot so people no longer have to enter dangerous sewers. This is Physical AI saving lives.
- **12.2 What we still need to get right**  
  Balanced view: robots will take over dull, dirty and dangerous tasks first. The people who understand them will be in demand.

## 13. Wrap-up — ends at 60:00

- **13.1 3 things to remember**  
  Repeat slowly. Then go to questions.
- **13.2 Questions?**  
  Thank the organisers. Leave this slide up during Q&A.
- **13.3 Credits & sources**  
  Appendix — not presented.
