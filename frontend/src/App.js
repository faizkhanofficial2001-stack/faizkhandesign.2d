import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { ReactLenis } from "lenis/react";

import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import Navbar from "@/components/Navbar";
import CustomCursor from "@/components/CustomCursor";
import RequireAuth from "@/components/RequireAuth";

import Home from "@/pages/Home";
import ProjectDetail from "@/pages/ProjectDetail";
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminLayout from "@/pages/admin/AdminLayout";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminProjects from "@/pages/admin/AdminProjects";
import AdminVideos from "@/pages/admin/AdminVideos";
import AdminContacts from "@/pages/admin/AdminContacts";
import AdminSettings from "@/pages/admin/AdminSettings";

function App() {
  return (
    <div className="App grain">
      <ThemeProvider>
        <ReactLenis root options={{ lerp: 0.08, smoothWheel: true }}>
          <AuthProvider>
            <BrowserRouter>
              <CustomCursor />
              <Navbar />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/project/:id" element={<ProjectDetail />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route
                  path="/admin"
                  element={
                    <RequireAuth>
                      <AdminLayout />
                    </RequireAuth>
                  }
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="projects" element={<AdminProjects />} />
                <Route path="videos" element={<AdminVideos />} />
                  <Route path="contacts" element={<AdminContacts />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>
              </Routes>
              <Toaster position="bottom-right" richColors closeButton />
            </BrowserRouter>
          </AuthProvider>
        </ReactLenis>
      </ThemeProvider>
    </div>
  );
}

export default App;
