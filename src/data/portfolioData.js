export const PROFILE_CONFIG = {
  name: 'Afraz Ahamed',
  location: 'Kolkata, West Bengal, India',
  education: 'B.Tech CSE (IoT, Cybersecurity & Blockchain), Heritage Institute of Technology, Kolkata',
  coreStack: ['C', 'Kotlin', 'Jetpack Compose', 'React', 'JavaScript/TypeScript', 'Linux CLI', 'Supabase', 'Firebase', 'Git/GitHub', 'Three.js', 'GSAP'],
  email: 'TODO: replace email',
  socials: {
    github: 'https://github.com/afraz', // TODO: replace handle
    linkedin: 'https://linkedin.com/in/afraz', // TODO: replace handle
    leetcode: 'https://leetcode.com/u/afraz', // TODO: replace handle
    codeforces: 'https://codeforces.com/profile/afraz', // TODO: replace handle
  },
  web3formsAccessKey: 'TODO: add free Web3Forms access key',
};

export const projects = [
  {
    id: 'story-drafting', title: 'Interactive Fiction & Story-Drafting Platform', kind: 'Web',
    stack: ['React', 'Supabase', 'GitHub', 'Vercel'],
    description: 'Multi-user drafting with a purple-and-white starry aesthetic, interactive 3D opening book, character vision boards, and a plot-connecting constellation chart.',
    screenshot: null,
  },
  {
    id: 'campusos', title: 'CampusOS', kind: 'Android',
    stack: ['Kotlin', 'Jetpack Compose', 'Room DB', 'ML Kit'],
    description: 'Offline-first student utility with class timetable, attendance Bunk Meter, BigDecimal UPI expense splitter, document scanner, and native PDF generator.',
    screenshot: null,
  },
  {
    id: 'afraga', title: 'Afraga', kind: 'Android',
    stack: ['Kotlin', 'Material 3'],
    description: 'Customized dark-mode manga discovery and reading app based on Mihon, with a floating glassmorphic dock, multi-source extension search, and local profile customization.',
    screenshot: null,
  },
  {
    id: 'cyber-linux-lab', title: 'Cybersecurity & Linux Lab', kind: 'Cybersecurity',
    stack: ['Deloitte Cyber Job Simulation', 'MasterCard Cybersecurity Job Simulation', 'OverTheWire: Bandit'],
    description: 'Cyber job simulations and Linux CLI wargames.',
    screenshot: null,
  },
  {
    id: 'afraz-kolkata', title: 'Afraz Kolkata', kind: 'Android',
    stack: ['Native Android', 'Kotlin'],
    description: 'Native Android utility application iterated across multiple APK releases.',
    screenshot: null,
  },
];

export const terminalBootLines = [
  'INITIATING BOOTLOADER...',
  'CONNECTING TO CORES: AFRAZ.SYS...',
  'INITIATING... [ OK ]',
  '',
  'USER: AFRAZ://DEVELOPER-CYBERSECURITY-ARCHITECT//APP-DEVELOPER//SOFTWARE-DEVELOPER//LEETCODER//CODEFORCES-CODER',
  '',
  'MOUNTING EXTERNAL_NODES...',
  'LINKED: GITHUB      -> GITHUB.COM/AFRAZ',
  'LINKED: LINKEDIN    -> LINKEDIN.COM/IN/AFRAZ',
  'LINKED: LEETCODE    -> LEETCODE.COM/U/AFRAZ',
  'LINKED: CODEFORCES  -> CODEFORCES.COM/PROFILE/AFRAZ',
  '',
  'LAUNCHING ANDROID_EMULATOR --APPS=CAMPUSOS, AFRAGA, AFRAZ KOLKATA [ OK ]',
  'afraz@AFRAZ.SYS:~$ _',
];

export const hardwareNodes = [
  { id: 'GPU_RTX_4050', label: 'GPU / RTX 4050', spec: 'Graphics · CUDA compute', position: [-1.4, 0.2, 0.48], color: '#38BDF8' },
  { id: 'CPU_Chip', label: 'CPU', spec: 'Compute · Systems design', position: [0.15, 0.28, 0.44], color: '#818CF8' },
  { id: 'Motherboard_Core', label: 'Security Enclave', spec: 'Secure core · Linux', position: [0.05, 0.05, -0.12], color: '#22C55E' },
  { id: 'NVMe_Drives', label: 'NVMe Storage', spec: 'Persistence · Data', position: [1.18, 0.31, 0.28], color: '#38BDF8' },
];

export const telemetryFallback = {
  github: { label: 'GitHub contributions', value: 'Building in public', detail: 'Connect profile handle to refresh' },
  leetcode: { label: 'LeetCode', value: 'Practice in progress', detail: 'Live query disabled; browser CORS' },
  codeforces: { label: 'Codeforces', value: 'Competitive programming', detail: 'Profile stats can refresh silently' },
};
