// Single source of truth for portfolio content (from resume + GitHub profile).

export const PROFILE = {
  name: 'Nikhil Kumar Jain',
  headline: 'MERN Stack Developer · Full Stack Engineer',
  email: 'nikhil.wevois@gmail.com',
  github: 'https://github.com/nikhilkumarjain09',
  githubUser: 'nikhilkumarjain09',
  linkedin: 'https://www.linkedin.com/in/nikhil-kumar-jain-b05909278',
  website: 'https://nikhilkumarjain.netlify.app',
  resume: '/Nikhil_Kumar_Jain_Resume.pdf',
  summary:
    'MERN Stack Developer and Full Stack Engineer with 4+ years of experience building scalable web applications and SaaS platforms with MongoDB, Express.js, React.js and Node.js, plus Next.js, TypeScript and PostgreSQL. Strong in RESTful API design, JWT/OAuth 2.0 authentication, RBAC, real-time systems, third-party integrations and CI/CD on AWS, Azure and GCP.',
}

export const ROLES = [
  'MERN Stack Developer',
  'Full Stack Engineer',
  'Technical Project Manager',
  'AI-Powered SaaS Builder',
]

export interface ExperienceItem {
  company: string
  role: string
  period: string
  product?: string
  link?: string
  description: string
  highlights: string[]
  tech: string[]
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    company: 'Vimovi Global Tech Pvt Ltd',
    role: 'Technical Project Manager & Developer (Part-time)',
    period: 'Aug 2026 – Present',
    product: 'Pyngyn ClientSpace · Client Management SaaS · Remote',
    link: 'https://app.pyngyn.ai',
    description:
      'Leading Pyngyn ClientSpace from scratch to customer use, owning priorities and releases while developing hands-on.',
    tech: ['React.js', 'Node.js', 'REST APIs', 'WebSockets', 'Zoho Books', 'Tally'],
    highlights: [
      'Led Pyngyn ClientSpace from zero to customer use, owning roadmap priorities and releases.',
      'Built REST APIs, a real-time connection API and notification, billing and email-sending APIs.',
      'Integrated Zoho Books and Tally accounting tools; enhanced client-management workflows on the frontend.',
      'Accelerated delivery, refactoring and debugging with AI-assisted development (Cursor, Claude Code, OpenAI Codex).',
    ],
  },
  {
    company: 'Vimovi Global Tech Pvt Ltd',
    role: 'Senior Software Engineer',
    period: 'Jan 2025 – Jun 2026',
    product: 'Pyngyn · AI-Powered Project Management SaaS · Remote',
    link: 'https://workspace.pyngyn.ai',
    description:
      'Built Pyngyn from scratch into a production-ready AI-powered project management SaaS in an Agile team.',
    tech: ['React.js', 'Redux Toolkit', 'Node.js', 'Express.js', 'Docker', 'Azure', 'AWS', 'GCP', 'Jest', 'Playwright'],
    highlights: [
      'Delivered 15+ end-to-end full-stack features across project management, workflow automation and AI productivity modules.',
      'Built 30+ reusable React.js components with Redux Toolkit, cutting new-feature development time by ~40%.',
      'Designed scalable RESTful APIs with Node.js and Express.js, with JWT authentication and RBAC; integrated AI capabilities.',
      'Owned CI/CD and production deployments on Azure, AWS and GCP using GitHub Actions, Docker and Linux.',
      'Optimized API response times by 25% and page load times by 30% through performance tuning.',
    ],
  },
  {
    company: 'Jellies Business Cloud',
    role: 'Freelance Software Engineer',
    period: 'Oct 2024 – Dec 2024',
    description: 'Delivered full-stack web and mobile solutions for business clients.',
    tech: ['React.js', 'REST APIs', 'Payment Gateways'],
    highlights: ['Shipped React.js UIs with REST API and payment gateway integrations.'],
  },
  {
    company: 'Sonant Technologies Pvt. Ltd.',
    role: 'Software Engineer',
    period: 'Jun 2022 – Oct 2024',
    product: 'Jaipur (Remote)',
    description: 'Built full-stack web and cross-platform apps, including accessibility products and real-time streaming.',
    tech: ['React.js', 'Node.js', 'Java', 'Flutter', 'Python', 'Socket.IO', 'Firebase'],
    highlights: [
      'Built full-stack web and cross-platform apps with React.js, Node.js, Java, Flutter and Python, including REST APIs and Flutter plugins.',
      'Contributed to SIGNey, an accessibility platform translating text, speech and images into Indian Sign Language.',
      'Built a Python/Socket.IO server streaming real-time Unity frames to browsers with low latency; integrated Firebase.',
    ],
  },
]

