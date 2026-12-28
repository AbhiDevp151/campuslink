import mongoose from "mongoose";

const driveSchema = new mongoose.Schema(
  {
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    companyName: { type: String, required: true, trim: true },
    companyLogo: { type: String, default: "" },
    role: { type: String, required: true, trim: true },
    jobType: {
      type: String,
      enum: ["Full-time", "Internship"],
      default: "Full-time",
    },
    sector: {
      type: String,
      enum: ["IT/Software", "FinTech", "Consulting", "Core Engineering", "Others"],
      default: "IT/Software",
    },
    ctcLpa: { type: Number, required: true },
    ctcBreakdown: { type: String, default: "" },
    location: { type: String, default: "On-site / Hybrid" },
    description: { type: String, required: true },
    requiredSkills: [{ type: String }],
    eligibility: {
      degrees: [{ type: String }],
      departments: [{ type: String }],
      minCgpa: { type: Number, default: 0 },
      maxBacklogs: { type: Number, default: 0 },
    },
    rounds: [
      {
        name: String,
        date: Date,
      },
    ],
    deadline: { type: Date, required: true },
    status: {
      type: String,
      enum: ["Live", "Upcoming", "Closed"],
      default: "Live",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Drive", driveSchema);