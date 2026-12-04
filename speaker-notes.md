# Speaker notes

Generated from the notes in `index.html`. During the talk press **N** for the notes panel or **S** for the presenter window.
Times are when each section should *end*. Videos: play only 20–60 s; set start/end in `data/videos.json`.


## 1. Welcome — ends at 4:00

- **1. Physical AI for Absolute Beginners**  
  Introduce yourself in one sentence. Point at the address: "Everything is on this website — every video and every demo. You can play with it later on your phone." Then press → for the opening montage.
- **2. Robots just got real**  
  Don't talk. Play 2–3 of these for ~15 seconds each: Figure 03 at the Las Vegas F1, Unitree kung fu, Atlas, Digit 5. Let the room react.
  If videos fail: say "Imagine a humanoid robot doing kung fu on stage — that happened in October" and move on.
- **3. None of this was possible 3 years ago.**  
  Ask for hands. Then: "If you used a washing machine, a lift, or a car with automatic braking — you met a robot. Today we'll see why robots are suddenly getting so much smarter."
- **4. Today's journey**  
  "No maths. No code. If you can play a video game, you can follow today." Promise one thing they can do this week, at the end.

## 2. What is Physical AI? — ends at 9:00

- **5. What is Physical AI?**  
  Transition: "So what exactly is Physical AI?"
- **6. AI = software that learns patterns from examples**  
  Keep it simple: AI does not follow a list of rules written by people. It learns from lots of examples. That's what ChatGPT and your phone's photo search do.
- **7. Digital AI thinks. Physical AI thinks and acts.**  
  Physical AI = AI with a body. That's why it is harder: the real world is messy, and mistakes have physical consequences. NVIDIA calls this "the next wave of AI".
- **8. Physical AI is already on the road**  
  Play ~30 s. "A self-driving car is a robot on wheels: it sees with cameras and lasers, decides, and steers. Waymo gives paid driverless rides in several US cities."
- **9. Quiz: Digital or Physical?**  
  Read each card aloud and let the audience shout. Trick ones: robot vacuum (physical), Google Translate (digital), surgical robot (physical).
  If the demo fails: just read the list and ask for hands.

## 3. Sense → Think → Act — ends at 15:00

- **10. Sense → Think → Act**  
  "You do this when you catch a ball: your eyes see it (sense), your brain predicts where it goes (think), your hands move (act) — many times a second." Robots run this loop 100s of times per second.
- **11. 👀 Sense = the robot's eyes, ears and skin**  
  A sensor turns the world into numbers. Your phone has most of these: camera, motion sensor, even LiDAR on some iPhones.
- **12. 🧠 Think = decide what to do next**  
  The "brain" is a computer, often a small one inside the robot (like NVIDIA Jetson). We'll see how the learned way works in Part 3.
- **13. 🦾 Act = motors move the body**  
  Motors are the muscles. Each one gets a command many times per second: "turn 2 degrees". Batteries power everything — most humanoids run 2–4 hours per charge.
- **14. Try it: be the obstacle**  
  Drag the orange box in front of the robot. Watch Sense → Think → Act light up. Slow it down with the slider to show each step.
  If the demo fails: describe it — "the robot measures the distance, decides to change lane, then steers".
- **15. Is it really thinking by itself?**  
  Many robot videos are partly remote-controlled ("teleoperated") by a human. That's normal for collecting training data — but be a critical viewer. Look for words like "autonomous" or "1x speed".

## 4. How robots see — ends at 20:00

- **16. How robots see**  
  Transition: "First, how does a robot see?"
- **17. A camera sees numbers, not "cups"**  
  Zoom in until the pixels show their red-green-blue numbers. "This is all the robot gets: a grid of numbers. Finding 'apple' in there is the hard part."
- **18. AI turns pixels into things**  
  Press "Run AI". The boxes and labels are what an object-detection model outputs: what it is, where it is, and how sure it is (confidence). This demo is a simulation of the output so it runs anywhere.
- **19. How far away is it? Depth**  
  Close one eye and try to touch two fingertips together — harder! Depth matters for grabbing things.
- **20. Seeing in a home it has never visited**  
  Figure tested its robot in 30 homes it had never seen. "Generalisation" — working somewhere new — is the hardest problem in robotics.

## 5. How robots move — ends at 25:00

- **21. How robots move**  
  Transition: "Seeing is half of it. Now moving."
- **22. Joints + motors = degrees of freedom**  
  Ask everyone to wave: shoulder, elbow, wrist all moving together. More DoF = more flexible, but harder to control.