export interface ProjectItem {
  id: string
  title: string
  tagline: string
  desc: string
  metrics?: string[]
  tech: string[]
  github?: string
  demo?: string
  kind: 'Live Product' | 'Production SaaS' | 'Engineering'
  accent: string // tailwind gradient stops
  shape: 'network' | 'hub' | 'bars' | 'docs' | 'pipeline' | 'waves'
}

// Only the strongest, real projects.
export const PROJECTS: ProjectItem[] = [
  {
    id: 'pyngyn',
    title: 'Pyngyn Workspace',
    tagline: 'AI-powered project management SaaS',
    desc: 'Built from scratch into a production-ready platform: project management, workflow automation and AI productivity modules for teams.',
    metrics: ['15+ full-stack features', '30+ reusable components', '-30% page load'],
    tech: ['React.js', 'Redux Toolkit', 'Node.js', 'Express.js', 'JWT + RBAC', 'Docker', 'Azure / AWS / GCP'],
    demo: 'https://workspace.pyngyn.ai',
    kind: 'Live Product',
    accent: 'from-cyan-400 via-blue-500 to-indigo-500',
    shape: 'network',
  },
  {
    id: 'clientspace',
    title: 'Pyngyn ClientSpace',
    tagline: 'Client management SaaS',
    desc: 'Led from zero to customer use. Real-time connection API, notifications, billing and email APIs, with Zoho Books and Tally accounting integrations.',
    metrics: ['Real-time APIs', 'Billing & invoicing', 'Zoho + Tally sync'],
    tech: ['React.js', 'Node.js', 'WebSockets', 'REST APIs', 'Zoho Books', 'Tally'],
    demo: 'https://app.pyngyn.ai',
    kind: 'Live Product',
    accent: 'from-emerald-400 via-teal-400 to-cyan-500',
    shape: 'hub',
  },
  {
    id: 'compensaiq',
    title: 'CompensaIQ',
    tagline: 'Enterprise compensation platform',
    desc: 'Salary management for 10,000+ employees with sub-100ms search, audit logging and secure AI payroll analytics.',
    metrics: ['10,000+ employees', '<100ms search', 'AI analytics'],
    tech: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Elasticsearch', 'Auth.js'],
    github: 'https://github.com/nikhilkumarjain09/salary-management-system',
    demo: 'https://salary-management-system-teal.vercel.app',
    kind: 'Production SaaS',
    accent: 'from-violet-400 via-fuchsia-500 to-pink-500',
    shape: 'bars',
  },
  {
    id: 'docsync',
    title: 'DocSync',
    tagline: 'AI document intelligence',
    desc: 'Document platform with ingestion, retrieval and natural-language Q&A over your files, powered by LLMs and RAG.',
    metrics: ['RAG pipeline', 'Natural-language Q&A'],
    tech: ['React.js', 'Node.js', 'TypeScript', 'LLMs', 'RAG'],
    github: 'https://github.com/nikhilkumarjain09/docsync',
    demo: 'https://docsync-web.vercel.app',
    kind: 'Production SaaS',
    accent: 'from-amber-300 via-orange-400 to-rose-500',
    shape: 'docs',
  },
  {
    id: 'webhook-engine',
    title: 'Async Webhook Automation Engine',
    tagline: 'Fault-tolerant job processing',
    desc: 'Multi-tenant webhook and background job engine with retries, failure recovery and idempotent execution.',
    metrics: ['Retries & DLQ', 'Idempotent jobs'],
    tech: ['Node.js', 'TypeScript', 'BullMQ', 'Redis', 'PostgreSQL', 'Docker'],
    github: 'https://github.com/nikhilkumarjain09/async-webhook-automation-engine',
    kind: 'Engineering',
    accent: 'from-sky-400 via-blue-500 to-cyan-400',
    shape: 'pipeline',
  },
  {
    id: 'signey',
    title: 'SIGNey',
    tagline: 'Indian Sign Language accessibility',
    desc: 'Accessibility platform translating text, speech and images into Indian Sign Language, with real-time Unity frame streaming to the browser.',
    metrics: ['Text · Speech · Image', 'Low-latency streaming'],
    tech: ['React.js', 'Python', 'Socket.IO', 'Unity', 'Firebase'],
    kind: 'Live Product',
    accent: 'from-rose-400 via-pink-500 to-purple-500',
    shape: 'waves',
  },
]

