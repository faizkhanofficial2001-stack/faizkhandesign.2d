import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

export default function ProjectCard({ project, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <Link to={`/project/${project.id}`} data-testid={`project-card-${project.id}`} className="block">
        <div className="relative overflow-hidden rounded-2xl bg-surface aspect-[4/3]">
          {project.cover_image ? (
            <img
              src={project.cover_image}
              alt={project.title}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-mist/20 font-display text-8xl font-bold">
              {project.title?.[0] || "P"}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="absolute bottom-4 right-4 w-11 h-11 rounded-full bg-flame text-ink flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500">
            <ArrowUpRight size={20} />
          </div>
        </div>
        <div className="mt-4 flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="font-display font-semibold text-2xl md:text-3xl text-mist leading-tight">{project.title}</h3>
            <p className="mt-2 text-sm text-mist/50 line-clamp-2">{project.description}</p>
          </div>
          <div className="shrink-0 rounded-full bg-surface border border-line px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-mist/70">
            {project.category}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
