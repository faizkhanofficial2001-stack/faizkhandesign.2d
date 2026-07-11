import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { LayoutDashboard, FolderOpen, Video, Inbox, Settings as SettingsIcon, LogOut } from "lucide-react";

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const link = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition ${
      isActive ? "bg-flame text-ink" : "text-mist/70 hover:bg-surface2"
    }`;

  return (
    <div className="min-h-screen bg-ink text-mist flex" data-testid="admin-layout">
      <aside className="w-64 hidden md:flex flex-col border-r border-line/60 bg-surface p-5">
        <div className="flex items-center gap-2 mb-8">
          <span className="w-2.5 h-2.5 rounded-full bg-flame" />
          <span className="font-display text-2xl font-semibold">folio<span className="text-flame">.</span></span>
        </div>
        <nav className="space-y-1">
          <NavLink to="/admin" end className={link} data-testid="nav-dashboard"><LayoutDashboard size={18}/>Dashboard</NavLink>
          <NavLink to="/admin/projects" className={link} data-testid="nav-projects"><FolderOpen size={18}/>Projects</NavLink>
          <NavLink to="/admin/videos" className={link} data-testid="nav-videos-admin"><Video size={18}/>Videos</NavLink>
          <NavLink to="/admin/contacts" className={link} data-testid="nav-contacts"><Inbox size={18}/>Messages</NavLink>
          <NavLink to="/admin/settings" className={link} data-testid="nav-settings"><SettingsIcon size={18}/>Settings</NavLink>
        </nav>
        <div className="mt-auto pt-5 border-t border-line/60">
          <div className="text-xs text-mist/40">Signed in as</div>
          <div className="text-sm">{user?.email}</div>
          <button
            onClick={()=>{ logout(); nav("/admin/login"); }}
            data-testid="logout-button"
            className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-full bg-flame text-ink py-2 text-sm font-medium hover:bg-flame2 transition"
          >
            <LogOut size={14}/> Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 p-6 md:p-10 max-w-full overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
}
