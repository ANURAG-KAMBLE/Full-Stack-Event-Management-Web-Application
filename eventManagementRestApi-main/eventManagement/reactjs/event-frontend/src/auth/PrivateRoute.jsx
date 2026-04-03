// src/auth/PrivateRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function PrivateRoute({ children }) {
  const { token, isReady, loginUser } = useAuth();
  const location = useLocation();

  // If provider still bootstrapping, show nothing (or a tiny loader)
  if (!isReady) {
    return null; // or <div>Loading...</div>
  }

  // If token in context -> allow
  if (token) return children;

  // Try to sync token from localStorage (handles OAuth redirect race)
  try {
    const stored = localStorage.getItem("token");
    if (stored && stored !== "null" && stored !== "undefined") {
      // sync and allow
      loginUser(stored);
      return children;
    }
  } catch (e) {
    console.warn("PrivateRoute localStorage read failed", e);
  }

  // No token -> redirect to login
  return <Navigate to="/" state={{ from: location }} replace />;
}
