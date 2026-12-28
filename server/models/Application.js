import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    drive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Drive",
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    resumeUrl: { type: String, default: "" },
    stage: {
      type: String,
      enum: [
        "Applied",
        "Resume Screened",
        "Online Assessment",
        "Tech Round 1",
        "Tech Round 2",
        "HR Round",
        "Offered",
        "Rejected",
      ],
      default: "Applied",
    },
    oaScore: { type: Number, default: 0 },
    interviewDate: { type: Date },
    interviewLink: { type: String, default: "" },
    feedback: { type: String, default: "" },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    offerDetails: {
      packageLpa: Number,
      breakdown: String,
      offerLetterUrl: String,
      extendedDate: Date,
      acceptanceDeadline: Date,
      isAccepted: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

// Prevent duplicate applications to the same drive
applicationSchema.index({ drive: 1, student: 1 }, { unique: true });

export default mongoose.model("Application", applicationSchema);