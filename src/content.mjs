// All site copy and data. Pages are generated from this file by build.mjs.

export const site = {
  name: 'Hadi Al Shmaissani',
  url: 'https://hadialshmaissani.com',
  email: 'hadi@hadialshmaissani.com',
  email2: 'hadialshmaissani@gmail.com',
  phone: '+961 76 705 030',
  phoneHref: 'tel:+96176705030',
  linkedin: 'https://linkedin.com/in/hadi-al-shmaissani',
  github: 'https://github.com/xHeedz',
  location: 'Beirut, Lebanon',
  updated: 'November 2026',
  intro: 'Electrical and Computer Engineering student at the American University of Beirut. I build AI systems, digital hardware and the infrastructure they run on.',
  description: 'Hadi Al Shmaissani, Electrical and Computer Engineering student at AUB. AI systems, autonomous driving research, digital hardware and self hosted infrastructure.',
};

export const categories = { ai: 'AI and ML', hw: 'Hardware', sig: 'Control and signals', sys: 'Software and systems' };

export const projects = [
  {
    slug: '3ayn', file: 'project-3ayn.html', title: '3ayn', cat: 'ai', year: '2026', sort: 2026.7, featured: 2,
    result: '2nd place', context: 'IEEE WIE AUB and Amazon Industry Program 5.0', role: 'Backend, consent system, deployment',
    summary: 'Arabic-first vision assistant for blind and low-vision users.',
    overview: 'An assistant that sees for a blind or low vision person and answers out loud in Arabic, through a phone camera or smart glasses. Built for a family: the wearer, their guardians and one shared account. Live on AWS and now in an accelerator program.',
    points: [
      'Built the backend: eight Java 21 Lambda handlers across eleven AWS services, deployed from one SAM template.',
      'Designed guardian consent as a server side state machine with six routes, checked again on every camera frame so a revoked guardian is cut off at the server.',
      'Prototyped distance and direction with YOLO and depth estimation: "Chair, four steps, two o’clock."',
    ],
    stats: [['2nd', 'place, September 2026'], ['11', 'AWS services'], ['25', 'unit tests on the prototype']],
    stack: ['Java 21', 'AWS Lambda', 'AWS SAM', 'API Gateway', 'Bedrock', 'Rekognition', 'Textract', 'Polly', 'DynamoDB', 'Cognito', 'Amplify', 'Python', 'YOLO'],
    links: [['Live app', 'https://main.d2t3tjeuucf48t.amplifyapp.com'], ['GitHub', 'https://github.com/xHeedz/3ayn.ai']],
    cover: 'img',
    demo: { key: 'announcer', title: 'Distance, direction and when to speak', hint: 'Drag the chair. 3ayn only speaks when the answer changes.' },
    team: 'Team Amazbytes, five people, mentored by Kshama Sharma of AWS',
  },
  {
    slug: 'driver-index', file: 'project-driver-index.html', title: 'Driver-Aggressiveness Index', cat: 'ai', year: '2026 to now', sort: 2026.9, featured: 1,
    result: 'Research', context: 'VIPP research group, AUB, with Prof. Naseem Daher', role: 'Author',
    summary: 'Scoring how aggressively a driver behaves, for autonomous vehicles.',
    overview: 'An autonomous car that assumes everyone follows the rules will not survive Beirut traffic. This index scores a driver from four kinematic signals, labels simulated traffic in SUMO and rewards reinforcement learning agents. Next step: a paper aimed at IEEE ITSC or the IEEE Transactions on Intelligent Transportation Systems.',
    points: [
      'Closed form index from speed, acceleration, proximity and lateral drift, with categories at 35 and 70.',
      'Every vehicle scored twice: once from ground truth, once from noisy sensors only, so agreement means something.',
      'Trained on UAH-DriveSet, replayed recorded NGSIM US 101 traffic in SUMO, with DQN and PPO agents.',
    ],
    stats: [['4', 'kinematic signals'], ['9', 'sensor noise models'], ['27', 'page spring report']],
    stack: ['Python', 'PyTorch', 'SUMO', 'TraCI', 'highway-env', 'DQN', 'PPO'],
    links: [['GitHub', 'https://github.com/xHeedz/VIPP-201-SPRING-2025-2026-Dr-Naseem-Daher'], ['Spring report', 'https://github.com/xHeedz/VIPP-201-SPRING-2025-2026-Dr-Naseem-Daher/blob/main/docs/reports/final_report_spring2026.pdf']],
    cover: 'img',
    gallery: [['driver-index-3', 'Index of recorded NGSIM drivers, scored against the traffic around them'], ['driver-index-2', 'Training check for the dynamic weight agent']],
    demo: { key: 'index', title: 'The index, with the weights from the model', hint: 'AI = 100 × (0.5 speed² + 0.2 accel + 0.8 proximity² + 0.4 drift)' },
  },
  {
    slug: 'fire-reporting', file: 'project-fire-reporting.html', title: 'WhatsApp Fire Reporting', cat: 'sys', year: '2026', sort: 2026.1, featured: 3,
    result: '1st place', context: 'AI4Purpose hackathon, EU-funded MEDAIGENCY', role: 'Conversation flow, n8n, sessions',
    summary: 'Emergency reports over WhatsApp, scored for severity and routed to help.',
    overview: 'A witness messages a WhatsApp number. The system works out what happened, scores how serious it is and routes it to the nearest hospital or fire station. First place in the Student Track with team Hackabytes, and still in development under MEDAIGENCY.',
    points: [
      'Built the multi step WhatsApp flow on n8n, with sessions per sender that survive late replies.',
      'Severity from 0 to 100, weighted by urgency, danger, people affected and reporter role.',
      'After the win: moved the bot to the Meta WhatsApp Cloud API on a VPS and added a public health intake flow.',
    ],
    stats: [['1st', 'place, Student Track'], ['0 to 100', 'severity score'], ['48 h', 'build']],
    stack: ['n8n', 'Twilio', 'Meta WhatsApp Cloud API', 'Java', 'Python', 'FastAPI', 'Docker', 'Gemini'],
    links: [['GitHub', 'https://github.com/xHeedz/HackathonAI4Purpose-2026'], ['Dispatch pipeline', 'https://github.com/rayentabet/emergency-dispatch'], ['Certificate', 'certs/ai4purpose-first-place.jpg']],
    cover: 'img',
    gallery: [['fire-reporting-2', 'The n8n workflow behind the bot']],
    demo: { key: 'severity', title: 'The severity model', hint: 'Same weights as SeverityCalculator.java.' },
    team: 'Hackabytes, five people',
  },
  {
    slug: 'automl', file: 'project-automl.html', title: 'Unknown-Dataset Solver', cat: 'ai', year: '2026', sort: 2026.8,
    result: 'Hackathon', context: 'EECE 490 Unknown Dataset Hackathon, six hours, with Carla Jaffal', role: 'Co-author',
    summary: 'Any table in, tuned predictions out, in under 60 seconds.',
    overview: 'One program that reads a table it has never seen, works out every column, cleans it, then picks and tunes models for classification, regression or clustering inside a 60 second limit.',
    points: [
      'Infers every column from its values only, never the labels: missing tokens, numbers stored as text, dates and identifiers.',
      'Budget aware ensemble: every model’s cost is projected from a timing probe before it runs.',
      'Never crashes or overruns: a valid answer is saved as soon as one exists, and the solver stops itself four seconds early.',
    ],
    stats: [['+0.268', 'clustering ARI'], ['+0.038', 'regression R²'], ['29.3 s', 'slowest table']],
    stack: ['Python', 'scikit-learn', 'NumPy', 'pandas'],
    links: [['GitHub', 'https://github.com/xHeedz/EECE-490-Hackathon']],
    cover: 'svg',
    demo: { key: 'automl', title: 'Solver against a strong baseline', hint: 'Held-out scores on 29 tables.' },
  },
  {
    slug: 'dual-issue-cpu', file: 'project-dual-issue-cpu.html', title: 'Dual-Issue RISC-V CPU', cat: 'hw', year: '2026', sort: 2026.45, featured: 6,
    result: 'Course project', context: 'EECE 321 Computer Organization', role: 'Design and verification',
    summary: 'A five-stage pipeline extended to issue two instructions per cycle.',
    overview: 'A working five-stage RISC-V pipeline, extended in Verilog to issue two instructions per cycle in order. The hard part is the six rules that decide when pairing two instructions would give a wrong answer.',
    points: [
      'Six issue rules covering data, memory-port, write-back, branch and load-use hazards.',
      'A new forwarding path for two dependent instructions in execute at once.',
      'Seven testbench cases written to force each rule to fire.',
    ],
    stats: [['727', 'lines of RTL'], ['6', 'issue rules'], ['15', 'day build']],
    stack: ['Verilog', 'RISC-V', 'GTKWave', 'Icarus Verilog'],
    links: [],
    cover: 'svg',
    demo: { key: 'cpu', title: 'The test program, cycle by cycle', hint: 'Compare single and dual issue.' },
  },
  {
    slug: 'bytemed', file: 'project-bytemed.html', title: 'ByteMed', cat: 'ai', year: '2026', sort: 2026.3, featured: 4,
    result: 'Hackathon', context: 'Harvard HSIL Hackathon, 7th edition, Beirut', role: 'FastAPI backend, Gemini pipeline',
    summary: 'From a patient’s own words to a structured intake for the triage nurse.',
    overview: 'A patient describes symptoms in plain language. ByteMed turns it into a structured, validated intake record, hands it to the triage nurse through a QR code with a summary and suggested labs, then reads the lab results against the original symptoms.',
    points: [
      'Gemini function calling bound to a Pydantic schema, so the intake comes back as typed JSON.',
      'Three Streamlit apps, patient chat, nurse dashboard and results portal, sharing one session.',
      'Uploaded lab reports read by Gemini, with abnormal values flagged for specialist routing.',
    ],
    stats: [['4', 'connected apps'], ['5', 'person team']],
    stack: ['FastAPI', 'Pydantic', 'Gemini 2.5 Flash', 'Streamlit', 'n8n'],
    links: [['GitHub', 'https://github.com/xHeedz/harvard-hackathon-bytemed'], ['Certificate', 'certs/harvard-team-byte.pdf']],
    gallery: [['bytemed-2', 'Patient intake chat and QR handoff'], ['bytemed-3', 'Intake and nurse views']],
    team: 'Team Byte, five people',
  },
  {
    slug: 'smart-lab', file: 'project-smart-lab.html', title: 'Smart Lab Safety System', cat: 'hw', year: '2026', sort: 2026.75,
    result: 'In progress', context: 'Raspberry Pi 4', role: 'Solo build',
    summary: 'Lab check-in, desk assignment and safety status on a Raspberry Pi.',
    overview: 'A student presses a button to start a session, says what they plan to do, and gets a desk and a safety status. Sensors watch the room while they work.',
    points: [
      'An LLM turns free text into requirements; a rules engine assigns the desk. The LLM never picks it.',
      'DHT11 temperature and humidity, HC-SR04 presence, a button, a buzzer and an RGB status light.',
      'Flask student portal and admin dashboard on SQLite.',
    ],
    stack: ['Raspberry Pi 4', 'Python', 'Flask', 'SQLite', 'GPIO', 'LLM API'],
    links: [], cover: 'svg',
  },
  {
    slug: 'leak-localizer', file: 'project-leak-localizer.html', title: 'Acoustic Leak Localizer', cat: 'sig', year: '2026', sort: 2026.2,
    result: 'Concept', context: 'Stars of Science application', role: 'Concept and simulation',
    summary: 'Finding buried leaks in plastic pipe by correlating two sensors.',
    overview: 'A low cost device that listens at two points on a pipe and finds the leak from the delay between them. Built for plastic pipe, where existing correlators struggle, and aimed at the water lost from networks across the region.',
    points: [
      'The cross-correlation peak gives the delay; the delay gives the position.',
      'A validity check on the peak replaces the specialist who reads the plot.',
      'Material-aware: sound is three times slower in plastic than in cast iron.',
    ],
    stack: ['Signal processing', 'Cross-correlation', 'Embedded design', 'On device ML'],
    links: [], cover: 'svg',
    demo: { key: 'leak', title: 'Two sensors, one correlation peak', hint: 'Move the leak, change the pipe, add noise.' },
  },
  {
    slug: 'fourier', file: 'project-fourier.html', title: 'Fourier Signal Design', cat: 'sig', year: '2026', sort: 2026.4,
    result: 'Course project', context: 'EECE 340 Signals and Systems', role: 'Solo',
    summary: 'Fourier transforms and convolution from scratch, applied to my own voice.',
    overview: 'Every transform and convolution written by hand in MATLAB, with no fft or conv. The last task filters and resamples a recording of my voice.',
    points: [
      'Hand written convolution matches the convolution theorem within 0.74%.',
      '82.5% of the voice energy sits below 3 kHz, so a 3.4 kHz low pass removes the noise.',
      'Rebuilt from 5 kHz samples, the error is about 2000 times worse than from 8 kHz, and you can hear it.',
    ],
    stats: [['0.74%', 'convolution error'], ['2000×', 'worse when aliased'], ['940', 'lines of MATLAB']],
    stack: ['MATLAB', 'Signal processing', 'Numerical methods'],
    links: [['Report', 'fourier-report.pdf'], ['GitHub', 'https://github.com/xHeedz/EECE-340-Fourier-Signal-Design']],
    cover: 'img',
    gallery: [['fourier-2', 'The full voice pipeline'], ['fourier-3', 'Reconstructions at safe and unsafe sample rates']],
    audio: [['Original', 'fourier-original.wav'], ['Filtered', 'fourier-filtered.wav'], ['Rebuilt from 8 kHz', 'fourier-recon-8khz.wav'], ['Rebuilt from 5 kHz', 'fourier-aliased-5khz.wav']],
    demo: { key: 'alias', title: 'Sampling and aliasing', hint: 'Drop the sample rate below twice the signal frequency.' },
  },
  {
    slug: 'fpga-labs', file: 'project-fpga-labs.html', title: 'FPGA and Bare Metal RISC-V Labs', cat: 'hw', year: '2026', sort: 2026.35,
    result: 'Lab series', context: 'EECE 321L, with Jawad Kotaich', role: 'Lab partner',
    summary: 'Verilog on a Nexys A7, then bare-metal RISC-V assembly.',
    overview: 'FPGA design on a Nexys A7, built up week by week to a six state FSM midterm. Then bare metal RISC-V assembly on a SparkFun RED-V, with no OS, no drivers and no interrupts.',
    points: [
      'Seven segment, ripple carry adder, clock divider and a first FSM with its testbench.',
      'A seven segment counter that polls the mtime register directly, with increment, decrement and reset buttons.',
      'A bit banged LCD driver written nibble by nibble against the controller timing spec.',
    ],
    stack: ['Verilog', 'RISC-V assembly', 'Nexys A7', 'RED-V'],
    links: [['GitHub', 'https://github.com/xHeedz/EECE-321L-FPGA-RISCV-Labs']],
    cover: 'svg',
    demo: { key: 'fpga', title: 'Two programs from the RED-V', hint: 'LCD.S and sevensegment.S, replayed.' },
  },
  {
    slug: 'arm-riscv', file: 'project-arm-riscv-report.html', title: 'ARM or RISC-V for IoT', cat: 'hw', year: '2026', sort: 2026.25,
    result: 'Report', context: 'ENGL 206, team of four', role: 'Co-author',
    summary: 'A feasibility study with measured benchmarks and costs, for Lebanon.',
    overview: 'Should IoT deployments in Lebanon use ARM or RISC-V? We benchmarked both under emulation and modelled the total cost of ownership. The answer is a hybrid.',
    points: [
      'RISC-V costs about 6% of ARM over the product’s life, with no licence or royalties.',
      'A trusted code base 400× smaller, but only as safe as the team building it.',
      'Recommends RISC-V for prototypes and sensors, ARM for critical systems.',
    ],
    stack: ['QEMU', 'Spike', 'Python', 'matplotlib'],
    links: [['GitHub', 'https://github.com/xHeedz/ENG-206-ARM-vs-RISCV-IoT']],
    cover: 'svg',
    gallery: [['arm-riscv-2', 'Trusted computing base size, my chart'], ['arm-riscv-3', 'Attack mitigation rates, my chart']],
    demo: { key: 'arm', title: 'The numbers', hint: 'From visuals.py, the script behind the report’s charts.' },
    team: 'Four people, for Ms. May Mikati',
  },
  {
    slug: '8-bit', file: 'project-8-bit-computer.html', title: '8-Bit Computer', cat: 'hw', year: '2026', sort: 2026.6,
    result: 'In progress', context: 'Personal build', role: 'Solo',
    summary: 'A breadboard computer built from discrete logic chips.',
    overview: 'Clock, registers, ALU, memory and control logic, wired by hand on breadboards. Built to understand a computer from the gates up. Now in its final phase.',
    points: [
      'Every register is a chip and every control signal is a wire.',
      'One shared bus, one driver at a time.',
      'The physical counterpart to the pipelined CPU I wrote in Verilog.',
    ],
    stack: ['Digital logic', '74-series chips', 'Breadboards'],
    links: [], cover: 'svg',
    demo: { key: 'bus', title: 'A value crossing the bus', hint: 'Step through an instruction.' },
  },
  {
    slug: 'homelab', file: 'project-homelab.html', title: 'Homelab and Alfred', cat: 'sys', year: 'Ongoing', sort: 2026.65,
    result: 'Running', context: 'Personal infrastructure', role: 'Solo',
    summary: 'My own cloud on a VPS and a laptop, plus an assistant that lives on it.',
    overview: 'Passwords, files, notes and photos on servers I run myself, joined by a WireGuard tunnel between a VPS and a GPU laptop. Fully open source, with Alfred, my assistant bot, on top.',
    points: [
      'Vaultwarden, Nextcloud, Joplin and Immich in Docker on the VPS; Ollama and Open WebUI on the laptop GPU.',
      'nginx at the edge with ssl_preread routing, Caddy as reverse proxy with certificates through deSEC DNS.',
      'Alfred on n8n: digests every three hours, server health on demand, and email sorted by a local model.',
    ],
    stack: ['Linux', 'Docker Compose', 'WireGuard', 'nginx', 'Caddy', 'deSEC', 'n8n', 'Ollama'],
    links: [], cover: 'svg',
    demo: { key: 'route', title: 'Follow a request', hint: 'Pick a service.' },
  },
  {
    slug: 'digital-safe', file: 'project-digital-safe.html', title: 'Digital Safe', cat: 'hw', year: '2025', sort: 2025.9,
    result: 'Course project', context: 'EECE 320, with Karen El Helayel', role: 'Design and verification',
    summary: 'A keypad safe in Verilog, tested against every possible key press.',
    overview: 'Keypad encoder, four-digit FSM and seven-segment driver. The hard part was proving it correct with self-checking testbenches.',
    points: [
      'Two-key presses resolved by a parameter: lowest wins, highest wins or reject.',
      'All 12 single and 66 dual presses checked automatically.',
      'About 580 lines across encoder, FSM and display.',
    ],
    stats: [['78', 'test cases'], ['580', 'lines'], ['2', 'person team']],
    stack: ['Verilog', 'SystemVerilog', 'FSM design'],
    links: [['GitHub', 'https://github.com/xHeedz/EECE-320-Digital-Safe']],
    cover: 'svg',
    demo: { key: 'safe', title: 'Try the safe', hint: 'The code is the default in safe_fsm.v.' },
  },
  {
    slug: 'soc-pipeline', file: 'project-soc-pipeline.html', title: 'AI-Driven SOC Pipeline', cat: 'sys', year: '2025', sort: 2025.8,
    result: 'Hackathon', context: 'Technologia x 42 Beirut, Agentic AI and Cybersecurity Hackathon', role: 'Pipeline and prompts',
    summary: 'Firewall logs in, triaged incidents out.',
    overview: 'An n8n pipeline that reads firewall logs, keeps what matters, enriches every source IP and hands the events to three LLM agents that write incident summaries.',
    points: [
      'Filters by severity, anomaly score and action before any model runs.',
      'Enrichment from AbuseIPDB, VirusTotal, AlienVault OTX and GeoIP; a timed out lookup degrades instead of dropping the event.',
      'GPT, Gemini and DeepSeek agents compared side by side.',
    ],
    stack: ['n8n', 'JavaScript', 'Threat intelligence APIs', 'LLM agents'],
    links: [['GitHub', 'https://github.com/xHeedz/Hackathon-42-Beirut-x-Tecknologia-2025'], ['Brief', 'soc-brief.pdf']],
    cover: 'img',
    gallery: [['soc-pipeline-2', 'Enrichment branch of the workflow']],
  },
  {
    slug: 'science-fair', file: 'project-science-fair.html', title: 'Science Fair Builds', cat: 'hw', year: '2016, 2018', sort: 2018,
    result: 'Won twice', context: 'National Science Fair, Lebanon', role: 'Solo',
    summary: 'A water-leak detector and an Arduino fire alarm.',
    overview: 'Where it started. A water-leak detector won in 2016. An Arduino fire-detection system with phone alerts won again in 2018.',
    points: ['Read a sensor, decide when it matters, alert a person fast.', 'The same idea behind the 2026 leak localizer.'],
    stack: ['Arduino', 'Sensors'],
    links: [], cover: 'svg',
  },
  {
    slug: 'gantry', file: 'project-anti-sway-gantry.html', title: 'Anti-Sway Gantry', cat: 'sig', year: '2026', sort: 2026.93, featured: 5,
    result: 'In progress', context: 'EECE 460 Control Systems, Team 5', role: 'Team project',
    summary: 'Position control and sway suppression for a load on a linear guide.',
    overview: 'A cart on a linear guide carries a hanging load. The controller has to move it to a target fast without leaving it swinging. Modelling is done; the hardware build is next.',
    points: [
      'Phase one: a design and modelling notebook with a full MATLAB model.',
      'An anti sway interface to command moves and watch the swing.',
      'Driven by a 12 V DC gearmotor, 6.3 to 1, with a Hall encoder.',
    ],
    stack: ['MATLAB', 'Control design', 'DC motor control', 'Hall encoder'],
    links: [],
  },
  {
    slug: 'edge-llm', file: 'project-edge-llm.html', title: 'On-Premise Edge LLM', cat: 'ai', year: '2026', sort: 2026.92,
    result: 'In progress', context: 'EECE 490 Machine Learning, course project, with Carla Jaffal', role: 'Co-author',
    summary: 'A language model hosted locally, answering from its own documents.',
    overview: 'A language model that runs on local hardware and grounds its answers in a document set through retrieval augmented generation.',
    points: [
      'The model is hosted on premise, with no cloud API in the loop.',
      'Retrieval augmented generation over a set of documents.',
      'Built with Carla Jaffal for EECE 490.',
    ],
    stack: ['Python', 'Local LLM', 'RAG'],
    links: [],
  },
  {
    slug: 'club-websites', file: 'project-club-websites.html', title: 'Club Websites', cat: 'sys', year: '2026', sort: 2026.55,
    result: 'Live', context: 'Engineering Student Society and AI Mission, AUB', role: 'Built them',
    summary: 'The ESS website and the AIM AI Weekend website.',
    overview: 'Two sites for AUB student groups. The ESS site runs on WordPress with Divi on AUB Sites, with a members only card page behind login. The AIM AI Weekend site was built static first and now loads into AUB Sites from Netlify.',
    points: [
      'A members only Member Card page behind per user login, with access granted by AUB IT.',
      'A blueprint style home redesign built inside a Divi code module, with no plugin upload or FTP.',
      'AIM AI Weekend: static files on Netlify, loaded through Divi Theme Options.',
    ],
    stack: ['WordPress', 'Divi', 'HTML', 'CSS', 'JavaScript', 'Netlify'],
    links: [['ESS website', 'https://sites.aub.edu.lb/engineeringstudentsociety'], ['AIM website', 'https://sites.aub.edu.lb/aimission/']],
  },
  {
    slug: 'black-hole', file: 'project-black-hole.html', title: 'Black Hole Simulation', cat: 'sys', year: '2026', sort: 2026.5,
    result: 'Early stage', context: 'Personal learning project', role: 'Solo',
    summary: 'Light bending around a black hole, written from scratch in C++.',
    overview: 'A learning project in three stages: photon paths bent by the Schwarzschild geodesic equation in 2D, then a CPU ray tracer, then GPU compute shaders. Every line written by hand.',
    points: [
      'Stage one: 2D lensing of photon paths with the Schwarzschild geodesic equation.',
      'Stage two: a ray tracer on the CPU.',
      'Stage three: GPU compute shaders.',
    ],
    stack: ['C++', 'Ray tracing', 'GPU compute'],
    links: [],
  },
];

