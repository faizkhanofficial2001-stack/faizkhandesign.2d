import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

export default function Navbar() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");
  if (isAdmin) return null;

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-4 left-4 right-4 md:top-6 md:left-8 md:right-8 z-50 flex items-center justify-between rounded-full border border-line/60 bg-ink/70 backdrop-blur-xl px-5 py-3 md:px-6 md:py-3"
      data-testid="navbar"
    >
      <Link to="/" data-testid="nav-logo" className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-flame" />
        <span className="font-display text-xl md:text-2xl font-semibold text-mist">folio<span className="text-flame">.</span></span>
      </Link>
      <div className="hidden md:flex items-center gap-8 text-sm">
        <a href="/#work" data-testid="nav-work" className="text-mist/70 hover:text-mist transition">Work</a>
        <a href="/#about" data-testid="nav-about" className="text-mist/70 hover:text-mist transition">About</a>
        <a href="/#skills" data-testid="nav-skills" className="text-mist/70 hover:text-mist transition">Skills</a>
        <a href="/#tools" data-testid="nav-tools" className="text-mist/70 hover:text-mist transition">Tools</a>
        <a href="/#contact" data-testid="nav-contact" className="text-mist/70 hover:text-mist transition">Contact</a>
      </div>
      <div className="flex items-center gap-2 md:gap-3">
        <ThemeToggle />
        <a
          href="/#contact"
          data-testid="nav-cta"
          className="inline-flex items-center gap-2 rounded-full bg-flame text-white px-4 py-2 md:px-5 md:py-2.5 text-sm font-medium hover:bg-flame2 transition"
        >
          Get in touch
          <ArrowUpRight size={14} />
        </a>
      </div>
    </motion.nav>
  );
}
