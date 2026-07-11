import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { ArrowUpRight } from "lucide-react";

export default function AdminLogin() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  if (user) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setErr("");
    try {
      await login(email, password);
      toast.success("Welcome back");
      nav("/admin");
    } catch (e) {
      const d = e?.response?.data?.detail;
      setErr(typeof d === "string" ? d : "Login failed");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-ink text-mist" data-testid="admin-login">
      <div className="hidden md:flex bg-surface border-r border-line/60 p-12 items-end relative overflow-hidden">
        <div className="absolute top-1/2 -translate-y-1/2 -right-24 w-96 h-96 rounded-full bg-flame/20 blur-3xl" />
        <div className="relative">
          <div className="text-xs uppercase tracking-[0.28em] text-flame">Portfolio CMS</div>
          <h1 className="mt-4 font-display font-semibold text-6xl leading-[0.9] tracking-tighter">Sign in to <br/><span className="text-mist/40">your studio.</span></h1>
        </div>
      </div>
      <div className="flex items-center justify-center p-6 md:p-12">
        <form onSubmit={submit} className="w-full max-w-md space-y-5" data-testid="login-form">
          <h2 className="font-display font-semibold text-4xl tracking-tighter">Admin login</h2>
          <p className="text-sm text-mist/60">Access the CMS to manage projects, messages and settings.</p>
          <div>
            <label className="text-xs uppercase tracking-[0.22em] text-mist/50">Email</label>
            <input name="email" value={email} onChange={(e)=>setEmail(e.target.value)} data-testid="login-email" className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-3 text-lg" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.22em] text-mist/50">Password</label>
            <input name="password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} data-testid="login-password" className="mt-2 w-full bg-transparent border-b border-line focus:border-flame outline-none py-3 text-lg" />
          </div>
          {err && <div className="text-sm text-red-400" data-testid="login-error">{err}</div>}
          <button type="submit" disabled={loading} data-testid="login-submit" className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-flame text-ink py-3 font-medium hover:bg-flame2 disabled:opacity-60 transition">
            {loading ? "Signing in…" : (<>Sign in <ArrowUpRight size={16}/></>)}
          </button>
        </form>
      </div>
    </div>
  );
}
