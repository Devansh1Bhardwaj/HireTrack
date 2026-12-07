const mongoose = require("mongoose");

const STATUSES = ["Applied", "Assessment", "Interview", "Offer", "Rejected"];

const applicationSchema = new mongoose.Schema(
  {
    // Every application belongs to one user: this is what keeps data private
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    company: { type: String, required: [true, "Company is required"], trim: true },
    role: { type: String, required: [true, "Role is required"], trim: true },
    packageLpa: { type: Number, min: 0, default: null }, // package in LPA
    deadline: { type: Date, default: null },
    status: { type: String, enum: STATUSES, default: "Applied" },
    interviewDate: { type: Date, default: null },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
module.exports.STATUSES = STATUSES;
