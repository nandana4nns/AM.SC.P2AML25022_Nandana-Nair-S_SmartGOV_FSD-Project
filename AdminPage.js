import React, { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

function AdminPage({ logout }) {
  const [data, setData] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const token = localStorage.getItem("token");

  // 🔥 FETCH DATA
  const fetchData = async () => {
    const res = await fetch("http://localhost:5000/complaints", {
      headers: { Authorization: token }
    });
    const d = await res.json();
    setData(d);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 🔥 FILTER FUNCTION
  const filterByCategory = (category) => {
    setSelectedCategory(category);
  };

  // 🔥 FILTERED DATA
  const filteredData = selectedCategory
    ? data.filter(c => c.category === selectedCategory)
    : data;

  // 🔥 FIXED CHART (USE FILTERED DATA)
  const total = filteredData.length;
  const resolved = filteredData.filter(c => c.status === "Resolved").length;
  const pending = total - resolved;

  const chartData = [
    { name: "Total", value: total },
    { name: "Pending", value: pending },
    { name: "Resolved", value: resolved }
  ];

  // 📅 DATE
  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString();
  };

  // ✅ ACCEPT
  const acceptComplaint = async (id) => {
    await fetch(`http://localhost:5000/complaints/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": token
      },
      body: JSON.stringify({ status: "Accepted" })
    });
    fetchData();
  };

  // ✅ RESOLVE
  const resolveComplaint = async (id) => {
    await fetch(`http://localhost:5000/complaints/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": token
      },
      body: JSON.stringify({ status: "Resolved" })
    });
    fetchData();
  };

  // ❌ DELETE
  const deleteComplaint = async (id) => {
    await fetch(`http://localhost:5000/complaints/${id}`, {
      method: "DELETE",
      headers: { Authorization: token }
    });
    fetchData();
  };

  return (
    <div className="full-bg">

      <h2>Admin Dashboard</h2>

      {/* 🎨 BAR CHART */}
      <BarChart width={350} height={250} data={chartData}>
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="value">
          {chartData.map((entry, index) => (
            <Cell
              key={index}
              fill={
                entry.name === "Total" ? "#4facfe" :
                entry.name === "Pending" ? "#ff6b6b" :
                "#00c853"
              }
            />
          ))}
        </Bar>
      </BarChart>

      {/* 🔥 CATEGORY BUTTONS */}
      <div className="category-container">
        <button onClick={() => setSelectedCategory(null)}>ALL</button>
        <button onClick={() => filterByCategory("WATER")}>WATER</button>
        <button onClick={() => filterByCategory("ROAD")}>ROAD</button>
        <button onClick={() => filterByCategory("DRAINAGE")}>DRAINAGE</button>
        <button onClick={() => filterByCategory("STREET LIGHT")}>LIGHT</button>
        <button onClick={() => filterByCategory("ELECTRICITY")}>ELECTRIC</button>
        <button onClick={() => filterByCategory("ANIMAL")}>ANIMAL</button>
      </div>

      {/* 📋 COMPLAINT LIST */}
      {filteredData.map((c, i) => (
        <div key={i} className="card">

          <b>{i + 1}. {c.text}</b><br/>

          Category: {c.category}<br/>
          Summary: {c.summary}<br/>

          Priority: <b style={{
            color:
              c.severity === "HIGH" ? "red" :
              c.severity === "MEDIUM" ? "orange" :
              "green"
          }}>
            {c.severity}
          </b><br/>

          Status: <b>{c.status}</b><br/>

          🕒 Created: {formatDate(c.created_at)}<br/>

          {/* 🔥 WORKING BUTTONS */}
          <div className="card-buttons">
            <button onClick={() => acceptComplaint(c._id)}>Accept</button>
            <button onClick={() => resolveComplaint(c._id)}>Resolve</button>
            <button onClick={() => deleteComplaint(c._id)}>Delete</button>
          </div>

        </div>
      ))}

      <button onClick={logout}>Logout</button>

    </div>
  );
}

export default AdminPage;