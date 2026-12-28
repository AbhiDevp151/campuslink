import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import CompanyLogo from "../../components/CompanyLogo";
import { MapPin, Calendar, CheckCircle2, Lock, Search } from "lucide-react";

const Drives = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [drives, setDrives] = useState([]);
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [applyingId, setApplyingId] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setQuery(q);
  }, [searchParams]);

  useEffect(() => {
    Promise.all([api.get("/drives"), api.get("/applications/my")])
      .then(([drivesRes, appsRes]) => {
        setDrives(Array.isArray(drivesRes.data) ? drivesRes.data : []);
        const apps = Array.isArray(appsRes.data) ? appsRes.data : [];
        setAppliedIds(new Set(apps.map((a) => String(a.drive?._id || a.drive))));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleApply = async (e, driveId) => {
    e.preventDefault();
    e.stopPropagation();
    setApplyingId(driveId);
    setMessage("");
    setIsError(false);

    try {
      await api.post(`/applications/${driveId}`, {});
      setAppliedIds((prev) => new Set([...prev, String(driveId)]));
      setMessage("Application submitted successfully!");
    } catch (err) {
      console.error("Apply error:", err.response?.status, err.response?.data || err.message);
      setIsError(true);
      const status = err.response?.status ? ` (HTTP ${err.response.status})` : "";
      setMessage(`${err.response?.data?.message || "Could not apply to this drive"}${status}`);
    } finally {
      setApplyingId("");
    }
  };

  const getEligibility = (d, profile) => {
    if (d.status !== "Live") return { eligible: false, label: d.status || "Closed" };
    if (d.deadline && new Date() > new Date(d.deadline)) {
      return { eligible: false, label: "Deadline Passed" };
    }
    const { degrees = [], departments = [], minCgpa = 0, maxBacklogs = 0 } = d.eligibility || {};
    if (degrees.length && !degrees.includes(profile.degree)) {
      return { eligible: false, label: `Only ${degrees.join("/")}` };
    }
    if (departments.length && !departments.includes(profile.department)) {
      return { eligible: false, label: `Only ${departments.join("/")}` };
    }
    if ((profile.cgpa ?? 0) < minCgpa) {
      return { eligible: false, label: `Min CGPA ${minCgpa}` };
    }
    if ((profile.backlogs ?? 0) > maxBacklogs) {
      return { eligible: false, label: `Max Backlogs ${maxBacklogs}` };
    }
    return { eligible: true, label: `Eligible (Min ${minCgpa})` };
  };

  const profile = user?.studentProfile || {};
  const filtered = drives.filter(
    (d) =>
      d.companyName?.toLowerCase().includes(query.toLowerCase()) ||
      d.role?.toLowerCase().includes(query.toLowerCase())
  );

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-600 dark:text-slate-300">
        Loading Placement Drives...
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Active Placement Drives
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Eligibility is checked automatically against your verified CGPA ({profile.cgpa ?? 0}) &bull; {profile.degree} {profile.department}.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white/85 dark:bg-slate-800/85 border border-slate-200 dark:border-slate-700 rounded-full px-4 py-2 text-sm">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by company or role..."
            className="bg-transparent outline-none w-56 text-slate-900 dark:text-white placeholder:text-slate-400"
          />
        </div>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-2xl border text-sm font-medium ${
            isError
              ? "bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300"
              : "bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200"
          }`}
        >
          {message}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center text-slate-500 dark:text-slate-400">
          No drives match your search.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((d) => {
            const { eligible, label } = getEligibility(d, profile);
            const applied = appliedIds.has(String(d._id));

            return (
              <div key={d._id} className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <CompanyLogo name={d.companyName} src={d.companyLogo} size="md" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {d.sector || "IT/Software"}
                          </span>
                          {d.jobType && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300">
                              {d.jobType}
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1 truncate">
                          {d.companyName}
                        </h3>
                        <p className="text-sm font-medium text-teal-700 dark:text-teal-400 truncate">
                          {d.role}
                        </p>
                      </div>
                    </div>
                    <span className="text-base font-bold text-slate-900 dark:text-white shrink-0">
                      {d.ctcLpa} LPA
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3">
                    {d.description}
                  </p>

                  {d.requiredSkills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {d.requiredSkills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {d.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />{" "}
                      {d.deadline ? new Date(d.deadline).toLocaleDateString() : "Open"}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-semibold ${
                      eligible ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"
                    }`}
                  >
                    {label}
                  </span>

                  {applied ? (
                    <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!eligible || !user?.isVerified || applyingId === d._id}
                      onClick={(e) => handleApply(e, d._id)}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {!user?.isVerified && <Lock className="w-3 h-3" />}
                      {applyingId === d._id ? "Applying..." : "Apply Now"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default Drives;