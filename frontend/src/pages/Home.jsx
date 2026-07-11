import { useEffect, useState } from "react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Link } from "react-router-dom";
import Marquee from "react-fast-marquee";
import { ArrowUpRight, MessageCircle, Compass, Layers, Layout, PenTool, Palette, Sparkles } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import HeroPortrait from "@/components/HeroBlob";
import ProjectCard from "@/components/ProjectCard";
import Footer from "@/components/Footer";
import MagneticButton from "@/components/MagneticButton";
import VideoSection from "@/components/VideoSection";

const CATEGORIES = ["All", "Branding", "UI-UX", "Graphic", "Web"];

const HERO_TAGS = [
  { n: "#01", label: "Brand Strategy" },
  { n: "#02", label: "Identity Design" },
  { n: "#03", label: "Packaging" },
  { n: "#04", label: "UI / UX" },
];

const SERVICES = [
  { n: "#01", title: "Brand Identity", body: "Logo systems, typography, guidelines, launch collateral.", icon: PenTool },
  { n: "#02", title: "UI / UX Design", body: "Research, flows, wireframes, hi-fi interfaces, design systems.", icon: Layout },
  { n: "#03", title: "Print & Editorial", body: "Editorial layouts, packaging, print collateral with taste.", icon: Layers },
  { n: "#04", title: "Web Design", body: "Marketing sites, portfolios, landings with considered motion.", icon: Compass },
  { n: "#05", title: "Art Direction", body: "Campaign direction, photography, brand narratives.", icon: Sparkles },
  { n: "#06", title: "Design Consulting", body: "Audits, brand critiques, 1:1 sessions for directional pushes.", icon: Palette },
];

const PROCESS = [
  { n: "01", title: "Discovery", body: "I dig into your goals, audience, and market. Clarity before pixels." },
  { n: "02", title: "Direction", body: "Moodboards, references, and a north-star we both agree on." },
  { n: "03", title: "Design", body: "Iterative craft — from wireframes to polished, considered visuals." },
  { n: "04", title: "Delivery", body: "Handoff-ready files, guidelines, and support to actually ship." },
];

