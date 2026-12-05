// All copy lives here. Edit text here, no need to touch the layout.
export const profile = {
  name: "Khushal Kamble",
  role: "Full-Stack Developer",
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

// words that roll in the hero
export const rotorWords = ["React", "Node.js", "MongoDB", "Three.js", "GSAP"];

export const skillGroups = [
  { label: "Interface", tagline: "What people see and touch.", items: ["React", "JavaScript", "Three.js", "GSAP"] },
  { label: "Server", tagline: "What keeps it running.", items: ["Node.js", "Express.js", "Java", "Spring Boot", ".NET"] },
  { label: "Data", tagline: "Where it all lives.", items: ["MongoDB", "MySQL"] },
];

export const services = [
  { title: "Frontend interfaces", text: "Responsive React interfaces with smooth motion — built to feel fast and look sharp on every screen." },
  { title: "Backend & APIs", text: "Node.js / Express and Spring Boot services with authentication, clean REST APIs and solid data models." },
  { title: "AI integration", text: "Adding AI features to real business applications — from API integration to smarter, faster workflows." },
  { title: "UI & logo design", text: "Interface design and logo creation, so the product looks as good as it works." },
];

// Drop a screenshot named <id>.jpg / .png / .webp into src/assets/projects/ and it shows up automatically.
export const projects = [
  {
    id: "review-management-CmTAI24y",
    title: "Review Management & QR System",
    tech: "MERN Stack",
    context: "NJ Soft Tech — company project",
    description: "A web application for managing customer reviews. Customers reach the review flow through a QR code and are redirected to Google Reviews.",
    href: null,
  },
  {
    id: "customer-management",
    title: "Customer Management System",
    tech: "MERN Stack",
    context: "NJ Soft Tech — company project",
    description: "An application for managing customer records and business information, covering transactions, projects, dashboards and authentication.",
    href: null,
  },
  {
    id: "rasoi-reRtKP46",
    title: "Rasoi — Restaurant Management System",
    tech: "Full Stack",
    context: "Personal project",
    description: "A restaurant management system built as a personal project.",
    href: null,
  },
];

export const timeline = [
  {
    when: "Jul 2026 — Present",
    title: "Full Stack Software Developer",
    place: "NJ Soft Tech, Nagpur",
    text: "Building MERN-stack business applications — customer management and review workflows — with API integration and authentication. Also working on AI integration, UI creation and logo design.",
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
  // Want to add Satyam Fashion Mall? Copy this, fill the real dates, remove the //
  // { when: "20XX — 20XX", title: "Reception & Customer Handling", place: "Satyam Fashion Mall", text: "Front desk and customer handling." },
];

export const steps = [
  { title: "Understand", text: "Get clear on the problem, the users and what “done” looks like." },
  { title: "Plan the flow", text: "Sketch screens, data and APIs before writing the first line." },
  { title: "Build", text: "Clean, tested code — interface and server — shipped in small pieces." },
  { title: "Ship & polish", text: "Deploy, measure, then tighten speed, motion and details." },
];
