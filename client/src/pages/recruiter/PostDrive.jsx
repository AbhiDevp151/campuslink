import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { ArrowLeft, Send, AlertCircle } from "lucide-react";

const PostDrive = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;

  const [companyName, setCompanyName] = useState(
    user?.recruiterProfile?.companyName || ""
  );
  const [role, setRole] = useState("");
  const [ctcLpa, setCtcLpa] = useState("");
  const [location, setLocation] = useState("");
  const [sector, setSector] = useState("IT/Software");
  const [deadline, setDeadline] = useState("");
  const [minCgpa, setMinCgpa] = useState("7.0");
  const [maxBacklogs, setMaxBacklogs] = useState("0");
  const [degrees, setDegrees] = useState("MCA, B.Tech");
  const [departments, setDepartments] = useState("CS, IT, ECE");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await api.post("/drives", {
        companyName: companyName.trim(),
        role: role.trim(),
        ctcLpa: Number(ctcLpa),
        location: location.trim(),
        sector,
        status: "Live",
        deadline: new Date(`${deadline}T23:59:59`).toISOString(),
        description: description.trim(),
        eligibility: {
          minCgpa: Number(minCgpa) || 0,
          maxBacklogs: Number(maxBacklogs) || 0,
          degrees: degrees
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          departments: departments
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        },
      });
      navigate("/recruiter");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post drive");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-teal-600";

  return (
    <main className="max-w-3xl mx-auto px-4 py-7 space-y-5">
      <button
        type="button"
        onClick={() => navigate("/recruiter")}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Workspace
      </button>

      <div className="glass-shell rounded-3xl p-7 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Post a Campus Placement Drive
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Define role details and eligibility criteria for students.
          </p>
        </div>

        {!user?.isVerified && (
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 flex items-center gap-2.5 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              Your recruiter account is pending TPO verification. Publishing drives will unlock once approved.
            </span>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Company Name
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Atlassian"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Job Role
              </label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Software Development Engineer"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                CTC (LPA)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                required
                value={ctcLpa}
                onChange={(e) => setCtcLpa(e.target.value)}
                placeholder="18.5"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Location
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bengaluru / Remote"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Sector
              </label>
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className={inputClass}
              >
                <option value="IT/Software">IT/Software</option>
                <option value="FinTech">FinTech</option>
                <option value="Consulting">Consulting</option>
                <option value="Core Engineering">Core Engineering</option>
                <option value="Others">Others</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Application Deadline
              </label>
              <input
                type="date"
                min={today}
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Minimum CGPA
              </label>
              <input
                type="number"
                min="0"
                max="10"
                step="0.01"
                required
                value={minCgpa}
                onChange={(e) => setMinCgpa(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Max Active Backlogs
              </label>
              <input
                type="number"
                min="0"
                required
                value={maxBacklogs}
                onChange={(e) => setMaxBacklogs(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Eligible Degrees (comma separated)
              </label>
              <input
                type="text"
                value={degrees}
                onChange={(e) => setDegrees(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Eligible Departments (comma separated)
              </label>
              <input
                type="text"
                value={departments}
                onChange={(e) => setDepartments(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Role Description &amp; Hiring Process
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Key responsibilities, tech stack, and interview rounds..."
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !user?.isVerified}
            className="w-full py-2.5 rounded-full bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            {submitting ? "Publishing Drive..." : "Publish Placement Drive"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default PostDrive;