- **23. Move the arm**  
  Drag the target. The robot calculates the joint angles for you — this is called inverse kinematics: "I want my hand HERE, what angles do I need?"
  Keyboard: focus the canvas and use arrow keys.
- **24. Hands are the hardest part**  
  Holding an egg vs a hammer needs very different force. Hands need many motors in a tiny space plus touch sensors.
- **25. Walking is falling… and catching yourself**  
  Stand on one leg: feel the tiny corrections in your ankle? Robots do the same with their IMU balance sensor and fast motors.

## 6. How robots learn — ends at 32:00

- **26. How robots learn**  
  Transition: "This is the part that changed everything in the last three years."
- **27. Writing every rule doesn't work in the real world**  
  This shift — from programming to learning — is why robots got so much better since about 2023.
- **28. Imitation learning: watch and copy**  
  Draw a path. Press "Learn" then "Try from a new start" — the robot finds your path and follows it, even from a place you never showed it.
  Real robots learn this way from humans controlling them remotely (teleoperation). In India, robot data collection is becoming a job.
- **29. Robots learning chores**  
  Physical Intelligence's robot folds clothes it has never seen, for 2.5 hours non-stop. Laundry is a famous "impossible" robot task.
- **30. Reinforcement learning: trial, error, reward**  
  Press "Train 1 episode" a few times — it wanders randomly. Then "Train 100" and watch the reward chart climb. Then "Run best". Like training a dog with treats: good action → reward.
  If the demo fails: "imagine a robot trying a million times in a video game; each success gets points".
- **31. Learning to move the whole body**  
  Boston Dynamics combines classic control with reinforcement learning, trained in simulation, to make Atlas move smoothly.
- **32. Starting to learn on its own**  
  1X's home robot NEO collecting its own experience. The goal: robots that keep improving after they're delivered, like phone updates.

## 7. Simulation & digital twins — ends at 36:00

- **33. Simulation & digital twins**  
  Transition: "Where do robots get all that practice?"
- **34. Practice in a video game first**  
  A robot can get years of practice in one day of simulation. Tools: NVIDIA Isaac Sim, MuJoCo (free), Gazebo (free).
- **35. The sim-to-real gap**  
  The "simple" robot learned one push strength in a perfect simulation. Slide "reality" up: friction changes, it misses. The "randomised" robot practised with many frictions and uses feedback — it still succeeds. That trick is called domain randomisation.
- **36. Worlds made by AI**  
  NVIDIA Cosmos generates realistic training videos and worlds ("world models") so robots can practise situations that are rare or dangerous in real life. Play a 45 s clip.

## 8. Robot foundation models — ends at 43:00

- **37. Robot foundation models**  
  Transition: "Put it all together and you get one brain for many robots."
- **38. "ChatGPT for robots": one brain, many tasks**  
  This is what Skild AI, Physical Intelligence, Google DeepMind and NVIDIA GR00T are racing to build. It's why investors are putting billions in.
- **39. Vision + Language → Action (VLA)**  
  Pick a command and press Run. The camera image and your words go in, the model outputs action steps that move the arm. Same idea as ChatGPT predicting the next word — but it predicts the next movement.
- **40. Inside a VLA**  
  Walk the four boxes with the clicker. Key ideas: (1) a VLA reuses a model that already learned about the world from the web; (2) "action chunking": predicting several future steps at once makes motion smooth; (3) many designs split a slow "thinking" part from a fast "moving" part (NVIDIA calls them System 2 and System 1). The robot data usually comes from people teleoperating robots — the data-collection job from the careers section.
- **41. VLAs you can name**  
  Don't read the table — pick two: RT-2 (where the idea started) and SmolVLA (something a student can run). Message: in about two years the field moved from closed lab demos to open models you can download.
- **42. Gemini Robotics 2**  
  Google DeepMind's model controls a humanoid "from feet to fingertips" and understands spoken instructions.
- **43. Open models anyone can download**  
  Unitree open-sourced a humanoid foundation model; Physical Intelligence open-sourced π0. Students can download and try these with Hugging Face LeRobot — links on the Resources page.
- **44. LeRobot**  
  This is the slide for students who want to start this month. The imitation-learning demo earlier is exactly what LeRobot does for real: record demonstrations, train, run. ACT = "Action Chunking with Transformers" from the ALOHA project. Encourage people to explore community datasets on the Hub before buying any hardware.
