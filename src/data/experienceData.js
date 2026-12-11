export const EXPERIENCE_HEADER = {
  eyebrow: "career.git-log",
  title: "Experience",
  subtitle: "Design-Pods · Full Stack Developer · Nov 2025 to present",
};

export const EXPERIENCE_METRICS = [
  { value: 4, suffix: "+", label: "Production Platforms" },
  { value: 2, suffix: "", label: "Regions (GCC & India)" },
  { value: 2, suffix: " mo", label: "Intern → Full-Time" },
  { value: 5, suffix: "", label: "AWS Services Used" },
];

export const TIMELINE_JOBS = [
  {
    id: "design-pods-fulltime",
    commit: "HEAD -> main",
    branchType: "main",
    type: "Full-Time",
    isCurrent: true,
    date: "Nov 2025 – Present",
    duration: "Current Role",
    role: "Full Stack Developer",
    company: "@ Design-Pods",
    location: "GCC & India Clients",
    note: "I build and audit production ERP, HRM and CRM systems for clients across the GCC and India. My day-to-day is Node.js, Express and PostgreSQL on the backend and React with TypeScript on the front, taking features from scope document to deployed release.",
    highlights: [
      "Own end-to-end modules: ledgers, payroll, approval workflows and role-based access",
      "Audit and remediate existing ERP code for correctness and security",
      "Deploy applications on AWS (EC2/Fargate, RDS, SES, Amplify)",
    ],
    stack: [
      "Node.js",
      "Express",
      "PostgreSQL",
      "React",
      "TypeScript",
      "AWS",
    ],
    scope: {
      tag: "SCOPE // PRODUCTION SYSTEMS",
      headline: "End-to-End ERP, HRM, EdTech & AI Commerce Delivery",
      summary:
        "Responsible for architecture, security auditing, database integrity, and cloud deployment across multi-tenant production applications.",
      domains: [
        {
          name: "Finance & Lending ERP",
          detail: "Loan lifecycle, general ledger posting, vault & auctions",
        },
        {
          name: "Multi-Tenant HRMS",
          detail: "Payroll GL integration, RBAC & configurable approvals",
        },
        {
          name: "EdTech Platform",
          detail: "Mock test engine, payment flows, DRM video & admin CMS",
        },
        {
          name: "AI Commerce Engine",
          detail: "Multi-agent Shopify automation & billing on AWS",
        },
      ],
      infra: ["EC2 / Fargate", "AWS RDS", "AWS SES", "IAM", "Amplify", "Security Audits"],
    },
  },
  {
    id: "design-pods-intern",
    commit: "feat/mern-intern",
    branchType: "branch",
    type: "Internship",
    isCurrent: false,
    date: "Aug – Sep 2025",
    duration: "2 Months",
    role: "MERN Stack Intern",
    company: "@ Design-Pods",
    location: "Engineering Team",
    note: "Started with a short MERN internship building React interfaces and Express APIs, then joined the team full time.",
    highlights: [
      "Built responsive React UI modules integrated with Express REST endpoints",
      "Implemented MongoDB data models, validation, and API testing workflows",
      "Converted internship deliverables into a full-time engineering offer",
    ],
    stack: ["MongoDB", "Express", "React", "Node.js", "REST APIs", "Git"],
    scope: {
      tag: "SCOPE // INTERNSHIP FOUNDATION",
      headline: "Rapid MERN Execution & Team Integration",
      summary:
        "Transitioned academic full-stack skills into production workflows, shipping React components and Express endpoints under senior code review.",
      domains: [
        {
          name: "Frontend Interfaces",
          detail: "Reusable React views, forms & state management",
        },
        {
          name: "REST API Layer",
          detail: "Express route handlers, validation & error handling",
        },
        {
          name: "Document Modeling",
          detail: "MongoDB schema patterns & query optimization",
        },
        {
          name: "Engineering Workflow",
          detail: "Git branching, PR reviews & Postman verification",
        },
      ],
      infra: ["Postman", "Git & PRs", "MongoDB Atlas", "Vite", "Node.js"],
    },
  },
];

export const GALLERY_META = {
  commandPrefix: "$",
  commandText: "shipped at Design-Pods",
};

export const SHIPPED_PROJECTS = [
  {
    id: "gold-lakshmi-finserv",
    domain: "Finance · ERP",
    name: "Gold Lakshmi Finserv",
    image: "/projects/gold-lakshmi.jpg",
    description:
      "Audit and remediation of a gold-backed lending ERP, covering the full loan lifecycle from disbursal to auction.",
    chips: [
      "Loan lifecycle",
      "General ledger",
      "B2B re-pledging",
      "Vault",
      "Auctions",
    ],
    stripGradient: "linear-gradient(90deg, #f59e0b, #ef4444)",
    bloomColor: "radial-gradient(circle, rgba(245, 158, 11, 0.24), transparent 70%)",
  },
  {
    id: "farmink-forum",
    domain: "EdTech · Platform",
    name: "FarmInk Forum",
    image: "/projects/farmink-forum.jpg",
    description:
      "An exam-prep platform for agriculture students, with mock tests, payments and protected video, managed from an admin CMS.",
    chips: ["Mock test engine", "Payments", "DRM streaming", "Admin CMS"],
    stripGradient: "linear-gradient(90deg, #4ade80, #14b8a6)",
    bloomColor: "radial-gradient(circle, rgba(74, 222, 128, 0.22), transparent 70%)",
  },
  {
    id: "peopleflow-hrms",
    domain: "HR · Multi-tenant",
    name: "PeopleFlow HRMS",
    image: "/projects/peopleflow-hrms.jpg",
    description:
      "An HR and payroll system for multiple companies, with payroll posting to the general ledger and configurable approval flows.",
    chips: ["Payroll GL", "RBAC", "Approvals", "Compliance"],
    stripGradient: "linear-gradient(90deg, #8b7cff, #38bdf8)",
    bloomColor: "radial-gradient(circle, rgba(139, 124, 255, 0.24), transparent 70%)",
  },
  {
    id: "shopify-automation",
    domain: "E-commerce · AI",
    name: "Shopify automation platform",
    image: "/projects/shopify-ai.jpg",
    description:
      "An autonomous commerce engine built on a multi-agent architecture, integrated with Shopify and deployed on AWS.",
    chips: ["Shopify", "Multi-agent", "Billing", "AWS"],
    stripGradient: "linear-gradient(90deg, #ec4899, #8b7cff)",
    bloomColor: "radial-gradient(circle, rgba(236, 72, 153, 0.22), transparent 70%)",
  },
  {
    id: "order-conversion",
    domain: "Automation · Document AI",
    name: "Order Convert Platform",
    image: "/projects/order-conversion.jpg",
    description:
      "Automated order conversion backend that extracts line items from PDFs, scanned images (OCR), CSVs and spreadsheets, validates schemas, and exports structured Excel orders.",
    chips: ["PDF & OCR", "ExcelJS", "Express", "MongoDB", "Zod"],
    stripGradient: "linear-gradient(90deg, #06b6d4, #6366f1)",
    bloomColor: "radial-gradient(circle, rgba(6, 182, 212, 0.24), transparent 70%)",
  },
];
