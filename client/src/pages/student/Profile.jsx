import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Download,
  RefreshCw,
  ExternalLink,
  Pencil,
  Save,
  X,
  Code2,
  Link2,
  BookOpen,
  ShieldCheck,
  Layers,
  Plus,
  Trash2,
  Eye,
} from "lucide-react";

const getSafeUrl = (value) => {
  if (!value) return "";
  try {
    const parsed = new URL(value.trim());
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
};

const getResumeLabel = (url) => {
  if (!url) return "No resume link added yet";
  try {
    const parsed = new URL(url);
    const lastSegment = parsed.pathname.split("/").filter(Boolean).pop();
    if (lastSegment && lastSegment.includes(".")) {
      return decodeURIComponent(lastSegment);
    }
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return "Resume link";
  }
};

const Profile = () => {
  const { user, fetchMe } = useAuth();
  const p = user?.studentProfile || {};

  const [skillsInput, setSkillsInput] = useState((p.skills || []).join(", "));
  const [resumeInput, setResumeInput] = useState(p.resumeUrl || "");
  const [githubInput, setGithubInput] = useState(p.github || "");
  const [linkedinInput, setLinkedinInput] = useState(p.linkedin || "");
  const [batchInput, setBatchInput] = useState(p.batch || "");

  const [editingSkills, setEditingSkills] = useState(false);
  const [editingResume, setEditingResume] = useState(false);
  const [editingLinks, setEditingLinks] = useState(false);
  const [editingBatch, setEditingBatch] = useState(false);

  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editingProjectIndex, setEditingProjectIndex] = useState(null);
  const [projectDraft, setProjectDraft] = useState({
    title: "",
    description: "",
    link: "",
  });

  const [imgFailed, setImgFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ text: "", isError: false });

  useEffect(() => {
    const profile = user?.studentProfile || {};
    setSkillsInput((profile.skills || []).join(", "));
    setResumeInput(profile.resumeUrl || "");
    setGithubInput(profile.github || "");
    setLinkedinInput(profile.linkedin || "");
    setBatchInput(profile.batch || "");
  }, [user]);

  useEffect(() => {
    setImgFailed(false);
  }, [user?.avatar]);

  const saveSection = async (
    partial,
    onSuccess,
    successMessage = "Profile updated successfully."
  ) => {
    setSaving(true);
    setFeedback({ text: "", isError: false });

    try {
      await api.put("/users/profile", { studentProfile: partial });
      await fetchMe();
      setFeedback({ text: successMessage, isError: false });
      if (onSuccess) onSuccess();
    } catch (err) {
      const status = err.response?.status ? ` (HTTP ${err.response.status})` : "";
      setFeedback({
        text: err.response?.data?.message || `Failed to update profile.${status}`,
        isError: true,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSkills = (e) => {
    e.preventDefault();
    const cleaned = [
      ...new Set(
        skillsInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      ),
    ];
    saveSection(
      { skills: cleaned },
      () => setEditingSkills(false),
      "Skills updated successfully."
    );
  };

  const handleSaveResume = (e) => {
    e.preventDefault();
    saveSection(
      { resumeUrl: resumeInput.trim() },
      () => setEditingResume(false),
      "Resume updated successfully."
    );
  };

  const handleSaveLinks = (e) => {
    e.preventDefault();
    saveSection(
      { github: githubInput.trim(), linkedin: linkedinInput.trim() },
      () => setEditingLinks(false),
      "Links updated successfully."
    );
  };

  const handleSaveBatch = (e) => {
    e.preventDefault();
    saveSection(
      { batch: batchInput.trim() },
      () => setEditingBatch(false),
      "Batch updated successfully."
    );
  };

  const savedProjects = Array.isArray(p.projects) ? p.projects : [];

  const openAddProject = () => {
    setEditingProjectIndex(null);
    setProjectDraft({ title: "", description: "", link: "" });
    setShowProjectForm(true);
    setFeedback({ text: "", isError: false });
  };

  const openEditProject = (index) => {
    const target = savedProjects[index];
    if (!target) return;
    setEditingProjectIndex(index);
    setProjectDraft({
      title: target.title || "",
      description: target.description || "",
      link: target.link || "",
    });
    setShowProjectForm(true);
    setFeedback({ text: "", isError: false });
  };

  const closeProjectForm = () => {
    setShowProjectForm(false);
    setEditingProjectIndex(null);
    setProjectDraft({ title: "", description: "", link: "" });
  };

  const handleSaveProject = (e) => {
    e.preventDefault();
    const title = projectDraft.title.trim();
    const description = projectDraft.description.trim();
    const link = projectDraft.link.trim();

    if (!title) {
      setFeedback({ text: "Project title is required.", isError: true });
      return;
    }

    if (link && !getSafeUrl(link)) {
      setFeedback({
        text: "Project link must start with http:// or https://.",
        isError: true,
      });
      return;
    }

    const baseList = savedProjects.map((proj) => ({
      title: proj.title || "",
      description: proj.description || "",
      link: proj.link || "",
    }));

    const updatedItem = { title, description, link };
    const nextProjects =
      editingProjectIndex !== null
        ? baseList.map((item, idx) =>
            idx === editingProjectIndex ? updatedItem : item
          )
        : [...baseList, updatedItem];

    saveSection(
      { projects: nextProjects },
      closeProjectForm,
      editingProjectIndex !== null
        ? "Project updated successfully."
        : "Project added successfully."
    );
  };

  const handleDeleteProject = (index) => {
    const nextProjects = savedProjects
      .filter((_, idx) => idx !== index)
      .map((proj) => ({
        title: proj.title || "",
        description: proj.description || "",
        link: proj.link || "",
      }));

    saveSection(
      { projects: nextProjects },
      () => {
        if (editingProjectIndex !== null) closeProjectForm();
      },
      "Project removed."
    );
  };

  const isOpenToOpportunities = p.openToOpportunities !== false;
  const profileViews = p.profileViews ?? 0;

  const handleToggleOpportunities = () => {
    const nextValue = !isOpenToOpportunities;
    saveSection(
      { openToOpportunities: nextValue },
      undefined,
      nextValue
        ? "Visibility updated: Open to Opportunities."
        : "Visibility updated: Not actively looking."
    );
  };

  const savedSkills = Array.isArray(p.skills) ? p.skills : [];
  const safeResumeUrl = getSafeUrl(p.resumeUrl);
  const safeGithubUrl = getSafeUrl(p.github);
  const safeLinkedinUrl = getSafeUrl(p.linkedin);

  const backlogs = p.backlogs ?? 0;
  const academicComplete = Boolean(
    p.instituteId &&
      p.degree &&
      p.department &&
      p.cgpa !== undefined &&
      p.cgpa !== null
  );

  const placementStatus = user?.isVerified
    ? backlogs === 0
      ? isOpenToOpportunities
        ? "Eligible, Active"
        : "Eligible, Paused"
      : `Verified (${backlogs} Backlog${backlogs > 1 ? "s" : ""})`
    : "Pending Approval";

  const statusTextColor =
    user?.isVerified && backlogs === 0
      ? isOpenToOpportunities
        ? "text-teal-700 dark:text-teal-400"
        : "text-slate-600 dark:text-slate-300"
      : "text-amber-600 dark:text-amber-400";

  const initials = (user?.name || "S")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const checklist = [
    {
      label: "Account Verification",
      value: user?.isVerified ? "Verified" : "Pending",
      ok: Boolean(user?.isVerified),
    },
    {
      label: "Academic Records",
      value: academicComplete ? "Complete" : "Incomplete",
      ok: academicComplete,
    },
    {
      label: "Backlog Status",
      value: backlogs === 0 ? "0 Backlogs" : `${backlogs} Active`,
      ok: backlogs === 0,
    },
    {
      label: "Resume Link",
      value: safeResumeUrl ? "Added" : "Missing",
      ok: Boolean(safeResumeUrl),
    },
  ];

  const inputClass =
    "w-full px-3.5 py-2 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-teal-600";

  return (
    <main className="max-w-6xl mx-auto px-4 py-7 space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          My Verified Profile
        </h1>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full ${
            user?.isVerified
              ? "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60"
              : "bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/60"
          }`}
        >
          {user?.isVerified ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              Institute Verified
              {p.department ? ` • ${p.department} Branch` : ""}
              {p.batch ? ` • ${p.batch} Batch` : ""}
            </>
          ) : (
            <>
              <Clock className="w-3.5 h-3.5" />
              Pending Verification
              {p.department ? ` • ${p.department} Branch` : ""}
              {p.batch ? ` • ${p.batch} Batch` : ""}
            </>
          )}
        </span>
      </div>

      {feedback.text && (
        <div
          className={`p-3 rounded-2xl border text-xs font-medium ${
            feedback.isError
              ? "bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300"
              : "bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <section className="glass-shell rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          {user?.avatar && !imgFailed ? (
            <img
              src={user.avatar}
              alt={user.name || "Student avatar"}
              onError={() => setImgFailed(true)}
              className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl object-cover border border-white/80 dark:border-slate-700 shadow-sm shrink-0"
            />
          ) : (
            <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl bg-teal-700 text-white font-bold text-xl flex items-center justify-center shadow-sm shrink-0">
              {initials}
            </div>
          )}

          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white truncate">
              {user?.name || "Student"}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 truncate">
              {[p.degree, p.department].filter(Boolean).join(" • ") ||
                "Academic details pending"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {user?.email}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 sm:gap-7 pt-4 md:pt-0 border-t md:border-t-0 border-slate-200/70 dark:border-slate-700/70 shrink-0">
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Institute ID
            </p>
            <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {p.instituteId || "-"}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              CGPA
            </p>
            <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {p.cgpa ?? 0}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {" "}
                / 10
              </span>
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Placement Status
            </p>
            <p className={`text-sm sm:text-base font-bold mt-0.5 ${statusTextColor}`}>
              {placementStatus}
            </p>
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-5">
          <section className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Education
                </h3>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    user?.isVerified
                      ? "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300"
                      : "bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300"
                  }`}
                >
                  {user?.isVerified ? "Institute Verified" : "Pending"}
                </span>
              </div>
              {!editingBatch && (
                <button
                  type="button"
                  onClick={() => {
                    setBatchInput(p.batch || "");
                    setEditingBatch(true);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />{" "}
                  {p.batch ? "Edit Batch" : "Add Batch"}
                </button>
              )}
            </div>

            {editingBatch && (
              <form
                onSubmit={handleSaveBatch}
                className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-white/70 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700"
              >
                <input
                  type="text"
                  value={batchInput}
                  onChange={(e) => setBatchInput(e.target.value)}
                  placeholder="e.g. 2025-2028"
                  className={`${inputClass} flex-1 min-w-[160px]`}
                />
                <button
                  type="button"
                  onClick={() => {
                    setBatchInput(p.batch || "");
                    setEditingBatch(false);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" /> Save
                </button>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-slate-700/80 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-3 font-semibold">Degree</th>
                    <th className="py-2 px-3 font-semibold">Department</th>
                    <th className="py-2 px-3 font-semibold">Batch</th>
                    <th className="py-2 px-3 font-semibold">Institute ID</th>
                    <th className="py-2 px-3 font-semibold">Backlogs</th>
                    <th className="py-2 pl-3 font-semibold text-right">CGPA</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="text-slate-900 dark:text-white font-semibold">
                    <td className="py-3 pr-3">{p.degree || "-"}</td>
                    <td className="py-3 px-3">{p.department || "-"}</td>
                    <td className="py-3 px-3">{p.batch || "-"}</td>
                    <td className="py-3 px-3">{p.instituteId || "-"}</td>
                    <td className="py-3 px-3">{backlogs}</td>
                    <td className="py-3 pl-3 text-right">
                      {p.cgpa ?? 0}
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {" "}
                        / 10
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70 border-t border-slate-200/70 dark:border-slate-700/70 text-xs">
              <div className="py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-300 truncate">
                  Registered Email:{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {user?.email || "-"}
                  </strong>
                </span>
                <span
                  className={`font-semibold shrink-0 ${
                    user?.isVerified
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {user?.isVerified ? "✓ Verified" : "Pending"}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-300">
                  Drive Eligibility:{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {p.degree || "-"} • {p.department || "-"}
                  </strong>
                </span>
                <span
                  className={`font-semibold shrink-0 ${
                    user?.isVerified && backlogs === 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {user?.isVerified && backlogs === 0
                    ? "✓ Active"
                    : "Review Required"}
                </span>
              </div>
            </div>
          </section>

          <section className="glass-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Skills &amp; Badges
                </h3>
              </div>
              {!editingSkills && (
                <button
                  type="button"
                  onClick={() => {
                    setSkillsInput(savedSkills.join(", "));
                    setEditingSkills(true);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
              )}
            </div>

            {editingSkills ? (
              <form onSubmit={handleSaveSkills} className="space-y-3">
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="Java, React, Node.js, MongoDB, SQL"
                  className={inputClass}
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSkillsInput(savedSkills.join(", "));
                      setEditingSkills(false);
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />{" "}
                    {saving ? "Saving..." : "Save Skills"}
                  </button>
                </div>
              </form>
            ) : savedSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {savedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-800/85 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No skills added yet. Click Edit to add your technical stack.
              </p>
            )}
          </section>

          <section className="glass-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Projects
                </h3>
                {savedProjects.length > 0 && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {savedProjects.length}
                  </span>
                )}
              </div>
              {!showProjectForm && (
                <button
                  type="button"
                  onClick={openAddProject}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Project
                </button>
              )}
            </div>

            {showProjectForm && (
              <form
                onSubmit={handleSaveProject}
                className="space-y-3 p-4 rounded-xl bg-white/75 dark:bg-slate-800/65 border border-slate-200/80 dark:border-slate-700"
              >
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Project Title
                  </label>
                  <input
                    type="text"
                    required
                    value={projectDraft.title}
                    onChange={(e) =>
                      setProjectDraft((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    placeholder="e.g. CampusLink Placement Portal"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={projectDraft.description}
                    onChange={(e) =>
                      setProjectDraft((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Short summary of tech stack and impact"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Live / Repo URL (optional)
                  </label>
                  <input
                    type="url"
                    value={projectDraft.link}
                    onChange={(e) =>
                      setProjectDraft((prev) => ({
                        ...prev,
                        link: e.target.value,
                      }))
                    }
                    placeholder="https://github.com/username/project"
                    className={inputClass}
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeProjectForm}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />{" "}
                    {saving
                      ? "Saving..."
                      : editingProjectIndex !== null
                      ? "Update Project"
                      : "Save Project"}
                  </button>
                </div>
              </form>
            )}

            {savedProjects.length > 0 ? (
              <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70">
                {savedProjects.map((proj, index) => {
                  const safeProjectUrl = getSafeUrl(proj.link);
                  return (
                    <div
                      key={proj._id || `${proj.title}-${index}`}
                      className="py-3 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-white break-words">
                            {proj.title}
                          </h4>
                          {safeProjectUrl && (
                            <a
                              href={safeProjectUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline shrink-0"
                            >
                              Open <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        {proj.description && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {proj.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditProject(index)}
                          aria-label={`Edit ${proj.title}`}
                          disabled={saving}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(index)}
                          aria-label={`Delete ${proj.title}`}
                          disabled={saving}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              !showProjectForm && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No projects added yet. Showcase your key builds with links for recruiters.
                </p>
              )
            )}
          </section>

          <section className="glass-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Profiles &amp; Links
                </h3>
              </div>
              {!editingLinks && (
                <button
                  type="button"
                  onClick={() => {
                    setGithubInput(p.github || "");
                    setLinkedinInput(p.linkedin || "");
                    setEditingLinks(true);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
              )}
            </div>

            {editingLinks ? (
              <form onSubmit={handleSaveLinks} className="space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                      GitHub URL
                    </label>
                    <input
                      type="url"
                      value={githubInput}
                      onChange={(e) => setGithubInput(e.target.value)}
                      placeholder="https://github.com/username"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                      LinkedIn URL
                    </label>
                    <input
                      type="url"
                      value={linkedinInput}
                      onChange={(e) => setLinkedinInput(e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setGithubInput(p.github || "");
                      setLinkedinInput(p.linkedin || "");
                      setEditingLinks(false);
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />{" "}
                    {saving ? "Saving..." : "Save Links"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70 text-sm">
                {[
                  { label: "GitHub", url: safeGithubUrl },
                  { label: "LinkedIn", url: safeLinkedinUrl },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white text-xs">
                        {item.label}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {item.url || "Not added yet"}
                      </p>
                    </div>
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline shrink-0"
                      >
                        Open <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400 shrink-0">-</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <section className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Resume Management
            </h3>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Active Resume
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white break-all">
                  {getResumeLabel(safeResumeUrl)}
                </p>
                {safeResumeUrl && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {user?.isVerified
                      ? "(Verified by TPO)"
                      : "(Awaiting TPO verification)"}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {safeResumeUrl ? (
                <a
                  href={safeResumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 flex-1 min-w-[130px] px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-600 transition"
                >
                  <Download className="w-3.5 h-3.5" /> Open PDF
                </a>
              ) : (
                <span className="inline-flex items-center justify-center gap-1.5 flex-1 min-w-[130px] px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 text-xs font-semibold text-slate-400 cursor-not-allowed">
                  <Download className="w-3.5 h-3.5" /> Open PDF
                </span>
              )}

              <button
                type="button"
                onClick={() => {
                  setResumeInput(p.resumeUrl || "");
                  setEditingResume((prev) => !prev);
                }}
                className="inline-flex items-center justify-center gap-1.5 flex-1 min-w-[130px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Update Resume
              </button>
            </div>

            {editingResume && (
              <form
                onSubmit={handleSaveResume}
                className="space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70"
              >
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  Resume Link (Google Drive / PDF URL)
                </label>
                <input
                  type="url"
                  value={resumeInput}
                  onChange={(e) => setResumeInput(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className={inputClass}
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setResumeInput(p.resumeUrl || "");
                      setEditingResume(false);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />{" "}
                    {saving ? "Saving..." : "Save Resume"}
                  </button>
                </div>
              </form>
            )}
          </section>

          <section className="glass-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Verification Status Checklist
              </h3>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70">
              {checklist.map((item) => (
                <div
                  key={item.label}
                  className="py-3 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-slate-600 dark:text-slate-300 font-medium">
                    {item.label}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      item.ok
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {item.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5" />
                    )}
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Recruiter Visibility
            </h3>

            <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70">
              <div className="py-2.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    Open to Opportunities
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isOpenToOpportunities
                      ? "Shown as active for campus drives"
                      : "Marked as not actively looking"}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isOpenToOpportunities}
                  aria-label="Open to Opportunities"
                  disabled={saving}
                  onClick={handleToggleOpportunities}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition cursor-pointer disabled:opacity-60 ${
                    isOpenToOpportunities
                      ? "bg-teal-700"
                      : "bg-slate-300 dark:bg-slate-600"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition ${
                      isOpenToOpportunities ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="pt-3 flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
                  <Eye className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                  Profile Views
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {profileViews} view{profileViews === 1 ? "" : "s"}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Profile;