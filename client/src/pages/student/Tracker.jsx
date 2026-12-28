import { useEffect, useState } from "react";
import api from "../../api/axios";
import {
  Calendar,
  Video,
  Star,
  MessageSquare,
  Award,
  ExternalLink,
  FileText,
  CheckCircle2,
  XCircle,
} from "lucide-react";

const STAGES = [
  "Applied",
  "Resume Screened",
  "Online Assessment",
  "Tech Round 1",
  "Tech Round 2",
  "HR Round",
  "Offered",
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

const formatDateTime = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
};

const Tracker = () => {
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/applications/my")
      .then((res) => setApplications(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        console.error(err);
        setError(err.response?.data?.message || "Failed to load your applications");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-600 dark:text-slate-300">
        Loading Application Tracker...
      </div>
    );
  }

  const totalCount = applications.length;
  const activeCount = applications.filter(
    (a) => !["Offered", "Rejected"].includes(a.stage)
  ).length;
  const interviewsCount = applications.filter(
    (a) => Boolean(a.interviewDate) && a.stage !== "Rejected"
  ).length;
  const offersCount = applications.filter((a) => a.stage === "Offered").length;

  const summary = [
    { label: "Total Applied", value: totalCount },
    { label: "In Progress", value: activeCount },
    { label: "Interviews Scheduled", value: interviewsCount },
    { label: "Offers Received", value: offersCount },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 py-7 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Application Tracker
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Live round-by-round progress, interview links, and recruiter feedback across your drives.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {summary.map((item) => (
          <div key={item.label} className="glass-card rounded-2xl p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {applications.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center text-slate-500 dark:text-slate-400">
          No applications yet. Apply to a drive to start tracking.
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const stage = app.stage || "Applied";
            const isRejected = stage === "Rejected";
            const isOffered = stage === "Offered";
            const currentIdx = STAGES.indexOf(stage);
            const packageLpa = app.offerDetails?.packageLpa || app.drive?.ctcLpa || 0;
            const safeInterviewLink = getSafeUrl(app.interviewLink);
            const safeOfferLetterUrl = getSafeUrl(app.offerDetails?.offerLetterUrl);
            const safeResumeUrl = getSafeUrl(app.resumeUrl);
            const interviewFormatted = formatDateTime(app.interviewDate);

            const hasEvaluation = Boolean(
              app.oaScore > 0 ||
                interviewFormatted ||
                safeInterviewLink ||
                app.rating > 0 ||
                app.feedback
            );

            return (
              <div key={app._id} className="glass-card rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {app.drive?.companyName || "Company"} &mdash;{" "}
                      {app.drive?.role || "Role"}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {packageLpa} LPA
                      {app.drive?.location ? ` • ${app.drive.location}` : ""} &bull; Applied on{" "}
                      {new Date(app.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${
                      isRejected
                        ? "bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400"
                        : isOffered
                        ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                        : "bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300"
                    }`}
                  >
                    {stage}
                  </span>
                </div>

                {isRejected ? (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200/70 dark:border-rose-900/60 text-xs font-medium text-rose-700 dark:text-rose-300">
                    <XCircle className="w-4 h-4 shrink-0" />
                    This application did not move forward to the next round.
                  </div>
                ) : (
                  <div className="overflow-x-auto pb-1">
                    <div className="grid grid-cols-7 gap-2 min-w-[600px]">
                      {STAGES.map((st, idx) => {
                        const done = idx <= currentIdx;
                        const active = idx === currentIdx;
                        return (
                          <div key={st} className="space-y-1.5">
                            <div
                              className={`h-2 rounded-full transition ${
                                done
                                  ? isOffered
                                    ? "bg-emerald-600 dark:bg-emerald-400"
                                    : "bg-teal-700 dark:bg-teal-400"
                                  : "bg-slate-200 dark:bg-slate-700"
                              }`}
                            />
                            <p
                              className={`text-[11px] leading-tight ${
                                active
                                  ? "font-bold text-slate-900 dark:text-white"
                                  : done
                                  ? "font-medium text-teal-700 dark:text-teal-300"
                                  : "text-slate-400 dark:text-slate-500"
                              }`}
                            >
                              {st}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {hasEvaluation && (
                  <div className="rounded-2xl bg-white/70 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-4 space-y-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      {app.oaScore > 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 font-semibold">
                          OA Score: {app.oaScore}
                        </span>
                      )}

                      {interviewFormatted && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 font-semibold">
                          <Calendar className="w-3.5 h-3.5" />
                          {interviewFormatted}
                        </span>
                      )}

                      {app.rating > 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 font-semibold">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {app.rating} / 5
                        </span>
                      )}

                      {safeInterviewLink && (
                        <a
                          href={safeInterviewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-700 hover:bg-teal-800 text-white font-semibold transition"
                        >
                          <Video className="w-3.5 h-3.5" />
                          Join Interview
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    {app.feedback && (
                      <div className="flex items-start gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 text-xs text-slate-700 dark:text-slate-200">
                        <MessageSquare className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                        <p className="leading-relaxed">{app.feedback}</p>
                      </div>
                    )}
                  </div>
                )}

                {isOffered && (
                  <div className="rounded-2xl bg-emerald-50/75 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-800/70 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <Award className="w-5 h-5 text-emerald-700 dark:text-emerald-300 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                          Offer Extended &bull; {packageLpa} LPA
                        </p>
                        {app.offerDetails?.breakdown && (
                          <p className="text-xs text-emerald-800/85 dark:text-emerald-300/85">
                            {app.offerDetails.breakdown}
                          </p>
                        )}
                        {app.offerDetails?.acceptanceDeadline && (
                          <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80">
                            Respond by{" "}
                            {new Date(
                              app.offerDetails.acceptanceDeadline
                            ).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {safeOfferLetterUrl && (
                        <a
                          href={safeOfferLetterUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:border-emerald-500 transition"
                        >
                          Offer Letter <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold ${
                          app.offerDetails?.isAccepted
                            ? "bg-emerald-600 text-white"
                            : "bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300"
                        }`}
                      >
                        {app.offerDetails?.isAccepted ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Accepted
                          </>
                        ) : (
                          "Pending Acceptance"
                        )}
                      </span>
                    </div>
                  </div>
                )}

                {safeResumeUrl && (
                  <div className="flex justify-end">
                    <a
                      href={safeResumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-400"
                    >
                      <FileText className="w-3.5 h-3.5" /> Submitted Resume
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default Tracker;