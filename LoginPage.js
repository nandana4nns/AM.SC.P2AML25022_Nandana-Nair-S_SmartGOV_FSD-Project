import React, { useState } from "react";

function LoginPage({ setRole, showSignup }) {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const login = async () => {
    try {
      const res = await fetch("http://localhost:5000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Login failed");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);

      setRole(data.role);

    } catch (err) {
      alert("Login error ❌");
    }
  };

  return (
    <div className="full-bg">

      {/* 🔷 HEADER */}
      <div className="header">

        {/* ✅ PUBLIC FOLDER IMAGE */}
        <img src="/logo.jpg" alt="Kerala Logo" className="logo" />

        <div className="header-text">
          <h3>Government of Kerala</h3>
          <p>Public Grievance Redressal Portal</p>
        </div>

      </div>

      {/* 🔷 LOGIN */}
      <div className="glass-box login-box">

        <h3>Citizen Login</h3>

        <input
          placeholder="Email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
        />

        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
        />

        <button onClick={login}>Login</button>

        <p className="bottom-text">
          New user?{" "}
          <span className="link-btn" onClick={showSignup}>
            Register here
          </span>
        </p>

      </div>
    </div>
  );
}

export default LoginPage;