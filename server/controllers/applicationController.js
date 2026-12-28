import Application from "../models/Application.js";
import Drive from "../models/Drive.js";

const VALID_STAGES = [
  "Applied",
  "Resume Screened",
  "Online Assessment",
  "Tech Round 1",
  "Tech Round 2",
  "HR Round",
  "Offered",
  "Rejected",
];

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const applyToDrive = async (req, res) => {
  try {
    const drive = await Drive.findById(req.params.driveId);
    if (!drive) return res.status(404).json({ message: "Drive not found" });

    if (drive.status !== "Live" || new Date() > new Date(drive.deadline)) {
      return res.status(400).json({ message: "Registration is closed for this drive" });
    }

    const sp = req.user.studentProfile || {};
    const { degrees, departments, minCgpa, maxBacklogs } = drive.eligibility || {};

    if (degrees?.length && !degrees.includes(sp.degree)) {
      return res.status(400).json({ message: `Degree ${sp.degree} is not eligible` });
    }
    if (departments?.length && !departments.includes(sp.department)) {
      return res.status(400).json({ message: `Department ${sp.department} is not eligible` });
    }
    if ((sp.cgpa ?? 0) < (minCgpa || 0)) {
      return res.status(400).json({ message: `Minimum CGPA required is ${minCgpa}` });
    }
    if ((sp.backlogs ?? 0) > (maxBacklogs ?? 0)) {
      return res.status(400).json({ message: `Maximum allowed backlogs: ${maxBacklogs}` });
    }

    const existing = await Application.findOne({
      drive: drive._id,
      student: req.user._id,
    });
    if (existing) {
      return res.status(400).json({ message: "Already applied to this drive" });
    }

    const resumeUrl = String(req.body.resumeUrl || sp.resumeUrl || "").trim();
    if (!isValidHttpUrl(resumeUrl)) {
      return res.status(400).json({
        message: "Invalid resume URL. Please use a full http:// or https:// link.",
      });
    }

    const application = await Application.create({
      drive: drive._id,
      student: req.user._id,
      resumeUrl,
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate("drive")
      .sort({ updatedAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDriveApplicants = async (req, res) => {
  try {
    const drive = await Drive.findById(req.params.driveId);
    if (!drive) return res.status(404).json({ message: "Drive not found" });

    if (
      req.user.role === "recruiter" &&
      drive.recruiter.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Not authorized to view these applicants" });
    }

    const applications = await Application.find({ drive: drive._id })
      .populate("student", "name email avatar studentProfile")
      .sort({ createdAt: -1 });

    const funnel = {
      Applied: 0,
      "Resume Screened": 0,
      "Online Assessment": 0,
      "Tech Round 1": 0,
      "Tech Round 2": 0,
      "HR Round": 0,
      Offered: 0,
      Rejected: 0,
    };

    applications.forEach((app) => {
      if (funnel[app.stage] !== undefined) funnel[app.stage]++;
    });

    res.json({
      drive,
      totalApplicants: applications.length,
      funnel,
      applications,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateApplicationStage = async (req, res) => {
  try {
    const { stage, oaScore, interviewDate, interviewLink, feedback, rating, offerDetails } =
      req.body;

    const application = await Application.findById(req.params.id).populate("drive");
    if (!application) return res.status(404).json({ message: "Application not found" });

    if (
      req.user.role === "recruiter" &&
      application.drive.recruiter.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Not authorized to update this application" });
    }

    if (stage !== undefined) {
      if (!VALID_STAGES.includes(stage)) {
        return res.status(400).json({ message: "Invalid application stage" });
      }
      application.stage = stage;
    }

    if (oaScore !== undefined) {
      if (oaScore === "" || oaScore === null) {
        application.oaScore = 0;
      } else {
        const parsedScore = Number(oaScore);
        if (!Number.isFinite(parsedScore) || parsedScore < 0) {
          return res.status(400).json({ message: "OA score must be a non-negative number" });
        }
        application.oaScore = parsedScore;
      }
    }

    if (interviewDate !== undefined) {
      if (interviewDate === "" || interviewDate === null) {
        application.interviewDate = undefined;
      } else {
        const parsedDate = new Date(interviewDate);
        if (Number.isNaN(parsedDate.getTime())) {
          return res.status(400).json({ message: "Invalid interview date" });
        }
        application.interviewDate = parsedDate;
      }
    }

    if (interviewLink !== undefined) {
      const cleanedLink = String(interviewLink ?? "").trim();
      if (!isValidHttpUrl(cleanedLink)) {
        return res.status(400).json({
          message: "Invalid interview link. Please use a full http:// or https:// URL.",
        });
      }
      application.interviewLink = cleanedLink;
    }

    if (feedback !== undefined) {
      application.feedback = String(feedback ?? "").trim();
    }

    if (rating !== undefined) {
      if (rating === "" || rating === null) {
        application.rating = 0;
      } else {
        const parsedRating = Number(rating);
        if (!Number.isFinite(parsedRating) || parsedRating < 0 || parsedRating > 5) {
          return res.status(400).json({ message: "Rating must be between 0 and 5" });
        }
        application.rating = parsedRating;
      }
    }

    if (offerDetails && typeof offerDetails === "object") {
      if (!application.offerDetails) {
        application.offerDetails = {};
      }

      if (offerDetails.packageLpa !== undefined) {
        if (offerDetails.packageLpa === "" || offerDetails.packageLpa === null) {
          application.offerDetails.packageLpa = 0;
        } else {
          const parsedPkg = Number(offerDetails.packageLpa);
          if (!Number.isFinite(parsedPkg) || parsedPkg < 0) {
            return res.status(400).json({ message: "Package LPA must be a non-negative number" });
          }
          application.offerDetails.packageLpa = parsedPkg;
        }
      }

      if (offerDetails.breakdown !== undefined) {
        application.offerDetails.breakdown = String(offerDetails.breakdown ?? "").trim();
      }

      if (offerDetails.offerLetterUrl !== undefined) {
        const cleanedOfferUrl = String(offerDetails.offerLetterUrl ?? "").trim();
        if (!isValidHttpUrl(cleanedOfferUrl)) {
          return res.status(400).json({
            message: "Invalid offer letter URL. Please use a full http:// or https:// link.",
          });
        }
        application.offerDetails.offerLetterUrl = cleanedOfferUrl;
      }

      if (offerDetails.extendedDate !== undefined) {
        if (offerDetails.extendedDate === "" || offerDetails.extendedDate === null) {
          application.offerDetails.extendedDate = undefined;
        } else {
          const parsedExt = new Date(offerDetails.extendedDate);
          if (Number.isNaN(parsedExt.getTime())) {
            return res.status(400).json({ message: "Invalid offer extended date" });
          }
          application.offerDetails.extendedDate = parsedExt;
        }
      }

      if (offerDetails.acceptanceDeadline !== undefined) {
        if (offerDetails.acceptanceDeadline === "" || offerDetails.acceptanceDeadline === null) {
          application.offerDetails.acceptanceDeadline = undefined;
        } else {
          const parsedDeadline = new Date(offerDetails.acceptanceDeadline);
          if (Number.isNaN(parsedDeadline.getTime())) {
            return res.status(400).json({ message: "Invalid acceptance deadline" });
          }
          application.offerDetails.acceptanceDeadline = parsedDeadline;
        }
      }
    }

    await application.save();
    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const acceptOffer = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      student: req.user._id,
      stage: "Offered",
    });

    if (!application) {
      return res.status(404).json({ message: "Offer not found" });
    }

    if (!application.offerDetails) {
      application.offerDetails = {};
    }
    application.offerDetails.isAccepted = true;
    await application.save();

    res.json({ message: "Offer accepted!", application });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};