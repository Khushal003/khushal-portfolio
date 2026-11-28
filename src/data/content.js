// All copy lives here. Everything below comes from your resume / brief.
export const profile = {
  name: "Khushal Kamble",
  email: "khushal.arun.kamble@gmail.com",
  github: "https://github.com/Khushal003",
  linkedin: "https://linkedin.com/in/khushal-kamble-949483302",
  location: "Nagpur, India",
  coords: "21.15°N 79.09°E",
  year: "2026",
};

export const navLinks = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "work", label: "Work" },
  { id: "background", label: "Background" },
  { id: "contact", label: "Contact" },
];

export const skillGroups = [
  { label: "Interface", items: ["React", "JavaScript", "Three.js", "GSAP"] },
  { label: "Server", items: ["Node.js", "Express.js", "Java", "Spring Boot", ".NET"] },
  { label: "Data", items: ["MongoDB", "MySQL"] },
];

// `id` = file name (without extension) inside src/assets/projects/.
// Drop review-management.jpg etc. there and it appears automatically.
export const projects = [
  {
    id: "review-management",
    title: "Review Management & QR System",
    tech: "MERN Stack",
    context: "NJ Soft Tech — company project",
    description:
      "A web application for managing customer reviews. Customers reach the review flow through a QR code and are redirected to Google Reviews.",
    href: null,
  },
  {
    id: "rasoi",
    title: "IoT Dashboard Experience",
    tech: "ThingsBoard / Angular",
    context: "SenseLive Technologies — internship",
    description:
      "Dashboard customization and interface work for real-time IoT data visualization during my internship.",
    href: "https://senselive.io/",
  },
  {
    id: "ai-document-chat",
    title: "AI Document Chat Assistant",
    tech: "React / Node.js / Gemini API",
    context: "Personal project",
    description:
      "Upload a PDF and ask questions in natural language. Uses chunking, text embeddings and semantic search to ground the answers in the document.",
    href: "https://github.com/Khushal003",
  },
  {
    id: "customer-management",
    title: "Customer Management System",
    tech: "MERN Stack",
    context: "NJ Soft Tech — company project",
    description:
      "An application for managing customer records and business information, covering transactions, projects, dashboards and authentication.",
    href: null,
  },
];

export const timeline = [
  {
    when: "Jul 2026 — Present",
    title: "Full Stack Software Developer",
    place: "NJ Soft Tech, Nagpur",
    text: "Building MERN-stack business applications — customer management and review workflows — with API integration and authentication.",
  },
  {
    when: "Jun 2024 — Dec 2024",
    title: "Intern, Full Stack Development",
    place: "SenseLive Technologies, Nagpur",
    text: "ThingsBoard dashboard customization and Angular front-end work for IoT data visualization, alongside senior developers.",
  },
  {
    when: "2021 — 2025",
    title: "B.Tech, Computer Science and Engineering",
    place: "G.H. Raisoni College of Engineering and Management, Nagpur",
    text: null,
  },
];
