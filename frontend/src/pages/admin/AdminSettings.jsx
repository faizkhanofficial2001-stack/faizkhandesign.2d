import { useEffect, useState } from "react";
import api from "@/lib/api";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

const TEXT_FIELDS = [
  ["name", "Display name"],
  ["role", "Role / short title"],
  ["tagline", "Tagline"],
  ["email", "Email"],
  ["whatsapp", "WhatsApp (with country code)"],
  ["location", "Location"],
  ["social_instagram", "Instagram URL"],
  ["social_linkedin", "LinkedIn URL"],
  ["social_dribbble", "Dribbble URL"],
  ["social_behance", "Behance URL"],
];

const TEXTAREA_FIELDS = [
  ["hero_intro", "Hero intro"],
  ["about", "About text"],
];

export default function AdminSettings() {
  const [s, setS] = useState({ skills: [], tools: [] });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/settings").then((r) => setS({ skills: [], tools: [], ...r.data }));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/admin/settings", s);
      toast.success("Settings saved");
    } catch { toast.error("Failed to save"); }
    finally { setSaving(false); }
  };

  const updateSkill = (i, key, val) => {
    const skills = [...(s.skills || [])];
    skills[i] = { ...skills[i], [key]: key === "level" ? Number(val) : val };
    setS({ ...s, skills });
  };
  const addSkill = () => setS({ ...s, skills: [...(s.skills || []), { name: "New Skill", level: 80 }] });
  const removeSkill = (i) => setS({ ...s, skills: (s.skills || []).filter((_, idx) => idx !== i) });

  const updateTool = (i, val) => {
    const tools = [...(s.tools || [])];
    tools[i] = val;
    setS({ ...s, tools });
  };
  const addTool = () => setS({ ...s, tools: [...(s.tools || []), "New Tool"] });
  const removeTool = (i) => setS({ ...s, tools: (s.tools || []).filter((_, idx) => idx !== i) });

  return (
    <form onSubmit={save} className="space-y-8 max-w-4xl" data-testid="admin-settings">
      <div>
        <h1 className="font-display font-semibold text-5xl tracking-tighter text-mist">Settings</h1>
        <p className="text-mute mt-2">Update your site details — reflects across the public site.</p>
      </div>

      {/* Text fields */}
      <div className="grid md:grid-cols-2 gap-5">
        {TEXT_FIELDS.map(([k, label]) => (
          <div key={k}>
            <label className="text-xs uppercase tracking-[0.22em] text-mute">{label}</label>
            <input
              value={s[k] || ""}
              onChange={(e) => setS({ ...s, [k]: e.target.value })}
              data-testid={`setting-${k}`}
              className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-2 text-mist"
            />
          </div>
        ))}
      </div>

      {/* Textareas */}
      <div className="grid gap-5">
        {TEXTAREA_FIELDS.map(([k, label]) => (
          <div key={k}>
            <label className="text-xs uppercase tracking-[0.22em] text-mute">{label}</label>
            <textarea
              rows={3}
              value={s[k] || ""}
              onChange={(e) => setS({ ...s, [k]: e.target.value })}
              data-testid={`setting-${k}`}
              className="mt-2 w-full bg-ink border border-line rounded-lg outline-none p-3 resize-none focus:border-flame text-mist"
            />
          </div>
        ))}
      </div>

      {/* Skills */}
      <div>
        <div className="flex items-center justify-between">
          <div>
            <label className="text-xs uppercase tracking-[0.22em] text-mute">Skills</label>
            <div className="text-mute text-xs mt-1">Shown with animated bars on the public site.</div>
          </div>
          <button type="button" onClick={addSkill} data-testid="add-skill" className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs text-mist hover:border-flame hover:text-flame">
            <Plus size={12}/> Add
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {(s.skills || []).map((sk, i) => (
            <div key={i} className="grid grid-cols-12 gap-3 items-center bg-surface border border-line/60 rounded-lg p-3">
              <input
                value={sk.name || ""}
                onChange={(e) => updateSkill(i, "name", e.target.value)}
                placeholder="Skill name"
                data-testid={`skill-name-${i}`}
                className="col-span-6 bg-transparent border-b border-line focus:border-flame outline-none py-1.5 text-mist"
              />
              <div className="col-span-4 flex items-center gap-2">
                <input
                  type="range" min={0} max={100}
                  value={sk.level || 0}
                  onChange={(e) => updateSkill(i, "level", e.target.value)}
                  className="flex-1 accent-flame"
                  data-testid={`skill-level-${i}`}
                />
                <span className="text-xs text-mute w-10 text-right tabular-nums">{sk.level || 0}%</span>
              </div>
              <div className="col-span-2 flex justify-end">
                <button type="button" onClick={() => removeSkill(i)} data-testid={`remove-skill-${i}`} className="text-red-400 hover:text-red-300 inline-flex items-center gap-1 text-xs">
                  <Trash2 size={12}/> Remove
                </button>
              </div>
            </div>
          ))}
          {(s.skills || []).length === 0 && <div className="text-mute text-sm">No skills added.</div>}
        </div>
      </div>

      {/* Tools */}
      <div>
        <div className="flex items-center justify-between">
          <div>
            <label className="text-xs uppercase tracking-[0.22em] text-mute">Tools</label>
            <div className="text-mute text-xs mt-1">Grid + marquee on the public site (e.g. Figma, Photoshop).</div>
          </div>
          <button type="button" onClick={addTool} data-testid="add-tool" className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs text-mist hover:border-flame hover:text-flame">
            <Plus size={12}/> Add
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {(s.tools || []).map((t, i) => (
            <div key={i} className="inline-flex items-center gap-2 bg-surface border border-line/60 rounded-full pl-3 pr-1 py-1">
              <input
                value={t}
                onChange={(e) => updateTool(i, e.target.value)}
                data-testid={`tool-name-${i}`}
                className="bg-transparent outline-none py-1 text-sm w-32 text-mist"
              />
              <button type="button" onClick={() => removeTool(i)} data-testid={`remove-tool-${i}`} className="w-6 h-6 rounded-full bg-ink text-mist/70 hover:text-red-400 flex items-center justify-center">
                <Trash2 size={11}/>
              </button>
            </div>
          ))}
          {(s.tools || []).length === 0 && <div className="text-mute text-sm">No tools added.</div>}
        </div>
      </div>

      <button type="submit" disabled={saving} data-testid="save-settings" className="rounded-full bg-flame text-white px-6 py-3 font-medium hover:bg-flame2 disabled:opacity-60 transition">
        {saving ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
