export const EDUCATION_CONFIG = {
  header: {
    title: "Education",
    subtitle: "Three stages, each one building on the last",
    description:
      "My path has run through computer science since higher secondary: programming fundamentals first, then complete applications in my BCA. In 2025 I moved into industry with a MERN internship, followed by a full-time developer role.",
  },
  stats: [
    {
      id: "years",
      target: 5,
      label: "years of computer science study",
    },
    {
      id: "institutions",
      target: 3,
      label: "institutions",
    },
    {
      id: "completed",
      target: 2025,
      label: "BCA completed",
    },
  ],
  trackerLabels: ["BCA", "Higher secondary", "Secondary"],
  cards: [
    {
      id: "bca",
      year: 2025,
      shortLabel: "Sahrdaya College",
      watermark: "03",
      icon: "cap",
      tag: "degree",
      date: "2022 – 2025",
      title: "Bachelor of Computer Applications",
      institution: "Sahrdaya College of Advanced Studies",
      description:
        "Core computer science: software development, data structures and UI/UX design.",
      chips: ["Software development", "Data structures", "UI/UX design"],
      ringLabel: "3 yrs",
    },
    {
      id: "higher-secondary",
      year: 2022,
      shortLabel: "CJMA HSS",
      watermark: "02",
      icon: "book",
      tag: "higher secondary",
      date: "2020 – 2022",
      title: "Higher Secondary Education",
      institution: "CJMA HSS Pallikunnu",
      description:
        "Computer Science stream, with a focus on programming fundamentals, algorithms and problem-solving.",
      chips: ["Programming", "Algorithms", "Problem-solving"],
      ringLabel: "2 yrs",
    },
    {
      id: "secondary",
      year: 2020,
      shortLabel: "SNVMCS Kodaly",
      watermark: "01",
      icon: "school",
      tag: "secondary",
      date: "Completed 2020",
      title: "Secondary School Education",
      institution: "SNVMCS Kodaly",
      description: "Foundation schooling before the Computer Science stream.",
      chips: [],
      ringLabel: null,
    },
  ],
  nextStage: {
    href: "#experience",
    label: "next stage · Nov 2025",
    title: "Full Stack Developer @ Design-Pods",
    description:
      "After a MERN internship in Aug–Sep 2025, I joined full time to build and audit ERP, HRM and CRM systems.",
    ctaPrefix: "↑",
    ctaText: "see experience",
  },
};