- **45. Where ROS 2 fits**  
  Key message: the AI model is not the whole robot. ROS 2 is the plumbing that connects sensors, the AI, safety-critical planners and motor control — and it's what most robotics companies hire for. ROS 2 Jazzy is the current long-term-support release (supported until 2029). rosbag2 recordings are a common source of training data for robot learning.

## 9. Latest robots — ends at 47:00

- **46. Latest robots**  
  Transition: "Let's look at who is actually building these."
- **47. Robot gallery**  
  Pick 2–3 live depending on time. Figure 03, Boston Dynamics Atlas, Unitree H2-X, 1X NEO, Unitree's mass humanoid show, Tesla Optimus (shareholder meeting — check timestamp before the talk).
- **48. Humanoids at work**  
  Agility's Digit moves totes in real warehouses. Boston Dynamics' Stretch robot has moved 50 million boxes. Robots in warehouses are not the future — they're now.
- **49. Humanoids at home**  
  1X sells NEO to consumers. Ask for a show of hands: yes / no / only if it does the dishes. Talk privacy: a home robot has cameras.
- **50. Hype check ✅**  
  Teach the audience to be smart viewers. Robots are improving fast, but demos are marketing.

## 10. The industry & the money — ends at 51:00

- **51. The industry & the money**  
  Transition: "Follow the money."
- **52. Who's building Physical AI?**  
  Filter by "India" first — the audience will love seeing local names. Then "Humanoid robots". Badges show how reliable each figure is.
- **53. The money: biggest valuations**  
  Figure AI: $39B — a company that didn't exist 5 years ago. Unitree's IPO in Shanghai: priced at about $9B, then shares jumped ~460% on day one. Hover a bar for source and date.
- **54. Funding is exploding**  
  Robotics startups raised $9.9B in Q3 2026 vs $4.3B a year before (Crunchbase). Forecasts for the 2035 humanoid market range from $15B to $154B — nobody really knows, but everyone agrees it's growing.
- **55. 🇮🇳 India's moment**  
  Names to mention: Addverb (Reliance-backed, building humanoids), GreyOrange, Ati Motors, CynLr, Unbox Robotics, Genrobotics (Bandicoot), Skylark Labs (in talks at $1B+). India is ~1% of global robotics funding — that gap is the opportunity. India is also becoming a "training ground" for robot data.
- **56. Why now?**  
  All four arrived at the same time, around 2023–2026. That's why it feels sudden.

## 11. Careers: jobs & skills — ends at 56:00

- **57. Careers: jobs & skills**  
  Transition: "And here's where you come in."
- **58. 12 jobs in robotics — 6 need no coding**  
  Open 2–3 cards: Robot learning researcher (highest paid), Teleoperation operator (fastest way in, no degree), Field technician. Everyone in the room has a path.
- **59. Who builds a robot? A lot of people.**  
  Mechanical, electrical, software, AI, testing, factory workers, technicians. A humanoid is built by hundreds of people with different skills.
- **60. Pay in India 🇮🇳**  
  Biggest pay jump: learning ROS 2 and building real projects you can show on GitHub. Robot learning (AI) skills pay the most globally.
- **61. Your Physical AI toolbox**  
  Order matters: Python + Linux first, then ROS 2 and a simulator, then PyTorch and LeRobot. The skill tree on the next slide links a free course for each. Mention the ROS 2 workshop slides as a free next step.
- **62. Your skill tree**  
  Click a skill to see why it matters, a free course, a first project and how long it takes. You don't need all of it — pick one column and start.
- **63. Your first step this week**  
  Give one concrete action: "Tonight, open the Resources page and install one simulator." Job boards: Naukri, LinkedIn, Wellfound, Instahyre, Internshala.

## 12. Uses, limits & ethics — ends at 58:00

- **64. Uses, limits & ethics**  
  Transition: "Before we close — robots for good, and the hard questions."
- **65. Made in India: Bandicoot**  
  Genrobotics from Kerala built Bandicoot so people no longer have to enter dangerous sewers. This is Physical AI saving lives.
- **66. What we still need to get right**  
  Balanced view: robots will take over dull, dirty and dangerous tasks first. The people who understand them will be in demand.

## 13. Wrap-up — ends at 60:00

- **67. 3 things to remember**  
  Repeat slowly. Then go to questions.
- **68. Questions?**  
  Thank the organisers. Leave this slide up during Q&A.
- **69. Credits & sources**  
  Appendix — not presented.
