import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import CompanyLogo from "../../components/CompanyLogo";
import Avatar from "../../components/Avatar";
import { CheckCircle2, XCircle, CheckCheck, ArrowRight } from "lucide-react";

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [pending, setPending] = useState([]);
  const [drives, setDrives] = useState([]);
  const [roleFilter, setRoleFilter] = useState("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setError("");
    try {
      const [analyticsRes, pendingRes, drivesRes] = await Promise.all([
        api.get("/admin/analytics"),
        api.get("/admin/verifications"),
        api.get("/drives"),
      ]);
      setAnalytics(analyticsRes.data);
      setPending(Array.isArray(pendingRes.data) ? pendingRes.data : []);
      const driveList = Array.isArray(drivesRes.data)
        ? drivesRes.data
        : drivesRes.data?.drives || [];
      setDrives(driveList.slice(0, 6));
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleVerify = async (id, status) => {
    try {
      await api.patch(`/admin/verifications/${id}`, { status });
      setPending((prev) => prev.filter((u) => u._id !== id));
      fetchData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to update verification");
    }
  };

  const handleVerifyAll = async () => {
    try {
      const payload = roleFilter === "all" ? {} : { role: roleFilter };
      await api.patch("/admin/verifications/bulk-verify", payload);
      fetchData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Bulk verification failed");
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-600 dark:text-slate-300">
        Loading TPO Command Center...
      </div>
    );
  }

  const s = analytics?.summary || {};
  const verifiedPct = s.totalStudents
    ? Math.round((s.verifiedStudents / s.totalStudents) * 100)
    : 0;
  const placementPct = Math.min(Math.max(Number(s.placementPercentage ?? 0), 0), 100);

  const filteredPending =
    roleFilter === "all" ? pending : pending.filter((u) => u.role === roleFilter);

  const kpis = [
    { label: "Registered Students", value: s.totalStudents ?? 0, sub: `${verifiedPct}% Verified` },
    { label: "Active Companies", value: s.activeCompanies ?? 0 },
    { label: "Total Offers", value: s.totalOffers ?? 0 },
    { label: "Highest Package", value: `${s.highestPackage ?? 0} LPA` },
    { label: "Avg Package", value: `${s.avgPackage ?? 0} LPA` },
    { label: "Placement %", value: `${s.placementPercentage ?? 0}%` },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 py-7 space-y-6">
      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            TPO Placement Command Center &bull; 2026-27 Season
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Verify students &amp; recruiters, monitor live drives, and track placement progress.
          </p>
        </div>
        <Link
          to="/admin/analytics"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium transition"
        >
          Full Analytics <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {kpis.map((k) => (
          <div key={k.label} className="glass-card rounded-2xl p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">{k.label}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{k.value}</p>
            {k.sub && (
              <p className="text-[11px] font-medium text-teal-700 dark:text-teal-400 mt-0.5">
                {k.sub}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Live Placement Drives Status
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {drives.length} featured
              </span>
            </div>

            {drives.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                No placement drives posted yet.
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {drives.map((d) => (
                  <div
                    key={d._id}
                    className="rounded-xl p-3.5 bg-white/75 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <CompanyLogo name={d.companyName} src={d.companyLogo} size="sm" />
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          d.status === "Live"
                            ? "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300"
                            : d.status === "Upcoming"
                            ? "bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300"
                            : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {d.companyName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {d.role} &bull; {d.ctcLpa} LPA
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Verification Queue
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {filteredPending.length} pending accounts awaiting approval
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">
                  {["all", "student", "recruiter"].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setRoleFilter(tab)}
                      className={`px-2.5 py-1 rounded-lg capitalize font-medium cursor-pointer transition ${
                        roleFilter === tab
                          ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {filteredPending.length > 0 && (
                  <button
                    type="button"
                    onClick={handleVerifyAll}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer transition"
                  >
                    <CheckCheck className="w-3.5 h-3.5" /> Verify All
                  </button>
                )}
              </div>
            </div>

            {filteredPending.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                All caught up! No pending verifications.
              </div>
            ) : (
              <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70">
                {filteredPending.map((u) => (
                  <div
                    key={u._id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {u.role === "recruiter" ? (
                        <CompanyLogo name={u.recruiterProfile?.companyName || u.name} size="md" />
                      ) : (
                        <Avatar name={u.name} src={u.avatar} size="md" />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {u.name}
                          </p>
                          <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {u.role}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {u.role === "student"
                            ? `${u.studentProfile?.instituteId || "N/A"} • ${u.studentProfile?.degree || ""} ${u.studentProfile?.department || ""} • CGPA ${u.studentProfile?.cgpa ?? 0}`
                            : `${u.recruiterProfile?.companyName || "Company"} • ${u.recruiterProfile?.designation || "Recruiter"}`}
                          {" • "}
                          {u.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleVerify(u._id, "verified")}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVerify(u._id, "rejected")}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 text-xs font-medium cursor-pointer transition"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center shrink-0"
              style={{
                background: `conic-gradient(#0f766e ${placementPct * 3.6}deg, rgba(148,163,184,0.22) 0deg)`,
              }}
            >
              <div className="w-14 h-14 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {placementPct}%
                </span>
              </div>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Season Completion
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {s.totalOffers ?? 0} total offers across {s.activeCompanies ?? 0} recruiting partners.
              </p>
              <Link
                to="/admin/analytics"
                className="inline-block text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline mt-1.5"
              >
                Open insights &rarr;
              </Link>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Department Placement Progress
            </h2>

            {!analytics?.departmentProgress?.length ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No department data yet.
              </p>
            ) : (
              <div className="space-y-3">
                {analytics.departmentProgress.map((d) => (
                  <div key={d.department} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-700 dark:text-slate-200">{d.department}</span>
                      <span className="text-teal-700 dark:text-teal-400">
                        {d.percentage}% ({d.placed}/{d.total})
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-teal-700 dark:bg-teal-500 transition-all"
                        style={{ width: `${d.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Selections
            </h2>
            {!analytics?.recentSelections?.length ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Offers extended by recruiters will appear here.
              </p>
            ) : (
              <div className="space-y-2.5">
                {analytics.recentSelections.map((app) => (
                  <div
                    key={app._id}
                    className="p-3 rounded-xl bg-white/75 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={app.student?.name} src={app.student?.avatar} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {app.student?.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {app.drive?.companyName} &bull; {app.offerDetails?.packageLpa || app.drive?.ctcLpa} LPA
                        </p>
                      </div>
                    </div>
                    <CompanyLogo
                      name={app.drive?.companyName}
                      src={app.drive?.companyLogo}
                      size="xs"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default AdminDashboard;