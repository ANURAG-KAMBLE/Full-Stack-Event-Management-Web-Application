// src/components/Navbar.jsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // simple role check from JWT payload
  const isAdmin = (() => {
    try {
      if (!token) return false;
      const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
      const roles = payload?.roles ?? payload?.authorities ?? [];
      return Array.isArray(roles) ? roles.some(r => String(r).toUpperCase().includes("ADMIN")) : String(roles).toUpperCase().includes("ADMIN");
    } catch {
      return false;
    }
  })();

  return (
    <nav style={{ display: "flex", gap: 12, padding: 12, borderBottom: "1px solid #eee" }}>
      <Link to="/">Home</Link>
      <Link to="/events">All Events</Link>
      <Link to="/my-events">My Events</Link>
      {isAdmin && <Link to="/admin">Admin</Link>}
      <div style={{ marginLeft: "auto" }}>
        {token ? (
          <button onClick={handleLogout}>Logout</button>
        ) : (
          <Link to="/">Login / Register</Link>
        )}
      </div>
    </nav>
  );
}
