// src/pages/OAuth2Redirect.jsx
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function OAuth2Redirect() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  useEffect(() => {
    const token = params.get("token");

    if (!token) {
      // no token -> fail back to login
      alert("OAuth login failed: no token returned");
      navigate("/", { replace: true });
      return;
    }

    // Synchronously save token to context + localStorage
    loginUser(token);

    // Immediately navigate to protected page; use replace to avoid back-button trouble
    // Also remove query param from history (replace does that).
    // Choose destination based on token payload if you want; simple default -> /events
    try {
      const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
      const roles = payload?.roles ?? payload?.authorities ?? [];
      const isAdmin = Array.isArray(roles) ? roles.some(r => String(r).toUpperCase().includes("ADMIN")) : String(roles).toUpperCase().includes("ADMIN");
      navigate(isAdmin ? "/admin" : "/events", { replace: true });
    } catch (e) {
      // if decode fails, just go to /events
      navigate("/events", { replace: true });
    }
  }, []); // run once

  return <p>Signing you in with GitHub…</p>;
}
