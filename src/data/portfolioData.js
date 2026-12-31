// ============================================================
// portfolioData.js — Centralized configuration for the portfolio
// All external links, personal info, and content in one place.
// ============================================================

export const personalInfo = {
  name: "Manoj R",
  firstName: "Manoj",
  brandName: "Manoj R",
  title: "Software Developer | AI Engineer (Generative AI)",
  location: "Chennai, Tamil Nadu, India",
  phone: "+91 7358030508",
  emails: {
    primary: "manojithesh1205@gmail.com",
  },
  resumeUrl: "/Manoj_R_Resume_v9.pdf",
};

export const socialLinks = {
  github: "https://github.com/ManojManasseh12",
  linkedin: "https://www.linkedin.com/in/manoj-ramesh-786188283",
};

export const heroContent = {
  greeting: "Hi, I'm Manoj",
  titleHighlight: "Software Developer",
  titlePhrases: ["Software Developer", "Gen AI Engineer", "React.js Developer"],
  subtitle:
    "Building React.js apps and AI tools like Cuewise and API Fix — currently a Generative AI intern working with LLMs, RAG, LangGraph and agent automation.",
  ctaPrimary: { text: "View My Work", href: "#projects" },
  ctaSecondary: {
    text: "Contact Me",
    href: "#contact",
  },
  ctaResume: { text: "Download Resume", href: personalInfo.resumeUrl },
};

export const aboutContent = {
  heading: "Hello!",
  bio: `Hi, I'm <span class="text-brand-400 text-xl font-black ml-1 tracking-wide uppercase">Manoj R</span>, a Software Developer and AI Engineer based in Chennai. I build React.js applications and REST API integrations for CRM/ERP workflows — role-based interfaces, reusable components and KPI dashboards — alongside AI tools like Cuewise (adaptive AI interview simulator) and API Fix (RAG-powered API error analysis). Currently a Generative AI Intern at Dr. Reddy's Foundation, working with LLMs, RAG, LangGraph and agent automation. I hold a B.Tech in Computer Science Engineering (2020–2024).`,
  techIcons: [
    { name: "React", icon: "react/react-original" },
    { name: "JavaScript", icon: "javascript/javascript-original" },
    { name: "Python", icon: "python/python-original" },
    { name: "FastAPI", icon: "fastapi/fastapi-original" },
    { name: "Tailwind CSS", icon: "tailwindcss/tailwindcss-original" },
    { name: "LangChain", icon: "https://cdn.simpleicons.org/langchain/52dec5" },
    { name: "n8n", icon: "https://cdn.simpleicons.org/n8n/EA4B71" },
    { name: "Make", icon: "https://cdn.simpleicons.org/make/A78BFA" },
    { name: "PostgreSQL", icon: "https://cdn.simpleicons.org/postgresql/699ECA" },
    { name: "Supabase", icon: "https://cdn.simpleicons.org/supabase/3FCF8E" },
  ],
  highlights: [
    "React.js frontends, REST API integrations and role-based CRM/ERP workflows",
    "AI tools: Cuewise (interview simulator) and API Fix (RAG troubleshooting)",
    "Generative AI internship: LLMs, RAG, LangGraph, n8n and Make",
    "B.Tech CSE (2020–2024) · AWS re/Start trained",
  ],
};

export const skillsContent = {
  badge: "My Process",
  heading: "Here's how I turn ideas into robust web applications",
  description:
    "I combine business workflow understanding with React.js, API integration and AI engineering to build dependable interfaces and intelligent tools.",
  cards: [
    {
      number: "01",
      title: "Understand",
      text: "I start with the business workflow and the data behind it — who uses the screen and what they need to get done.",
    },
    {
      number: "02",
      title: "Design",
      text: "I break interfaces into reusable components — tables, filters, forms, dashboards — with role-based views in mind.",
    },
    {
      number: "03",
      title: "Build",
      text: "I build React.js modules and connect them to REST APIs with Axios, handling loading states, errors and UI updates.",
    },
    {
      number: "04",
      title: "Refine",
      text: "I debug, troubleshoot and optimise — for example, caching repeated API calls on the frontend to keep pages responsive.",
    },
  ],
  endText: "Ready to build!",
};

