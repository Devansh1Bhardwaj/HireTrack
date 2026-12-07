const express = require("express");
const Task = require("../models/Task");
const { CATEGORIES } = require("../models/Task");
const protect = require("../middleware/auth");
const handleError = require("../utils/handleError");

const router = express.Router();
router.use(protect);

const clean = (body) => {
  const out = {};
  ["title", "category", "priority"].forEach((key) => {
    if (body[key] !== undefined) {
      out[key] = typeof body[key] === "string" ? body[key].trim() : body[key];
    }
  });
  if (body.deadline !== undefined) {
    out.deadline = body.deadline ? new Date(body.deadline) : null;
  }
  return out;
};

// GET /api/tasks?category=DSA
router.get("/", async (req, res) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.category) filter.category = req.query.category;
    
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    handleError(res, error);
  }
});

// POST /api/tasks
router.post("/", async (req, res) => {
  try {
    const task = await Task.create({ ...clean(req.body), user: req.user._id });
    res.status(201).json(task);
  } catch (error) {
    handleError(res, error);
  }
});

// PUT /api/tasks/:id  (edit fields and/or toggle "completed")
router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found" });

    Object.assign(task, clean(req.body));

    if (req.body.completed !== undefined) {
      const done = Boolean(req.body.completed);
      if (done !== task.completed) {
        task.completed = done;
        task.completedAt = done ? new Date() : null; // used for weekly progress
      }
    }

    await task.save();
    res.json(task);
  } catch (error) {
    handleError(res, error);
  }
});

// DELETE /api/tasks/:id
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (error) {
    handleError(res, error);
  }
});

module.exports = router;
