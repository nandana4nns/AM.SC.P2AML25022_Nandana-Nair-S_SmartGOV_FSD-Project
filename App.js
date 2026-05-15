import React, { useState } from "react";
import "./App.css";

function App() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);

  const sendComplaint = async () => {
    try {
      const res = await fetch("http://127.0.0.1:5001/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          complaints: [input]
        })
      });

      const data = await res.json();
      console.log(data);
      setResult(data);

    } catch (error) {
      console.error("Error:", error);
    }
  };

  return (
    <div className="App" style={{ padding: "20px" }}>
      <h2>Complaint Analyzer</h2>

      <input
        type="text"
        placeholder="Enter complaint"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        style={{ padding: "10px", width: "300px" }}
      />

      <br /><br />

      <button onClick={sendComplaint} style={{ padding: "10px" }}>
        Add Complaint
      </button>

      <br /><br />

      {result && (
        <div style={{ textAlign: "left", marginTop: "20px" }}>
          <h3>Result:</h3>

          <p><b>Summary:</b> {result.summary}</p>

          <p><b>Severity:</b> {result.severity.join(", ")}</p>

          <p><b>Clusters:</b></p>
          <pre>{JSON.stringify(result.clusters, null, 2)}</pre>

          <p><b>Generated Text:</b></p>
          <pre>{JSON.stringify(result.synthetic, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

export default App;