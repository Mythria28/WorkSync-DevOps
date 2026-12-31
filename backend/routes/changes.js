const express = require('express');
const router = express.Router();
const { User, Project, Proposal, Task, Milestone, ChangeRequest } = require('../models');
const { protect, asyncRoute, isParticipant, projectById, fail } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

router.post("/changes", protect, asyncRoute(async (req, res) => {
  const p = await projectById(req.body.project);
  if (!p || p.status !== "in-progress" || !isParticipant(p, req.user.id)) return fail(res, 403, "Only project participants can request changes on an in-progress project.");
  const c = await ChangeRequest.create({ project: p._id, requestedBy: req.user.id, title: req.body.title, description: req.body.description });
  res.status(201).json(c);
}));
router.get("/changes/:projectId", protect, asyncRoute(async (req, res) => {
  const p = await projectById(req.params.projectId);
  if (!p || !isParticipant(p, req.user.id)) return fail(res, 403, "Project access denied.");
  res.json(await ChangeRequest.find({ project: p._id }).populate("requestedBy", "name email").sort({ createdAt: -1 }));
}));
router.put("/changes/:id/approve", protect, asyncRoute(async (req, res) => {
  const c = await ChangeRequest.findById(req.params.id); if (!c) return fail(res, 404, "Change request not found.");
  const p = await projectById(c.project);
  if (!p || String(p.client) !== req.user.id) return fail(res, 403, "Only the client can review change requests.");
  if (c.status !== "pending" || !["approved", "rejected"].includes(req.body.status)) return fail(res, 400, "A pending request and approved/rejected status are required.");
  c.status = req.body.status; await c.save(); res.json(c);
}));


module.exports = router;
