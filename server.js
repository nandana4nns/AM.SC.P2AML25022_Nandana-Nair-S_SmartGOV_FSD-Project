const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());


// ================= MONGODB CONNECTION =================
console.log("Connecting to MongoDB...");

mongoose.connect("mongodb://127.0.0.1:27017/grievance", {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log("MongoDB connected ✅"))
.catch(err => console.log("MongoDB error ❌:", err));


// ================= TEST ROUTE =================
app.get("/", (req, res) => {
    res.send("Backend running");
});


// ================= ROUTES =================
app.use("/auth", require("./routes/authRoutes"));
app.use("/complaints", require("./routes/complaintRoutes"));


// ================= AI ROUTE =================
app.post("/analyze", async (req, res) => {
    try {
        const response = await axios.post("http://127.0.0.1:5001/predict", {
            text: req.body.text
        });

        res.json({ category: response.data.category });

    } catch (error) {
        console.error("AI error FULL:", error.message);
        res.status(500).json({ error: "AI service failed" });
    }
});


// ================= SERVER =================
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Backend running on port ${PORT} 🚀`);
});