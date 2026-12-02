import { SHIPPED_PROJECTS } from "./experienceData";

export const PROJECTS_HEADER = {
  eyebrow: "projects.showcase",
  title: "Projects",
  subtitle: "Production systems shipped at Design-Pods and full-stack personal builds",
};

export { SHIPPED_PROJECTS };

export const PERSONAL_PROJECTS = [
  {
    id: "resume-builder",
    category: "Full Stack · Productivity",
    name: "Resume Builder",
    description:
      "A powerful tool to create professional, ATS-friendly resumes with live preview, customizable templates, and instant PDF downloads backed by a secure API.",
    image: "/projects/resume-builder.jpg",
    tech: ["React", "Node.js", "Express", "MongoDB"],
    liveUrl: "https://resume-builder-frontend-po2y.onrender.com/",
    repoUrl: "https://github.com/harith2255/resume-builder.git",
    stripGradient: "linear-gradient(90deg, #8b7cff, #38bdf8)",
  },
  {
    id: "x-clone",
    category: "Social · Real-Time",
    name: "X Clone",
    description:
      "A customizable social media platform supporting user authentication, posting tweets, following users, likes, and real-time interactions with clean responsive UI.",
    image: "/projects/twitter-clone.jpg",
    tech: ["React", "MongoDB", "Express", "TailwindCSS"],
    liveUrl: "https://x-clone-ojov.onrender.com",
    repoUrl: "https://github.com/harith2255/twitter-clone.git",
    stripGradient: "linear-gradient(90deg, #38bdf8, #4ade80)",
  },
  {
    id: "crud-master",
    category: "MERN · Inventory",
    name: "CRUD Master",
    description:
      "A sleek product management web app for creating, editing, and deleting items with image support, price tracking, and dark mode styling.",
    image: "/projects/crud.jpg",
    tech: ["React.js", "MongoDB", "Express", "TailwindCSS"],
    liveUrl: "https://crash-course-1.onrender.com/",
    repoUrl: "https://github.com/harith2255/crash-course.git",
    stripGradient: "linear-gradient(90deg, #f59e0b, #ec4899)",
  },
];