export const technicalSkills = {
  categories: [
    {
      title: "Generative AI",
      skills: [
        { name: "LLMs" },
        { name: "Retrieval-Augmented Generation (RAG)" },
        { name: "Prompt Engineering" },
        { name: "LangChain" },
        { name: "MCP (Model Context Protocol)" },
      ],
    },
    {
      title: "Automation & Agents",
      skills: [
        { name: "Make" },
        { name: "n8n" },
        { name: "LangGraph" },
        { name: "LangSmith" },
      ],
    },
    {
      title: "AI / ML",
      skills: [
        { name: "Python" },
        { name: "Machine Learning Fundamentals" },
        { name: "Computer Vision Concepts" },
      ],
    },
    {
      title: "Backend & APIs",
      skills: [
        { name: "FastAPI" },
        { name: "REST APIs" },
        { name: "Axios" },
        { name: "API Integration" },
        { name: "CRUD Operations" },
      ],
    },
    {
      title: "Databases",
      skills: [
        { name: "PostgreSQL" },
        { name: "Supabase" },
        { name: "MySQL" },
        { name: "MongoDB" },
        { name: "SQL" },
      ],
    },
    {
      title: "Frontend",
      skills: [
        { name: "React.js" },
        { name: "Next.js" },
        { name: "JavaScript (ES6+)" },
        { name: "HTML5" },
        { name: "CSS3" },
        { name: "Tailwind CSS" },
      ],
    },
    {
      title: "AI-Assisted Development",
      skills: [
        { name: "GitHub Copilot" },
        { name: "Claude" },
      ],
    },
    {
      title: "Tools & Cloud",
      skills: [
        { name: "Git" },
        { name: "GitHub" },
        { name: "AWS (EC2, VPC, Subnets, S3)" },
        { name: "Linux Basics" },
      ],
    },
    {
      title: "Embedded & IoT",
      skills: [
        { name: "Embedded C" },
        { name: "Arduino" },
        { name: "ESP32" },
        { name: "ESP8266" },
        { name: "Proteus" },
        { name: "Hardware Interfacing" },
      ],
    },
  ],
};

export const expertise = {
  badge: "What I Do",
  heading: "Building products for real business workflows — and AI tools that help solve them",
  description:
    "From CRM/ERP modules and analytics dashboards to RAG-powered AI applications and agentic interview tools — React.js frontends, REST APIs and LLM pipelines, built to be reliable and role-aware.",
  categories: [
    {
      title: "Frontend Development",
      description: "React.js, Next.js, JavaScript (ES6+), HTML5, CSS3 and Tailwind CSS for responsive, component-driven UIs.",
      stats: "React.js · Next.js",
      icon: "code",
    },
    {
      title: "REST API Integration",
      description: "Connecting frontends to backend services with Axios — handling loading states, errors, CRUD operations and UI updates.",
      stats: "Axios · REST",
      icon: "api",
    },
    {
      title: "Generative AI & RAG",
      description: "LLMs, Retrieval-Augmented Generation, prompt engineering, LangChain and LangGraph — building API Fix for contextual troubleshooting and Cuewise, an adaptive AI interview simulator.",
      stats: "LLM · RAG · Agents",
      icon: "ai",
    },
    {
      title: "CRM / ERP Workflows",
      description: "Modules for leads, deals, properties, accounts, transactions and employee management, plus school ERP modules.",
      stats: "Business Apps",
      icon: "erp",
    },
    {
      title: "Role-Based UI",
      description: "Role-based interfaces and routing for administrator, employee, client and superadmin users.",
      stats: "Access Control",
      icon: "shield",
    },
    {
      title: "Dashboards & Analytics",
      description: "KPI and analytics interfaces, with frontend caching using a JavaScript Map to reduce repeated API calls.",
      stats: "KPI · Performance",
      icon: "dashboard",
    },
  ],
};

