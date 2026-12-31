const express = require('express');
const router = express.Router();
const { User, Project, Proposal, Task, Milestone, ChangeRequest } = require('../models');
const { protect, asyncRoute, isParticipant, projectById, fail } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

router.post("/projects", protect, asyncRoute(async (req, res) => {
  if (req.user.role !== "client") return fail(res, 403, "Only clients can create projects.");
  const { title, description, budget, deadline } = req.body;
  if (!title || !description || budget === undefined) return fail(res, 400, "Title, description and budget are required.");
  const project = await Project.create({ title, description, budget, deadline, client: req.user.id });
  res.status(201).json(project);
}));
router.get("/projects", protect, asyncRoute(async (req, res) => {
  const filter = req.user.role === "client"
    ? { client: req.user.id }
    : { $or: [{ status: "open" }, { freelancer: req.user.id }] };
  const projects = await Project.find(filter).populate("client", "name email").populate("freelancer", "name email").sort({ createdAt: -1 });
  res.json(projects);
}));
router.get("/projects/:id", protect, asyncRoute(async (req, res) => {
  const p = await Project.findById(req.params.id).populate("client", "name").populate("freelancer", "name");
  if (!p) return fail(res, 404, "Project not found.");
  if (!isParticipant(p, req.user.id) && !(req.user.role === "freelancer" && p.status === "open")) return fail(res, 403, "Access denied.");
  res.json(p);
}));
router.put("/projects/:id", protect, asyncRoute(async (req, res) => {
  const p = await Project.findById(req.params.id);
  if (!p) return fail(res, 404, "Project not found.");
  if (String(p.client) !== req.user.id) return fail(res, 403, "Only the project owner can edit it.");
  ["title", "description", "budget", "deadline", "status"].forEach(k => { if (req.body[k] !== undefined) p[k] = req.body[k]; });
  await p.save(); res.json(p);
}));
router.delete("/projects/:id", protect, asyncRoute(async (req, res) => {
  const p = await Project.findById(req.params.id);
  if (!p) return fail(res, 404, "Project not found.");
  if (String(p.client) !== req.user.id || p.status !== "open") return fail(res, 403, "Only the owner can delete an open project.");
  await Promise.all([Proposal.deleteMany({ project: p._id }), Task.deleteMany({ project: p._id }), Milestone.deleteMany({ project: p._id }), ChangeRequest.deleteMany({ project: p._id })]);
  await p.deleteOne(); res.json({ message: "Project deleted successfully." });
}));


module.exports = router;
