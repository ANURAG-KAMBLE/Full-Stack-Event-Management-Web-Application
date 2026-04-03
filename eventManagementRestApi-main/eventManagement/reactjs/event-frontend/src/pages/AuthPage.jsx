// src/pages/AuthPage.jsx
import React, { useState } from "react";
import { register, login } from "../api/authService";
import { useAuth } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";

export default function AuthPage() {
  const [mode, setMode] = useState("login"); // 'login' or 'register'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("USER");

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const resetFields = () => {
    setName("");
    setEmail("");
    setPassword("");
    setRole("USER");
  };

  // Register handler (uses apiPublic)
  const handleRegister = async (e) => {
    e?.preventDefault();
    if (!name || !email || !password) {
      alert("All fields are required");
      return;
    }
    try {
      await register({ name, email, password, roles: [role] });
      alert("Registered — please login");
      resetFields();
      setMode("login");
    } catch (err) {
      console.error("Register error:", err?.response?.data || err);
      alert("Register failed: " + (err?.response?.data || err?.message || ""));
    }
  };

  // Login handler — robustly extracts token from many shapes
  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!email || !password) {
      alert("Email & password required");
      return;
    }

    try {
      const res = await login({ email, password });
      console.log("Login response:", res?.data);

      // Accept multiple response shapes:
      // { token: "..." } OR { jwtToken: "..." } OR token string directly
      const token =
        (res?.data && (res.data.token ?? res.data.jwtToken)) ||
        (typeof res?.data === "string" ? res.data : null) ||
        null;

      if (!token || typeof token !== "string") {
        console.error("Login response missing token:", res?.data);
        alert("Login failed: no token returned");
        return;
      }

      // Store and notify Auth context
      loginUser(token);

      // quick role inspection (non-blocking)
      let isAdmin = false;
      try {
        const payloadB64 = token.split(".")[1];
        const json = decodeURIComponent(
          atob(payloadB64.replace(/-/g, "+").replace(/_/g, "/"))
            .split("")
            .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
            .join("")
        );
        const payload = JSON.parse(json);
        const roles = payload?.roles ?? payload?.authorities ?? [];
        const roleStrings = Array.isArray(roles)
          ? roles.map((r) => (typeof r === "string" ? r : r?.authority || r?.role))
          : [roles];
        isAdmin = roleStrings.some((r) => r?.toUpperCase?.().includes("ADMIN"));
      } catch (decodeErr) {
        console.warn("Failed to decode token payload:", decodeErr);
      }

      // redirect
      navigate(isAdmin ? "/admin" : "/events");
    } catch (err) {
      console.error("Login error:", err?.response?.data || err);
      alert("Login failed: " + (err?.response?.data || err?.message || ""));
    }
  };

  return (
    <div style={{ maxWidth: 480, margin: "40px auto", padding: 20 }}>
      <h1>{mode === "login" ? "Login" : "Register"}</h1>

      {mode === "register" ? (
        <form onSubmit={handleRegister} autoComplete="on">
          <label htmlFor="name">
            Name
            <input
              id="name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <br />
          <label htmlFor="reg-email">
            Email
            <input
              id="reg-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <br />
          <label htmlFor="reg-password">
            Password
            <input
              id="reg-password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <br />
          <label htmlFor="role">
            Role
            <select id="role" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>
          <br />
          <div style={{ marginTop: 12 }}>
            <button type="submit">Register</button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                resetFields();
              }}
              style={{ marginLeft: 8 }}
            >
              Go to Login
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleLogin} autoComplete="on">
          <label htmlFor="login-email">
            Email
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <br />
          <label htmlFor="login-password">
            Password
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <br />
          <div style={{ marginTop: 12 }}>
            <button type="submit">Login</button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                resetFields();
              }}
              style={{ marginLeft: 8 }}
            >
              Go to Register
            </button>
          </div>

          <hr style={{ margin: "12px 0" }} />

          <div>
            <button
              type="button"
              onClick={() => {
                // start OAuth flow
                window.location.href = "http://localhost:8080/oauth2/authorization/github";
              }}
            >
              Login with GitHub
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
