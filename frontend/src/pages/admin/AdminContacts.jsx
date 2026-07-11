import { useEffect, useState } from "react";
import { Trash2, Mail } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";

export default function AdminContacts() {
  const [items, setItems] = useState([]);
  const load = () => api.get("/admin/contacts").then((r)=>setItems(r.data));
  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (!window.confirm("Delete this message?")) return;
    await api.delete(`/admin/contacts/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <div className="space-y-6" data-testid="admin-contacts">
      <div>
        <h1 className="font-display font-semibold text-5xl tracking-tighter">Messages</h1>
        <p className="text-mist/60 mt-2">Enquiries from your contact form.</p>
      </div>
      <div className="space-y-3">
        {items.map((c) => (
          <div key={c.id} className="rounded-2xl bg-surface border border-line/60 p-5" data-testid={`contact-${c.id}`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-display font-semibold text-2xl">{c.name}</div>
                <a href={`mailto:${c.email}`} className="text-sm text-mist/70 hover:text-flame inline-flex items-center gap-1"><Mail size={12}/>{c.email}</a>
                <div className="text-xs text-mist/40 mt-1">{new Date(c.created_at).toLocaleString()}</div>
              </div>
              <button onClick={()=>del(c.id)} data-testid={`delete-contact-${c.id}`} className="text-red-400 hover:text-red-300 inline-flex items-center gap-1 text-sm"><Trash2 size={14}/>Delete</button>
            </div>
            <p className="mt-3 text-mist/80 whitespace-pre-wrap">{c.message}</p>
          </div>
        ))}
        {items.length === 0 && <div className="text-mist/40 text-center py-16 font-display text-2xl italic">Inbox zero.</div>}
      </div>
    </div>
  );
}
