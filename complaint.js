const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema({

  name: String,
  aadhaar: String,
  phone: String,
  location: String,
  pincode: String,

  text: String,

  category: {
    type: String,
    default: "GENERAL"
  },

  severity: {
    type: String,
    default: "LOW"
  },

  summary: {
    type: String,
    default: ""
  },

  status: {
    type: String,
    default: "Pending"
  },

  userId: String,

  created_at: {
    type: Date,
    default: Date.now
  },

  resolved_at: {
    type: Date
  }

});

module.exports = mongoose.model("Complaint", complaintSchema);