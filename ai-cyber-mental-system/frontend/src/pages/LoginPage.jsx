import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../api/client";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await loginUser(username, password);
      localStorage.setItem("auth_token", res.token);
      localStorage.setItem("auth_user", res.username);
      localStorage.setItem("auth_role", res.role);
      navigate("/");
    } catch {
      setError("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="login-wrap">
      <article className="panel stack login-card">
        <h2>Sign in</h2>
        <p className="muted">Use seeded users: admin/admin123 or analyst/analyst123</p>
        <form className="stack" onSubmit={onSubmit}>
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
          <button type="submit" disabled={loading}>{loading ? "Signing in..." : "Login"}</button>
        </form>
        {error && <p className="error">{error}</p>}
      </article>
    </section>
  );
}
