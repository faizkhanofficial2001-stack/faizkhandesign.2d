import { useEffect, useState } from "react";
import { FolderOpen, Inbox, Sparkles, ArrowUpRight } from "lucide-react";
import api from "@/lib/api";
import { Link } from "react-router-dom";

export default function AdminDashboard() {
  const [projects, setProjects] = useState([]);
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    api.get("/admin/projects").then((r)=>setProjects(r.data)).catch(()=>{});
    api.get("/admin/contacts").then((r)=>setContacts(r.data)).catch(()=>{});
  }, []);

  const cards = [
    { icon: FolderOpen, label: "Projects", value: projects.length, to: "/admin/projects", tone: "text-flame" },
    { icon: Inbox, label: "Messages", value: contacts.length, to: "/admin/contacts", tone: "text-flame" },
    { icon: Sparkles, label: "Featured", value: projects.filter(p=>p.featured).length, to: "/admin/projects", tone: "text-flame" },
  ];

  return (
    <div className="space-y-8" data-testid="admin-dashboard">
      <div>
        <h1 className="font-display font-semibold text-5xl tracking-tighter">Welcome back.</h1>
        <p className="text-mist/60 mt-2">Manage your portfolio content and messages.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {cards.map((c, i) => (
          <Link key={c.label} to={c.to} className="rounded-2xl bg-surface border border-line/60 hover:border-flame/50 p-6 transition group" data-testid={`stat-${c.label.toLowerCase()}`}>
            <div className="flex items-center justify-between">
              <c.icon size={22} className={c.tone} />
              <ArrowUpRight size={16} className="text-mist/40 group-hover:text-flame transition"/>
            </div>
            <div className="mt-6 font-display font-semibold text-5xl">{c.value}</div>
            <div className="text-xs uppercase tracking-[0.22em] mt-1 text-mist/50">{c.label}</div>
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-surface border border-line/60 p-6">
          <div className="text-xs uppercase tracking-[0.22em] text-mist/50">Recent projects</div>
          <div className="mt-4 divide-y divide-line/60">
            {projects.slice(0, 5).map((p) => (
              <Link key={p.id} to={`/admin/projects`} className="flex items-center justify-between py-3 hover:text-flame transition">
                <div className="truncate">
                  <div className="text-sm">{p.title}</div>
                  <div className="text-xs text-mist/40">{p.category}</div>
                </div>
                <ArrowUpRight size={14} className="opacity-60"/>
              </Link>
            ))}
            {projects.length === 0 && <div className="text-mist/40 text-sm py-3">No projects yet.</div>}
          </div>
        </div>
        <div className="rounded-2xl bg-surface border border-line/60 p-6">
          <div className="text-xs uppercase tracking-[0.22em] text-mist/50">Recent messages</div>
          <div className="mt-4 divide-y divide-line/60">
            {contacts.slice(0, 5).map((c) => (
              <div key={c.id} className="py-3">
                <div className="text-sm">{c.name} · <span className="text-mist/40">{c.email}</span></div>
                <div className="text-xs text-mist/50 line-clamp-2 mt-1">{c.message}</div>
              </div>
            ))}
            {contacts.length === 0 && <div className="text-mist/40 text-sm py-3">No messages yet.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
