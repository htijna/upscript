// Edit these values before deploying live.
// To receive real email submissions for free without a backend, paste a Web3Forms
// access key (https://web3forms.com) or a Formspree endpoint (https://formspree.io).
export const SITE_CONFIG = {
  companyName: 'UpScripts',
  siteUrl: 'https://theupscript.vercel.app',
  location: 'Thrissur, Kerala',
  locationFull: 'Thrissur, Kerala, India',
  email: '[YOUR_EMAIL]',
  phone: '[YOUR_PHONE]',
  // Digits only with country code for WhatsApp links (e.g. '919876543210')
  whatsappNumber: '',
  // Optional: paste your free Web3Forms access key OR Formspree endpoint URL
  web3formsAccessKey: '',
  formspreeEndpoint: '',
  batchDates: 'Rolling Admissions / Jan 2027 – Mar 2027',
  socials: {
    linkedin: 'https://linkedin.com',
    instagram: 'https://instagram.com',
    github: 'https://github.com',
  },
};

export const SERVICES = [
  {
    id: 'web-design-development',
    title: 'Web Design & Development',
    description:
      'Modern, responsive websites and full-stack web apps built for speed and usability.',
    tag: 'Full-Stack & UI',
    icon: 'Globe',
  },
  {
    id: 'network-design',
    title: 'Network Design & Troubleshooting',
    description:
      'Reliable network architecture, configuration, diagnostics, and performance optimization.',
    tag: 'Infrastructure',
    icon: 'Network',
  },
  {
    id: 'cybersecurity-testing',
    title: 'Cybersecurity Testing',
    description:
      'Vulnerability assessments, penetration testing, and security hardening to keep systems safe.',
    tag: 'Offensive Security',
    icon: 'ShieldCheck',
  },
  {
    id: 'digital-transformation',
    title: 'Digital Transformation',
    description:
      'Helping businesses modernize legacy workflows with smart automation and cloud-ready solutions.',
    tag: 'Cloud & Automation',
    icon: 'Workflow',
  },
  {
    id: 'technical-support',
    title: 'Technical Support',
    description:
      'Dedicated, responsive IT support to resolve hardware, software, and infrastructure issues quickly.',
    tag: '24/7 Reliability',
    icon: 'Headset',
  },
  {
    id: 'data-recovery',
    title: 'Data Recovery',
    description:
      'Safe, structured recovery solutions for lost, corrupted, or inaccessible business data.',
    tag: 'Continuity',
    icon: 'HardDriveDownload',
  },
];

