const express = require("express");
const Application = require("../models/Application");
const { STATUSES } = require("../models/Application");
const Task = require("../models/Task");
const { CATEGORIES } = require("../models/Task");
const protect = require("../middleware/auth");
const handleError = require("../utils/handleError");

const router = express.Router();
router.use(protect);

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_MS = 24 * 60 * 60 * 1000;

// GET /api/analytics/summary
router.get("/summary", async (req, res) => {
  try {
    const [applications, tasks] = await Promise.all([
      Application.find({ user: req.user._id }),
      Task.find({ user: req.user._id }),
    ]);

    // ---- Applications ----
    const statusCounts = {};
    STATUSES.forEach((s) => (statusCounts[s] = 0));
    applications.forEach((a) => (statusCounts[a.status] += 1));

    const totalApplications = applications.length;
    // "Reached interview" = currently at Interview or already got an Offer
    const interviews = statusCounts.Interview + statusCounts.Offer;
    const conversionRate = totalApplications
      ? Math.round((interviews / totalApplications) * 100)
      : 0;

    // ---- This week (Monday to Sunday, in UTC) ----
    const now = new Date();
    const today = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
    const weekStart = new Date(
      today.getTime() - ((now.getUTCDay() + 6) % 7) * DAY_MS
    );
    const weekEnd = new Date(weekStart.getTime() + 7 * DAY_MS);

    const inWeek = (date) => date && date >= weekStart && date < weekEnd;

    const dueThisWeek = tasks.filter((t) => inWeek(t.deadline));
    const dueDone = dueThisWeek.filter((t) => t.completed).length;

    const daily = DAY_NAMES.map((day, i) => {
      const from = new Date(weekStart.getTime() + i * DAY_MS);
      const to = new Date(from.getTime() + DAY_MS);
      const completed = tasks.filter(
        (t) => t.completed && t.completedAt && t.completedAt >= from && t.completedAt < to
      ).length;
      return { day, completed };
    });

    const categoryNames = [...new Set([...CATEGORIES, ...tasks.map((t) => t.category)])];
    const categories = categoryNames.map((category) => {
      const group = tasks.filter((t) => t.category === category);
      return {
        category,
        total: group.length,
        done: group.filter((t) => t.completed).length,
      };
    });

    // ---- Deadlines coming up for applications not yet started ----
    const upcoming = applications
      .filter((a) => a.status === "Applied" && a.deadline && a.deadline >= today)
      .sort((a, b) => a.deadline - b.deadline)
      .slice(0, 5)
      .map((a) => ({
        _id: a._id,
        company: a.company,
        role: a.role,
        deadline: a.deadline,
      }));

    res.json({
      totalApplications,
      statusCounts,
      interviews,
      conversionRate,
      offers: statusCounts.Offer,
      weekly: {
        due: dueThisWeek.length,
        done: dueDone,
        completionRate: dueThisWeek.length
          ? Math.round((dueDone / dueThisWeek.length) * 100)
          : 0,
        completedThisWeek: tasks.filter((t) => inWeek(t.completedAt)).length,
      },
      daily,
      categories,
      upcoming,
    });
  } catch (error) {
    handleError(res, error);
  }
});

module.exports = router;
