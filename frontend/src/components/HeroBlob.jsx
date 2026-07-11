/**
 * Hero portrait card — replaces the 3D blob to match the new reference.
 * Shows a designer-like portrait with orange duotone treatment + floating badges.
 */
import { motion } from "framer-motion";

const DEFAULT_PORTRAIT = "https://images.unsplash.com/photo-1657180881998-c8a03ef22695?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBkZXNpZ25lciUyMHBvcnRyYWl0JTIwYWVzdGhldGljfGVufDB8fHx8MTc4Mzc5ODc3Nnww&ixlib=rb-4.1.0&q=85";

export default function HeroPortrait({ src }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full h-full rounded-3xl overflow-hidden bg-surface"
      data-cursor="hover"
    >
      <div className="relative w-full h-full duotone-orange">
        <img
          src={src || DEFAULT_PORTRAIT}
          alt="Designer portrait"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Floating stat badge */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="absolute top-5 right-5 rounded-full bg-ink/60 backdrop-blur-md border border-mist/10 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-mist/90 flex items-center gap-2"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-flame animate-pulse" />
        Available for briefs
      </motion.div>
    </motion.div>
  );
}