// How each project is presented: tile colour (bg), an optional gradient (grad: top to bottom colours), text tone, live scene.
export const looks = {
  '3ayn': { tagline: 'Describes the room out loud, in Arabic.', bg: '#ff6a2b', dark: 0, scene: 'glasses', behind: 1, accent: '#d9480f', accentD: '#ff8a4c' },
  'driver-index': { tagline: 'How aggressive is the driver in the next lane?', bg: '#ffd02e', dark: 0, fill: 1, scene: 'traffic', accent: '#e03131', accentD: '#ff6b6b' },
  'fire-reporting': { tagline: 'Report a fire with one WhatsApp message.', bg: '#bfe0ff', dark: 0, shotCaption: 'Dispatch dashboard', accent: '#d9480f', accentD: '#ff7a59' },
  'bytemed': { tagline: 'From a patient’s words to a clinician’s chart.', bg: '#7a0c2e', dark: 1, fill: 1, pos: '100% 50%', accent: '#a61e4d', accentD: '#ff5c8a' },
  'automl': { tagline: 'Turns any table into a tuned model in under 60 seconds.', bg: '#a98bf0', dark: 0, accent: '#6741d9', accentD: '#a78bfa' },
  'dual-issue-cpu': { tagline: 'Two instructions every cycle, in Verilog.', bg: '#000000', dark: 1, render: 'chip', scene: 'chip', xray: 1, accent: '#0066ff', accentD: '#4f9dff' },
  'fourier': { tagline: 'Fourier from scratch, tested on my own voice.', bg: '#f7d37b', grad: ['#f7d37b', '#f0936a', '#cf386d', '#3d1c4f'], dark: 0, accent: '#c2255c', accentD: '#f783ac' },
  'soc-pipeline': { tagline: 'Turns firewall logs into triaged incidents.', bg: '#19c3b2', dark: 0, fill: 1, video: 'soc', accent: '#0c8599', accentD: '#3bc9db' },
  'smart-lab': { tagline: 'Check in, get a desk, stay safe.', bg: '#cff367', dark: 0, accent: '#2b8a3e', accentD: '#51cf66' },
  'homelab': { tagline: 'My own cloud, built from scratch.', bg: '#8ceaef', grad: ['#8ceaef', '#5f9ce8', '#2e4ad1', '#0c1433'], dark: 0, accent: '#0066ff', accentD: '#4f9dff' },
  'leak-localizer': { tagline: 'Find a buried leak by listening in two places.', bg: '#8ceaef', dark: 0, accent: '#1971c2', accentD: '#4dabf7' },
  'fpga-labs': { tagline: 'From logic gates to bare-metal RISC-V.', bg: '#ff9fb8', dark: 0, accent: '#c92a2a', accentD: '#ff8787' },
  'arm-riscv': { tagline: 'Which chip should IoT in Lebanon run on?', bg: '#1230c8', dark: 1, accent: '#3b5bdb', accentD: '#748ffc' },
  '8-bit': { tagline: 'A computer built one wire at a time.', bg: '#0a0a0c', dark: 1, accent: '#946800', accentD: '#ffd43b' },
  'digital-safe': { tagline: 'A keypad safe tested against every key press.', bg: '#d81f1a', dark: 1, accent: '#c92a2a', accentD: '#ff8787' },
  'science-fair': { tagline: 'A leak detector and a fire alarm, built at school.', bg: '#5fd39a', dark: 0, accent: '#3b5bdb', accentD: '#748ffc' },
  'gantry': { tagline: 'Moves a hanging load fast without leaving it swinging.', bg: '#2a0710', grad: ['#1a050d', '#5a1018', '#b3301d', '#e8702a'], dark: 1, accent: '#1971c2', accentD: '#4dabf7' },
  'edge-llm': { tagline: 'A language model that never leaves the building.', bg: '#cff367', grad: ['#cff367', '#ee9a78', '#dd3d9a', '#04321e'], dark: 0, accent: '#2b8a3e', accentD: '#51cf66' },
  'club-websites': { tagline: 'Websites for the clubs I’m part of.', bg: '#e9e9ec', dark: 0, fill: 1, accent: '#0f8a82', accentD: '#3dd6cc' },
  'black-hole': { tagline: 'Bending light around a black hole, from scratch.', bg: '#cbeafb', grad: ['#cbeafb', '#9f93e0', '#703dc6', '#16112b'], dark: 0, accent: '#e8590c', accentD: '#ffa94d' },
};

