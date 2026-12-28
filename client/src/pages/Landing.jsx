import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import CompanyLogo from "../components/CompanyLogo";
import { useAuth } from "../context/AuthContext";
import {
  ArrowRight,
  Users,
  Briefcase,
  Building2,
  TrendingUp,
  Clock,
  Eye,
  EyeOff,
  Compass,
  Handshake,
  GraduationCap,
} from "lucide-react";

const Landing = () => {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState("login");
  const [roleTab, setRoleTab] = useState("student");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [instituteId, setInstituteId] = useState("");
  const [degree, setDegree] = useState("MCA");
  const [department, setDepartment] = useState("CS");
  const [cgpa, setCgpa] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [designation, setDesignation] = useState("");

  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    if (!target) return;
    window.history.replaceState(null, "", `#${id}`);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSectionClick = (e, id) => {
    e.preventDefault();
    scrollToSection(id);
  };

  useEffect(() => {
    if (user) {
      if (user.role === "admin") navigate("/admin");
      else if (user.role === "recruiter") navigate("/recruiter");
      else navigate("/student");
    }
  }, [user, navigate]);

  useEffect(() => {
    const syncHashScroll = () => {
      const id = window.location.hash.replace("#", "");
      if (!id) return;
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    const timer = setTimeout(syncHashScroll, 0);
    window.addEventListener("hashchange", syncHashScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("hashchange", syncHashScroll);
    };
  }, [location.hash]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (mode === "login") {
        await login(identifier, password);
      } else {
        const payload = {
          name,
          email,
          password,
          role: roleTab,
          ...(roleTab === "student" && {
            studentProfile: {
              instituteId: instituteId.toUpperCase(),
              degree,
              department,
              cgpa: Number(cgpa) || 0,
              backlogs: 0,
            },
          }),
          ...(roleTab === "recruiter" && {
            recruiterProfile: { companyName, designation },
          }),
        };
        await register(payload);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  const stats = [
    {
      label: "Verified Students",
      value: "3,240+",
      badge: "+18% ↑",
      icon: Users,
      cardBg: "bg-teal-50/80 border-teal-100/90 dark:bg-teal-950/40 dark:border-teal-800/40",
      iconBg: "bg-teal-700 text-white",
    },
    {
      label: "Active Drives",
      value: "28",
      badge: "+4 ↑",
      icon: Briefcase,
      cardBg: "bg-rose-50/80 border-rose-100/90 dark:bg-rose-950/35 dark:border-rose-800/40",
      iconBg: "bg-rose-400 text-white",
    },
    {
      label: "Visiting Companies",
      value: "140+",
      badge: "+22 ↑",
      icon: Building2,
      cardBg: "bg-cyan-50/80 border-cyan-100/90 dark:bg-cyan-950/35 dark:border-cyan-800/40",
      iconBg: "bg-teal-500 text-white",
    },
    {
      label: "Offer Conversion",
      value: "94.2%",
      badge: "Record High ↑",
      icon: TrendingUp,
      cardBg: "bg-amber-50/80 border-amber-100/90 dark:bg-amber-950/35 dark:border-amber-800/40",
      iconBg: "bg-amber-400 text-white",
    },
  ];

  const features = [
    {
      title: "Browse open roles",
      subtitle: "Compare packages, deadlines & eligibility",
      tag: "1,200+ roles available",
      icon: Compass,
      iconColor: "text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60",
    },
    {
      title: "Meet recruiting partners",
      subtitle: "Top tech, finance & consulting companies",
      tag: "Top 500+ partners",
      icon: Handshake,
      iconColor: "text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60",
    },
    {
      title: "Get placement-ready",
      subtitle: "Live mock tests, verification & interview prep",
      tag: "Prep guides & tests",
      icon: GraduationCap,
      iconColor: "text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60",
    },
  ];

  const featuredDrives = [
    { company: "Atlassian", role: "SDE", ctc: "28 LPA", sector: "IT/Software", cgpa: "7.5+" },
    { company: "Goldman Sachs", role: "Engineering Analyst", ctc: "24 LPA", sector: "FinTech", cgpa: "8.0+" },
    { company: "Razorpay", role: "Full-Stack Developer", ctc: "18.5 LPA", sector: "IT/Software", cgpa: "7.0+" },
    { company: "Deloitte", role: "Tech Consultant", ctc: "10.5 LPA", sector: "Consulting", cgpa: "6.5+" },
  ];

  const partnerCompanies = [
    "Atlassian",
    "Google",
    "Microsoft",
    "Amazon",
    "Goldman Sachs",
    "Razorpay",
    "Deloitte",
    "McKinsey",
    "Qualcomm",
    "Siemens",
    "Flipkart",
    "NVIDIA",
  ];

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-teal-600";

  return (
    <main className="max-w-7xl mx-auto px-4 pt-7 pb-28 space-y-7">
      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl overflow-hidden relative min-h-[430px] flex flex-col justify-end p-8 text-white shadow-xl">
          <img
            src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80"
            alt="Campus students"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/55 to-slate-900/20" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-4 max-w-lg">
              <span className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Live: 14 New Drives This Week
              </span>
              <h1 className="text-4xl sm:text-[42px] font-bold leading-[1.12] tracking-tight">
                Where <span className="text-[#f08c72]">campus talent</span>
                <br />
                meets recruiters.
              </h1>
              <p className="text-slate-200 text-sm max-w-md">
                Connect with classmates, check your eligibility for campus drives, and track every interview round in one place.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#drives"
                  onClick={(e) => handleSectionClick(e, "drives")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#ec7b65] hover:bg-[#e06a54] text-white font-medium text-sm transition shadow-sm"
                >
                  Explore drives <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#how-it-works"
                  onClick={(e) => handleSectionClick(e, "how-it-works")}
                  className="px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-medium text-sm border border-white/25 transition"
                >
                  See how it works
                </a>
              </div>
            </div>

            <div className="hidden sm:flex flex-col gap-2.5 shrink-0">
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25">
                <Users className="w-4 h-4 text-[#f08c72]" />
                <div>
                  <p className="text-xs font-bold leading-none">120+</p>
                  <p className="text-[11px] text-slate-200">Top Recruiters</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25">
                <Clock className="w-4 h-4 text-emerald-300" />
                <div>
                  <p className="text-xs font-bold leading-none">Active Drives</p>
                  <p className="text-[11px] text-emerald-300">Live</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          id="auth-card"
          className="lg:col-span-5 glass-shell rounded-3xl p-7 flex flex-col justify-center scroll-mt-28"
        >
          <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-100/80 dark:bg-slate-800/80 mb-5">
            {[
              { key: "student", label: "Student" },
              { key: "recruiter", label: "Recruiter" },
              { key: "admin", label: "TPO Admin" },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setRoleTab(t.key)}
                className={`py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  roleTab === t.key
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {mode === "login" ? "Sign in" : "Register"}
            </h2>
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              For students, recruiters &amp; TPOs
            </span>
          </div>

          {error && (
            <div className="mb-3 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "login" ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Institute ID or email
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="25MCA044 or email@campus.edu"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`${inputClass} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs pt-0.5">
                  <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    className="text-slate-500 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-400 font-medium cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className={inputClass}
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    className={inputClass}
                  />
                </div>

                {roleTab === "student" && (
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={instituteId}
                      onChange={(e) => setInstituteId(e.target.value)}
                      placeholder="Institute ID (25MCA044)"
                      className={inputClass}
                    />
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={cgpa}
                      onChange={(e) => setCgpa(e.target.value)}
                      placeholder="CGPA (e.g. 8.45)"
                      className={inputClass}
                    />
                    <select
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      className={inputClass}
                    >
                      <option value="MCA">MCA</option>
                      <option value="B.Tech">B.Tech</option>
                      <option value="M.Tech">M.Tech</option>
                      <option value="MBA">MBA</option>
                      <option value="M.Sc">M.Sc</option>
                    </select>
                    <input
                      type="text"
                      required
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Dept (CS, ECE...)"
                      className={inputClass}
                    />
                  </div>
                )}

                {roleTab === "recruiter" && (
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Company Name"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      required
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      placeholder="Designation"
                      className={inputClass}
                    />
                  </div>
                )}

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create Password"
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-full bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              {submitting ? "Please wait..." : mode === "login" ? "Sign in" : "Create Account"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-4">
            {mode === "login" ? "Don't have an account?" : "Already registered?"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
              className="text-teal-700 dark:text-teal-400 font-semibold hover:underline cursor-pointer"
            >
              {mode === "login" ? "Contact TPO / Register" : "Sign in"}
            </button>
          </p>
        </div>
      </div>

      <section id="analytics" className="space-y-4 scroll-mt-28">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Placement at a glance
          </h3>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 font-medium">
            2026-27
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className={`rounded-2xl p-4 border backdrop-blur-md flex items-center justify-between shadow-sm ${s.cardBg}`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${s.iconBg}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">{s.value}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{s.label}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">{s.badge}</span>
              </div>
            );
          })}
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="glass-card rounded-2xl p-4 flex items-center gap-3.5 hover:shadow-md transition"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${f.iconColor}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{f.title}</h4>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                      {f.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{f.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section id="drives" className="space-y-4 scroll-mt-28">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Featured Campus Drives
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sign in as a verified student to check eligibility and apply in one click.
            </p>
          </div>
          <a
            href="#auth-card"
            onClick={(e) => handleSectionClick(e, "auth-card")}
            className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
          >
            Sign in to apply &rarr;
          </a>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredDrives.map((d) => (
            <div key={d.company} className="glass-card rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300">
                  {d.sector}
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">{d.ctc}</span>
              </div>
              <div className="flex items-center gap-2.5 min-w-0">
                <CompanyLogo name={d.company} size="sm" />
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {d.company}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{d.role}</p>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between text-[11px]">
                <span className="text-slate-500 dark:text-slate-400">Min CGPA: {d.cgpa}</span>
                <a
                  href="#auth-card"
                  onClick={(e) => handleSectionClick(e, "auth-card")}
                  className="font-semibold text-teal-700 dark:text-teal-400"
                >
                  Apply
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="companies" className="space-y-4 scroll-mt-28">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Top Recruiting Partners
        </h3>
        <div className="glass-card rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {partnerCompanies.map((name) => (
            <div
              key={name}
              className="py-3 px-3 rounded-xl bg-white/75 dark:bg-slate-800/75 border border-slate-200/70 dark:border-slate-700/70 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2"
            >
              <CompanyLogo name={name} size="sm" />
              <span className="truncate">{name}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="space-y-4 scroll-mt-28">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          How CampusLink Works
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            {
              step: "01",
              title: "Register & Get Verified",
              desc: "Students and recruiters register with institute or company details and get approved by the TPO Admin.",
            },
            {
              step: "02",
              title: "Auto-Matched Drives",
              desc: "Recruiters publish drives with CGPA and branch rules. Eligible students apply in one click.",
            },
            {
              step: "03",
              title: "Track Rounds to Offer",
              desc: "Follow every stage from Shortlisted to Offered in real time while TPO monitors live season analytics.",
            },
          ].map((item) => (
            <div key={item.step} className="glass-card rounded-2xl p-5 space-y-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-teal-700 text-white">
                Step {item.step}
              </span>
              <h4 className="text-base font-bold text-slate-900 dark:text-white pt-1">{item.title}</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default Landing;