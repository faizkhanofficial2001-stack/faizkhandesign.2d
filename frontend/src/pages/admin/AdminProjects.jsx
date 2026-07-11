import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Upload } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";

const CATS = ["Branding", "UI-UX", "Graphic", "Web"];

const EMPTY = {
  title: "", description: "", category: "Branding", tags: [],
  cover_image: "", gallery: [], external_link: "", featured: false, order: 0,
};

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export default function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [tagsInput, setTagsInput] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => api.get("/admin/projects").then((r) => setProjects(r.data));
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setTagsInput(""); setOpen(true); };
  const openEdit = (p) => { setEditing(p); setForm({ ...EMPTY, ...p }); setTagsInput((p.tags || []).join(", ")); setOpen(true); };

  const onCover = async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const b64 = await fileToBase64(f);
    setForm((s) => ({ ...s, cover_image: b64 }));
  };
  const onGallery = async (e) => {
    const files = Array.from(e.target.files || []);
    const b64s = await Promise.all(files.map(fileToBase64));
    setForm((s) => ({ ...s, gallery: [...s.gallery, ...b64s] }));
  };
  const removeGallery = (i) => setForm((s) => ({ ...s, gallery: s.gallery.filter((_, idx) => idx !== i) }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, tags: tagsInput.split(",").map((t)=>t.trim()).filter(Boolean) };
    try {
      if (editing) await api.put(`/admin/projects/${editing.id}`, payload);
      else await api.post("/admin/projects", payload);
      toast.success(editing ? "Project updated" : "Project created");
      setOpen(false); await load();
    } catch { toast.error("Save failed"); }
    finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    await api.delete(`/admin/projects/${id}`);
    toast.success("Deleted");
    await load();
  };

  return (
    <div className="space-y-6" data-testid="admin-projects">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-5xl tracking-tighter">Projects</h1>
          <p className="text-mist/60 mt-2">Add, edit and organise your portfolio.</p>
        </div>
        <button onClick={openNew} data-testid="new-project-btn" className="inline-flex items-center gap-2 rounded-full bg-flame text-ink px-5 py-2.5 font-medium hover:bg-flame2 transition">
          <Plus size={16}/> New project
        </button>
      </div>

      <div className="rounded-2xl bg-surface border border-line/60 overflow-hidden">
        <table className="w-full text-sm" data-testid="projects-table">
          <thead className="bg-surface2 text-left text-mist/60">
            <tr>
              <th className="p-4">Cover</th>
              <th className="p-4">Title</th>
              <th className="p-4">Category</th>
              <th className="p-4">Featured</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id} className="border-t border-line/60">
                <td className="p-4">
                  <div className="w-16 h-12 rounded overflow-hidden bg-ink">
                    {p.cover_image && <img src={p.cover_image} alt="" className="w-full h-full object-cover"/>}
                  </div>
                </td>
                <td className="p-4">{p.title}</td>
                <td className="p-4"><span className="text-xs uppercase tracking-[0.15em] text-flame">{p.category}</span></td>
                <td className="p-4">{p.featured ? "★" : ""}</td>
                <td className="p-4 text-right">
                  <button onClick={()=>openEdit(p)} data-testid={`edit-${p.id}`} className="inline-flex items-center gap-1 text-mist/70 hover:text-flame mr-3"><Pencil size={14}/>Edit</button>
                  <button onClick={()=>remove(p.id)} data-testid={`delete-${p.id}`} className="inline-flex items-center gap-1 text-red-400 hover:text-red-300"><Trash2 size={14}/>Delete</button>
                </td>
              </tr>
            ))}
            {projects.length === 0 && (
              <tr><td colSpan={5} className="p-8 text-center text-mist/40">No projects yet — create your first!</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm flex items-center justify-center p-4" data-testid="project-modal">
          <form onSubmit={save} className="bg-surface border border-line/60 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-5 text-mist">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-3xl tracking-tighter">{editing ? "Edit project" : "New project"}</h2>
              <button type="button" onClick={()=>setOpen(false)} data-testid="close-modal" className="text-mist/60 hover:text-flame"><X size={20}/></button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-mist/50">Title</label>
                <input required value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} data-testid="project-title-input" className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-2"/>
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-mist/50">Category</label>
                <select value={form.category} onChange={(e)=>setForm({...form, category:e.target.value})} data-testid="project-category-input" className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-2">
                  {CATS.map((c)=><option key={c} className="bg-surface">{c}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.22em] text-mist/50">Description</label>
              <textarea rows={3} value={form.description} onChange={(e)=>setForm({...form, description:e.target.value})} data-testid="project-description-input" className="mt-2 w-full bg-ink border border-line rounded-lg outline-none p-3 resize-none"/>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-mist/50">Tags (comma separated)</label>
                <input value={tagsInput} onChange={(e)=>setTagsInput(e.target.value)} data-testid="project-tags-input" className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-2"/>
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.22em] text-mist/50">External link (optional)</label>
                <input value={form.external_link} onChange={(e)=>setForm({...form, external_link:e.target.value})} data-testid="project-link-input" className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-2"/>
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.22em] text-mist/50">Cover image</label>
              <div className="mt-2 flex items-center gap-3">
                <label className="inline-flex items-center gap-2 rounded-full bg-flame text-ink px-4 py-2 text-sm font-medium cursor-pointer hover:bg-flame2">
                  <Upload size={14}/> Upload
                  <input type="file" accept="image/*" onChange={onCover} className="hidden" data-testid="cover-upload"/>
                </label>
                {form.cover_image && <img src={form.cover_image} alt="" className="w-16 h-12 rounded object-cover"/>}
              </div>
              <input placeholder="or paste image URL" value={form.cover_image?.startsWith("data:") ? "" : form.cover_image} onChange={(e)=>setForm({...form, cover_image:e.target.value})} className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-2 text-sm"/>
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.22em] text-mist/50">Gallery ({form.gallery.length})</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {form.gallery.map((g, i) => (
                  <div key={i} className="relative">
                    <img src={g} alt="" className="w-24 h-20 rounded object-cover"/>
                    <button type="button" onClick={()=>removeGallery(i)} className="absolute -top-2 -right-2 bg-flame text-ink rounded-full w-6 h-6 flex items-center justify-center"><X size={12}/></button>
                  </div>
                ))}
                <label className="inline-flex items-center gap-2 rounded-full bg-flame text-ink px-4 py-2 text-sm font-medium cursor-pointer hover:bg-flame2">
                  <Upload size={14}/> Add
                  <input type="file" accept="image/*" multiple onChange={onGallery} className="hidden" data-testid="gallery-upload"/>
                </label>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.featured} onChange={(e)=>setForm({...form, featured:e.target.checked})} data-testid="project-featured-input"/> Featured
              </label>
              <div className="text-sm">
                <label className="text-xs uppercase tracking-[0.22em] text-mist/50 mr-2">Order</label>
                <input type="number" value={form.order} onChange={(e)=>setForm({...form, order:Number(e.target.value)})} className="w-20 bg-transparent border-b border-line focus:border-flame outline-none py-1"/>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={()=>setOpen(false)} className="rounded-full px-5 py-2 text-sm border border-line hover:bg-surface2">Cancel</button>
              <button type="submit" disabled={saving} data-testid="save-project" className="rounded-full bg-flame text-ink px-5 py-2 text-sm font-medium hover:bg-flame2 disabled:opacity-60">{saving ? "Saving…" : "Save project"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