export const now = [
  ['Research', 'Driver aggressiveness index', 'Prof. Naseem Daher'],
  ['Research', 'Privacy and information theory', 'Dr. Ibrahim Issa'],
  ['Research', '6G heterogeneous networks, optimization', 'URVP, Dr. Mohammad Zalghout'],
  ['Teaching', 'TA and Coding Coach, EECE 330', 'Data Structures and Algorithms'],
  ['Building', 'Emergency response on WhatsApp', 'Developer, EU funded MEDAIGENCY'],
  ['Next', 'Telecom internship at Alfa, then Barcelona', 'Winter break, then UAB in spring 2027'],
];

export const experience = [
  ['Telecom Engineering Intern, incoming', 'Alfa', 'Dec 2026 to Jan 2027', 'Winter break internship at the Lebanese mobile operator.'],
  ['Teaching Assistant and Coding Coach', 'EECE 330, AUB', 'Fall 2026 to now', 'Runs lab material on dynamic arrays, linked lists and binary search trees, and builds review quizzes and teaching summaries.'],
  ['Undergraduate Researcher, URVP', '6G heterogeneous networks, Dr. Mohammad Zalghout', 'Fall 2026 to now', 'Working on the mathematical optimization for a paper.'],
  ['Undergraduate Researcher', 'Privacy and information theory, Dr. Ibrahim Issa', 'Fall 2026 to now', 'Building on the Sort, Partition, Randomize (SPR) local differential privacy paper.'],
  ['Undergraduate Researcher', 'Autonomous driving, Prof. Naseem Daher', 'Jan 2026 to now', 'Author of the driver aggressiveness index, its validation and the reinforcement learning agents.'],
  ['Developer', 'MEDAIGENCY, EU funded emergency response', 'Feb 2026 to now', 'Carried the winning WhatsApp build into the project: moved it to the Meta WhatsApp Cloud API on a VPS, added a public health intake flow and a batched report endpoint for dispatch.'],
  ['Teaching Assistant', 'FEAA 200, AUB', 'Fall 2025', 'Supported the faculty wide first year Introduction to Engineering and Architecture course.'],
  ['Operations Manager and Technical Expert', 'Nabd El Madina NGO', '2024 to 2026', 'Ran daily operations for a free community clinic and fitness centre in Beirut: staffing, schedules, supplies, volunteer training and events.'],
  ['STEM Tutor', 'Studify', '2024 to 2025', 'Mathematics, physics and introductory programming.'],
];

