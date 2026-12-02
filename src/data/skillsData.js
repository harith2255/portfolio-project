export const SKILLS_CONFIG = {
  header: {
    title: "Skills & stack",
    subtitle: "What I build with, and where each piece sits",
  },
  order: ["all", "frontend", "backend", "database", "cloud", "tools"],
  descriptions: {
    all: "How a request moves through the systems I build, from the browser to the database.",
    frontend:
      "React and TypeScript on Vite, styled with Tailwind. Responsive dashboards and forms.",
    backend:
      "Node.js and Express APIs with role-based access and approval workflows.",
    database:
      "PostgreSQL for relational ERP data, MongoDB for document-style apps.",
    cloud: "Deployed on AWS: EC2/Fargate, RDS, SES, IAM and Amplify.",
    tools:
      "Git for version control, Postman for testing APIs, VS Code every day.",
  },
  layers: {
    frontend: {
      id: "frontend",
      label: "client",
      title: "Frontend",
      description: "Responsive dashboards and forms",
      chips: [
        { name: "React", icon: "react" },
        { name: "TypeScript", icon: "typescript" },
        { name: "JavaScript", icon: "javascript" },
        { name: "Tailwind CSS", icon: "tailwindcss" },
        { name: "Vite", icon: "vitejs" },
        { name: "HTML5", icon: "html5" },
        { name: "CSS3", icon: "css3" },
      ],
    },
    backend: {
      id: "backend",
      label: "server",
      title: "Backend",
      description: "APIs, auth and approval workflows",
      chips: [
        { name: "Node.js", icon: "nodejs" },
        { name: "Express.js", icon: "express" },
      ],
    },
    database: {
      id: "database",
      label: "data",
      title: "Database",
      description: "Relational and document data",
      chips: [
        { name: "PostgreSQL", icon: "postgresql" },
        { name: "MongoDB", icon: "mongodb" },
      ],
    },
    cloud: {
      id: "cloud",
      label: "AWS",
      icon: "amazonwebservices",
      chips: [
        { name: "EC2 / Fargate", dot: true },
        { name: "RDS", dot: true },
        { name: "SES", dot: true },
        { name: "IAM", dot: true },
        { name: "Amplify", dot: true },
      ],
    },
    tools: {
      id: "tools",
      label: "workflow",
      title: "Tools",
      description: "What I use every day",
      chips: [
        { name: "Git", icon: "git" },
        { name: "Postman", icon: "postman" },
        { name: "VS Code", icon: "vscode" },
      ],
    },
  },
  marquee: {
    row1: [
      { name: "JavaScript", icon: "javascript" },
      { name: "TypeScript", icon: "typescript" },
      { name: "React", icon: "react" },
      { name: "Node.js", icon: "nodejs" },
      { name: "Express.js", icon: "express" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "Vite", icon: "vitejs" },
      { name: "HTML5", icon: "html5" },
    ],
    row2: [
      { name: "CSS3", icon: "css3" },
      { name: "MongoDB", icon: "mongodb" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "AWS", icon: "amazonwebservices" },
      { name: "Git", icon: "git" },
      { name: "Postman", icon: "postman" },
      { name: "VS Code", icon: "vscode" },
    ],
  },
};