export const internshipsList = [
  {
    organization: "Dr. Reddy's Foundation",
    role: "Generative AI Intern",
    type: "Internship",
    duration: "Oct 2026 – Present",
    skills: [
      "Learning Large Language Models (LLMs), Retrieval-Augmented Generation (RAG), prompt engineering and LangChain",
      "Learning automation and agent tools including Make, n8n, LangGraph and LangSmith",
      "Applying these concepts in API Fix — retrieving relevant technical documentation and generating contextual API troubleshooting suggestions",
    ],
    tech: ["LLMs", "RAG", "LangChain", "LangGraph", "LangSmith", "Make", "n8n"],
  },
  {
    organization: "GLDIGI Solutions Private Limited, Chennai",
    role: "Software Developer",
    type: "Experience",
    duration: "Jan 2026 – Sep 2026",
    skills: [
      "Developed and maintained React.js frontend modules for CRM/ERP workflows including leads, deals, properties, accounts, transactions and employee management",
      "Integrated REST APIs using Axios, handling loading states, errors and UI updates",
      "Built reusable tables, search, filters, dropdowns, forms, dashboards and navigation; implemented role-based UI and routing",
      "Built KPI/analytics interfaces and frontend caching with JavaScript Map to reduce repeated API calls",
    ],
    tech: ["React.js", "JavaScript", "Axios", "REST APIs"],
  },
  {
    organization: "Spiro Prime Tech Services",
    role: "Embedded C Trainee",
    type: "Trainee",
    duration: "Nov 2025 – Jan 2026",
    skills: [
      "Developed and tested Embedded C firmware on Arduino, ESP32, and ESP8266 microcontrollers",
      "Simulated circuit schematics and verified board behavior using Proteus Design Suite prior to hardware flashing",
      "Validated peripheral communication protocols (UART, I2C, SPI) and sensor data acquisition",
      "Performed board-level diagnostics, debugging signal timing, pin mappings, and hardware reliability",
    ],
    tech: ["Embedded C", "Arduino", "ESP32", "ESP8266", "Proteus"],
  },
  {
    organization: "Multiplay Networks Private Limited (We Connect)",
    role: "Network Support Intern",
    type: "Internship",
    duration: "Sep 2025 – Nov 2025",
    skills: [
      "Monitored network infrastructure and supported daily operations across Triple Play cable TV and ISP setups",
      "Resolved customer/client problems and raised support tickets in Railwire",
      "Assisted with connectivity and routing troubleshooting",
      "Worked with senior engineers on router/switch configurations and client IP provisioning; documented incident logs and escalation workflows",
    ],
    tech: ["Networking", "Triple Play", "ISP", "Troubleshooting"],
  },
  {
    organization: "Tech Mahindra Foundation",
    role: "AWS Intern",
    type: "Training",
    duration: "Apr 2025 – Jul 2025",
    skills: [
      "Completed AWS re/Start training with Tech Mahindra Foundation",
      "Learned core AWS cloud services: EC2, VPC, subnets and S3",
      "Built a foundation in cloud operations and deployment practices",
    ],
    tech: ["AWS", "EC2", "VPC", "S3", "Cloud Fundamentals"],
  },
  {
    organization: "Pantech Prolabs India Pvt. Ltd. (Pantech.AI)",
    role: "AI & Machine Learning Intern",
    type: "Internship",
    duration: "2024 · Online",
    skills: [
      "Worked in the development team on a Driver Drowsiness Detection project",
      "Explored computer-vision-based monitoring to identify visual signs of driver drowsiness",
      "Gained practical exposure to AI/ML project workflows and testing",
      "Studied real-time monitoring techniques for detecting driver fatigue",
    ],
    tech: ["AI/ML", "Computer Vision", "Python"],
  },
];

