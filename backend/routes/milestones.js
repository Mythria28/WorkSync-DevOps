const express = require('express');
const router = express.Router();
const { User, Project, Proposal, Task, Milestone, ChangeRequest } = require('../models');
const { protect, asyncRoute, isParticipant, projectById, fail } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

router.post("/milestones", protect, asyncRoute(async (req, res) => {
  const p = await projectById(req.body.project);
  if (p && p.status === "open") {
    const accepted = await Proposal.findOne({ project: p._id, status: "accepted" });
    if (accepted) { p.freelancer = accepted.freelancer; p.status = "in-progress"; await p.save(); }
  }
  if (!p || p.status !== "in-progress") return fail(res, 400, "Accept a freelancer proposal before creating milestones.");
  if (String(p.client) !== req.user.id) return fail(res, 403, "Only the client can create milestones.");
  const m = await Milestone.create({ project: p._id, title: req.body.title, description: req.body.description, dueDate: req.body.dueDate });
  res.status(201).json(m);
}));
router.get("/milestones/:projectId", protect, asyncRoute(async (req, res) => {
  const p = await projectById(req.params.projectId);
  if (!p || !isParticipant(p, req.user.id)) return fail(res, 403, "Project access denied.");
  res.json(await Milestone.find({ project: p._id }).sort({ dueDate: 1 }));
}));
router.put("/milestones/:id", protect, asyncRoute(async (req, res) => {
  const m = await Milestone.findById(req.params.id); if (!m) return fail(res, 404, "Milestone not found.");
  const p = await projectById(m.project); if (!p || !isParticipant(p, req.user.id)) return fail(res, 403, "Access denied.");
  const fields = req.user.id === String(p.client) ? ["title", "description", "dueDate", "status"] : ["status"];
  fields.forEach(k => { if (req.body[k] !== undefined) m[k] = req.body[k]; });
  await m.save(); res.json(m);
}));


module.exports = router;
