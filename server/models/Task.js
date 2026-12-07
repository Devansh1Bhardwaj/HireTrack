const mongoose = require("mongoose");

const CATEGORIES = ["DSA", "Aptitude", "Development"];
const PRIORITIES = ["Low", "Medium", "High"];

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: [true, "Title is required"], trim: true },
    category: { type: String, trim: true, maxlength: 30, required: [true, "Category is required"], default: "DSA" },
    priority: { type: String, enum: PRIORITIES, default: "Medium" },
    deadline: { type: Date, default: null },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.PRIORITIES = PRIORITIES;
