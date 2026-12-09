export const PROFILE_CONFIG = {
  name: 'Afraz Ahamed',
  location: 'Kolkata, West Bengal, India',
  education: 'B.Tech CSE (IoT, Cybersecurity & Blockchain), Heritage Institute of Technology, Kolkata',
  coreStack: ['C', 'Kotlin', 'Jetpack Compose', 'React', 'JavaScript/TypeScript', 'Linux CLI', 'Supabase', 'Firebase', 'Git/GitHub', 'Three.js', 'GSAP'],
  email: 'TODO: replace email',
  socials: {
    github: 'https://github.com/Afraz-Dev-Pro',
    linkedin: 'https://www.linkedin.com/in/afraz-ahamed-94601442b/',
    leetcode: 'https://leetcode.com/u/xCa0myvmUz/',
    codeforces: 'https://codeforces.com/profile/afrazvonlifa',
  },
  previousPortfolioUrl: 'https://afrazportfolio.vercel.app/',
  web3formsAccessKey: 'TODO: add free Web3Forms access key',
};

export const projects = [
  {
    id: 'story-drafting', title: 'Interactive Fiction & Story-Drafting Platform', kind: 'Web',
    stack: ['React', 'Supabase', 'GitHub', 'Vercel'],
    description: 'Multi-user story drafting with a monochrome starfield, interactive opening book, character vision boards, and a plot-connecting constellation chart.',
    screenshot: null,
    repositoryUrl: 'https://github.com/Afraz-Dev-Pro/Book-Lover-WebSite',
    liveUrl: 'https://novalore.vercel.app/',
    links: [
      { label: 'Open live website', url: 'https://novalore.vercel.app/' },
      { label: 'Source code', url: 'https://github.com/Afraz-Dev-Pro/Book-Lover-WebSite' },
    ],
  },
  {
    id: 'campusos', title: 'CampusOS', kind: 'Android',
    stack: ['Kotlin', 'Jetpack Compose', 'Room DB', 'ML Kit'],
    description: 'Offline-first student utility with class timetable, attendance Bunk Meter, BigDecimal UPI expense splitter, document scanner, and native PDF generator.',
    repositoryUrl: 'https://github.com/Afraz-Dev-Pro/Afraz-CampusOS',
    releaseUrl: 'https://github.com/Afraz-Dev-Pro/Afraz-CampusOS/releases/tag/V1.8A',
    screenshots: [
      'dashboard-today.jpg', 'classes-timetable.jpg', 'classes-attendance.jpg',
      'classes-assignments-syllabus.jpg', 'academic-sgpa-cgpa.jpg', 'academic-pyq.jpg',
      'finance-expenses.jpg', 'finance-add-expense.jpg', 'finance-group-splits.jpg',
      'finance-split-create.jpg', 'finance-custom-shares.jpg', 'toolkit-study.jpg',
      'toolkit-focus-wallet.jpg', 'hackhub-teammates.jpg', 'hackhub-events.jpg',
      'theme-presets.jpg', 'theme-custom-hex.jpg', 'theme-custom-save.jpg',
    ].map((image) => `https://raw.githubusercontent.com/Afraz-Dev-Pro/Afraz-CampusOS/main/assets/screenshots/${image}`),
    links: [
      { label: 'Source code', url: 'https://github.com/Afraz-Dev-Pro/Afraz-CampusOS' },
      { label: 'Release & APK', url: 'https://github.com/Afraz-Dev-Pro/Afraz-CampusOS/releases/tag/V1.8A' },
    ],
  },
  {
    id: 'afraga', title: 'Afraga', kind: 'Android',
    stack: ['Kotlin', 'Material 3'],
    description: 'Customized dark-mode manga discovery and reading app based on Mihon, with a floating glassmorphic dock, multi-source extension search, and local profile customization.',
    screenshot: null,
    repositoryUrl: 'https://github.com/Afraz-Dev-Pro/Afraga',
    links: [{ label: 'Source code', url: 'https://github.com/Afraz-Dev-Pro/Afraga' }],
  },
  {
    id: 'cyber-linux-lab', title: 'Cybersecurity & Linux Lab', kind: 'Cybersecurity',
    stack: ['Deloitte Cyber Job Simulation', 'MasterCard Cybersecurity Job Simulation', 'OverTheWire: Bandit'],
    description: 'Cyber job simulations and Linux CLI wargames.',
    screenshot: null,
    credentials: [
      { id: 'walmart', title: 'Walmart Completion Certificate', issuer: 'Walmart · Forage', type: 'CERTIFICATE', summary: 'View the Forage completion certificate.', credentialUrl: 'https://www.theforage.com/completion-certificates/prBZoAihniNijyD6d/oX6f9BbCL9kJDJzfg_prBZoAihniNijyD6d_6af843c9291935b560d76a33_1794722735103_completion_certificate.pdf', accent: '#86EFAC' },
      { id: 'mastercard-cyber', title: 'Mastercard Cybersecurity Job Simulation', issuer: 'Mastercard · Forage', type: 'CERTIFICATE', summary: 'View the Forage completion certificate.', credentialUrl: 'https://www.theforage.com/completion-certificates/mfxGwGDp6WkQmtmTf/vcKAB5yYAgvemepGQ_mfxGwGDp6WkQmtmTf_6af843c9291935b560d76a33_1794681119044_completion_certificate.pdf', accent: '#FCA5A5' },
      { id: 'deloitte-cyber', title: 'Deloitte Cyber Job Simulation', issuer: 'Deloitte · Forage', type: 'CERTIFICATE', summary: 'View the Forage completion certificate.', credentialUrl: 'https://www.theforage.com/completion-certificates/9PBTqmSxAf6zZTseP/E9pA6qsdbeyEkp3ti_9PBTqmSxAf6zZTseP_6af843c9291935b560d76a33_1794656517169_completion_certificate.pdf', accent: '#86EFAC' },
      { id: 'overthewire-bandit', title: 'OverTheWire: Bandit', issuer: 'OverTheWire', type: 'LINUX WARGAME', summary: 'Linux CLI practice through progressive levels.', programUrl: 'https://overthewire.org/wargames/bandit/', credentialUrl: null, accent: '#FDBA74' },
    ],
    links: [
      { label: 'Walmart Certificate', url: 'https://www.theforage.com/completion-certificates/prBZoAihniNijyD6d/oX6f9BbCL9kJDJzfg_prBZoAihniNijyD6d_6af843c9291935b560d76a33_1794722735103_completion_certificate.pdf' },
      { label: 'Mastercard Certificate', url: 'https://www.theforage.com/completion-certificates/mfxGwGDp6WkQmtmTf/vcKAB5yYAgvemepGQ_mfxGwGDp6WkQmtmTf_6af843c9291935b560d76a33_1794681119044_completion_certificate.pdf' },
      { label: 'Deloitte Certificate', url: 'https://www.theforage.com/completion-certificates/9PBTqmSxAf6zZTseP/E9pA6qsdbeyEkp3ti_9PBTqmSxAf6zZTseP_6af843c9291935b560d76a33_1794656517169_completion_certificate.pdf' },
      { label: 'OverTheWire: Bandit', url: 'https://overthewire.org/wargames/bandit/' },
    ],
  },
  {
    id: 'afraz-kolkata', title: 'Afraz Kolkata', kind: 'Android',
    stack: ['Native Android', 'Kotlin'],
    description: 'Native Android utility application iterated across multiple APK releases.',
    repositoryUrl: 'https://github.com/Afraz-Dev-Pro/Afraz-Kolkata',
    releaseUrl: 'https://github.com/Afraz-Dev-Pro/Afraz-Kolkata/releases',
    screenshots: ['home.png', 'places.png', 'food.png', 'place-detail.png', 'food-detail.png', 'planner.png'].map((image) => `https://raw.githubusercontent.com/Afraz-Dev-Pro/Afraz-Kolkata/main/assets/screenshots/${image}`),
    links: [
      { label: 'Source code', url: 'https://github.com/Afraz-Dev-Pro/Afraz-Kolkata' },
      { label: 'Releases & APK', url: 'https://github.com/Afraz-Dev-Pro/Afraz-Kolkata/releases' },
    ],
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
  'LINKED: GITHUB      -> GITHUB.COM/AFRAZ-DEV-PRO',
  'LINKED: LINKEDIN    -> LINKEDIN.COM/IN/AFRAZ-AHAMED-94601442B/',
  'LINKED: LEETCODE    -> LEETCODE.COM/U/XCA0MYVMUZ/',
  'LINKED: CODEFORCES  -> CODEFORCES.COM/PROFILE/AFRAZVONLIFA',
  '',
  'LAUNCHING ANDROID_EMULATOR --APPS=CAMPUSOS, AFRAGA, AFRAZ KOLKATA [ OK ]',
  'afraz@AFRAZ.SYS:~$ _',
];

export const hardwareNodes = [
  { id: 'GPU_RTX_4050', label: 'GPU / RTX 5090', spec: 'GeForce RTX 5090 · graphics compute', position: [-1.4, 0.2, 0.48], color: '#FB7185' },
  { id: 'CPU_Chip', label: 'CPU', spec: 'Compute · Systems design', position: [0.15, 0.28, 0.44], color: '#F4C95D' },
  { id: 'Motherboard_Core', label: 'Security Enclave', spec: 'Secure core · Linux', position: [0.05, 0.05, -0.12], color: '#22C55E' },
  { id: 'NVMe_Drives', label: 'NVMe Storage', spec: 'Persistence · Data', position: [1.18, 0.31, 0.28], color: '#FB923C' },
];

export const telemetryFallback = {
  github: { label: 'GitHub contributions', value: 'Loading all-time total…', detail: 'Contribution graph total' },
  leetcode: { label: 'LeetCode', value: 'Practice in progress', detail: 'Live query disabled; browser CORS' },
  codeforces: { label: 'Codeforces', value: 'Competitive programming', detail: 'Profile stats can refresh silently' },
};
