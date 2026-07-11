import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import api from "@/lib/api";
import Footer from "@/components/Footer";

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/projects/${id}`).then((r) => setProject(r.data)).catch(() => {}).finally(() => setLoading(false));
    api.get("/settings").then((r) => setSettings(r.data)).catch(() => {});
  }, [id]);

  if (loading) return <div className="min-h-screen bg-ink flex items-center justify-center text-mist/50 font-display text-2xl">Loading…</div>;
  if (!project) return (
    <div className="min-h-screen bg-ink flex flex-col items-center justify-center gap-4 text-mist">
      <div className="font-display text-4xl">Project not found</div>
      <Link to="/" className="text-flame underline">Back home</Link>
    </div>
  );

  return (
    <div className="bg-ink text-mist">
      <div className="px-4 md:px-6 pt-28 md:pt-32 pb-8" data-testid="project-detail">
        <div className="max-w-6xl mx-auto rounded-3xl bg-surface border border-line/60 p-6 md:p-10">
          <Link to="/" data-testid="back-home" className="inline-flex items-center gap-2 text-sm text-mist/60 hover:text-flame transition">
            <ArrowLeft size={16}/> Back to all work
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.22em] text-flame">
            <span>{project.category}</span>
            {(project.tags || []).map((t) => <span key={t} className="text-mist/40">· {t}</span>)}
          </div>
          <h1 className="mt-4 font-display font-semibold text-6xl md:text-8xl leading-[0.9] tracking-tighter" data-testid="project-title">
            {project.title}
          </h1>
          <p className="mt-8 max-w-2xl text-lg text-mist/70 leading-relaxed">{project.description}</p>
          {project.external_link && (
            <a href={project.external_link} target="_blank" rel="noreferrer" data-testid="project-external-link" className="mt-6 inline-flex items-center gap-2 rounded-full bg-flame text-ink px-5 py-2.5 text-sm font-medium hover:bg-flame2 transition">
              Visit live <ArrowUpRight size={16}/>
            </a>
          )}
        </div>
      </div>

      <div className="px-4 md:px-6 pb-24">
        <div className="max-w-6xl mx-auto space-y-4 md:space-y-6">
          {project.cover_image && (
            <div className="rounded-3xl overflow-hidden bg-surface border border-line/60">
              <img src={project.cover_image} alt={project.title} className="w-full h-auto object-cover" />
            </div>
          )}
          {(project.gallery || []).map((src, i) => (
            <div key={i} className="rounded-3xl overflow-hidden bg-surface border border-line/60">
              <img src={src} alt={`${project.title} ${i+1}`} className="w-full h-auto object-cover" />
            </div>
          ))}
        </div>
      </div>

      <Footer settings={settings} />
    </div>
  );
}
