import Drive from "../models/Drive.js";
import Application from "../models/Application.js";

export const createDrive = async (req, res) => {
  try {
    const drive = await Drive.create({
      ...req.body,
      recruiter: req.user._id,
      companyName: req.body.companyName || req.user.recruiterProfile?.companyName,
      companyLogo: req.body.companyLogo || req.user.recruiterProfile?.companyLogo,
    });
    res.status(201).json(drive);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllDrives = async (req, res) => {
  try {
    const { sector, minCtc, degree, status, search } = req.query;
    const filter = {};

    if (sector && sector !== "All") filter.sector = sector;
    if (status) filter.status = status;
    if (minCtc) filter.ctcLpa = { $gte: Number(minCtc) };
    if (degree) filter["eligibility.degrees"] = degree;
    if (search) {
      filter.$or = [
        { companyName: { $regex: search,$options: "i" } },
        { role: { $regex: search,$options: "i" } },
      ];
    }

    const drives = await Drive.find(filter)
      .populate("recruiter", "name email recruiterProfile")
      .sort({ createdAt: -1 });

    res.json(drives);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDriveById = async (req, res) => {
  try {
    const drive = await Drive.findById(req.params.id).populate(
      "recruiter",
      "name email recruiterProfile"
    );
    if (!drive) return res.status(404).json({ message: "Drive not found" });

    const applicantCount = await Application.countDocuments({ drive: drive._id });
    res.json({ ...drive.toObject(), applicantCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRecruiterDrives = async (req, res) => {
  try {
    const drives = await Drive.find({ recruiter: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(drives);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateDriveStatus = async (req, res) => {
  try {
    const drive = await Drive.findOneAndUpdate(
      { _id: req.params.id, recruiter: req.user._id },
      { status: req.body.status },
      { new: true }
    );
    if (!drive) return res.status(404).json({ message: "Drive not found" });
    res.json(drive);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};