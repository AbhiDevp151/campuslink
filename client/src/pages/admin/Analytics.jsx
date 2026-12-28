import { useEffect, useState } from "react";
import api from "../../api/axios";
import CompanyLogo from "../../components/CompanyLogo";
import { Award, TrendingUp, Briefcase, Users } from "lucide-react";

const SECTOR_COLORS = ["#0f766e", "#0ea5e9", "#f59e0b", "#ec4899", "#6366f1"];

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/analytics")
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-600 dark:text-slate-300">
        Loading Season Insights...
      </div>
    );
  }

  const s = data?.summary || {};
  const sectors = Object.entries(data?.sectorCounts || {});
  const totalSectorOffers = sectors.reduce((acc, [, v]) => acc + v, 0) || 1;
  const ctcBuckets = Object.entries(data?.ctcDistribution || {});
  const maxBucket = Math.max(...ctcBuckets.map(([, v]) => v), 1);
  const maxRecruiterOffers = Math.max(
    ...(data?.topRecruiters || []).map((r) => r.offers),
    1
  );
  const placementPct = Math.min(Math.max(Number(s.placementPercentage ?? 0), 0), 100);

  let cumulativeDeg = 0;
  const donutStops = sectors.map(([, count], idx) => {
    const deg = (count / totalSectorOffers) * 360;
    const start = cumulativeDeg;
    cumulativeDeg += deg;
    return `${SECTOR_COLORS[idx % SECTOR_COLORS.length]} ${start}deg ${cumulativeDeg}deg`;
  });

  const kpis = [
    { label: "Total Offers", value: s.totalOffers ?? 0, icon: Award, tint: "bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300" },
    { label: "Highest CTC", value: `${s.highestPackage ?? 0} LPA`, icon: TrendingUp, tint: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300" },
    { label: "Average CTC", value: `${s.avgPackage ?? 0} LPA`, icon: Briefcase, tint: "bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300" },
    { label: "Median CTC", value: `${s.medianPackage ?? 0} LPA`, icon: TrendingUp, tint: "bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-300" },
    { label: "Verified Pool", value: `${s.verifiedStudents ?? 0}/${s.totalStudents ?? 0}`, icon: Users, tint: "bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-300" },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 py-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Placement Analytics &amp; Season Insights &bull; 2026-27 Batch
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time breakdown of offers, packages, sectors, departments, and recruiting partners.
          </p>
        </div>
        <div className="glass-card rounded-2xl px-4 py-2.5 flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
            style={{
              background: `conic-gradient(#0f766e ${placementPct * 3.6}deg, rgba(148,163,184,0.25) 0deg)`,
            }}
          >
            <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center text-[10px] font-bold text-slate-900 dark:text-white">
              {placementPct}%
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">Placement Rate</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {s.activeCompanies ?? 0} Active Partners
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="glass-card rounded-2xl p-4 space-y-2">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.tint}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{card.label}</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Sector-wise Hiring Breakdown
          </h2>
          {sectors.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">No offers recorded yet.</p>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div
                className="w-36 h-36 rounded-full flex items-center justify-center shrink-0 shadow-inner"
                style={{
                  background: `conic-gradient(${donutStops.join(", ")})`,
                }}
              >
                <div className="w-20 h-20 rounded-full bg-white dark:bg-slate-900 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold text-slate-900 dark:text-white">
                    {s.totalOffers ?? 0}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">Offers</span>
                </div>
              </div>

              <div className="flex-1 w-full space-y-2.5">
                {sectors.map(([sector, count], idx) => {
                  const pct = Math.round((count / totalSectorOffers) * 100);
                  return (
                    <div key={sector} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: SECTOR_COLORS[idx % SECTOR_COLORS.length] }}
                          />
                          {sector}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {count} ({pct}%)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              CTC Package Distribution
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Offers by Bracket</span>
          </div>
          <div className="grid grid-cols-4 gap-4 items-end h-52 pt-6 px-2">
            {ctcBuckets.map(([label, count], idx) => {
              const barColors = [
                "from-slate-500 to-slate-400",
                "from-sky-600 to-cyan-400",
                "from-teal-700 to-emerald-400",
                "from-amber-500 to-orange-400",
              ];
              return (
                <div key={label} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
                    {count} offers
                  </span>
                  <div
                    className={`w-full max-w-[68px] rounded-t-2xl bg-gradient-to-t ${
                      barColors[idx % barColors.length]
                    } shadow-sm transition-all`}
                    style={{ height: `${Math.max((count / maxBucket) * 100, 10)}%` }}
                  />
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300 text-center">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-card rounded-2xl p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Top Recruiting Partners by Offers
          </h2>
          {!data?.topRecruiters?.length ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">No offers recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70">
              {data.topRecruiters.map((r) => (
                <div key={r.company} className="py-3 flex items-center gap-4">
                  <CompanyLogo name={r.company} size="md" />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {r.company}
                      </span>
                      <span className="text-xs font-bold text-teal-700 dark:text-teal-400 shrink-0">
                        {r.offers} {r.offers === 1 ? "offer" : "offers"}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-teal-700 to-emerald-400"
                        style={{ width: `${(r.offers / maxRecruiterOffers) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Department Conversion Rates
          </h2>
          {!data?.departmentProgress?.length ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">No department data yet.</p>
          ) : (
            <div className="space-y-3.5">
              {data.departmentProgress.map((d) => (
                <div key={d.department} className="p-3 rounded-xl bg-white/70 dark:bg-slate-800/70 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-900 dark:text-white">{d.department}</span>
                    <span className="text-teal-700 dark:text-teal-400">
                      {d.placed}/{d.total} placed ({d.percentage}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200/80 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-teal-700 dark:bg-teal-400"
                      style={{ width: `${d.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default Analytics;