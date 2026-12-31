const express = require('express');
const router = express.Router();
const { User, Project, Proposal, Task, Milestone, ChangeRequest } = require('../models');
const { protect, asyncRoute, isParticipant, projectById, fail } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const storage = multer.diskStorage({ destination: path.join(__dirname, "../uploads"), filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${path.extname(file.originalname).slice(0,12)}`) });
const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024, files: 5 } });
router.post("/projects/:id/files", protect, upload.array("files", 5), asyncRoute(async (req, res) => {
  const p = await Project.findById(req.params.id);
  if (!p) return fail(res, 404, "Project not found.");
  if (String(p.freelancer || "") !== req.user.id || req.user.role !== "freelancer") return fail(res, 403, "Only the assigned freelancer can upload delivery files.");
  if (!["in-progress"].includes(p.status)) return fail(res, 400, "Files can only be uploaded while the project is in progress.");
  const files = (req.files || []).map(f => ({ originalName: f.originalname, storedName: f.filename, mimeType: f.mimetype, size: f.size }));
  p.deliveryFiles.push(...files); await p.save();
  res.json({ message: `${files.length} file(s) uploaded.`, files: p.deliveryFiles });
}));


router.post("/projects/:id/submit", protect, asyncRoute(async (req, res) => {
  const p = await Project.findById(req.params.id);
  if (!p) return fail(res, 404, "Project not found.");
  if (String(p.freelancer || "") !== req.user.id || req.user.role !== "freelancer")
    return fail(res, 403, "Only the assigned freelancer can submit this project.");
  if (p.status !== "in-progress") return fail(res, 400, "Only an in-progress project can be submitted.");
  if (p.deliveryStatus === "submitted" || p.deliveryStatus === "approved")
    return fail(res, 409, "This project has already been submitted or approved.");
  // Submission is allowed even if a task or milestone remains open.
  // The client reviews the uploaded deliverables and can request corrections.
  if (!p.deliveryFiles || p.deliveryFiles.length === 0)
    return fail(res, 400, "Please upload at least one project file before submitting for review.");
  p.deliveryNote = String(req.body.note || "").trim();
  p.deliveryStatus = "submitted";
  p.submittedAt = new Date();
  p.reviewNote = "";
  await p.save();
  res.json({ message: "Project submitted for client review.", project: p });
}));
router.post("/projects/:id/review", protect, asyncRoute(async (req, res) => {
  const p = await Project.findById(req.params.id);
  if (!p) return fail(res, 404, "Project not found.");
  if (String(p.client) !== req.user.id || req.user.role !== "client")
    return fail(res, 403, "Only the project owner can review delivery.");
  if (p.deliveryStatus !== "submitted")
    return fail(res, 400, "There is no submitted delivery awaiting review.");
  const { decision, note = "" } = req.body;
  if (!["approve", "request-changes"].includes(decision))
    return fail(res, 400, "Choose approve or request-changes.");
  p.reviewNote = String(note).trim();
  p.reviewedAt = new Date();
  if (decision === "approve") {
    p.deliveryStatus = "approved";
    p.status = "completed";
  } else {
    p.deliveryStatus = "changes-requested";
    p.status = "in-progress";
  }
  await p.save();
  res.json({ message: decision === "approve" ? "Project approved and marked completed." : "Changes requested from freelancer.", project: p });
}));


module.exports = router;
