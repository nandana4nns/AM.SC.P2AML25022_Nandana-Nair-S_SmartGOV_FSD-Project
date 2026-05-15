const express = require("express");
const router = express.Router();
const axios = require("axios");

const Complaint = require("../models/Complaint");
const verifyToken = require("../middleware/auth");

// ================= CREATE =================
router.post("/", verifyToken, async (req, res) => {
  try {
    const { name, aadhaar, phone, location, pincode, text } = req.body;

    let category = "GENERAL";
    let severity = "LOW";
    let summary = text;

    try {
      const ai = await axios.post("http://127.0.0.1:5001/analyze", {
        text
      });

      category = ai.data.category || "GENERAL";
      severity = ai.data.priority || "LOW";
      summary = ai.data.summary || text;

    } catch (err) {
      console.log("AI fallback used");
    }

    const complaint = new Complaint({
      name,
      aadhaar,
      phone,
      location,
      pincode,
      text,
      category,
      severity,
      summary,
      status: "Pending",
      userId: req.user.id,
      created_at: new Date()
    });

    await complaint.save();

    res.json(complaint);

  } catch (err) {
    res.status(500).json({ error: "Submit failed" });
  }
});

// ================= GET ALL =================
router.get("/", verifyToken, async (req, res) => {
  try {
    let data;

    if (req.user.role === "admin") {
      data = await Complaint.find().sort({ created_at: -1 });
    } else {
      data = await Complaint.find({ userId: req.user.id });
    }

    res.json(data);

  } catch (err) {
    res.status(500).json({ error: "Fetch failed" });
  }
});

// ================= GET BY AADHAAR (🔥 IMPORTANT FIX) =================
router.get("/aadhaar/:aadhaar", verifyToken, async (req, res) => {
  try {
    const data = await Complaint.find({
      aadhaar: req.params.aadhaar
    });

    res.json(data);

  } catch (err) {
    res.status(500).json({ error: "Fetch failed" });
  }
});

// ================= UPDATE =================
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const { status } = req.body;

    const updateData = {
      status
    };

    if (status === "Resolved") {
      updateData.resolved_at = new Date();
    }

    const updated = await Complaint.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    res.json(updated);

  } catch (err) {
    res.status(500).json({ error: "Update failed" });
  }
});

// ================= DELETE =================
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    await Complaint.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
});

module.exports = router;