// Animated skill bar row
function SkillBar({ skill, index }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const level = Math.max(0, Math.min(100, skill.level || 0));
  return (
    <div ref={ref} className="grid grid-cols-12 items-center gap-3 py-4 border-b border-line/60" data-testid={`skill-${index}`}>
      <div className="col-span-1 text-flame text-sm">#{String(index + 1).padStart(2, "0")}</div>
      <div className="col-span-6 md:col-span-5 font-display text-xl md:text-2xl text-mist">{skill.name}</div>
      <div className="col-span-4 md:col-span-5 relative h-1.5 rounded-full bg-line/70 overflow-hidden">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: level / 100 } : { scaleX: 0 }}
          transition={{ duration: 1.2, delay: 0.1 + index * 0.05, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "left" }}
          className="absolute inset-0 rounded-full bg-flame"
        />
      </div>
      <div className="col-span-1 text-right text-mist/60 text-sm tabular-nums">{level}%</div>
    </div>
  );
}

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [settings, setSettings] = useState({});
  const [activeCat, setActiveCat] = useState("All");
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/projects").then((r) => setProjects(r.data)).catch(() => {});
    api.get("/settings").then((r) => setSettings(r.data)).catch(() => {});
  }, []);

  const filtered = activeCat === "All" ? projects : projects.filter((p) => p.category === activeCat);
  const featured = projects.slice(0, 4);
  const wa = (settings.whatsapp || "").replace(/[^0-9+]/g, "").replace("+", "");
  const skills = settings.skills || [];
  const tools = settings.tools || [];

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) { toast.error("Please fill all fields"); return; }
    setSubmitting(true);
    try {
      await api.post("/contact", form);
      toast.success("Message sent — I'll get back to you soon.");
      setForm({ name: "", email: "", message: "" });
    } catch { toast.error("Failed to send"); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="bg-ink text-mist">
      {/* HERO */}
      <section className="px-4 md:px-6 pt-28 md:pt-32 pb-6" data-testid="hero">
        <div className="max-w-7xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl bg-surface border border-line/60 min-h-[560px] md:min-h-[640px]" data-testid="hero-card">
            <div className="absolute inset-0">
              <HeroPortrait />
            </div>

            <div className="relative z-10 p-6 md:p-12 h-full flex flex-col justify-between min-h-[560px] md:min-h-[640px]">
              <div className="flex items-start justify-between gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-flame text-sm md:text-base"
                >
                  Hey, I'm
                </motion.div>
              </div>

              <div>
                <motion.h1
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.9, ease: [0.22,1,0.36,1] }}
                  className="font-display font-semibold text-[14vw] md:text-[8vw] lg:text-[7rem] leading-[0.88] tracking-tighter text-white"
                  data-testid="hero-title"
                >
                  {settings.name || "Your Name"}<br/>
                  <span className="text-white/90">{settings.role || "Independent Designer"}</span>
                </motion.h1>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="mt-8 grid md:grid-cols-2 gap-6 items-end"
                >
                  <div className="max-w-md">
                    <div className="font-display text-xl md:text-2xl font-medium text-white">
                      {settings.tagline}
                    </div>
                    <p className="mt-2 text-sm text-white/80">
                      {settings.hero_intro}
                    </p>
                  </div>
                  <div className="flex gap-3 md:justify-end">
                    <MagneticButton
                      as="a"
                      href="#work"
                      data-testid="hero-view-work"
                      className="inline-flex items-center gap-2 rounded-full bg-flame text-white px-5 py-3 text-sm font-medium hover:bg-flame2 transition"
                    >
                      View my work <ArrowUpRight size={16}/>
                    </MagneticButton>
                    <MagneticButton
                      as="a"
                      href="#contact"
                      data-testid="hero-cta-contact"
                      className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/30 backdrop-blur text-white px-5 py-3 text-sm hover:bg-white hover:text-black transition"
                    >
                      Let's talk
                    </MagneticButton>
                  </div>
                </motion.div>
              </div>
            </div>

            <div className="relative z-10 bg-ink/70 backdrop-blur-md">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-line/40">
                {HERO_TAGS.map((t) => (
                  <div key={t.n} className="bg-ink/80 backdrop-blur px-5 py-4">
                    <div className="text-flame text-xs">{t.n}</div>
                    <div className="mt-1 text-mist font-display text-sm md:text-base">{t.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Trusted by strip */}
          <div className="mt-4 md:mt-6 rounded-3xl bg-surface border border-line/60 px-6 py-5 flex flex-col md:flex-row items-center gap-6">
            <div className="text-xs uppercase tracking-[0.28em] text-mute shrink-0">Trusted by brands I've helped shape</div>
            <div className="flex-1 overflow-hidden">
              <Marquee gradient={false} speed={30} className="text-mist/60">
                {["Supa Blox","Hype Blox","Frame Blox","Ultra Blox","Nova Scene","Field Coffee","Kin Studio","Lune Journal"].map((c) => (
                  <span key={c} className="mx-8 font-display text-xl md:text-2xl font-medium">{c}</span>
                ))}
              </Marquee>
            </div>
          </div>
        </div>
      </section>

      {/* BEHIND THE DESIGNS */}
      <section className="px-4 md:px-6 py-16 md:py-24" data-testid="featured-section">
        <div className="max-w-7xl mx-auto rounded-3xl bg-surface border border-line/60 p-6 md:p-10">
          <div className="grid md:grid-cols-2 gap-6 md:gap-10 items-start">
            <div>
              <div className="text-flame text-sm">Behind the Designs</div>
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mt-3 font-display font-semibold text-5xl md:text-6xl leading-[0.9] tracking-tighter text-mist"
              >
                Shaping <br/> experiences that <br/> make life simpler
              </motion.h2>
            </div>
            <div className="md:pt-4">
              <p className="text-mute max-w-md">
                I'm a designer focused on building clean, intuitive interfaces and brands that solve real-world problems — with taste and considered craft.
              </p>
              <a href="#contact" className="mt-6 inline-flex items-center gap-2 rounded-full bg-flame text-white px-5 py-2.5 text-sm font-medium hover:bg-flame2 transition">
                Get in touch <ArrowUpRight size={14}/>
              </a>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {featured.slice(0, 3).map((p) => (
              <Link key={p.id} to={`/project/${p.id}`} className="group rounded-2xl overflow-hidden bg-ink border border-line/60 aspect-square relative">
                {p.cover_image && (
                  <img src={p.cover_image} alt={p.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"/>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                  <div className="rounded-full bg-black/70 backdrop-blur px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white">{p.category}</div>
                  <div className="w-9 h-9 rounded-full bg-flame text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition"><ArrowUpRight size={16}/></div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="px-4 md:px-6 py-16 md:py-24" data-testid="about-section">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-6 md:gap-10">
          <div className="relative rounded-3xl overflow-hidden bg-surface border border-line/60 aspect-[4/5] md:aspect-auto md:min-h-[560px]">
            <div className="absolute inset-0 duotone-orange">
              <img
                src="https://images.unsplash.com/photo-1657180881998-c8a03ef22695?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBkZXNpZ25lciUyMHBvcnRyYWl0JTIwYWVzdGhldGljfGVufDB8fHx8MTc4Mzc5ODc3Nnww&ixlib=rb-4.1.0&q=85"
                alt="Designer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute top-6 left-6 text-flame text-sm">Brand Designer</div>
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4">
              <h2 className="font-display font-semibold text-6xl md:text-7xl leading-[0.9] text-white">About me</h2>
              <div className="text-xs uppercase tracking-[0.22em] text-white/80 text-right max-w-[10rem]">The person behind the work</div>
            </div>
          </div>

          <div className="rounded-3xl bg-surface border border-line/60 p-8 md:p-10">
            <div className="text-flame text-sm">Who I am</div>
            <h3 className="mt-3 font-display font-semibold text-4xl md:text-5xl leading-[0.95] tracking-tight text-mist">
              I design with purpose <br/> and personality
            </h3>
            <div className="mt-6 space-y-4 text-mute text-[15px] leading-relaxed">
              <p>{settings.about}</p>
              <p>Whether you're launching something new or refining an existing brand, I guide you through the process — art direction, positioning, and every part of the way.</p>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-line/60 pt-6">
              <div>
                <div className="font-display font-semibold text-4xl text-mist">05<span className="text-flame">+</span></div>
                <div className="text-xs uppercase tracking-[0.2em] text-mute mt-1">Years</div>
              </div>
              <div>
                <div className="font-display font-semibold text-4xl text-mist">40<span className="text-flame">+</span></div>
                <div className="text-xs uppercase tracking-[0.2em] text-mute mt-1">Projects</div>
              </div>
              <div>
                <div className="font-display font-semibold text-4xl text-mist">20<span className="text-flame">+</span></div>
                <div className="text-xs uppercase tracking-[0.2em] text-mute mt-1">Clients</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills" className="px-4 md:px-6 py-16 md:py-24" data-testid="skills-section">
        <div className="max-w-7xl mx-auto rounded-3xl bg-surface border border-line/60 p-6 md:p-10">
          <div className="grid md:grid-cols-12 gap-6 md:gap-10 items-start">
            <div className="md:col-span-5">
              <div className="text-flame text-sm">Skills</div>
              <h2 className="mt-3 font-display font-semibold text-5xl md:text-6xl leading-[0.9] tracking-tighter text-mist">
                What I'm <br/> good at
              </h2>
              <p className="mt-6 text-mute max-w-sm">
                A honest look at where I spend most of my craft — with proficiency built over years of shipping.
              </p>
            </div>

            <div className="md:col-span-7">
              <div className="border-t border-line/60">
                {skills.map((s, i) => <SkillBar key={s.name + i} skill={s} index={i} />)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TOOLS */}
      <section id="tools" className="px-4 md:px-6 py-16 md:py-24" data-testid="tools-section">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-12 gap-6 md:gap-10 mb-8">
            <div className="md:col-span-6">
              <div className="text-flame text-sm">Tools I use daily</div>
              <h2 className="mt-3 font-display font-semibold text-5xl md:text-6xl leading-[0.9] tracking-tighter text-mist">
                My toolkit
              </h2>
            </div>
            <div className="md:col-span-6 md:pt-4">
              <p className="text-mute max-w-md">
                A curated set of tools that help me move from idea to shipped work — quickly and with quality.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {tools.map((t, i) => (
              <motion.div
                key={t + i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04, duration: 0.5 }}
                whileHover={{ y: -4 }}
                className="rounded-2xl bg-surface border border-line/60 hover:border-flame/50 p-5 md:p-6 flex items-center justify-between group cursor-default"
                data-testid={`tool-${i}`}
              >
                <div>
                  <div className="text-flame text-[10px] tracking-[0.2em] uppercase">Tool</div>
                  <div className="mt-1 font-display text-2xl md:text-3xl text-mist">{t}</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-ink border border-line/60 flex items-center justify-center font-display font-semibold text-flame text-sm group-hover:bg-flame group-hover:text-white group-hover:border-flame transition">
                  {t.slice(0, 2).toUpperCase()}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Tools marquee */}
          <div className="mt-8 rounded-3xl bg-surface border border-line/60 py-5 overflow-hidden">
            <Marquee gradient={false} speed={40} className="text-mist/60">
              {tools.concat(tools).map((t, i) => (
                <span key={`m-${t}-${i}`} className="mx-8 font-display text-2xl md:text-3xl font-medium">{t} <span className="text-flame">·</span></span>
              ))}
            </Marquee>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="px-4 md:px-6 py-16 md:py-24" data-testid="services-section">
        <div className="max-w-7xl mx-auto rounded-3xl bg-surface border border-line/60 p-6 md:p-10">
          <div className="grid md:grid-cols-2 gap-6 items-start">
            <div>
              <div className="text-flame text-sm">Services</div>
              <h2 className="mt-3 font-display font-semibold text-5xl md:text-6xl leading-[0.9] tracking-tighter text-mist">
                What I can help <br/> you with
              </h2>
            </div>
            <div className="md:pt-4">
              <p className="text-mute max-w-md">
                From strategy to visuals, I offer tailored services to help your brand grow with clarity and impact.
              </p>
              <a href="#contact" className="mt-6 inline-flex items-center gap-2 rounded-full bg-flame text-white px-5 py-2.5 text-sm font-medium hover:bg-flame2 transition">
                Get in touch <ArrowUpRight size={14}/>
              </a>
            </div>
          </div>

          <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {SERVICES.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.05 }}
                whileHover={{ y: -4 }}
                className="rounded-2xl bg-ink border border-line/60 p-6 hover:border-flame/50 transition group"
                data-testid={`service-card-${i}`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-flame text-sm">{s.n}</div>
                  <s.icon size={18} className="text-mute group-hover:text-flame transition" />
                </div>
                <h3 className="mt-6 font-display font-semibold text-2xl md:text-3xl leading-tight text-mist">{s.title}</h3>
                <p className="mt-2 text-sm text-mute leading-relaxed">{s.body}</p>
                <div className="mt-4 pt-4 border-t border-line/60 flex items-center justify-between text-xs text-mute">
                  <span>Learn more</span>
                  <span className="w-7 h-7 rounded-full bg-surface border border-line/60 flex items-center justify-center group-hover:bg-flame group-hover:text-white group-hover:border-flame transition">
                    <ArrowUpRight size={12}/>
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* WORK */}
      <section id="work" className="px-4 md:px-6 py-16 md:py-24" data-testid="work-section">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-12 gap-6 md:gap-10 mb-10">
            <div className="md:col-span-6">
              <div className="text-flame text-sm">Recent Work</div>
              <h2 className="mt-3 font-display font-semibold text-5xl md:text-7xl leading-[0.9] tracking-tighter text-mist">
                Latest projects <br/> &amp; collaborations
              </h2>
            </div>
            <div className="md:col-span-6 md:pt-4 flex flex-col md:items-end justify-end gap-4">
              <p className="text-mute max-w-md">
                A look at what I've been working on lately — designs, stories, and creative partnerships.
              </p>
              <div className="flex gap-2 flex-wrap">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setActiveCat(c)}
                    data-testid={`filter-${c}`}
                    className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.15em] border transition ${
                      activeCat === c
                        ? "bg-flame text-white border-flame"
                        : "border-line text-mute hover:border-flame/60 hover:text-mist"
                    }`}
                  >{c}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 md:gap-8" data-testid="projects-grid">
            {filtered.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
            {filtered.length === 0 && (
              <div className="col-span-full text-center py-24 rounded-2xl bg-surface border border-line/60 text-mute font-display text-2xl italic">
                No projects in this category yet.
              </div>
            )}
          </div>

          {projects.length > 0 && (
            <div className="mt-14 rounded-3xl bg-surface border border-line/60 divide-y divide-line/60">
              {projects.slice(0, 6).map((p) => (
                <Link key={`list-${p.id}`} to={`/project/${p.id}`} className="grid grid-cols-12 items-center px-6 md:px-8 py-5 hover:bg-ink/40 transition group">
                  <div className="col-span-7 md:col-span-8">
                    <div className="text-flame text-xs">{p.category}</div>
                    <div className="mt-1 font-display text-2xl md:text-3xl font-medium text-mist group-hover:text-flame transition">{p.title}</div>
                  </div>
                  <div className="col-span-3 md:col-span-3 text-mute text-sm hidden md:block truncate">
                    {(p.tags || []).slice(0, 3).join(" · ")}
                  </div>
                  <div className="col-span-5 md:col-span-1 flex justify-end">
                    <span className="text-mute text-sm">{new Date(p.created_at).getFullYear()}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          PROCESS
          To reorder any section: cut its block (from the comment banner
          above to the closing </section>) and paste elsewhere in this
          file. All sections are self-contained.
         ============================================================ */}
      <section id="process" className="px-4 md:px-6 py-16 md:py-24" data-testid="process-section">        <div className="max-w-7xl mx-auto rounded-3xl bg-surface border border-line/60 p-6 md:p-10">
          <div className="grid md:grid-cols-2 gap-6 items-start">
            <div>
              <div className="text-flame text-sm">My Process</div>
              <h2 className="mt-3 font-display font-semibold text-5xl md:text-6xl leading-[0.9] tracking-tighter text-mist">
                Step by step
              </h2>
            </div>
            <p className="text-mute max-w-md md:pt-4">
              From first idea to final assets, I follow a clear collaborative process — built to turn your vision into a brand that works and lasts.
            </p>
          </div>

          <div className="mt-10 grid md:grid-cols-4 gap-4">
            {PROCESS.map((step, i) => (
              <motion.div
                key={step.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                whileHover={{ y: -4 }}
                className="rounded-2xl bg-ink border border-line/60 p-6"
              >
                <div className="text-flame font-display text-4xl font-semibold">{step.n}</div>
                <h3 className="mt-4 font-display text-2xl font-semibold text-mist">{step.title}</h3>
                <p className="mt-2 text-sm text-mute leading-relaxed">{step.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          VIDEOS  ·  reels / UGC ads / product videos
          Managed via CMS at /admin/videos. To move this section
          somewhere else, cut the <VideoSection /> line and paste
          between any two other section blocks.
         ============================================================ */}
      <VideoSection />

      {/* ============================================================
          CONTACT
         ============================================================ */}
      <section id="contact" className="px-4 md:px-6 py-16 md:py-24" data-testid="contact-section">
        <div className="max-w-7xl mx-auto grid md:grid-cols-12 gap-6 md:gap-10">
          <div className="md:col-span-5 rounded-3xl bg-surface border border-line/60 p-8 md:p-10 flex flex-col justify-between">
            <div>
              <div className="text-flame text-sm">Contact</div>
              <h2 className="mt-3 font-display font-semibold text-5xl md:text-6xl leading-[0.9] tracking-tighter text-mist">Say hello.</h2>
              <p className="mt-6 text-mute max-w-md">Have a brief, an opportunity, or just want to talk shop? Drop me a message — I read every one.</p>
            </div>
            <div className="mt-10 space-y-3 text-sm">
              <div className="text-xs uppercase tracking-[0.28em] text-mute">Direct</div>
              <a href={`mailto:${settings.email || ""}`} data-testid="contact-email" className="block text-lg text-mist hover:text-flame">{settings.email}</a>
              {wa && (
                <MagneticButton
                  as="a"
                  href={`https://wa.me/${wa}`}
                  target="_blank"
                  rel="noreferrer"
                  data-testid="contact-whatsapp"
                  className="inline-flex items-center gap-2 rounded-full bg-flame text-white px-5 py-2.5 text-sm font-medium mt-2 hover:bg-flame2 transition"
                >
                  <MessageCircle size={16}/> Chat on WhatsApp
                </MagneticButton>
              )}
            </div>
          </div>

          <form onSubmit={submit} className="md:col-span-7 rounded-3xl bg-surface border border-line/60 p-6 md:p-10" data-testid="contact-form">
            <div className="grid gap-5">
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-mute">Name</label>
                <input name="name" value={form.name} onChange={(e)=>setForm({...form, name:e.target.value})} data-testid="contact-name" className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-3 text-lg text-mist" />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-mute">Email</label>
                <input name="email" type="email" value={form.email} onChange={(e)=>setForm({...form, email:e.target.value})} data-testid="contact-email-input" className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-3 text-lg text-mist" />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-mute">Message</label>
                <textarea name="message" value={form.message} onChange={(e)=>setForm({...form, message:e.target.value})} data-testid="contact-message" rows={4} className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-3 text-lg resize-none text-mist"></textarea>
              </div>
              <MagneticButton
                type="submit"
                disabled={submitting}
                data-testid="contact-submit"
                className="mt-2 self-start inline-flex items-center gap-2 rounded-full bg-flame text-white px-6 py-3 font-medium hover:bg-flame2 disabled:opacity-60 transition"
              >
                {submitting ? "Sending…" : "Send message"} <ArrowUpRight size={18}/>
              </MagneticButton>
            </div>
          </form>
        </div>
      </section>

      <Footer settings={settings} />
    </div>
  );
}
