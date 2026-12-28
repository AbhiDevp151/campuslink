import User from "../models/User.js";
import Drive from "../models/Drive.js";
import Application from "../models/Application.js";

export const getPendingVerifications = async (req, res) => {
  try {
    const { role } = req.query;
    const filter = { verificationStatus: "pending", role: { $ne: "admin" } };
    if (role) filter.role = role;

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateVerificationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["verified", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid verification status" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        verificationStatus: status,
        isVerified: status === "verified",
      },
      { returnDocument: "after" }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ message: `User ${status} successfully`, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const verifyAllPending = async (req, res) => {
  try {
    const { role } = req.body;
    const filter = { verificationStatus: "pending", role: { $ne: "admin" } };
    if (role) filter.role = role;

    const result = await User.updateMany(filter, {
      $set: { verificationStatus: "verified", isVerified: true },
    });

    res.json({
      message: `${result.modifiedCount} accounts verified`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDashboardAnalytics = async (req, res) => {
  try {
    const [
      totalStudents,
      verifiedStudents,
      totalRecruiters,
      totalDrives,
      offeredApps,
      allStudents,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "student", isVerified: true }),
      User.countDocuments({ role: "recruiter", isVerified: true }),
      Drive.countDocuments(),
      Application.find({ stage: "Offered" })
        .populate("student", "name avatar studentProfile")
        .populate("drive", "companyName companyLogo role sector ctcLpa")
        .sort({ updatedAt: -1 }),
      User.find({ role: "student" }).select("studentProfile.department studentProfile.degree"),
    ]);

    const placedStudentIds = new Set(
      offeredApps.map((app) => app.student?._id?.toString()).filter(Boolean)
    );

    const packages = offeredApps
      .map((app) => app.offerDetails?.packageLpa || app.drive?.ctcLpa || 0)
      .filter((p) => p > 0)
      .sort((a, b) => a - b);

    const highestPackage = packages.length ? packages[packages.length - 1] : 0;
    const avgPackage = packages.length
      ? Number((packages.reduce((sum, p) => sum + p, 0) / packages.length).toFixed(2))
      : 0;
    const medianPackage = packages.length
      ? packages[Math.floor(packages.length / 2)]
      : 0;

    const placementPercentage = verifiedStudents
      ? Number(((placedStudentIds.size / verifiedStudents) * 100).toFixed(1))
      : 0;

    const deptTotals = {};
    allStudents.forEach((s) => {
      const dept = s.studentProfile?.department || "Other";
      deptTotals[dept] = (deptTotals[dept] || 0) + 1;
    });

    const deptPlaced = {};
    const countedPerDept = new Set();
    offeredApps.forEach((app) => {
      const id = app.student?._id?.toString();
      const dept = app.student?.studentProfile?.department || "Other";
      if (id && !countedPerDept.has(id)) {
        countedPerDept.add(id);
        deptPlaced[dept] = (deptPlaced[dept] || 0) + 1;
      }
    });

    const departmentProgress = Object.keys(deptTotals).map((dept) => ({
      department: dept,
      total: deptTotals[dept],
      placed: deptPlaced[dept] || 0,
      percentage: Math.round(((deptPlaced[dept] || 0) / deptTotals[dept]) * 100),
    }));

    const sectorCounts = {};
    offeredApps.forEach((app) => {
      const sector = app.drive?.sector || "Others";
      sectorCounts[sector] = (sectorCounts[sector] || 0) + 1;
    });

    const ctcDistribution = { ">25 LPA": 0, "15-25 LPA": 0, "8-15 LPA": 0, "<8 LPA": 0 };
    packages.forEach((p) => {
      if (p > 25) ctcDistribution[">25 LPA"]++;
      else if (p >= 15) ctcDistribution["15-25 LPA"]++;
      else if (p >= 8) ctcDistribution["8-15 LPA"]++;
      else ctcDistribution["<8 LPA"]++;
    });

    const companyOffers = {};
    offeredApps.forEach((app) => {
      const comp = app.drive?.companyName || "Unknown";
      companyOffers[comp] = (companyOffers[comp] || 0) + 1;
    });
    const topRecruiters = Object.entries(companyOffers)
      .map(([company, offers]) => ({ company, offers }))
      .sort((a, b) => b.offers - a.offers)
      .slice(0, 10);

    res.json({
      summary: {
        totalStudents,
        verifiedStudents,
        activeCompanies: totalRecruiters,
        totalDrives,
        totalOffers: offeredApps.length,
        uniquePlaced: placedStudentIds.size,
        highestPackage,
        avgPackage,
        medianPackage,
        placementPercentage,
      },
      departmentProgress,
      sectorCounts,
      ctcDistribution,
      topRecruiters,
      recentSelections: offeredApps.slice(0, 6),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};