const jwt = require("jsonwebtoken");
const { Project } = require("../models");

const protect = (req, res, next) => {
  try {
    const h = req.headers.authorization || "";
    if (!h.startsWith("Bearer ")) return res.status(401).json({ message: "Please log in." });
    req.user = jwt.verify(h.slice(7), process.env.JWT_SECRET);
    next();
  } catch { return res.status(401).json({ message: "Invalid or expired token." }); }
};
const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const isParticipant = (p, uid) => String(p.client) === uid || String(p.freelancer || "") === uid;
const projectById = id => Project.findById(id);
const fail = (res, code, message) => res.status(code).json({ message });


module.exports = { protect, asyncRoute, isParticipant, projectById, fail };
