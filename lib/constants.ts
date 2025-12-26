import { Mail, X } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { LiaHackerrank } from "react-icons/lia";
import { RiExportFill, RiNotionFill } from "react-icons/ri";

export const personalLinks = {
  linktree: "https://linktr.ee/hamza_missaoui",
  mail: "mailto:hamza.missaoui28@gmail.com",
  projects:
    "https://www.notion.so/Hamza-Full-Stack-Developer-Public-Projects-2bbebd8ecaf180f6b39fde3a617f7807",
  github: "https://github.com/hamzaMissewi",
  hackerrank: "https://www.hackerrank.com/profile/hamza_missaoui47",
  linkedin: "https://linkedin.com/in/hamza-missewi",
  portfolio: "https://hamzamissaoui.dev",
  // portfolio: "https://hamza-mswi-website-2026.vercel.app",
  portfolio_2: "https://hamza-portfolio-3.vercel.app",
  portfolio_3: "https://hamza-missaoui-website.vercel.app",
  b2bAlive: "https://www2.b2b-alive.com/fr/accueil",
  // stackoverflow: "https://stackoverflow.com/users/30839893/hamza",
  // devto: "https://dev.to/hamza_fd6852f2d0d306891ea",
  // calendly: "https://calendly.com/hamza-missaoui28",
  x: "https://x.com/Hamza471525",
  // youtube: "https://www.youtube.com/@hamza_missaoui",
  // twitter: "https://twitter.com/hamza-mswi",
};

export const personalMenuItems = [
  {
    // id: 1,
    link: personalLinks.linktree,
    icon: FaGithub,
    title: "Linktree",
  },
  {
    id: 2,
    link: personalLinks.projects,
    icon: RiNotionFill,
    title: "My Projects",
  },
  {
    // id: 3,
    link: personalLinks.github,
    icon: FaGithub,
    title: "GitHub",
  },
  {
    // id: 4,
    link: personalLinks.linkedin,
    icon: FaLinkedin,
    title: "LinkedIn",
  },
  {
    // id: 5,
    link: "mailto:hamza.missaoui28@gmail.com",
    icon: Mail,
    title: "Email",
  },
  {
    // id: 6,
    link: personalLinks.hackerrank,
    icon: LiaHackerrank,
    title: "HackerRank",
  },
  {
    // id: 7,
    link: personalLinks.portfolio,
    icon: RiExportFill,
    title: "Portfolio",
  },
  // {
  //   // id: 8,
  //   link: personalLinks.portfolio_2,
  //   icon: RiExportFill,
  //   title: "Portfolio 2",
  // },
  {
    // id: 9,
    link: personalLinks.x,
    icon: X,
    title: "Twitter",
  },
];

// const socialMediaMenuItems = [
//     {
//       id: 1,
//       link: "https://www.linkedin.com/in/hamza-mswi",
//       icon: FaLinkedin,
//       title: "LinkedIn",
//     },
//     {
//       id: 2,
//       link: "https://github.com/hamza-mswi",
//       icon: FaGithub,
//       title: "GitHub",
//     },
//     {
//       id: 3,
//       link: "https://twitter.com/hamza-mswi",
//       icon: FaTwitter,
//       title: "Twitter",
//     },
//     {
//       id: 4,
//       link: "https://www.youtube.com/@hamza-mswi",
//       icon: FaYoutube,
//       title: "YouTube",
//     },
//   ]
