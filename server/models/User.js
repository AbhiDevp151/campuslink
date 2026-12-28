import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["student", "recruiter", "admin"],
      default: "student",
    },
    avatar: { type: String, default: "" },
    isVerified: { type: Boolean, default: false },
    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },

    studentProfile: {
      instituteId: { type: String, trim: true },
      degree: { type: String, enum: ["B.Tech", "MCA", "M.Tech", "MBA", "M.Sc"] },
      department: { type: String, trim: true },
      batch: { type: String, trim: true },
      cgpa: { type: Number, default: 0 },
      backlogs: { type: Number, default: 0 },
      skills: [{ type: String }],
      resumeUrl: { type: String, default: "" },
      github: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      projects: [
        {
          title: String,
          description: String,
          link: String,
        },
      ],
      openToOpportunities: { type: Boolean, default: true },
      profileViews: { type: Number, default: 0 },
    },

    recruiterProfile: {
      companyName: { type: String, trim: true },
      designation: { type: String, trim: true },
      companyLogo: { type: String, default: "" },
      industry: { type: String, trim: true },
      website: { type: String, trim: true },
    },

    connections: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    connectionRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);