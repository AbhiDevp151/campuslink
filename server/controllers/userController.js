import User from "../models/User.js";

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const getSuggestedPeers = async (req, res) => {
  try {
    const peers = await User.find({
      _id: { $ne: req.user._id },
      role: "student",
    })
      .select("name avatar studentProfile connections")
      .limit(12);

    res.json(peers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate("connections", "name avatar studentProfile.degree studentProfile.department");

    if (!user) return res.status(404).json({ message: "User not found" });

    if (
      user._id.toString() !== req.user._id.toString() &&
      user.role === "student" &&
      user.studentProfile
    ) {
      user.studentProfile.profileViews = (user.studentProfile.profileViews || 0) + 1;
      await user.save();
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (typeof req.body.name === "string" && req.body.name.trim()) {
      user.name = req.body.name.trim();
    }

    if (typeof req.body.avatar === "string" && req.body.avatar.trim()) {
      const avatarUrl = req.body.avatar.trim();
      if (!isValidHttpUrl(avatarUrl)) {
        return res.status(400).json({ message: "Invalid avatar URL" });
      }
      user.avatar = avatarUrl;
    }

 if (user.role === "student" && req.body.studentProfile) {
  const incoming = req.body.studentProfile;

  if (incoming.batch !== undefined) {
    user.studentProfile.batch = String(incoming.batch ?? "").trim();
  }

  if (incoming.skills !== undefined) {
    const rawSkills = Array.isArray(incoming.skills)
      ? incoming.skills
      : incoming.skills === null
      ? []
      : String(incoming.skills).split(",");
    user.studentProfile.skills = [
      ...new Set(rawSkills.map((s) => String(s ?? "").trim()).filter(Boolean)),
    ];
  }

      for (const field of ["resumeUrl", "github", "linkedin"]) {
        if (incoming[field] !== undefined) {
          const value = String(incoming[field]).trim();
          if (!isValidHttpUrl(value)) {
            return res.status(400).json({
              message: `Invalid ${field}. Please use a full http:// or https:// URL.`,
            });
          }
          user.studentProfile[field] = value;
        }
      }

      if (typeof incoming.openToOpportunities === "boolean") {
        user.studentProfile.openToOpportunities = incoming.openToOpportunities;
      }

      if (Array.isArray(incoming.projects)) {
        const cleanedProjects = [];
        for (const proj of incoming.projects) {
          const title = String(proj?.title || "").trim();
          const description = String(proj?.description || "").trim();
          const link = String(proj?.link || "").trim();
          if (!title) continue;
          if (!isValidHttpUrl(link)) {
            return res.status(400).json({
              message: `Invalid project link for "${title}". Please use http:// or https://.`,
            });
          }
          cleanedProjects.push({ title, description, link });
        }
        user.studentProfile.projects = cleanedProjects;
      }
    }

    if (user.role === "recruiter" && req.body.recruiterProfile) {
      const incoming = req.body.recruiterProfile;

      for (const field of ["companyName", "designation", "industry"]) {
        if (incoming[field] !== undefined) {
          user.recruiterProfile[field] = String(incoming[field]).trim();
        }
      }

      for (const field of ["companyLogo", "website"]) {
        if (incoming[field] !== undefined) {
          const value = String(incoming[field]).trim();
          if (!isValidHttpUrl(value)) {
            return res.status(400).json({
              message: `Invalid ${field}. Please use a full http:// or https:// URL.`,
            });
          }
          user.recruiterProfile[field] = value;
        }
      }
    }

    await user.save();
    const safeUser = user.toObject();
    delete safeUser.password;
    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleConnection = async (req, res) => {
  try {
    const targetId = req.params.id;
    const myId = req.user._id.toString();

    if (targetId === myId) {
      return res.status(400).json({ message: "Cannot connect with yourself" });
    }

    const [me, target] = await Promise.all([
      User.findById(myId),
      User.findById(targetId),
    ]);

    if (!me || !target) return res.status(404).json({ message: "User not found" });

    const isConnected = me.connections.some((id) => id.toString() === targetId);

    if (isConnected) {
      me.connections = me.connections.filter((id) => id.toString() !== targetId);
      target.connections = target.connections.filter((id) => id.toString() !== myId);
    } else {
      me.connections.push(target._id);
      target.connections.push(me._id);
    }

    await Promise.all([me.save(), target.save()]);
    res.json({ connected: !isConnected, connectionsCount: me.connections.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};