export const PORTFOLIO_PROJECTS = [
  {
    id: 'finpulse-commerce',
    title: 'FinPulse Cloud Portal',
    category: 'Web Apps',
    client: 'Regional Retail & Billing Group',
    summary:
      'High-speed multi-branch billing and inventory web platform engineered with real-time sync and role-based access.',
    impact: '3.4× faster checkout',
    metrics: [
      { label: 'Page Load', value: '0.7s' },
      { label: 'Uptime', value: '99.98%' },
      { label: 'Branches Live', value: '14' },
    ],
    stack: ['React', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
    visualType: 'web',
    challenge:
      'Legacy desktop spreadsheets caused inventory mismatches across 14 outlets and delayed end-of-day reconciliation.',
    solution:
      'Architected a responsive full-stack SPA with optimistic offline-ready caching, automated GST-ready invoicing, and real-time executive analytics.',
  },
  {
    id: 'sentinel-pentest',
    title: 'Sentinel API Hardening',
    category: 'Cybersecurity',
    client: 'Healthcare Diagnostics Network',
    summary:
      'End-to-end web application penetration test, OWASP remediation, and automated CI security gates.',
    impact: '27 critical flaws closed',
    metrics: [
      { label: 'Audit Scope', value: '42 Endpoints' },
      { label: 'Critical Fixed', value: '100%' },
      { label: 'Retest Score', value: 'A+' },
    ],
    stack: ['OWASP Top 10', 'Burp Suite', 'Zero-Trust', 'TLS 1.3'],
    visualType: 'security',
    challenge:
      'Patient report portals exposed weak session tokens and misconfigured API authorization headers prior to public rollout.',
    solution:
      'Executed grey-box penetration testing, delivered reproducible proof-of-concepts, enforced strict RBAC, and verified every patch via re-audit.',
  },
  {
    id: 'campus-mesh-net',
    title: 'CampusMesh Core Network',
    category: 'Networking',
    client: 'Higher-Ed Institution, Kerala',
    summary:
      'Segmented VLAN architecture, redundant fiber uplinks, and automated traffic diagnostics for 2,500+ concurrent devices.',
    impact: '68% lower latency',
    metrics: [
      { label: 'Peak Clients', value: '2,500+' },
      { label: 'Latency Drop', value: '-68%' },
      { label: 'VLAN Zones', value: '12' },
    ],
    stack: ['VLAN / OSPF', 'Firewall HA', 'SNMP Monitoring', 'Wi-Fi 6'],
    visualType: 'network',
    challenge:
      'Flat subnet architecture caused broadcast storms, frequent exam-lab dropouts, and zero visibility into bandwidth bottlenecks.',
    solution:
      'Redesigned the L2/L3 switching topology with isolated academic/guest VLANs, failover routing, and a real-time SNMP telemetry dashboard.',
  },
  {
    id: 'flowops-automation',
    title: 'FlowOps ERP Bridge',
    category: 'Automation',
    client: 'Manufacturing & Logistics Firm',
    summary:
      'Paperless dispatch workflow and automated cloud backup pipeline eliminating manual data entry across departments.',
    impact: '18 hrs/wk saved',
    metrics: [
      { label: 'Manual Work', value: '-82%' },
      { label: 'Backup RPO', value: '15 min' },
      { label: 'Data Accuracy', value: '99.9%' },
    ],
    stack: ['Python', 'FastAPI', 'Docker', 'Cloud Storage'],
    visualType: 'automation',
    challenge:
      'Order dispatches relied on fragmented email threads and local hard drives vulnerable to accidental deletion and corruption.',
    solution:
      'Built an automated document-routing engine paired with encrypted incremental cloud backups and instant point-in-time recovery verification.',
  },
  {
    id: 'vault-data-rescue',
    title: 'Enterprise RAID Recovery',
    category: 'Cybersecurity',
    client: 'Architectural Consultancy',
    summary:
      'Structured sector-level recovery of degraded NAS volumes containing 6+ years of active CAD drawings and project archives.',
    impact: '99.4% files restored',
    metrics: [
      { label: 'Recovered', value: '4.2 TB' },
      { label: 'Integrity', value: '99.4%' },
      { label: 'Turnaround', value: '48 hrs' },
    ],
    stack: ['RAID-5 Rebuild', 'Forensic Imaging', 'Checksum Verify', '3-2-1 Backup'],
    visualType: 'recovery',
    challenge:
      'Dual-drive controller failure locked an entire design studio out of active client blueprints days before submission.',
    solution:
      'Performed read-only forensic cloning, reconstructed parity blocks cleanly, validated file checksums, and deployed an automated offsite backup strategy.',
  },
  {
    id: 'edutrack-intern-hub',
    title: 'UpScripts Studio LMS',
    category: 'Web Apps',
    client: 'Internal Engineering Platform',
    summary:
      'Interactive sprint tracker, Git code-review workflow, and verifiable certificate portal powering our student internship cohorts.',
    impact: '100% project-verified',
    metrics: [
      { label: 'Tracks', value: '4 Core' },
      { label: 'Code Reviews', value: 'Weekly' },
      { label: 'Verification', value: 'QR / ID' },
    ],
    stack: ['React', 'Vite', 'REST APIs', 'Git Workflow'],
    visualType: 'web',
    challenge:
      'Students needed an industry-grade workflow with real PR reviews, sprint milestones, and cryptographically verifiable completion credentials.',
    solution:
      'Created a minimalist engineering workspace where interns ship production tasks, log architecture notes, and publish live portfolio demos.',
  },
];

export const INTERNSHIP_TRACKS = [
  {
    title: 'Web Development',
    skills: 'React, Tailwind, Modern UI & Deployment',
    duration: '12 Weeks • Live Projects',
  },
  {
    title: 'Networking',
    skills: 'Routing, Switching, VLANs & Diagnostics',
    duration: '12 Weeks • Lab + Topology',
  },
  {
    title: 'Cybersecurity',
    skills: 'VAPT, OWASP, Recon & System Hardening',
    duration: '12 Weeks • Hands-On Audits',
  },
  {
    title: 'Python / Full-Stack',
    skills: 'APIs, Databases, Automation & Cloud',
    duration: '12 Weeks • End-to-End Build',
  },
];

export const INTERNSHIP_STEPS = [
  {
    step: '01',
    title: 'Apply',
    description:
      'Choose your track, share your curiosity and current skill level—no prior corporate experience needed.',
  },
  {
    step: '02',
    title: 'Work on Real Projects',
    description:
      'Collaborate in guided sprints, write production-grade code or security reports, and receive mentor reviews.',
  },
  {
    step: '03',
    title: 'Earn Experience & Certificate',
    description:
      'Graduate with deployed portfolio work, real engineering confidence, and a verified UpScripts completion certificate.',
  },
];

export const VALUE_PILLARS = [
  {
    title: 'Practical Engineering',
    description:
      'We build maintainable, clean systems grounded in real-world performance—never over-engineered bloat or fragile templates.',
    metric: 'Production-First',
  },
  {
    title: 'Security-First Mindset',
    description:
      'From network topology to web APIs, security hardening and data resilience are baked into every architecture from day one.',
    metric: 'Zero-Trust Ready',
  },
  {
    title: 'Transparent Delivery',
    description:
      'Clear timelines, direct communication with engineers in Thrissur, and predictable milestones with zero hidden surprises.',
    metric: 'Milestone Clarity',
  },
];

export const CONTACT_SUBJECTS = [
  'Web Design & Development',
  'Network Design & Troubleshooting',
  'Cybersecurity Testing',
  'Digital Transformation',
  'Technical Support',
  'Data Recovery',
  'Internship Application',
  'General Inquiry',
];