export const honors = [
  ['2026', '2nd place, Amazon Industry Program 5.0', 'IEEE WIE AUB', 'project-3ayn.html'],
  ['2026', '1st place, AI4Purpose Student Track', 'EU-funded MEDAIGENCY', 'certs/ai4purpose-first-place.jpg'],
  ['2026', 'Erasmus+ KA171 mobility grant', 'UAB Barcelona, spring 2027'],
  ['2024 to now', 'Dean’s Honor List, every term', 'MSFEA, AUB', 'certs/dhl-fall-2024.pdf'],
  ['2024', '30% merit scholarship', 'AUB, early admission'],
  ['2018', 'National Science Fair, winner', 'Arduino fire detection', 'project-science-fair.html'],
  ['2016', 'National Science Fair, winner', 'Water-leak detector', 'project-science-fair.html'],
];

export const education = [
  ['2024 to 2028', 'B.E. Electrical and Computer Engineering', 'American University of Beirut'],
  ['Spring 2027', 'Exchange semester, Erasmus+ KA171', 'Universitat Autònoma de Barcelona'],
  ['2009 to 2024', 'Lebanese Baccalaureate, General Sciences, 18.205 out of 20', 'Beirut Baptist School'],
];

export const events = [
  ['Sep 2026', 'IEEE WIE AUB x Amazon Industry Program 5.0', '2nd place with 3ayn', 'project-3ayn.html'],
  ['Oct 2026', 'EECE 490 Unknown Dataset Hackathon', 'Unknown Dataset Solver', 'project-automl.html'],
  ['Apr 2026', 'Harvard HSIL Hackathon, 7th edition', 'ByteMed', 'project-bytemed.html'],
  ['Mar 2026', 'Build It Weekend 8.0', 'Hardware build', 'certs/build-it-weekend.jpg'],
  ['Feb 2026', 'AI4Purpose Hackathon', '1st place, Student Track', 'project-fire-reporting.html'],
  ['2026', 'Stars of Science', 'Applied with the Acoustic Leak Localizer', 'project-leak-localizer.html'],
  ['2025', 'Technologia x 42 Beirut, Agentic AI and Cybersecurity', 'AI Driven SOC Pipeline', 'project-soc-pipeline.html'],
  ['Fall 2026', 'Accelerator program', 'With the 3ayn team'],
  ['Fall 2026', 'LebNet Tech Fellows, Quantum Computing Cohort', 'With the Lebanese Science Organization'],
];