export type SkillCategory = 'frontend' | 'backend' | 'databases' | 'cloud' | 'ai' | 'testing'

export const SKILL_GROUPS: { id: SkillCategory; name: string; skills: string[] }[] = [
  {
    id: 'frontend',
    name: 'Frontend',
    skills: ['React.js', 'Next.js', 'TypeScript', 'JavaScript', 'Redux Toolkit', 'React Query', 'Tailwind CSS', 'Material UI', 'HTML5', 'CSS3'],
  },
  {
    id: 'backend',
    name: 'Backend',
    skills: ['Node.js', 'Express.js', 'Nest.js', 'REST APIs', 'Microservices', 'JWT', 'OAuth 2.0', 'RBAC', 'WebSockets', 'Socket.IO', 'Redis', 'BullMQ', 'Webhooks'],
  },
  {
    id: 'databases',
    name: 'Databases',
    skills: ['MongoDB', 'Mongoose', 'PostgreSQL', 'MySQL', 'Prisma', 'Firebase', 'Elasticsearch'],
  },
  {
    id: 'cloud',
    name: 'Cloud & DevOps',
    skills: ['AWS', 'Azure', 'GCP', 'Docker', 'GitHub Actions', 'CI/CD', 'Nginx', 'Linux', 'Vercel', 'Netlify'],
  },
  {
    id: 'ai',
    name: 'AI & GenAI',
    skills: ['OpenAI API', 'Claude API', 'Gemini API', 'LangChain', 'RAG', 'MCP', 'Cursor', 'Claude Code'],
  },
  {
    id: 'testing',
    name: 'Testing',
    skills: ['Jest', 'Playwright', 'Cypress', 'Postman', 'Swagger', 'System Design', 'Agile'],
  },
]

export const MILESTONES = [
  { year: '2020', title: 'B.Tech, Computer Science', subtitle: 'Karnataka State Open University', desc: 'Graduated with 72% and went deep on React, Node.js and SQL/NoSQL data modeling.' },
  { year: '2022', title: 'Sonant Technologies', subtitle: 'Software Engineer', desc: 'Built cross-platform apps and contributed to SIGNey, plus a low-latency Unity-to-browser streaming server.' },
  { year: '2024', title: 'Jellies Business Cloud', subtitle: 'Freelance Engineer', desc: 'Delivered full-stack web and mobile solutions with payment gateway integrations.' },
  { year: '2025', title: 'Vimovi Global Tech', subtitle: 'Senior Software Engineer', desc: 'Built Pyngyn, an AI project management SaaS, from scratch to production. API -25%, load time -30%.' },
  { year: '2026', title: 'Pyngyn ClientSpace', subtitle: 'Technical Project Manager', desc: 'Leading a client management SaaS from zero to customers while shipping code hands-on.' },
]
