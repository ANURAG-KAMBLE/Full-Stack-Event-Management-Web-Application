// src/pages/Login.jsx
import { useState } from "react";
import { login } from "../api/authService";
import { useAuth } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";

/**
 * decodeJwtPayload: safely decode JWT payload (base64url)
 * returns parsed payload object or null if fail
 */
function decodeJwtPayload(token) {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const payloadB64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(payloadB64)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );
    return JSON.parse(json);
  } catch (e) {
    console.warn("Failed to decode token payload", e);
    return null;
  }
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Email and password required");
      return;
    }

    try {
      const res = await login({ email, password });
      // backend should respond with { token: "..." } or similar
      const token = res?.data?.token ?? res?.data;

      if (!token) {
        alert("Login succeeded but no token was returned by /login");
        console.error("Login response", res);
        return;
      }

      // store token and update auth context
      loginUser(token);

      // inspect token for roles -> decide redirect
      const payload = decodeJwtPayload(token);
      const roles =
        payload?.roles ??
        payload?.authorities ??
        payload?.role ??
        payload?.roles?.map?.((r) => r) ??
        [];

      // normalize roles -> array of strings
      let roleStrings = [];
      if (Array.isArray(roles)) {
        roleStrings = roles.map((r) => (typeof r === "string" ? r : r?.authority || r?.role));
      } else if (typeof roles === "string") {
        roleStrings = [roles];
      }

      const hasAdmin =
        roleStrings.some((r) => r?.toUpperCase?.().includes("ADMIN")) ||
        (payload?.authorities && JSON.stringify(payload.authorities).toUpperCase().includes("ADMIN"));

      // Redirect: admin -> /admin, else -> /events (dashboard)
      if (hasAdmin) navigate("/admin");
      else navigate("/events");
    } catch (err) {
      console.error("Login error:", err?.response?.data || err);
      alert("Login failed: " + (err?.response?.data || err?.message || ""));
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "40px auto", padding: 16 }}>
      <h2>Login</h2>

      <label>
        Email
        <input
          style={{ width: "100%" }}
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <br />

      <label>
        Password
        <input
          style={{ width: "100%" }}
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      <br />

      <div style={{ marginTop: 12 }}>
        <button onClick={handleLogin}>Login</button>
      </div>
    </div>
  );
}
