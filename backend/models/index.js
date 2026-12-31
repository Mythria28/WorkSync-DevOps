const mongoose = require("mongoose");
const { Schema } = mongoose;
const User = mongoose.model("User", new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["client", "freelancer"], required: true }
}, { timestamps: true }));

const Project = mongoose.model("Project", new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  budget: { type: Number, required: true, min: 0 },
  deadline: Date,
  client: { type: Schema.Types.ObjectId, ref: "User", required: true },
  freelancer: { type: Schema.Types.ObjectId, ref: "User", default: null },
  status: { type: String, enum: ["open", "in-progress", "completed"], default: "open" },
  deliveryStatus: { type: String, enum: ["not-submitted", "submitted", "changes-requested", "approved"], default: "not-submitted" },
  deliveryNote: { type: String, default: "" },
  submittedAt: Date,
  reviewedAt: Date,
  reviewNote: { type: String, default: "" },
  deliveryFiles: [{ originalName: String, storedName: String, mimeType: String, size: Number, uploadedAt: { type: Date, default: Date.now } }]
}, { timestamps: true }));

const Proposal = mongoose.model("Proposal", new Schema({
  project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
  freelancer: { type: Schema.Types.ObjectId, ref: "User", required: true },
  coverLetter: { type: String, required: true },
  bidAmount: { type: Number, required: true, min: 0 },
  estimatedDays: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" }
}, { timestamps: true }));
Proposal.schema.index({ project: 1, freelancer: 1 }, { unique: true });

const Task = mongoose.model("Task", new Schema({
  project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
  title: { type: String, required: true },
  description: String,
  assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
  dueDate: Date,
  status: { type: String, enum: ["todo", "in-progress", "completed"], default: "todo" }
}, { timestamps: true }));

const Milestone = mongoose.model("Milestone", new Schema({
  project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
  title: { type: String, required: true },
  description: String,
  dueDate: Date,
  status: { type: String, enum: ["pending", "in-progress", "completed"], default: "pending" }
}, { timestamps: true }));

const ChangeRequest = mongoose.model("ChangeRequest", new Schema({
  project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
  requestedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" }
}, { timestamps: true }));


module.exports = { User, Project, Proposal, Task, Milestone, ChangeRequest };
