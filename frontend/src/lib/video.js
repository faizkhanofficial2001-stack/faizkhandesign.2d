// Video URL helpers — extract IDs, build embed URLs, get thumbnails.

export function parseVideo(url = "") {
  const src = (url || "").trim();
  if (!src) return { kind: "none" };

  // YouTube
  const yt =
    src.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
  if (yt) {
    const id = yt[1];
    return {
      kind: "youtube",
      id,
      embed: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`,
      thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    };
  }

  // Vimeo
  const vm = src.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vm) {
    const id = vm[1];
    return {
      kind: "vimeo",
      id,
      embed: `https://player.vimeo.com/video/${id}?autoplay=1`,
      thumbnail: "",
    };
  }

  // Direct MP4 / webm
  if (/\.(mp4|webm|mov)(\?|$)/i.test(src)) {
    return { kind: "file", src, embed: src, thumbnail: "" };
  }

  return { kind: "unknown", src };
}
