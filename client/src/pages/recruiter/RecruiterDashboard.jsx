import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import {
  Plus,
  Briefcase,
  Users,
  CheckCircle2,
  Award,
  AlertCircle,
  Download,
  Pencil,
  X,
  Save,
  Star,
  Calendar,
  Video,
  ExternalLink,
  FileText,
} from "lucide-react";

const STAGE_OPTIONS = [
  "Applied",
  "Resume Screened",
  "Online Assessment",
  "Tech Round 1",
  "Tech Round 2",
  "HR Round",
  "Offered",
  "Rejected",
];

const PIPELINE_STAGES = [
  "Resume Screened",
  "Online Assessment",
  "Tech Round 1",
  "Tech Round 2",
  "HR Round",
];

const getSafeUrl = (value) => {
  if (!value) return "";
  try {
    const parsed = new URL(String(value).trim());
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
};

const pad2 = (n) => String(n).padStart(2, "0");

const toDateTimeLocal = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(
    d.getHours()
  )}:${pad2(d.getMinutes())}`;
};

const toDateInput = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

const formatInterviewShort = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
};

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [drives, setDrives] = useState([]);
  const [selectedDriveId, setSelectedDriveId] = useState("");
  const [applicants, setApplicants] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [appsLoading, setAppsLoading] = useState(false);

  const [selectedApp, setSelectedApp] = useState(null);
  const [evalDraft, setEvalDraft] = useState({
    stage: "Applied",
    oaScore: "",
    interviewDate: "",
    interviewLink: "",
    feedback: "",
    rating: 0,
    packageLpa: "",
    breakdown: "",
    offerLetterUrl: "",
    acceptanceDeadline: "",
  });
  const [modalError, setModalError] = useState("");
  const [savingEval, setSavingEval] = useState(false);

  const fetchDrives = async () => {
    setError("");
    try {
      const { data } = await api.get("/drives/recruiter/my-drives");
      const list = Array.isArray(data) ? data : [];
      setDrives(list);
      if (list.length > 0) {
        setSelectedDriveId((prev) => prev || list[0]._id);
      }
    } catch (err) {
      console.error(err);
      setDrives([]);
      setError(err.response?.data?.message || "Failed to load your drives");
    } finally {
      setLoading(false);
    }
  };

  const fetchApplicants = async (driveId) => {
    if (!driveId) return;
    setAppsLoading(true);
    setError("");
    try {
      const { data } = await api.get(`/applications/drive/${driveId}`);
      setApplicants(Array.isArray(data) ? data : data?.applications || []);
    } catch (err) {
      console.error(err);
      setApplicants([]);
      setError(err.response?.data?.message || "Failed to load applicants");
    } finally {
      setAppsLoading(false);
    }
  };

  useEffect(() => {
    fetchDrives();
  }, []);

  useEffect(() => {
    if (selectedDriveId) {
      setSelectedApp(null);
      setModalError("");
      fetchApplicants(selectedDriveId);
    }
  }, [selectedDriveId]);

  useEffect(() => {
    if (!selectedApp) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedApp(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedApp]);

  const selectedDrive = drives.find((d) => d._id === selectedDriveId);

  const mergeUpdatedApp = (existing, updated) => ({
    ...existing,
    stage: updated.stage ?? existing.stage,
    oaScore: updated.oaScore ?? existing.oaScore,
    interviewDate: updated.interviewDate,
    interviewLink: updated.interviewLink ?? existing.interviewLink,
    feedback: updated.feedback ?? existing.feedback,
    rating: updated.rating ?? existing.rating,
    offerDetails: updated.offerDetails ?? existing.offerDetails,
  });

  const handleStageChange = async (appId, stage) => {
    setError("");
    const existingApp = applicants.find((a) => a._id === appId);
    try {
      const payload = {
        stage,
        ...(stage === "Offered" && {
          offerDetails: {
            packageLpa:
              existingApp?.offerDetails?.packageLpa || selectedDrive?.ctcLpa || 0,
            extendedDate:
              existingApp?.offerDetails?.extendedDate || new Date().toISOString(),
          },
        }),
      };
      const { data } = await api.patch(`/applications/${appId}/stage`, payload);
      setApplicants((prev) =>
        prev.map((a) => (a._id === appId ? mergeUpdatedApp(a, data) : a))
      );
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to update candidate stage");
    }
  };

  const openEvalModal = (app) => {
    setModalError("");
    setSelectedApp(app);
    setEvalDraft({
      stage: app.stage || "Applied",
      oaScore: app.oaScore > 0 ? String(app.oaScore) : "",
      interviewDate: toDateTimeLocal(app.interviewDate),
      interviewLink: app.interviewLink || "",
      feedback: app.feedback || "",
      rating: app.rating ?? 0,
      packageLpa:
        app.offerDetails?.packageLpa !== undefined && app.offerDetails?.packageLpa !== null
          ? String(app.offerDetails.packageLpa)
          : selectedDrive?.ctcLpa
          ? String(selectedDrive.ctcLpa)
          : "",
      breakdown: app.offerDetails?.breakdown || "",
      offerLetterUrl: app.offerDetails?.offerLetterUrl || "",
      acceptanceDeadline: toDateInput(app.offerDetails?.acceptanceDeadline),
    });
  };

  const closeEvalModal = () => {
    setSelectedApp(null);
    setModalError("");
  };

  const handleSaveEvaluation = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;
    setModalError("");

    const trimmedInterviewLink = evalDraft.interviewLink.trim();
    if (trimmedInterviewLink && !getSafeUrl(trimmedInterviewLink)) {
      setModalError("Interview link must start with http:// or https://.");
      return;
    }

    const trimmedOfferUrl = evalDraft.offerLetterUrl.trim();
    if (
      evalDraft.stage === "Offered" &&
      trimmedOfferUrl &&
      !getSafeUrl(trimmedOfferUrl)
    ) {
      setModalError("Offer letter link must start with http:// or https://.");
      return;
    }

    setSavingEval(true);
    try {
      const payload = {
        stage: evalDraft.stage,
        oaScore: evalDraft.oaScore === "" ? 0 : Number(evalDraft.oaScore),
        interviewDate: evalDraft.interviewDate
          ? new Date(evalDraft.interviewDate).toISOString()
          : null,
        interviewLink: trimmedInterviewLink,
        feedback: evalDraft.feedback.trim(),
        rating: Number(evalDraft.rating) || 0,
      };

      if (evalDraft.stage === "Offered") {
        payload.offerDetails = {
          packageLpa:
            evalDraft.packageLpa !== ""
              ? Number(evalDraft.packageLpa)
              : selectedDrive?.ctcLpa || 0,
          breakdown: evalDraft.breakdown.trim(),
          offerLetterUrl: trimmedOfferUrl,
          extendedDate:
            selectedApp.offerDetails?.extendedDate || new Date().toISOString(),
          acceptanceDeadline: evalDraft.acceptanceDeadline
            ? new Date(`${evalDraft.acceptanceDeadline}T23:59:59`).toISOString()
            : null,
        };
      }

      const { data } = await api.patch(
        `/applications/${selectedApp._id}/stage`,
        payload
      );
      setApplicants((prev) =>
        prev.map((a) => (a._id === selectedApp._id ? mergeUpdatedApp(a, data) : a))
      );
      closeEvalModal();
    } catch (err) {
      setModalError(err.response?.data?.message || "Failed to save evaluation");
    } finally {
      setSavingEval(false);
    }
  };

  const handleExportCsv = () => {
    if (!applicants.length) return;
    const headers = [
      "Name",
      "Institute ID",
      "Email",
      "Degree",
      "Department",
      "CGPA",
      "Stage",
      "OA Score",
      "Rating",
      "Interview Date",
      "Feedback",
    ];
    const rows = applicants.map((app) => [
      app.student?.name || "",
      app.student?.studentProfile?.instituteId || "",
      app.student?.email || "",
      app.student?.studentProfile?.degree || "",
      app.student?.studentProfile?.department || "",
      app.student?.studentProfile?.cgpa ?? "",
      app.stage || "",
      app.oaScore ?? 0,
      app.rating ?? 0,
      app.interviewDate ? formatInterviewShort(app.interviewDate) : "",
      app.feedback || "",
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const filePrefix = (selectedDrive?.companyName || "drive")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filePrefix}-applicants.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const safeApplicants = Array.isArray(applicants) ? applicants : [];
  const pipelineCount = safeApplicants.filter((a) =>
    PIPELINE_STAGES.includes(a.stage)
  ).length;
  const offeredCount = safeApplicants.filter((a) => a.stage === "Offered").length;

  const kpis = [
    {
      label: "My Drives",
      value: drives.length,
      icon: Briefcase,
      color: "bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300",
    },
    {
      label: "Drive Applicants",
      value: safeApplicants.length,
      icon: Users,
      color: "bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300",
    },
    {
      label: "In Pipeline",
      value: pipelineCount,
      icon: CheckCircle2,
      color: "bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-300",
    },
    {
      label: "Offers Extended",
      value: offeredCount,
      icon: Award,
      color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300",
    },
  ];

  const inputClass =
    "w-full px-3.5 py-2 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-teal-600";

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-600 dark:text-slate-300">
        Loading Recruiter Workspace...
      </div>
    );
  }

  const sp = selectedApp?.student?.studentProfile || {};
  const resumeHref = getSafeUrl(selectedApp?.resumeUrl || sp.resumeUrl);
  const githubHref = getSafeUrl(sp.github);
  const linkedinHref = getSafeUrl(sp.linkedin);
  const candidateProjects = Array.isArray(sp.projects) ? sp.projects : [];
  const candidateSkills = Array.isArray(sp.skills) ? sp.skills : [];

  return (
    <main className="max-w-7xl mx-auto px-4 py-7 space-y-6">
      {!user?.isVerified && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>
            Your recruiter account is pending TPO verification. You can preview your workspace, and posting drives will unlock once approved.
          </span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Recruiter Workspace &bull; {user?.recruiterProfile?.companyName || "Partner"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage campus drives, review candidate profiles, and record interview evaluations.
          </p>
        </div>

        <Link
          to="/recruiter/post-drive"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition"
        >
          <Plus className="w-4 h-4" /> Post New Drive
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="glass-card rounded-2xl p-4 flex items-center gap-3.5">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${k.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
                  {k.value}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{k.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 glass-card rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Your Drives</h2>

          {drives.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No drives posted yet.
              </p>
              <Link
                to="/recruiter/post-drive"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-teal-700 text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Create First Drive
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {drives.map((d) => {
                const active = d._id === selectedDriveId;
                return (
                  <button
                    key={d._id}
                    type="button"
                    onClick={() => setSelectedDriveId(d._id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer ${
                      active
                        ? "bg-teal-50/90 dark:bg-teal-950/60 border-teal-300 dark:border-teal-700"
                        : "bg-white/70 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/70 hover:border-teal-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {d.role}
                      </p>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                        {d.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {d.ctcLpa} LPA &bull; Min CGPA {d.eligibility?.minCgpa ?? 0}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-8 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Applicant Pipeline {selectedDrive ? `— ${selectedDrive.role}` : ""}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Update stages or open Evaluate to inspect profiles, schedule interviews, and score candidates
              </p>
            </div>

            {safeApplicants.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-600 cursor-pointer transition"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            )}
          </div>

          {safeApplicants.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {STAGE_OPTIONS.map((stageName) => {
                const count = safeApplicants.filter((a) => a.stage === stageName).length;
                return (
                  <span
                    key={stageName}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                  >
                    {stageName}: <strong className="text-slate-900 dark:text-white">{count}</strong>
                  </span>
                );
              })}
            </div>
          )}

          {appsLoading ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              Loading applicants...
            </p>
          ) : safeApplicants.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              No students have applied to this drive yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3">Candidate</th>
                    <th className="py-2.5 px-2">Academic</th>
                    <th className="py-2.5 px-2">CGPA</th>
                    <th className="py-2.5 pl-2 text-right">Stage &amp; Evaluation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-700/70">
                  {safeApplicants.map((app) => (
                    <tr key={app._id}>
                      <td className="py-3 pr-3 align-top">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {app.student?.name}
                          </p>
                          {app.student?.studentProfile?.openToOpportunities === false && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                              Paused
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {app.student?.studentProfile?.instituteId} &bull; {app.student?.email}
                        </p>
                        {(app.oaScore > 0 || app.rating > 0 || app.interviewDate) && (
                          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                            {app.oaScore > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-medium">
                                OA: {app.oaScore}
                              </span>
                            )}
                            {app.rating > 0 && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-medium">
                                <Star className="w-3 h-3 fill-current" /> {app.rating}/5
                              </span>
                            )}
                            {app.interviewDate && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-medium">
                                <Calendar className="w-3 h-3" /> {formatInterviewShort(app.interviewDate)}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-2 align-top text-xs text-slate-600 dark:text-slate-300">
                        {app.student?.studentProfile?.degree} {app.student?.studentProfile?.department}
                      </td>
                      <td className="py-3 px-2 align-top font-semibold text-slate-900 dark:text-white">
                        {app.student?.studentProfile?.cgpa ?? "-"}
                      </td>
                      <td className="py-3 pl-2 align-top">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <select
                            value={app.stage || "Applied"}
                            onChange={(e) => handleStageChange(app._id, e.target.value)}
                            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none focus:border-teal-600 cursor-pointer"
                          >
                            {STAGE_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => openEvalModal(app)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 text-xs font-semibold hover:bg-teal-100 dark:hover:bg-teal-900/70 cursor-pointer transition"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Evaluate
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {selectedApp && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeEvalModal}
        >
          <div
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto glass-shell rounded-3xl p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 dark:border-slate-700/70 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {selectedApp.student?.name}
                  </h2>
                  <span
                    className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                      sp.openToOpportunities === false
                        ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                        : "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300"
                    }`}
                  >
                    {sp.openToOpportunities === false
                      ? "Not Actively Looking"
                      : "Open to Opportunities"}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {selectedDrive?.role} &bull; {selectedApp.student?.email}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEvalModal}
                aria-label="Close evaluation modal"
                className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5 glass-card rounded-2xl p-4 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Candidate Snapshot
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5 mt-3 text-xs">
                    <div className="p-2.5 rounded-xl bg-white/75 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70">
                      <p className="text-slate-500 dark:text-slate-400">Institute ID</p>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {sp.instituteId || "-"}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/75 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70">
                      <p className="text-slate-500 dark:text-slate-400">CGPA / Backlogs</p>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {sp.cgpa ?? 0} / {sp.backlogs ?? 0}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/75 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 col-span-2">
                      <p className="text-slate-500 dark:text-slate-400">Academic</p>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {[sp.degree, sp.department, sp.batch].filter(Boolean).join(" • ") || "-"}
                      </p>
                    </div>
                  </div>
                </div>

                {(resumeHref || githubHref || linkedinHref) && (
                  <div className="flex flex-wrap gap-2">
                    {resumeHref && (
                      <a
                        href={resumeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition"
                      >
                        <FileText className="w-3.5 h-3.5" /> Resume
                      </a>
                    )}
                    {githubHref && (
                      <a
                        href={githubHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-600 transition"
                      >
                        GitHub <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {linkedinHref && (
                      <a
                        href={linkedinHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-600 transition"
                      >
                        LinkedIn <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}

                <div>
                  <h4 className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    Skills
                  </h4>
                  {candidateSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {candidateSkills.map((skill) => (
                        <span
                          key={skill}
                          className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white/90 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No skills listed.</p>
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    Projects
                  </h4>
                  {candidateProjects.length > 0 ? (
                    <div className="space-y-2">
                      {candidateProjects.map((proj, idx) => {
                        const projHref = getSafeUrl(proj.link);
                        return (
                          <div
                            key={proj._id || `${proj.title}-${idx}`}
                            className="p-2.5 rounded-xl bg-white/75 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                {proj.title}
                              </p>
                              {projHref && (
                                <a
                                  href={projHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline shrink-0"
                                >
                                  Open <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                            {proj.description && (
                              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                                {proj.description}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No projects added yet.</p>
                  )}
                </div>
              </div>

              <form onSubmit={handleSaveEvaluation} className="lg:col-span-7 space-y-4">
                {modalError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium">
                    {modalError}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Application Stage
                    </label>
                    <select
                      value={evalDraft.stage}
                      onChange={(e) =>
                        setEvalDraft((prev) => ({ ...prev, stage: e.target.value }))
                      }
                      className={inputClass}
                    >
                      {STAGE_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      OA Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={evalDraft.oaScore}
                      onChange={(e) =>
                        setEvalDraft((prev) => ({ ...prev, oaScore: e.target.value }))
                      }
                      placeholder="e.g. 85"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Candidate Rating (0–5)
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() =>
                          setEvalDraft((prev) => ({ ...prev, rating: starVal }))
                        }
                        aria-label={`Rate ${starVal} out of 5`}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 transition ${
                            starVal <= evalDraft.rating
                              ? "text-amber-500 fill-amber-500"
                              : "text-slate-300 dark:text-slate-600"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 ml-1">
                      {evalDraft.rating} / 5
                    </span>
                    {evalDraft.rating > 0 && (
                      <button
                        type="button"
                        onClick={() => setEvalDraft((prev) => ({ ...prev, rating: 0 }))}
                        className="text-[11px] text-slate-500 hover:underline ml-2 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      <Calendar className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                      Interview Date &amp; Time
                    </label>
                    <input
                      type="datetime-local"
                      value={evalDraft.interviewDate}
                      onChange={(e) =>
                        setEvalDraft((prev) => ({
                          ...prev,
                          interviewDate: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      <Video className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                      Interview Link
                    </label>
                    <input
                      type="url"
                      value={evalDraft.interviewLink}
                      onChange={(e) =>
                        setEvalDraft((prev) => ({
                          ...prev,
                          interviewLink: e.target.value,
                        }))
                      }
                      placeholder="https://meet.google.com/..."
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Feedback / Notes
                  </label>
                  <textarea
                    rows={3}
                    value={evalDraft.feedback}
                    onChange={(e) =>
                      setEvalDraft((prev) => ({ ...prev, feedback: e.target.value }))
                    }
                    placeholder="Notes shared with the candidate on their tracker..."
                    className={inputClass}
                  />
                </div>

                {evalDraft.stage === "Offered" && (
                  <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/70 space-y-3">
                    <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      Offer Details
                    </h4>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                          Package (LPA)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={evalDraft.packageLpa}
                          onChange={(e) =>
                            setEvalDraft((prev) => ({
                              ...prev,
                              packageLpa: e.target.value,
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                          Acceptance Deadline
                        </label>
                        <input
                          type="date"
                          value={evalDraft.acceptanceDeadline}
                          onChange={(e) =>
                            setEvalDraft((prev) => ({
                              ...prev,
                              acceptanceDeadline: e.target.value,
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                        CTC Breakdown
                      </label>
                      <input
                        type="text"
                        value={evalDraft.breakdown}
                        onChange={(e) =>
                          setEvalDraft((prev) => ({
                            ...prev,
                            breakdown: e.target.value,
                          }))
                        }
                        placeholder="e.g. 18 LPA Base + 4 LPA Bonus + Equity"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Offer Letter URL (optional)
                      </label>
                      <input
                        type="url"
                        value={evalDraft.offerLetterUrl}
                        onChange={(e) =>
                          setEvalDraft((prev) => ({
                            ...prev,
                            offerLetterUrl: e.target.value,
                          }))
                        }
                        placeholder="https://drive.google.com/..."
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeEvalModal}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEval}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingEval ? "Saving..." : "Save Evaluation"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default RecruiterDashboard;