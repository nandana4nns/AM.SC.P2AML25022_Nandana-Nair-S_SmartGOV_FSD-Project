import React, { useState } from "react";
import axios from "axios";
import { Bar, Pie } from "react-chartjs-2";

function GovDashboard() {
  const [text, setText] = useState("");
  const [complaints, setComplaints] = useState([]);
  const [result, setResult] = useState(null);
  const [selectedCluster, setSelectedCluster] = useState(null);

  const addComplaint = async () => {
    await axios.post("http://localhost:5001/api/complaints/add", { text });
    setText("");
    alert("Complaint Added");
  };

  const fetchComplaints = async () => {
    const res = await axios.get("http://localhost:5001/api/complaints");
    setComplaints(res.data);
  };

  const analyze = async () => {
    const res = await axios.post("http://localhost:5001/api/complaints/analyze");
    setResult(res.data);
  };

  const labels = result ? Object.keys(result.clusters) : [];
  const counts = result ? labels.map(l => result.clusters[l].length) : [];

  const barData = {
    labels,
    datasets: [{ label: "Complaints", data: counts }]
  };

  const pieData = {
    labels,
    datasets: [{ data: counts }]
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "Arial" }}>
      
      {/* SIDEBAR */}
      <div style={{
        width: "220px",
        background: "#002b5c",
        color: "white",
        padding: "20px"
      }}>
        <h2>Gov Portal</h2>
        <p>Dashboard</p>
        <p>Complaints</p>
        <p>Analytics</p>
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, background: "#f4f7fa" }}>

        {/* NAVBAR */}
        <div style={{
          background: "white",
          padding: "15px",
          fontWeight: "bold",
          fontSize: "20px"
        }}>
          🇮🇳 Smart Grievance System
        </div>

        <div style={{ padding: "20px" }}>

          {/* STATS */}
          <div style={{ display: "flex", gap: "20px" }}>
            <div style={card}>Total: {complaints.length}</div>
            <div style={card}>Pending: {Math.floor(complaints.length/2)}</div>
            <div style={card}>Solved: {Math.ceil(complaints.length/2)}</div>
          </div>

          {/* INPUT */}
          <div style={{ ...card, marginTop: "20px" }}>
            <h3>Add Complaint</h3>
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Enter complaint"
              style={{ padding: "10px", width: "60%" }}
            />
            <button onClick={addComplaint}>Add</button>
            <button onClick={fetchComplaints}>Load</button>
            <button onClick={analyze}>Analyze</button>
          </div>

          {/* TABLE */}
          <div style={{ ...card, marginTop: "20px" }}>
            <h3>Complaints Table</h3>
            <table width="100%">
              <thead>
                <tr>
                  <th>Text</th>
                  <th>Severity</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c, i) => (
                  <tr key={i}>
                    <td>{c.text}</td>
                    <td>{c.severity}</td>
                    <td>{c.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* AI */}
          {result && (
            <div style={{ ...card, marginTop: "20px" }}>
              <h3>AI Summary</h3>
              <p>{result.summary}</p>

              <h3>Clusters</h3>
              {Object.keys(result.clusters).map((k, i) => (
                <button key={i} onClick={() => setSelectedCluster(k)}>
                  {k}
                </button>
              ))}

              {selectedCluster && (
                <ul>
                  {result.clusters[selectedCluster].map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* GRAPHS */}
          {result && (
            <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>
              <div style={card}><Bar data={barData} /></div>
              <div style={card}><Pie data={pieData} /></div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

const card = {
  background: "white",
  padding: "20px",
  borderRadius: "10px",
  flex: 1
};

export default GovDashboard;