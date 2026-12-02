export const EXPERIENCE_HEADER = {
  title: "Experience",
  subtitle: "Design-Pods · Full Stack Developer · Nov 2025 to present",
};

export const TIMELINE_JOBS = [
  {
    id: "design-pods-fulltime",
    date: "Nov 2025 – Present",
    role: "Full Stack Developer",
    company: "@ Design-Pods",
    note: "I build and audit production ERP, HRM and CRM systems for clients across the GCC and India. My day-to-day is Node.js, Express and PostgreSQL on the backend and React with TypeScript on the front, taking features from scope document to deployed release.",
    highlights: [
      "Own end-to-end modules: ledgers, payroll, approval workflows and role-based access",
      "Audit and remediate existing ERP code for correctness and security",
      "Deploy applications on AWS (EC2/Fargate, RDS, SES, Amplify)",
    ],
  },
  {
    id: "design-pods-intern",
    date: "Aug – Sep 2025",
    role: "MERN Stack Intern",
    company: "@ Design-Pods",
    note: "Started with a short MERN internship building React interfaces and Express APIs, then joined the team full time.",
    highlights: [],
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
  },
  {
    id: "farmink-forum",
    domain: "EdTech · Platform",
    name: "FarmInk Forum",
    description:
      "An exam-prep platform for agriculture students, with mock tests, payments and protected video, managed from an admin CMS.",
    chips: ["Mock test engine", "Payments", "DRM streaming", "Admin CMS"],
    stripGradient: "linear-gradient(90deg, #4ade80, #14b8a6)",
  },
  {
    id: "peopleflow-hrms",
    domain: "HR · Multi-tenant",
    name: "PeopleFlow HRMS",
    description:
      "An HR and payroll system for multiple companies, with payroll posting to the general ledger and configurable approval flows.",
    chips: ["Payroll GL", "RBAC", "Approvals", "Compliance"],
    stripGradient: "linear-gradient(90deg, #8b7cff, #38bdf8)",
  },
  {
    id: "shopify-automation",
    domain: "E-commerce · AI",
    name: "Shopify automation platform",
    description:
      "An autonomous commerce engine built on a multi-agent architecture, integrated with Shopify and deployed on AWS.",
    chips: ["Shopify", "Multi-agent", "Billing", "AWS"],
    stripGradient: "linear-gradient(90deg, #ec4899, #8b7cff)",
  },
];

