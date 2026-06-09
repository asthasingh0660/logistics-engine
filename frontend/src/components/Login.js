import { useState } from "react";
import axios from "axios";
import { Mail, Lock, ArrowRight, Loader2, AlertCircle, Zap, Clock, Shield } from "lucide-react";

const API = "http://localhost:8080";

export default function Login({ onLogin }) {
  const [email, setEmail]       = useState("admin@logistics.com");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res = await axios.post(`${API}/api/auth/login`, { email, password });
      onLogin(res.data.token);
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally { setLoading(false); }
  };

  const stats = [
    { value: "99.2%", label: "Dispatch accuracy",    icon: <Zap size={12} /> },
    { value: "<2 min", label: "Avg. assignment time", icon: <Clock size={12} /> },
    { value: "50%",   label: "Max SLA penalty cap",   icon: <Shield size={12} /> },
  ];

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "var(--bg)" }}>

      {/* ── Left panel ── */}
      <div style={{
        width: "52%", background: "var(--surface)",
        borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column",
        justifyContent: "space-between", padding: "44px 52px",
        position: "relative", overflow: "hidden",
      }}>
        {/* grid bg */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
          backgroundSize: "40px 40px", opacity: 0.3,
        }} />
        {/* amber glow */}
        <div style={{
          position: "absolute", top: -100, left: -100,
          width: 400, height: 400, borderRadius: "50%", pointerEvents: "none",
          background: "radial-gradient(circle, rgba(245,166,35,0.07) 0%, transparent 70%)",
        }} />

        <div style={{ position: "relative" }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 60 }}>
            <div className="logo-hex" />
            <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600, fontSize: 14, letterSpacing: "0.12em" }}>
              FLEETOPS
            </span>
            <span style={{
              fontSize: 10, color: "var(--text3)", fontFamily: "var(--font-mono)",
              padding: "2px 6px", border: "1px solid var(--border2)", borderRadius: 3,
            }}>v2.4.1</span>
          </div>

          {/* Pill tag */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.12em",
            color: "var(--amber)", textTransform: "uppercase", marginBottom: 20,
            padding: "4px 10px", background: "var(--amber-dim)",
            border: "1px solid rgba(245,166,35,0.2)", borderRadius: 20,
          }}>
            <span style={{
              width: 5, height: 5, borderRadius: "50%", background: "var(--amber)",
              animation: "pulse-dot 2s ease-in-out infinite", display: "inline-block",
            }} />
            Intra-City Logistics Platform
          </div>

          <h1 style={{ fontSize: 38, fontWeight: 300, lineHeight: 1.15, marginBottom: 20, letterSpacing: "-0.02em" }}>
            Smart dispatch.<br />
            <span style={{ color: "var(--text2)" }}>Real-time routing.</span>
          </h1>
          <p style={{ color: "var(--text3)", fontSize: 13, lineHeight: 1.75, maxWidth: 360 }}>
            Automated vehicle assignment, SLA tracking, and payout calculation for your entire fleet.
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: 0, borderTop: "1px solid var(--border)", paddingTop: 28, position: "relative" }}>
          {stats.map((s, i) => (
            <div key={s.label} style={{
              flex: 1,
              paddingRight: i < 2 ? 24 : 0, marginRight: i < 2 ? 24 : 0,
              borderRight: i < 2 ? "1px solid var(--border)" : "none",
            }}>
              <div style={{ color: "var(--text3)", marginBottom: 6 }}>{s.icon}</div>
              <div style={{ fontSize: 22, fontWeight: 300, color: "var(--amber)", fontFamily: "var(--font-mono)" }}>
                {s.value}
              </div>
              <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel ── */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 48 }}>
        <div style={{ width: "100%", maxWidth: 340 }}>
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: 22, fontWeight: 500, marginBottom: 6, letterSpacing: "-0.01em" }}>Sign in</h2>
            <p style={{ color: "var(--text3)", fontSize: 13 }}>Access the operations dashboard</p>
          </div>

          {error && (
            <div style={{
              display: "flex", alignItems: "flex-start", gap: 10,
              padding: "11px 14px", marginBottom: 20,
              background: "var(--red-dim)", border: "1px solid rgba(240,84,84,0.25)",
              borderRadius: "var(--radius-sm)", color: "var(--red)", fontSize: 13,
            }}>
              <AlertCircle size={14} style={{ marginTop: 1, flexShrink: 0 }} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <label className="form-label">Email address</label>
              <div style={{ position: "relative" }}>
                <Mail size={14} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "var(--text3)", pointerEvents: "none" }} />
                <input className="input" type="email" value={email}
                  onChange={e => setEmail(e.target.value)} required style={{ paddingLeft: 34 }} />
              </div>
            </div>

            <div className="form-row" style={{ marginBottom: 28 }}>
              <label className="form-label">Password</label>
              <div style={{ position: "relative" }}>
                <Lock size={14} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "var(--text3)", pointerEvents: "none" }} />
                <input className="input" type="password" value={password}
                  onChange={e => setPassword(e.target.value)} placeholder="••••••••" required style={{ paddingLeft: 34 }} />
              </div>
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading}
              style={{ width: "100%", justifyContent: "center", padding: "11px", fontSize: 14, borderRadius: "var(--radius)" }}>
              {loading
                ? <><Loader2 size={14} className="spinner" /> Authenticating...</>
                : <>Sign in <ArrowRight size={14} /></>}
            </button>
          </form>

          <div style={{ margin: "20px 0", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
            <span style={{ fontSize: 11, color: "var(--text3)", fontFamily: "var(--font-mono)" }}>OR</span>
            <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
          </div>

          <a href="http://localhost:8080/oauth2/authorization/google"
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              width: "100%", padding: "10px",
              background: "var(--surface)", border: "1px solid var(--border2)",
              borderRadius: "var(--radius)", color: "var(--text)",
              fontSize: 14, fontWeight: 500, textDecoration: "none",
              transition: "all 0.15s"
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "var(--border3)"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border2)"}
          >
            <svg width="16" height="16" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 33.6 29.3 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 6 1.1 8.2 3l5.7-5.7C34.3 5.1 29.4 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21c10.5 0 20-7.6 20-21 0-1.3-.1-2.7-.4-4z"/>
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.1 18.9 12 24 12c3.1 0 6 1.1 8.2 3l5.7-5.7C34.3 5.1 29.4 3 24 3 16.3 3 9.7 7.9 6.3 14.7z"/>
              <path fill="#4CAF50" d="M24 45c5.2 0 10-1.9 13.7-5.1l-6.3-5.2C29.5 36.5 26.9 37 24 37c-5.2 0-9.6-3.3-11.3-8H6.1v5.5C9.5 40.8 16.3 45 24 45z"/>
              <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.3-2.3 4.2-4.3 5.7l6.3 5.2C41.4 35.4 44 30 44 24c0-1.3-.1-2.7-.4-4z"/>
            </svg>
            Continue with Google
          </a>

          <div style={{
            marginTop: 24, padding: "13px 14px",
            background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)",
          }}>
            <div style={{ fontSize: 10, color: "var(--text3)", marginBottom: 7, fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Demo credentials
            </div>
            <div style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "var(--text2)", lineHeight: 1.8 }}>
              admin@logistics.com<br />
              <span style={{ color: "var(--text3)" }}>password: admin123</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}