const LI = 'https://www.linkedin.com/in/hadi-al-shmaissani/recent-activity/articles/';
export const writing = [
  ['3ayn', 'Second Place at the Amazon Industry Program, and Why the Hardest Part Was Teaching 3ayn When to Stay Silent', LI],
  ['ByteMed', 'The Magic Isn’t the Model, It’s the Handshake', LI],
  ['Research', 'On the driver aggressiveness research', LI],
  ['Report', 'On ARM or RISC-V for IoT in Lebanon', LI],
];

export const about = {
  bio: [
    'I’m a third year Electrical and Computer Engineering student at AUB, on the Dean’s Honor List every term, with a minor in Applied Mathematics and concentrations in AI and in Control and Robotics.',
    'I like work that has to hold up outside a demo: models on limited hardware, pipelines that survive failures, and servers I run myself. In most of it, the model brings evidence and a fixed rule decides what the system must never get wrong.',
  ],
  facts: [
    ['Studying', 'B.E. ECE, minor in Applied Mathematics, 2024 to 2028'],
    ['Based in', 'Ashrafieh, Beirut'],
    ['Next', 'Exchange at UAB Barcelona, spring 2027'],
    ['Languages', 'Arabic (native), English (fluent), French (DELF B1), Spanish (beginner)'],
  ],
  orgs: [
    ['Engineering Student Society', 'Web Development Officer', 'Built the ESS website, its members only card page and a blueprint style home redesign.'],
    ['IEEE AUB', 'Outreach Officer', 'One of five outreach officers for the student branch.'],
    ['ACM AUB', 'AI Committee', 'Outreach for collaborations with 42 Beirut, ZAKA and Berytech.'],
    ['IEEE WIE AUB', 'Member at Large', 'Volunteered at a high school engineering summer camp.'],
    ['Engineering Tutoring Center', 'Operations and Logistics', 'Work study position.'],
    ['Bridging the Gap', 'Outreach volunteer', 'Control systems workshops for high schools with robotic car kits, with Prof. Naseem Daher.'],
    ['MSFEA Pipeline Initiative', 'Volunteer', 'Three days at the High School Engineering and Design Day, August 2026.'],
    ['AUB Honor Society', 'Member', 'Since 2024.'],
  ],
  certificates: [
    ['1st place, AI4Purpose Hackathon', '2026', 'certs/ai4purpose-first-place.jpg'],
    ['Industry Program 5.0 Bootcamp, IEEE WIE and Amazon', '2026', 'certs/wie-amazon-bootcamp.pdf'],
    ['Harvard HSIL Hackathon, 7th edition', '2026', 'certs/harvard-team-byte.pdf'],
    ['Build It Weekend 8.0', '2026', 'certs/build-it-weekend.jpg'],
    ['High School Engineering and Design Day, volunteer', '2026', 'certs/aub-volunteering.pdf'],
    ['Dean’s Honor List, fall 2024', '2024', 'certs/dhl-fall-2024.pdf'],
    ['Dean’s Honor List, spring 2025', '2025', 'certs/dhl-spring-2025.pdf'],
    ['IEEE Python Bootcamp', '2025', 'certs/ieee-python-bootcamp.pdf'],
    ['DELF B1, French', '2023', 'certs/delf-b1.jpeg'],
  ],
  workshops: ['Hack The Box and Chimera cybersecurity workshops', 'AWS cloud workshops through IEEE WIE', 'IEEE technical workshops'],
  working: [['AWS Solutions Architect Associate (SAA-C03)', 'In progress'], ['NVIDIA Generative AI LLMs Associate (NCA-GENL)', 'In progress'], ['NVIDIA AI Infrastructure and Operations Associate (NCA-AIIO)', 'In progress'], ['HashiCorp Terraform Associate (004)', 'Planned'], ['Certified Kubernetes Administrator (CKA)', 'Planned']],
  outside: ['Formula 1', 'Cars and vehicle diagnostics', 'Basketball', 'Running', 'Strength training', 'Philosophy and history', 'Geopolitics'],
};

export const skills = [
  ['AI and machine learning', [['PyTorch', ['driver-index']], ['Reinforcement learning, DQN and PPO', ['driver-index']], ['Computer vision, YOLO and depth estimation', ['3ayn']], ['scikit-learn', ['automl']], ['LLM APIs: Gemini, GPT, DeepSeek, Bedrock', ['3ayn', 'bytemed', 'soc-pipeline', 'smart-lab', 'fire-reporting']], ['Local models with Ollama', ['homelab']], ['Retrieval augmented generation', ['edge-llm']]]],
  ['Languages', [['Python', ['driver-index', 'automl', 'bytemed', 'smart-lab']], ['Java', ['3ayn', 'fire-reporting']], ['JavaScript', ['soc-pipeline', 'club-websites']], ['C and C++', ['black-hole']], ['Verilog and SystemVerilog', ['dual-issue-cpu', 'fpga-labs', 'digital-safe']], ['RISC-V assembly', ['fpga-labs']], ['MATLAB', ['fourier', 'gantry']], ['SQL', ['smart-lab']], ['VHDL and MIPS assembly', [], 'Coursework']]],
  ['Backend and automation', [['FastAPI', ['bytemed', 'fire-reporting']], ['Flask', ['smart-lab']], ['Pydantic and Streamlit', ['bytemed']], ['n8n', ['fire-reporting', 'soc-pipeline', 'homelab']], ['Twilio and Meta WhatsApp Cloud API', ['fire-reporting']], ['DynamoDB, SQLite, Postgres, MariaDB', ['3ayn', 'smart-lab', 'homelab']]]],
  ['Cloud and infrastructure', [['AWS: Lambda, SAM, Bedrock, Polly and more', ['3ayn']], ['Docker', ['homelab', 'fire-reporting']], ['Linux', ['homelab', 'smart-lab']], ['WireGuard, nginx, Caddy and DNS', ['homelab']], ['Netlify and WordPress', ['club-websites']]]],
  ['Hardware, signals and control', [['Digital logic', ['8-bit', 'digital-safe']], ['Computer architecture', ['dual-issue-cpu', 'arm-riscv']], ['FPGA', ['fpga-labs']], ['Verification', ['dual-issue-cpu', 'digital-safe']], ['Embedded and GPIO', ['smart-lab', 'fpga-labs', 'science-fair']], ['Signal processing', ['fourier', 'leak-localizer']], ['Control systems', ['gantry']], ['Simulation: SUMO, TraCI, highway-env', ['driver-index']]]],
  ['Security and privacy', [['Threat intelligence enrichment', ['soc-pipeline']], ['Privacy by design', ['3ayn', 'homelab']], ['Local differential privacy', [], 'Research with Dr. Ibrahim Issa']]],
  ['On the bench', [['Arduino', ['science-fair']], ['Raspberry Pi', ['smart-lab']], ['PSpice, oscilloscopes and lab instruments', [], 'Coursework']]],
];

export const journey = [
  ['2026', [
    ['Nov', 'Accepted the Erasmus+ grant for UAB Barcelona, spring 2027'],
    ['Fall', 'TA and Coding Coach, EECE 330'],
    ['Fall', 'Started privacy research with Dr. Ibrahim Issa'],
    ['Oct', 'Unknown-dataset hackathon, EECE 490', 'project-automl.html'],
    ['Sep', '2nd place, Amazon Industry Program 5.0, with 3ayn', 'project-3ayn.html'],
    ['Fall', 'Joined IEEE AUB, ACM AI Committee, IEEE WIE and ETC'],
    ['Aug', 'Volunteered at High School Engineering and Design Day'],
    ['Spring', 'Finished VIPP 201A: report and presentation', 'project-driver-index.html'],
    ['Apr', 'ByteMed at the Harvard HSIL Hackathon', 'project-bytemed.html'],
    ['Mar', 'Build It Weekend 8.0'],
    ['Early', 'Elected ESS Web Development Officer'],
    ['Feb', '1st place, AI4Purpose Student Track', 'project-fire-reporting.html'],
    ['Jan', 'Joined Prof. Daher’s research group'],
  ]],
  ['2025', [
    ['Fall', 'TA, FEAA 200'],
    ['2025', 'AI-driven SOC pipeline, Technologia and 42 Beirut', 'project-soc-pipeline.html'],
  ]],
  ['2024', [
    ['Fall', 'Started ECE at AUB with a 30% merit scholarship'],
    ['Summer', 'Lebanese Baccalaureate, high distinction'],
    ['2024', 'Operations Manager, Nabd El Madina, until 2026'],
  ]],
  ['Earlier', [['2023', 'DELF B1 in French'], ['2018', 'National Science Fair, winner', 'project-science-fair.html'], ['2016', 'National Science Fair, winner', 'project-science-fair.html']]],
];

