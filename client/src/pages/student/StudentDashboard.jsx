import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { Briefcase, CheckCircle2, Clock, Award, ArrowRight, AlertCircle } from "lucide-react";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [drives, setDrives] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/drives"), api.get("/applications/my")])
      .then(([drivesRes, appsRes]) => {
        setDrives(drivesRes.data);
        setApplications(appsRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-600 dark:text-slate-300">
        Loading Student Portal...
      </div>
    );
  }

  const profile = user?.studentProfile || {};
  const eligibleDrives = drives.filter(
    (d) =>
      (profile.cgpa ?? 0) >= (d.eligibility?.minCgpa ?? 0) &&
      (profile.backlogs ?? 0) <= (d.eligibility?.maxBacklogs ?? 99)
  );
  const interviews = applications.filter((a) =>
    ["Shortlisted", "Interview"].includes(a.status)
  ).length;
  const offers = applications.filter((a) => a.status === "Offered").length;

  const kpis = [
    { label: "Eligible Drives", value: eligibleDrives.length, icon: Briefcase, color: "bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300" },
    { label: "Applied", value: applications.length, icon: Clock, color: "bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300" },
    { label: "Shortlisted / Interviews", value: interviews, icon: CheckCircle2, color: "bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-300" },
    { label: "Offers Received", value: offers, icon: Award, color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300" },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 py-7 space-y-6">
      {!user?.isVerified && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>
            Your student profile is pending TPO verification. Applying to drives will unlock once verified.
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Welcome back, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {profile.instituteId} &bull; {profile.degree} {profile.department} &bull; CGPA {profile.cgpa ?? 0}
          </p>
        </div>
        <Link
          to="/student/drives"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition"
        >
          Explore Drives <ArrowRight className="w-4 h-4" />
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
                <p className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">{k.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{k.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recommended Drives</h2>
            <Link to="/student/drives" className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline">
              View all
            </Link>
          </div>

          {eligibleDrives.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No eligible drives available right now.
            </p>
          ) : (
            <div className="space-y-3">
              {eligibleDrives.slice(0, 4).map((d) => (
                <div
                  key={d._id}
                  className="p-4 rounded-xl bg-white/75 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {d.companyName} &mdash; {d.role}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {d.ctcLpa} LPA &bull; {d.location} &bull; Min CGPA {d.eligibility?.minCgpa ?? 0}
                    </p>
                  </div>
                  <Link
                    to="/student/drives"
                    className="px-3.5 py-1.5 rounded-full bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shrink-0 transition"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Applications</h2>
            <Link to="/student/tracker" className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline">
              Open tracker
            </Link>
          </div>

          {applications.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              You haven&apos;t applied to any drives yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {applications.slice(0, 5).map((app) => (
                <div
                  key={app._id}
                  className="p-3.5 rounded-xl bg-white/75 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {app.drive?.companyName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {app.drive?.role}
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 shrink-0">
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default StudentDashboard;