// src/pages/Register.jsx
import { useState } from "react";
import { register } from "../api/authService";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roles, setRoles] = useState(["USER"]);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      alert("All fields are required");
      return;
    }

    try {
      // Register endpoint returns created User (no JWT)
      await register({
        name,
        email,
        password,
        roles,
      });

      alert("Registration successful. Please login.");
      // After successful register navigate to login page
      navigate("/login");
    } catch (err) {
      console.error("Register error:", err?.response?.data || err);
      alert("Registration failed: " + (err?.response?.data || err?.message || ""));
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "40px auto", padding: 16 }}>
      <h2>Register</h2>

      <label>
        Name
        <input
          style={{ width: "100%" }}
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <br />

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

      <label>
        Role
        <select
          style={{ width: "100%" }}
          value={roles[0]}
          onChange={(e) => setRoles([e.target.value])}
        >
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      </label>
      <br />

      <div style={{ marginTop: 12 }}>
        <button onClick={handleRegister}>Register</button>
        <button onClick={() => navigate("/login")} style={{ marginLeft: 8 }}>
          Go to Login
        </button>
      </div>
    </div>
  );
}