// Courses
const ECE = 'https://www.aub.edu.lb/Registrar/catalogue2026-27/ug/Pages/msfea-deceececoll.aspx';
const PDF = (n) => `https://www.aub.edu.lb/registrar/Documents/catalogue/undergraduate23-24/${n}.pdf`;
const CAT = 'https://www.aub.edu.lb/registrar/Pages/catalogue.aspx';
export const courseLink = (code) => ({ EECE: ECE, MATH: PDF('mathematics'), STAT: PDF('mathematics'), PHYS: PDF('physics'), CHEM: PDF('chemistry'), ENGL: PDF('english'), PSYC: PDF('psychology'), EDUC: PDF('education') }[code.split(' ')[0]] || CAT);

// Remaining terms as planned in November 2026. Titles marked as a category are still to confirm.
export const plan = [
  ['Spring 2027', 'Exchange at UAB Barcelona', [['', 'Cultures and Histories elective'], ['EECE 693', 'Neural Networks'], ['EECE 421', 'Computer Architecture'], ['EECE 350', 'Computer Networks'], ['EECE 439', 'Cloud Computing'], ['EECE 503P', 'Special topics']]],
  ['Summer 2027', 'AUB', [['INDE 410', 'Engineering Ethics'], ['ARAB 201', 'Arabic', 'If allowed this summer']]],
  ['Fall 2027', '21 credits', [['EECE 660', 'Control systems, graduate level'], ['EECE 661', 'Robotics'], ['EECE 430L', 'Web, Mobile, and Application Development Lab'], ['EECE 501', 'Final Year Project I'], ['', 'Hardware elective', 'To be chosen'], ['PHIL 200B', 'Philosophy'], ['CHEM 203', 'Chemistry Laboratory'], ['CMPS 262', 'Computer science elective']]],
  ['Spring 2028', '21 credits', [['EECE 380', 'Engineering Electromagnetics'], ['EECE 461', 'Control and robotics track'], ['EECE 502', 'Final Year Project II'], ['ARAB 201', 'Arabic', 'Unless taken in summer 2027'], ['EECE 311', 'Electronic Circuits'], ['EECE 503N', 'Special topics'], ['', 'Accelerator']]],
];

export const coursesMeta = [['GPA', '4.0'], ['Courses taken', '46'], ['Dean’s Honor List', 'Every term']];
export const tracks = [['Concentrations', 'Artificial Intelligence, Control and Robotics'], ['Focus areas', 'Computer Hardware Systems, Control and Intelligence Systems'], ['Minor', 'Applied Mathematics']];

export const terms = [
  ['Fall 2026', 'In progress', [
    ['EECE 460', 'Control Systems', 3, 'ece', 'Modelling LTI systems with transfer functions and state space, and designing closed-loop control.'],
    ['EECE 460L', 'Control Systems Lab', 1, 'ece', 'Designing controllers for physical systems and verifying them experimentally.'],
    ['EECE 490', 'Introduction to Machine Learning', 3, 'ece', 'Supervised and unsupervised learning, SVMs, HMMs, reinforcement learning and neural networks.'],
    ['INDE 301', 'Engineering Economy', 3, 'gen', 'Time value of money, rate of return, benefit-cost and comparing alternatives.'],
    ['MATH 210', 'Introduction to Analysis', 3, 'math', 'Completeness, sequences, compactness, continuity, differentiation and Riemann integration.'],
    ['CHLA 201', 'Ancient Near Eastern and Classical Civilisations', 3, 'gen', 'Readings from the ancient Near East and classical Greece.'],
    ['VIPP 301A', 'Vertically Integrated Project', 1, 'ece', 'Continuing the driver-aggressiveness research with Prof. Daher.'],
  ]],
  ['Summer 2026', '', [
    ['EECE 340', 'Signals and Systems', 3, 'ece', 'LTI systems, sampling, the z-transform, the DFT and intro communications.'],
    ['MATH 218', 'Linear Algebra with Applications', 3, 'math', 'Vector spaces, least squares, eigenvalues and eigenvectors.'],
    ['PHYS 212', 'Modern Physics', 3, 'sci', 'Relativity, quantum mechanics, atomic and nuclear physics.'],
  ]],
  ['Spring 2026', '', [
    ['EECE 311', 'Electronic Circuits', 3, 'ece', 'Transistor amplifiers, frequency response, feedback, op-amps and CMOS.'],
    ['EECE 321', 'Computer Organization', 3, 'ece', 'Assembly, datapath, control, cache and buses.'],
    ['EECE 321L', 'Computer Organization Lab', 1, 'ece', 'FPGA design, I/O, memory and microcontrollers.'],
    ['ENGL 206', 'Technical English', 3, 'gen', 'Technical writing and reports.'],
    ['SOAN 203', 'Introduction to Anthropology', 3, 'gen', 'Comparative study of human societies.'],
    ['VIPP 201A', 'Vertically Integrated Project', 1, 'ece', 'Entry into the autonomous vehicle research group.'],
  ]],
  ['Fall 2025', '', [
    ['EECE 310', 'Electronics', 3, 'ece', 'Diodes, MOSFETs and BJTs as amplifiers and switches.'],
    ['EECE 310L', 'Electric Circuits Lab', 1, 'ece', 'Instruments, filters, op-amps, rectifiers and transistor characteristics.'],
    ['EECE 320', 'Digital Systems Design', 3, 'ece', 'Combinational and sequential design and finite state machines.'],
    ['EECE 330', 'Data Structures and Algorithms', 3, 'ece', 'Sorting, searching, trees, heaps, graphs and analysis.'],
    ['PSYC 201', 'Introduction to Psychological Science', 3, 'gen', 'Principles and research in modern psychology.'],
    ['STAT 230', 'Probability and Random Variables', 3, 'math', 'Random variables, expectation, limit theorems, estimation and testing.'],
  ]],
  ['Summer 2025', '', [
    ['CHEM 202', 'Environmental Chemistry', 3, 'sci', 'Chemistry fundamentals applied to environmental problems.'],
    ['EECE 370', 'Electric Machines and Power', 3, 'ece', 'Three-phase circuits, transformers, generators and induction motors.'],
  ]],
  ['Spring 2025', '', [
    ['EDUC 211', 'The School and the Social Order', 3, 'gen', 'Teaching within social and cultural change.'],
    ['EECE 230', 'Computation and Programming', 3, 'ece', 'Structured and object-oriented programming in C++.'],
    ['EECE 290', 'Analog Signal Processing', 3, 'ece', 'Op-amps, filters, transients, Laplace and Fourier transforms.'],
    ['MATH 202', 'Differential Equations', 3, 'math', 'Vector calculus theorems, ODEs and the Laplace transform.'],
    ['MATH 211', 'Discrete Mathematics', 3, 'math', 'Logic, induction, counting, recurrences, graphs and trees.'],
  ]],
  ['Fall 2024', '', [
    ['EECE 210', 'Electric Circuits', 3, 'ece', 'Circuit analysis, transients, AC steady state and power.'],
    ['ENGL 203', 'Academic English', 3, 'gen', 'Critical reading and argumentative writing.'],
    ['FEAA 200', 'Intro to Engineering and Architecture', 3, 'gen', 'Design thinking with an interdisciplinary project.'],
    ['MATH 201', 'Calculus III', 3, 'math', 'Series, partial derivatives and multiple integrals.'],
    ['PHYS 210', 'Introductory Physics II', 3, 'sci', 'Fluids, thermodynamics, waves and optics.'],
    ['PHYS 210L', 'Introductory Physics Lab II', 1, 'sci', 'Mechanics, heat, waves and interferometry.'],
  ]],
  ['Transferred', 'Lebanese Baccalaureate', [
    ['MATH 101', 'Calculus I', 3, 'math', ''], ['MATH 102', 'Calculus II', 3, 'math', ''], ['PHYS 101', 'Introductory Physics I', 4, 'sci', ''],
    ['CHEM 101', 'General Chemistry I', 3, 'sci', ''], ['CHEM 101L', 'General Chemistry Lab I', 1, 'sci', ''], ['CHEM 102', 'General Chemistry II', 3, 'sci', ''],
    ['CHEM 102L', 'General Chemistry Lab II', 1, 'sci', ''], ['ARAB 102', 'Reading in Arab Heritage II', 3, 'gen', ''], ['ENGL 000', 'English, transfer', 3, 'gen', ''],
    ['HIST 102', 'Survey of Modern Europe', 3, 'gen', ''], ['PHIL 101', 'Applied Philosophy', 3, 'gen', ''],
  ]],
];

