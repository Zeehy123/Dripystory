import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth";

const QUOTES = [
  "The blank page is just a door. Open it.",
  "Your best chapter has not been written yet.",
  "Write it messy. Make it magic later.",
  "Somewhere, a reader is waiting for exactly your story.",
];

export default function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setQ((i) => (i + 1) % QUOTES.length), 5000);
    return () => clearInterval(t);
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isLogin) await login(form.username, form.password);
      else await register(form);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth">
      <section className="hero">
        <div className="orb" />
        <div className="brand">
          <img src="/dripystory.svg" alt="" />
          DripyStory
        </div>
        <h1>
          Where your stories <em>come alive.</em>
        </h1>
        <p key={q} className="quote">
          {QUOTES[q]}
        </p>
        <ul className="perks">
          <li>✨ An AI muse for ideas, characters &amp; plot twists</li>
          <li>📚 A shelf of glowing story covers</li>
          <li>🌙 A distraction-free midnight writing room</li>
        </ul>
      </section>

      <section className="panel">
        <form className="card" onSubmit={submit}>
          <h2>{isLogin ? "Welcome back, writer" : "Start your first story"}</h2>
          <p className="muted">
            {isLogin
              ? "Your desk is exactly how you left it."
              : "Free forever for your first stories."}
          </p>

          <label>
            Pen name
            <input
              value={form.username}
              onChange={set("username")}
              required
              autoComplete="username"
            />
          </label>
          {!isLogin && (
            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={set("email")}
                required
                autoComplete="email"
              />
            </label>
          )}
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={set("password")}
              required
              autoComplete={isLogin ? "current-password" : "new-password"}
            />
          </label>

          {error && <p className="error">{error}</p>}

          <button className="btn btn-gold" disabled={busy}>
            {busy ? "One moment…" : isLogin ? "Open my desk" : "Create my desk"}
          </button>

          <p className="switch">
            {isLogin ? (
              <>
                New here? <Link to="/register">Create an account</Link>
              </>
            ) : (
              <>
                Already writing? <Link to="/login">Sign in</Link>
              </>
            )}
          </p>
        </form>
      </section>
    </main>
  );
}
