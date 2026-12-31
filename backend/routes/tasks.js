const express = require('express');
const router = express.Router();
const { User, Project, Proposal, Task, Milestone, ChangeRequest } = require('../models');
const { protect, asyncRoute, isParticipant, projectById, fail } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

router.post("/tasks", protect, asyncRoute(async (req, res) => {
  const { project, title, description, dueDate } = req.body;
  const p = await projectById(project);
  if (p && p.status === "open") {
    const accepted = await Proposal.findOne({ project: p._id, status: "accepted" });
    if (accepted) { p.freelancer = accepted.freelancer; p.status = "in-progress"; await p.save(); }
  }
  if (!p || p.status !== "in-progress") return fail(res, 400, "Accept a freelancer proposal before creating tasks.");
  if (String(p.client) !== req.user.id) return fail(res, 403, "Only the client can create tasks.");
  const task = await Task.create({ project, title, description, dueDate, assignedTo: p.freelancer });
  res.status(201).json(task);
}));
router.get("/tasks/:projectId", protect, asyncRoute(async (req, res) => {
  const p = await projectById(req.params.projectId);
  if (!p || !isParticipant(p, req.user.id)) return fail(res, 403, "Project access denied.");
  res.json(await Task.find({ project: p._id }).populate("assignedTo", "name email").sort({ createdAt: -1 }));
}));
router.put("/tasks/:id", protect, asyncRoute(async (req, res) => {
  const t = await Task.findById(req.params.id); if (!t) return fail(res, 404, "Task not found.");
  const p = await projectById(t.project); if (!p || !isParticipant(p, req.user.id)) return fail(res, 403, "Access denied.");
  const allowed = req.user.id === String(p.client) ? ["title", "description", "dueDate", "status"] : ["status"];
  allowed.forEach(k => { if (req.body[k] !== undefined) t[k] = req.body[k]; });
  await t.save(); res.json(t);
}));
router.delete("/tasks/:id", protect, asyncRoute(async (req, res) => {
  const t = await Task.findById(req.params.id); if (!t) return fail(res, 404, "Task not found.");
  const p = await projectById(t.project); if (!p || String(p.client) !== req.user.id) return fail(res, 403, "Only the client can delete tasks.");
  await t.deleteOne(); res.json({ message: "Task deleted successfully" });
}));


module.exports = router;
