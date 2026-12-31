const express = require('express');
const router = express.Router();
const { User, Project, Proposal, Task, Milestone, ChangeRequest } = require('../models');
const { protect, asyncRoute, isParticipant, projectById, fail } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

router.post("/auth/register", asyncRoute(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !["client", "freelancer"].includes(role))
    return fail(res, 400, "Name, email, password and valid role are required.");
  if (password.length < 8) return fail(res, 400, "Password must contain at least 8 characters.");
  if (await User.findOne({ email: email.toLowerCase() })) return fail(res, 409, "Email already registered.");
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role });
  const token = jwt.sign({ id: String(user._id), role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
}));
router.post("/auth/login", asyncRoute(async (req, res) => {
  const user = await User.findOne({ email: (req.body.email || "").toLowerCase() });
  if (!user || !(await bcrypt.compare(req.body.password || "", user.password))) return fail(res, 401, "Incorrect email or password.");
  const token = jwt.sign({ id: String(user._id), role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
}));
router.get("/auth/me", protect, asyncRoute(async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) return fail(res, 404, "User not found.");
  res.json(user);
}));


module.exports = router;
