import React, { useState } from "react";
import "./App.css";

function UserPage({ logout }) {
  const [form, setForm] = useState({
    name: "",
    aadhaar: "",
    phone: "",
    location: "",
    pincode: "",
    text: ""
  });

  const [data, setData] = useState([]);

  const token = localStorage.getItem("token");

  const submit = async () => {
    try {
      const res = await fetch("http://localhost:5000/complaints", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": token
        },
        body: JSON.stringify(form)
      });

      const d = await res.json();

      if (!res.ok) {
        alert(d.error);
        return;
      }

      alert("✅ Complaint submitted");

    } catch {
      alert("❌ Error");
    }
  };

  const check = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/complaints/aadhaar/${form.aadhaar}`,
        {
          headers: { Authorization: token }
        }
      );

      const d = await res.json();
      setData(d);

    } catch {
      alert("Error fetching");
    }
  };

  const getColor = (p) => {
    if (p === "HIGH") return "red";
    if (p === "MEDIUM") return "orange";
    return "green";
  };

  return (
    <div className="full-bg">

      <h1 className="main-title">🇮🇳 Public Grievance Portal</h1>

      {/* 🔷 FORM */}
      <div className="glass-box">

        <input placeholder="Name"
          onChange={e => setForm({ ...form, name: e.target.value })} />

        <input placeholder="Aadhaar"
          onChange={e => setForm({ ...form, aadhaar: e.target.value })} />

        <input placeholder="Phone"
          onChange={e => setForm({ ...form, phone: e.target.value })} />

        <input placeholder="Location"
          onChange={e => setForm({ ...form, location: e.target.value })} />

        <input placeholder="Pincode"
          onChange={e => setForm({ ...form, pincode: e.target.value })} />

        <textarea placeholder="Enter Complaint"
          onChange={e => setForm({ ...form, text: e.target.value })} />

        <div className="button-group">
          <button onClick={submit}>Submit Complaint</button>
          <button onClick={check}>Check Status</button>
          <button onClick={logout}>Logout</button>
        </div>

      </div>

      {/* 🔷 DISPLAY */}
      <div style={{ marginTop: "20px" }}>
        {data.map((c, i) => (
          <div key={i} className="card">

            <h3>{i + 1}. {c.text}</h3>

            <p><b>📍 Location:</b> {c.location}</p>
            <p><b>📂 Category:</b> {c.category}</p>
            <p><b>🧠 Summary:</b> {c.summary}</p>

            <p>
              <b>⚡ Priority:</b>
              <span style={{ color: getColor(c.severity), marginLeft: "5px" }}>
                {c.severity}
              </span>
            </p>

            <p><b>📊 Status:</b> {c.status}</p>

            <p>
              🕒 {new Date(c.created_at).toLocaleString()}
            </p>

          </div>
        ))}
      </div>

    </div>
  );
}

export default UserPage;