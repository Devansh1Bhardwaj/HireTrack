const express = require("express");
const Application = require("../models/Application");
const { STATUSES } = require("../models/Application");
const protect = require("../middleware/auth");
const handleError = require("../utils/handleError");

const router = express.Router();

// Every route below needs a logged-in user
router.use(protect);

// Keep only allowed fields from the request, and turn "" into null
const clean = (body) => {
  const out = {};
  ["company", "role", "status", "notes"].forEach((key) => {
    if (body[key] !== undefined) {
      out[key] = typeof body[key] === "string" ? body[key].trim() : body[key];
    }
  });
  ["deadline", "interviewDate"].forEach((key) => {
    if (body[key] !== undefined) out[key] = body[key] ? new Date(body[key]) : null;
  });
  if (body.packageLpa !== undefined) {
    out.packageLpa =
      body.packageLpa === "" || body.packageLpa === null
        ? null
        : Number(body.packageLpa);
  }
  return out;
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/applications?status=Interview&search=google
router.get("/", async (req, res) => {
  try {
    const filter = { user: req.user._id }; // only MY applications
    const { status, search } = req.query;

    if (status && STATUSES.includes(status)) filter.status = status;
    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ company: regex }, { role: regex }];
    }

    const applications = await Application.find(filter).sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    handleError(res, error);
  }
});

// POST /api/applications
router.post("/", async (req, res) => {
  try {
    const application = await Application.create({
      ...clean(req.body),
      user: req.user._id,
    });
    res.status(201).json(application);
  } catch (error) {
    handleError(res, error);
  }
});

// PUT /api/applications/:id
router.put("/:id", async (req, res) => {
  try {
    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id }, // must be mine
      clean(req.body),
      { new: true, runValidators: true }
    );
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }
    res.json(application);
  } catch (error) {
    handleError(res, error);
  }
});

// DELETE /api/applications/:id
router.delete("/:id", async (req, res) => {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }
    res.json({ message: "Application deleted" });
  } catch (error) {
    handleError(res, error);
  }
});

module.exports = router;