export const projects = [
  {
    id: "cuewise",
    number: "01",
    badge: "Featured Project",
    badgeIcon: "sparkles",
    title: "Cuewise — Adaptive AI Interview Simulator",
    description:
      "AI interview simulator that conducts mock interviews and shows candidates their strengths and gaps after each answer. FastAPI and LangGraph orchestrate Claude API calls with fallback LLM providers (Groq, Gemini, Mistral, NVIDIA); Supabase handles authentication and Postgres storage. The Next.js frontend is deployed on Cloudflare Workers and the backend on Render, with n8n workflows for candidate invites and completion.",
    techTags: ["Python", "FastAPI", "LangGraph", "Claude API", "Next.js", "Supabase", "n8n"],
    categories: ["AI / ML", "Web"],
    links: {
      github: null,
      demo: "https://cuewise.manoj-builds.workers.dev",
    },
    isFlagship: true,
  },
  {
    id: "api-fix",
    number: "02",
    badge: "Featured Project",
    badgeIcon: "sparkles",
    title: "API Fix — AI-Powered API Error Analysis & Resolution",
    description:
      "AI-powered workflow that accepts API endpoint details, error messages and optional code snippets. It processes technical documentation through ingestion, chunking and embeddings, retrieves relevant context with vector search, and uses an LLM to suggest likely causes and troubleshooting steps.",
    techTags: ["Python", "FastAPI", "LLM", "RAG", "LangChain", "Embeddings", "Vector Search", "PostgreSQL", "Supabase"],
    categories: ["AI / ML", "Web"],
    links: {
      github: null,
      demo: "https://9855525f.apifix-project.pages.dev/",
    },
    isFlagship: true,
  },
  {
    id: "glfunnel",
    number: "03",
    badge: "Professional Work",
    badgeIcon: "briefcase",
    title: "GLFunnel",
    description:
      "CRM/ERP frontend modules integrated with backend data and business logic — covering leads, deals, properties, accounts, transactions and employee management with role-based access.",
    note: "Built at my previous workplace — the codebase is client-owned, so there is no public repo or demo to share.",
    techTags: ["React.js", "Axios", "REST APIs", "CRM/ERP", "Role-Based UI"],
    categories: ["Web", "ERP"],
    links: {
      github: null,
      demo: null,
    },
    isFlagship: true,
  },
  {
    id: "vidhaigal-school-erp",
    number: "04",
    badge: "Professional Work",
    badgeIcon: "briefcase",
    title: "Vidhaigal School ERP",
    description:
      "School ERP frontend covering student, staff, academic, operations and finance modules, connected to backend services through REST APIs.",
    note: "Built at my previous workplace — the codebase is client-owned, so there is no public repo or demo to share.",
    techTags: ["React.js", "REST APIs", "ERP"],
    categories: ["Web", "ERP"],
    links: {
      github: null,
      demo: null,
    },
    isFlagship: false,
  },
  {
    id: "driver-drowsiness-detection",
    number: "05",
    badge: null,
    title: "Driver Drowsiness Detection",
    description:
      "Computer-vision-based monitoring system to identify visual signs of driver drowsiness, built with the development team during the Pantech AI/ML internship.",
    techTags: ["AI/ML", "Computer Vision", "Python"],
    categories: ["AI / ML"],
    links: {
      github: null,
      demo: null,
    },
    isFlagship: false,
  },
  {
    id: "airlines-reservation",
    number: "06",
    badge: null,
    title: "Airlines Reservation System",
    description:
      "Airline inventory management system covering schedules, fares, reservations and tickets.",
    techTags: ["Java", "MySQL"],
    categories: ["Java"],
    links: {
      github: null,
      demo: null,
    },
    isFlagship: false,
  },
  {
    id: "ml-transaction-alert",
    number: "07",
    badge: null,
    title: "ML-Based User Transaction Alert",
    description:
      "Transaction-monitoring and alerting system focused on security and transparency.",
    techTags: ["Machine Learning", "Cybersecurity"],
    categories: ["AI / ML"],
    links: {
      github: null,
      demo: null,
    },
    isFlagship: false,
  },
];

export const certificates = {
  featured: [
    {
      name: "Automation with Generative AI",
      issuer: "CFRSI, Dr. Reddy's Foundation · Oct 2026 – Present",
      icon: "ai",
    },
    {
      name: "AWS Restart",
      issuer: "Tech Mahindra Foundation · Apr – Jul 2025",
      icon: "cloud",
    },
    {
      name: "Java Full Stack",
      issuer: "Besant Technologies · 2024",
      icon: "code",
    },
    {
      name: "Master Diploma in Software Engineering",
      issuer: "Anjali Education · 2020 – 2021",
      icon: "graduation",
    },
  ],
  // Optional: set a link (e.g. Google Drive folder) to show a "View All Certificates" button
  viewAllUrl: null,
};

export const education = {
  degree: "B.Tech in Computer Science Engineering",
  institution: "Bharath Institute of Higher Education and Research",
  score: "80%",
  graduation: "2024 (2020 – 2024)",
  languages: ["English", "Tamil", "Marathi"],
};

export const emailjsConfig = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || "YOUR_EMAILJS_SERVICE_ID",
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "YOUR_EMAILJS_TEMPLATE_ID",
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "YOUR_EMAILJS_PUBLIC_KEY",
};
