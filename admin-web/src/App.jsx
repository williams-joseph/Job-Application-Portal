import { useState, useEffect } from "react";
import { C, API } from "./constants";
import Sidebar from "./components/Sidebar";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import ApplicationsPage from "./components/ApplicationsPage";
import PositionsPage from "./components/PositionsPage";
import AdminsPage from "./components/AdminsPage";
import LogsPage from "./components/LogsPage";
import SettingsPage from "./components/SettingsPage";

export default function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem("ccj_admin_token") || null);
  const [adminName, setAdminName] = useState(() => sessionStorage.getItem("ccj_admin_name") || "");
  const [active, setActive] = useState("dashboard");
  const [positions, setPositions] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(true);

  const fetchApplications = (status = 'active') => {
    setLoadingApps(true);
    fetch(`${API}/applications?status=${status}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 401) { handleLogout(); throw new Error("Unauthorized"); }
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) setApplications(data);
        setLoadingApps(false);
      })
      .catch(() => setLoadingApps(false));
  };

  useEffect(() => {
    if (!token) return;
    
    // Fetch positions
    fetch(`${API}/positions`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 401) { handleLogout(); throw new Error("Unauthorized"); }
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) setPositions(data);
      })
      .catch(console.error);

    fetchApplications('active');
  }, [token]);

  const handleLogin = (tok, name) => {
    setToken(tok);
    setAdminName(name);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("ccj_admin_token");
    sessionStorage.removeItem("ccj_admin_name");
    setToken(null);
    setAdminName("");
    setPositions([]);
    setApplications([]);
  };

  if (!token) return <Login onLogin={handleLogin} />;

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Inter', -apple-system, sans-serif", background: C.bg }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');`}</style>
      <Sidebar active={active} setActive={setActive} onLogout={handleLogout} adminName={adminName} />
      <main style={{ flex: 1, padding: "28px 32px", overflowY: "auto", minWidth: 0 }}>
        {active === "dashboard" && (
          <Dashboard positions={positions} applications={applications} />
        )}
        {active === "applications" && (
          <ApplicationsPage positions={positions} applications={applications} setApplications={setApplications} fetchApplications={fetchApplications} loading={loadingApps} token={token} onLogout={handleLogout} />
        )}
        {active === "positions" && (
          <PositionsPage positions={positions} setPositions={setPositions} token={token} onLogout={handleLogout} />
        )}
        {active === "admins" && (
          <AdminsPage token={token} currentAdminName={adminName} onLogout={handleLogout} />
        )}
        {active === "logs" && (
          <LogsPage token={token} onLogout={handleLogout} />
        )}
        {active === "settings" && (
          <SettingsPage token={token} onLogout={handleLogout} />
        )}
      </main>
    </div>
  );
}
