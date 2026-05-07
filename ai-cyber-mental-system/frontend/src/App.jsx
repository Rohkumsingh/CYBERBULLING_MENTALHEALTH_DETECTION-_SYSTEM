import { Link, Route, Routes, useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";
import DashboardPage from "./pages/DashboardPage";

function NavLink({ to, label, current }) {
  return <Link className={current === to ? "nav-link active" : "nav-link"} to={to}>{label}</Link>;
}

export default function App() {
  const location = useLocation();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">AI Safety Intelligence</p>
          <h1>Cyberbullying and Mental Health Detection</h1>
        </div>
        <nav>
          <NavLink to="/" label="Analyze" current={location.pathname} />
          <NavLink to="/dashboard" label="Dashboard" current={location.pathname} />
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </main>
    </div>
  );
}