// Long form write ups shown on each project page under "In depth". A string is a paragraph, an array is a list.
export const details = {
  'driver-index': [
    ['The problem', 'Autonomous driving stacks assume the drivers around them are rational and follow the rules. Beirut traffic does not work that way, so a car needs a way to recognise an aggressive driver and plan around them.'],
    ['The index', 'A closed form score from four kinematic signals: AI = min(100, 100 × (0.5 s² + 0.2 a + 0.8 p² + 0.4 d)). Speed s is normalised over 150 km/h, absolute acceleration a over 5 m/s², proximity p is one minus the gap over 50 m when a lead car is within 50 m, and lateral drift d is normalised over 1.5 m. Below 35 is conservative, 35 to 70 is normal, 70 and above is aggressive.'],
    ['Validation', ['Every vehicle is scored twice by two assessors that never share data: one reads the simulation’s ground truth, the other sees only the noisy observation vector an agent would get.', 'Nine sensor noise models test how the score holds up when the sensors lie.', 'Agreement between the two assessors is what makes the score trustworthy.']],
    ['Data and simulation', ['Trained on UAH-DriveSet.', 'Recorded NGSIM US 101 freeway traffic replayed inside SUMO through TraCI.', 'Each car is drawn as a body ellipse plus an influence zone ellipse, sized and coloured by its score.']],
    ['Agents', ['DQN and PPO ablations in highway-env and SUMO, with the index as the reward signal.', 'A dynamic weight agent in PyTorch that predicts simplex constrained weights, with a gating network for regime changes.', 'The exploration bonus β and the social latency weight λ were reformulated, with a separate addendum on how the hyperparameters were chosen.']],
    ['Deliverables', 'A 27 page final report, a 22 slide presentation with a 15 minute script, and the hyperparameter methodology addendum, all for VIPP 201A in spring 2026. The work continues as VIPP 301A.'],
    ['What is next', ['A paper aimed at IEEE ITSC or the IEEE Transactions on Intelligent Transportation Systems.', 'A labelled dataset of aggressive drivers as ground truth, plus validation on highD and exiD.', 'Non Gaussian noise, CARLA co simulation and multi agent social latency reinforcement learning.']],
  ],
  '3ayn': [
    ['The problem', 'Most assistive apps answer in English and only speak when asked. 3ayn is Arabic first and built for a family rather than one user: the wearer, their guardians and one shared account.'],
    ['How it works', 'A phone camera or smart glasses describe scenes, text, objects, faces and directions out loud in Arabic. The split follows latency: social narration and the obstacle alarm run on the device, questions go to AWS. Voice commands are Arabic first: speak, watch, read, find and who.'],
    ['Hardware', 'Smart glasses with a camera and bone conduction audio, and a sensor cane with ultrasonic and time of flight sensing and haptic feedback. If the electronics fail, the cane still works as a normal white cane.'],
    ['My part', ['The backend on eleven AWS services: eight Java 21 Lambda handlers deployed from one SAM template.', 'The accessibility system: a high contrast black and yellow theme for the wearer and a navy theme for guardians.', 'Guardian consent as a server side state machine with six routes (start, request, consent, frame, stop, poll), checked on every camera frame so a revoked guardian is cut off at the server.', 'The distance and direction prototype: YOLO detection plus monocular depth estimation, with 25 passing tests.', 'Deployment, and input on the wearable hardware design.']],
    ['Decisions that mattered', ['It refuses safety questions it cannot answer, such as whether it is safe to cross.', 'The service worker caches the app shell but never an API response.', 'The Web Speech API instead of AWS Transcribe Streaming, because per minute billing does not work for a device that is always listening.', 'The business study found that Polly neural speech, not Bedrock, is 62 to 78 percent of the cost of each interaction.']],
    ['Team', 'Team Amazbytes: Carla Jaffal (software and AWS architecture), Marita Gereige (machine learning), William Chalhoub (machine learning and guardian systems), Mary Abou Rjeili (market research and business) and me. Mentored by Kshama Sharma of AWS.'],
    ['Result', 'Second place at the IEEE WIE AUB x Amazon Industry Program 5.0 on 15 September 2026, after a bootcamp in May and months of building. The team then joined an accelerator program. Native iOS and Android apps exist but are not deployed yet.'],
  ],
  'fire-reporting': [
    ['The idea', 'Report an emergency through an app people already use, with one message.'],
    ['How it works', ['A witness messages the number and a multi turn conversation on n8n collects what happened and where.', 'Each sender has a session stored in files with atomic writes, so a reply minutes late or a dropped thread does not lose the report.', 'A geocoding webhook on Nominatim turns the place into coordinates for the rest of the pipeline.', 'Java code scores severity from 0 to 100 using urgency, danger, people affected and reporter role, classifies keywords and ranks hotspots.', 'A FastAPI dispatch coordinator ranks stations by distance and equipment for the dashboard.']],
    ['My part', 'The conversation flow, the n8n workflows and the session store, plus the geocoding webhook that a teammate’s workflow consumed.'],
    ['After the hackathon', ['The project continues under the EU funded MEDAIGENCY programme (Interreg NEXT MED), where I own the WhatsApp side.', 'Moved the bot from the Twilio sandbox to the Meta WhatsApp Cloud API, and from a local ngrok tunnel to a VPS.', 'Added a public health intake flow next to fire reporting, and a batched report endpoint for dispatch.', 'AUB point of contact, with Imad H. Elhajj and Daniel Asmar, on three tracker items: post disaster damage assessment, a disaster fleet tracker and fire incident triage. Wrote the responses to the Ethics Advisory Board recommendations.']],
    ['Team', 'Hackabytes: William, Rayen Tabet, Celena, Moe and me.'],
    ['Result', 'First place in the Student Track of the AI4Purpose hackathon, 30 January to 1 February 2026, after a 48 hour build.'],
  ],
  'bytemed': [
    ['The problem', 'Triage starts with a patient describing how they feel in their own words. ByteMed turns that into a record a nurse can act on.'],
    ['How it works', ['The patient chats in plain language in a Streamlit app.', 'Gemini’s native function calling is bound to a Pydantic PatientContext schema, so the intake comes back as typed, validated JSON.', 'The nurse opens the record from a QR code and sees a clinical summary and suggested labs.', 'Uploaded lab reports are read by Gemini against the original symptoms, and abnormal values are flagged for specialist routing.', 'Three Streamlit apps (patient chat, nurse dashboard, results portal) share state through a session keyed handshake, with an n8n webhook downstream.']],
    ['My part', 'The FastAPI backend and the Gemini pipeline that turns a conversation into a record.'],
    ['Event and team', 'Harvard HSIL Hackathon, 7th edition, Beirut hub, 17 to 18 April 2026, on building high value health systems with AI. Team Byte: Marita Gereige, William Chalhoub, Charlie Haddad, Celena Saadeh and me.'],
    ['Writing', 'I wrote about it on LinkedIn in “The Magic Isn’t the Model, It’s the Handshake”.'],
  ],
  'automl': [
    ['The challenge', 'A six hour hackathon for EECE 490: one program receives tables it has never seen and must hand back predictions within 60 seconds each. Nothing can be tuned to a specific dataset.'],
    ['Reading the table', ['Columns are inferred from feature values only, never from the labels.', 'Missing value tokens are detected, numbers stored as text are parsed when 95 percent of them parse, and dates are expanded.', 'Identifier and constant columns are dropped.']],
    ['Choosing models on a budget', ['Every candidate’s cost is projected from a short timing probe, and anything that would overrun is skipped.', 'A greedy forward ensemble is compared with the best single model on out of fold predictions.', 'Thresholds are tuned for macro F1 on classification.', 'Clustering uses a tied covariance Gaussian mixture that ignores irrelevant columns.']],
    ['Never failing', 'A valid answer is written as soon as one exists, and the solver stops itself four seconds before the limit.'],
    ['Results', 'Tested on 29 tables across classification, regression and clustering. Against a strong baseline it gained 0.268 in clustering ARI and 0.038 in regression R². The slowest table finished in 29.3 seconds. Built with Carla Jaffal.'],
  ],
  'dual-issue-cpu': [
    ['Starting point', 'A working five stage RISC-V pipeline in Verilog from EECE 321.'],
    ['The extension', 'The pipeline issues two instructions per cycle, in order, whenever pairing them is safe. Deciding when it is safe is the whole project.'],
    ['Issue rules', 'Six rules decide whether two instructions can issue together. They cover data hazards inside the pair, memory port conflicts, write back conflicts, branches and load use hazards.'],
    ['Forwarding', 'A new forwarding path lets two dependent instructions sit in execute at the same time.'],
    ['Verification', 'Seven testbench cases, each written to force one rule to fire, checked in Icarus Verilog and GTKWave. 727 lines of RTL, built in 15 days.'],
  ],
  'smart-lab': [
    ['The idea', 'A student presses a button to start a session, describes what they plan to do, and gets a desk and a safety status. Sensors keep watching the room while they work.'],
    ['Who decides', 'An LLM turns the free text into structured requirements. A deterministic rules engine assigns the desk and the safety status. The LLM never picks the desk.'],
    ['Hardware', ['Raspberry Pi 4.', 'DHT11 for temperature and humidity, HC-SR04 ultrasonic for presence.', 'A push button to start, a buzzer and an RGB light for status.']],
    ['Software', 'A Flask student portal and an admin dashboard on SQLite.'],
    ['Status', 'In progress since September 2026, built solo.'],
  ],
  'leak-localizer': [
    ['The problem', 'The device targets water lost to leaks across the region. Leaks in buried plastic pipe are hard to locate, and the established correlators from companies like Echologics, Fluid Conservation Systems, Sewerin and Gutermann struggle with plastic.'],
    ['How it works', ['Two sensors listen at two points on the pipe.', 'The peak of the cross correlation between them gives the delay, and the delay gives the position.', 'A validity check on the peak replaces the specialist who normally reads the plot.', 'It is material aware: sound travels about three times slower in plastic than in cast iron.', 'Detection runs on the device with a small model.']],
    ['Status', 'A concept and simulation, submitted to Stars of Science as an R&D concept.'],
  ],
  'fourier': [
    ['The rule', 'No built in fft, conv or symbolic tools. Every transform is a Riemann sum approximation of the Fourier integral and every convolution is an explicit nested loop.'],
    ['Results', ['A Gaussian pulse gives a time bandwidth product of 0.080, matching the 1/(4π) bound.', 'The hand written convolution agrees with the convolution theorem to within 0.74 percent.', 'On a nine second recording of my voice, 82.5 percent of the energy sits below 3 kHz, so a 3.4 kHz low pass removes the broadband noise with 0.01 percent stopband leakage.', 'Reconstruction error is 1.3 × 10⁻⁸ from 8 kHz samples and 2.5 × 10⁻⁵ from 5 kHz, about two thousand times worse, and you can hear it below.']],
    ['Checking the work', 'A tests.m script checks every task against theory. 940 lines of MATLAB, a full report and four audio files.'],
  ],
  'fpga-labs': [
    ['FPGA half', ['Built week by week on a Digilent Nexys A7: hex to seven segment, a three bit ripple carry adder, a clock divider and decoder, then a first FSM with its testbench.', 'The midterm was a six state FSM, synthesised and downloaded to the board.']],
    ['Bare metal half', ['RISC-V assembly on a SparkFun RED-V with no OS, no drivers and no interrupts.', 'A seven segment counter that polls the mtime register directly, with increment, decrement and reset buttons.', 'A bit banged LCD driver written nibble by nibble against the controller’s timing spec.', 'GPIO and timers across labs 6 to 10.']],
    ['Partner', 'Jawad Kotaich.'],
  ],
  'arm-riscv': [
    ['The question', 'Should IoT deployments in Lebanon be built on ARM or on RISC-V, where every dollar counts?'],
    ['Method', 'Emulator benchmarks on QEMU and Spike, and a total cost of ownership model, instead of vendor claims.'],
    ['Findings', ['RISC-V costs about 6 percent of ARM over the product’s life, with no licence or royalties.', 'Its trusted code base is about 400 times smaller, but only as safe as the team building on it.', 'The recommendation is a blend: RISC-V for prototypes and sensors, ARM for critical systems, because that is what the data supported.']],
    ['Team', 'Rita Maria Kanaan, Gio Salame, Karl Moussawmai and me, for Ms. May Mikati in ENGL 206.'],
  ],
  '8-bit': [
    ['What it is', 'Clock, registers, ALU, memory and control logic, wired by hand on breadboards. Every register is a chip, every control signal is a wire, and one shared bus has one driver at a time.'],
    ['Why', 'To understand a computer from the gates up. It is the physical counterpart to the pipelined CPU I wrote in Verilog.'],
    ['Status', 'In its final phase.'],
  ],
  'digital-safe': [
    ['The design', 'A keypad encoder, a four digit FSM and a seven segment driver in Verilog, about 580 lines in total.'],
    ['Two keys at once', 'When two keys are pressed together, a parameter decides the outcome: the lowest wins, the highest wins or the press is rejected.'],
    ['Proving it', 'Self checking testbenches cover all 12 single presses and all 66 dual presses, 78 cases in total. Built with Karen El Helayel for EECE 320.'],
  ],
  'homelab': [
    ['Why', 'Open source and owning my data. That drove the choices: deSEC over Cloudflare, WireGuard over Tailscale, Proton over Gmail.'],
    ['Layout', ['A VPS and a GPU laptop joined by a WireGuard tunnel.', 'On the VPS, in Docker: Vaultwarden for passwords, Nextcloud with MariaDB for files and calendar, Joplin with Postgres for notes, Immich for photos.', 'On the laptop GPU: Ollama and Open WebUI.']],
    ['Networking', 'nginx at the edge routes traffic with ssl_preread, and Caddy is the reverse proxy, with certificates issued over DNS through deSEC. A major migration to a new VPS happened in September 2026.'],
    ['Alfred', ['A personal assistant on n8n that sends a digest every three hours with my Joplin to dos and the Open-Meteo weather.', 'Answers commands on demand, including live server health.', 'Sorts email from two Gmail accounts and Proton Mail with a local qwen model through Ollama.', 'The messaging layer can switch between WhatsApp and Signal without touching the automations. My Alfred is moving to Signal so the WhatsApp number can serve MEDAIGENCY.']],
  ],
  'soc-pipeline': [
    ['The event', 'Technologia x 42 Beirut, Lebanon’s first agentic AI and cybersecurity hackathon, in 2025.'],
    ['The pipeline', ['Reads firewall logs and filters by severity, anomaly score and action before any model runs.', 'Enriches every source IP from AbuseIPDB, VirusTotal, AlienVault OTX and GeoIP.', 'If an enrichment call times out, the event goes through with less context instead of being dropped.', 'Three LLM agents (GPT, Gemini and DeepSeek) write incident summaries, compared side by side.']],
    ['My part', 'The n8n pipeline and the prompts.'],
  ],
  'science-fair': [
    ['2016', 'A water leak detector, winner at the National Science Fair in Lebanon.'],
    ['2018', 'An Arduino fire detection system for the home with phone alerts, winner again.'],
    ['The thread', 'Read a sensor, decide when it matters, and alert a person fast. The same idea sits behind the 2026 leak localizer.'],
  ],
  'gantry': [
    ['The problem', 'Moving a hanging load quickly makes it swing. The controller has to bring the cart to its target position and leave the load still when it arrives.'],
    ['Where it stands', ['Phase one is done: a design and modelling notebook and a MATLAB model of the cart and load.', 'An anti sway interface is built for commanding moves and watching the swing.', 'The progress report went in on 21 October 2026. Hardware comes next.']],
    ['Hardware', 'A 12 V DC gearmotor with a 6.3 to 1 reduction and a Hall encoder drives the cart along a linear guide.'],
    ['Team', 'Team 5 in EECE 460 Control Systems.'],
  ],
  'edge-llm': [
    ['The goal', 'Run a language model on local hardware and ground its answers in a set of documents through retrieval augmented generation.'],
    ['Status', 'In progress for EECE 490, built with Carla Jaffal.'],
  ],
  'club-websites': [
    ['Engineering Student Society', ['Built and ran the ESS website on WordPress with the Divi theme on AUB Sites.', 'A members only Member Card page behind per user login, with access granted by AUB IT.', 'A blueprint style home redesign in ivory, navy and teal, built through a Divi code module.', 'No plugin uploads or FTP on AUB Sites, so everything is done in the builder or in custom CSS.', 'Day to day site work passed to a friend in October 2026.']],
    ['AIM AI Weekend', 'Built static first for AI Mission at MSFEA. The site files are hosted on Netlify and loaded into AUB Sites through Divi Theme Options.'],
  ],
  'black-hole': [
    ['Stage one', 'Photon paths in 2D, bent by the Schwarzschild geodesic equation, to see lensing appear.'],
    ['Stage two', 'A ray tracer on the CPU.'],
    ['Stage three', 'GPU compute shaders.'],
    ['The rule', 'A from scratch learning project with every line written by hand. It is at an early stage.'],
  ],
};
