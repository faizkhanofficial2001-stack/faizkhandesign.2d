import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Play } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { parseVideo } from "@/lib/video";

const CATS = ["UGC Ad", "Product Video", "Motion", "Reel"];

const EMPTY = {
  title: "", description: "", category: "UGC Ad", tags: [],
  video_url: "", thumbnail: "", external_link: "", featured: false, order: 0,
};

export default function AdminVideos() {
  const [videos, setVideos] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [tagsInput, setTagsInput] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => api.get("/admin/videos").then((r) => setVideos(r.data));
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setTagsInput(""); setOpen(true); };
  const openEdit = (v) => { setEditing(v); setForm({ ...EMPTY, ...v }); setTagsInput((v.tags || []).join(", ")); setOpen(true); };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, tags: tagsInput.split(",").map((t)=>t.trim()).filter(Boolean) };
    try {
      if (editing) await api.put(`/admin/videos/${editing.id}`, payload);
      else await api.post("/admin/videos", payload);
      toast.success(editing ? "Video updated" : "Video added");
      setOpen(false); await load();
    } catch { toast.error("Save failed"); }
    finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this video?")) return;
    await api.delete(`/admin/videos/${id}`);
    toast.success("Deleted");
    await load();
  };

  const parsed = parseVideo(form.video_url);
  const previewThumb = form.thumbnail || parsed.thumbnail;

  return (
    <div className="space-y-6" data-testid="admin-videos">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-5xl tracking-tighter text-mist">Videos</h1>
          <p className="text-mute mt-2">AI UGC ads, product films and motion reels.</p>
        </div>
        <button onClick={openNew} data-testid="new-video-btn" className="inline-flex items-center gap-2 rounded-full bg-flame text-white px-5 py-2.5 font-medium hover:bg-flame2 transition">
          <Plus size={16}/> New video
        </button>
      </div>

      <div className="rounded-2xl bg-surface border border-line/60 overflow-hidden">
        <table className="w-full text-sm" data-testid="videos-table">
          <thead className="bg-surface2 text-left text-mute">
            <tr>
              <th className="p-4">Thumb</th>
              <th className="p-4">Title</th>
              <th className="p-4">Category</th>
              <th className="p-4">Featured</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {videos.map((v) => {
              const p = parseVideo(v.video_url);
              const thumb = v.thumbnail || p.thumbnail;
              return (
                <tr key={v.id} className="border-t border-line/60">
                  <td className="p-4">
                    <div className="w-20 h-12 rounded overflow-hidden bg-black relative">
                      {thumb ? <img src={thumb} alt="" className="w-full h-full object-cover"/> : (
                        <div className="w-full h-full flex items-center justify-center text-white/40"><Play size={14}/></div>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-mist">{v.title}</td>
                  <td className="p-4"><span className="text-xs uppercase tracking-[0.15em] text-flame">{v.category}</span></td>
                  <td className="p-4 text-mist">{v.featured ? "★" : ""}</td>
                  <td className="p-4 text-right">
                    <button onClick={()=>openEdit(v)} data-testid={`edit-video-${v.id}`} className="inline-flex items-center gap-1 text-mist/70 hover:text-flame mr-3"><Pencil size={14}/>Edit</button>
                    <button onClick={()=>remove(v.id)} data-testid={`delete-video-${v.id}`} className="inline-flex items-center gap-1 text-red-400 hover:text-red-300"><Trash2 size={14}/>Delete</button>
                  </td>
                </tr>
              );
            })}
            {videos.length === 0 && (
              <tr><td colSpan={5} className="p-8 text-center text-mute">No videos yet — add your first UGC ad!</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm flex items-center justify-center p-4" data-testid="video-modal">
          <form onSubmit={save} className="bg-surface border border-line/60 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-5 text-mist">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-3xl tracking-tighter">{editing ? "Edit video" : "New video"}</h2>
              <button type="button" onClick={()=>setOpen(false)} data-testid="close-video-modal" className="text-mute hover:text-flame"><X size={20}/></button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-mute">Title</label>
                <input required value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} data-testid="video-title-input" className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-2"/>
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-mute">Category</label>
                <select value={form.category} onChange={(e)=>setForm({...form, category:e.target.value})} data-testid="video-category-input" className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-2">
                  {CATS.map((c)=><option key={c} className="bg-surface">{c}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.22em] text-mute">Description</label>
              <textarea rows={3} value={form.description} onChange={(e)=>setForm({...form, description:e.target.value})} data-testid="video-description-input" className="mt-2 w-full bg-ink border border-line rounded-lg outline-none p-3 resize-none"/>
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.22em] text-mute">Video URL (YouTube, Vimeo or .mp4)</label>
              <input required value={form.video_url} onChange={(e)=>setForm({...form, video_url:e.target.value})} placeholder="https://www.youtube.com/watch?v=..." data-testid="video-url-input" className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-2"/>
              {form.video_url && (
                <div className="mt-3 text-xs text-mute">
                  Detected: <span className="text-flame uppercase">{parsed.kind}</span>
                </div>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-mute">Custom thumbnail URL (optional)</label>
                <input value={form.thumbnail} onChange={(e)=>setForm({...form, thumbnail:e.target.value})} placeholder="Auto for YouTube" data-testid="video-thumbnail-input" className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-2"/>
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-mute">Tags (comma separated)</label>
                <input value={tagsInput} onChange={(e)=>setTagsInput(e.target.value)} data-testid="video-tags-input" className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-2"/>
              </div>
            </div>

            {previewThumb && (
              <div>
                <div className="text-xs uppercase tracking-[0.22em] text-mute mb-2">Preview</div>
                <img src={previewThumb} alt="Preview" className="w-full max-w-md h-auto rounded-lg border border-line/60"/>
              </div>
            )}

            <div className="flex items-center gap-6">
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.featured} onChange={(e)=>setForm({...form, featured:e.target.checked})} data-testid="video-featured-input"/> Featured
              </label>
              <div className="text-sm">
                <label className="text-xs uppercase tracking-[0.22em] text-mute mr-2">Order</label>
                <input type="number" value={form.order} onChange={(e)=>setForm({...form, order:Number(e.target.value)})} className="w-20 bg-transparent border-b border-line focus:border-flame outline-none py-1"/>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={()=>setOpen(false)} className="rounded-full px-5 py-2 text-sm border border-line hover:bg-surface2">Cancel</button>
              <button type="submit" disabled={saving} data-testid="save-video" className="rounded-full bg-flame text-white px-5 py-2 text-sm font-medium hover:bg-flame2 disabled:opacity-60">{saving ? "Saving…" : "Save video"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
