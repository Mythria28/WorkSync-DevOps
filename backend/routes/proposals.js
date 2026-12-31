const express = require('express');
const router = express.Router();
const { User, Project, Proposal, Task, Milestone, ChangeRequest } = require('../models');
const { protect, asyncRoute, isParticipant, projectById, fail } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

router.post("/proposals", protect, asyncRoute(async (req, res) => {
  if (req.user.role !== "freelancer") return fail(res, 403, "Only freelancers can submit proposals.");
  const { project, coverLetter, bidAmount, estimatedDays } = req.body;
  const p = await Project.findById(project);
  if (!p || p.status !== "open") return fail(res, 404, "Open project not found.");
  if (String(p.client) === req.user.id) return fail(res, 403, "You cannot apply to your own project.");
  const proposal = await Proposal.create({ project, freelancer: req.user.id, coverLetter, bidAmount, estimatedDays });
  res.status(201).json(proposal);
}));
router.get("/proposals/:projectId", protect, asyncRoute(async (req, res) => {
  const p = await Project.findById(req.params.projectId);
  if (!p) return fail(res, 404, "Project not found.");
  if (String(p.client) !== req.user.id) return fail(res, 403, "Only the project owner can view proposals.");
  res.json(await Proposal.find({ project: p._id }).populate("freelancer", "name email").sort({ createdAt: -1 }));
}));
router.put("/proposals/:id", protect, asyncRoute(async (req, res) => {
  const proposal = await Proposal.findById(req.params.id);
  if (!proposal) return fail(res, 404, "Proposal not found.");
  const p = await Project.findById(proposal.project);
  if (!p || String(p.client) !== req.user.id) return fail(res, 403, "Only the project owner can review proposals.");
  if (!["accepted", "rejected"].includes(req.body.status)) return fail(res, 400, "Status must be accepted or rejected.");
  if (proposal.status !== "pending" || p.status !== "open") return fail(res, 409, "This proposal has already been reviewed or project is assigned.");
  proposal.status = req.body.status; await proposal.save();
  if (req.body.status === "accepted") {
    p.freelancer = proposal.freelancer; p.status = "in-progress"; await p.save();
    await Proposal.updateMany({ project: p._id, _id: { $ne: proposal._id }, status: "pending" }, { status: "rejected" });
  }
  res.json(proposal);
}));


module.exports = router;
