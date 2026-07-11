import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X, ArrowUpRight } from "lucide-react";
import api from "@/lib/api";
import { parseVideo } from "@/lib/video";

const CATS = ["All", "UGC Ad", "Product Video", "Motion", "Reel"];

function VideoLightbox({ open, video, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && video && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-lg flex items-center justify-center p-4"
          data-testid="video-lightbox"
        >
          <button
            onClick={onClose}
            aria-label="Close video"
            className="absolute top-4 right-4 md:top-6 md:right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <X size={20} />
          </button>

          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl aspect-video rounded-2xl overflow-hidden bg-black shadow-2xl"
          >
            {(() => {
              const v = parseVideo(video.video_url);
              if (v.kind === "youtube" || v.kind === "vimeo") {
                return (
                  <iframe
                    src={v.embed}
                    title={video.title}
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                );
              }
              if (v.kind === "file") {
                return <video src={v.src} controls autoPlay className="w-full h-full object-contain bg-black" />;
              }
              return (
                <div className="w-full h-full flex flex-col items-center justify-center text-white/70 gap-3 p-6 text-center">
                  <div className="font-display text-2xl">Video preview not supported.</div>
                  <a href={video.video_url} target="_blank" rel="noreferrer" className="text-flame inline-flex items-center gap-1 underline">
                    Open in new tab <ArrowUpRight size={14}/>
                  </a>
                </div>
              );
            })()}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function VideoCard({ video, index, onOpen }) {
  const v = parseVideo(video.video_url);
  const thumb = video.thumbnail || v.thumbnail;
  return (
    <motion.button
      type="button"
      onClick={() => onOpen(video)}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      data-testid={`video-card-${video.id}`}
      className="group text-left w-full"
    >
      <div className="relative overflow-hidden rounded-2xl bg-black aspect-video border border-line/60">
        {thumb ? (
          <img
            src={thumb}
            alt={video.title}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] opacity-90 group-hover:opacity-100"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/30 font-display text-6xl">▶</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
        <div className="absolute top-4 left-4 rounded-full bg-white/10 backdrop-blur border border-white/20 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white">
          {video.category}
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            whileHover={{ scale: 1.05 }}
            className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-flame text-white flex items-center justify-center shadow-2xl group-hover:bg-flame2 transition"
          >
            <Play size={26} className="ml-1 fill-current" />
          </motion.span>
        </div>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display font-semibold text-2xl md:text-3xl text-mist leading-tight">{video.title}</h3>
          <p className="mt-2 text-sm text-mute line-clamp-2 max-w-md">{video.description}</p>
        </div>
      </div>
    </motion.button>
  );
}

export default function VideoSection() {
  const [videos, setVideos] = useState([]);
  const [activeCat, setActiveCat] = useState("All");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get("/videos").then((r) => setVideos(r.data)).catch(() => {});
  }, []);

  if (videos.length === 0) return null;
  const filtered = activeCat === "All" ? videos : videos.filter((v) => v.category === activeCat);

  return (
    <section id="videos" className="px-4 md:px-6 py-16 md:py-24" data-testid="videos-section">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-12 gap-6 md:gap-10 mb-10">
          <div className="md:col-span-6">
            <div className="text-flame text-sm">Reels & Ads</div>
            <h2 className="mt-3 font-display font-semibold text-5xl md:text-7xl leading-[0.9] tracking-tighter text-mist">
              Video, motion <br/> &amp; AI UGC
            </h2>
          </div>
          <div className="md:col-span-6 md:pt-4 flex flex-col md:items-end justify-end gap-4">
            <p className="text-mute max-w-md">
              AI-generated UGC ads, product films and motion reels I've directed, produced and edited end-to-end.
            </p>
            <div className="flex gap-2 flex-wrap">
              {CATS.map((c) => (
                <button
                  key={c}
                  onClick={() => setActiveCat(c)}
                  data-testid={`video-filter-${c}`}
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

        <div className="grid md:grid-cols-2 gap-6 md:gap-8" data-testid="videos-grid">
          {filtered.map((v, i) => (
            <VideoCard key={v.id} video={v} index={i} onOpen={setSelected} />
          ))}
        </div>
      </div>

      <VideoLightbox open={!!selected} video={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
