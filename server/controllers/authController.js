import jwt from "jsonwebtoken";
import User from "../models/User.js";

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export const register = async (req, res) => {
  try {
    const { name, email, password, role, studentProfile, recruiterProfile } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const isAdmin = role === "admin";

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: role || "student",
      isVerified: isAdmin,
      verificationStatus: isAdmin ? "verified" : "pending",
      studentProfile: role === "student" ? studentProfile : undefined,
      recruiterProfile: role === "recruiter" ? recruiterProfile : undefined,
    });

    res.status(201).json({
      token: generateToken(user._id, user.role),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        verificationStatus: user.verificationStatus,
        studentProfile: user.studentProfile,
        recruiterProfile: user.recruiterProfile,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { identifier, password } = req.body; // accepts email OR instituteId

    if (!identifier || !password) {
      return res.status(400).json({ message: "Please provide credentials" });
    }

    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { "studentProfile.instituteId": identifier.toUpperCase() },
      ],
    });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    res.json({
      token: generateToken(user._id, user.role),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        verificationStatus: user.verificationStatus,
        studentProfile: user.studentProfile,
        recruiterProfile: user.recruiterProfile,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req, res) => {
  res.json(req.user);
};