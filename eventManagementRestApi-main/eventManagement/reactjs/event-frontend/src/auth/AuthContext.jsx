// src/auth/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // synchronous init from localStorage to avoid race
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem("token") || null;
    } catch {
      return null;
    }
  });

  // isReady signals bootstrap complete (useful if you want a loader)
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // mark ready on mount
    setIsReady(true);
  }, []);

  // store token both in state and localStorage synchronously
  const loginUser = (jwt) => {
    if (!jwt || typeof jwt !== "string") return;
    setToken(jwt);
    try {
      localStorage.setItem("token", jwt);
    } catch (e) {
      console.warn("Failed to write token to localStorage", e);
    }
  };

  const logout = () => {
    setToken(null);
    try {
      localStorage.removeItem("token");
    } catch {}
  };

  return (
    <AuthContext.Provider value={{ token, loginUser, logout, isReady }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
