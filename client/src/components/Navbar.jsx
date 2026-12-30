import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Search, LogOut, Link2, Globe, Sun, Moon, Menu, X } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;
    setMenuOpen(false);
    if (user?.role === "student") {
      navigate(`/student/drives?q=${encodeURIComponent(q)}`);
    } else if (!user) {
      const el = document.getElementById("drives");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const publicLinks = [
    { label: "Home", path: "/" },
    { label: "Drives", path: "#drives" },
    { label: "Companies", path: "#companies" },
    { label: "How it works", path: "#how-it-works" },
    { label: "Analytics", path: "#analytics" },
  ];

  const navLinks = {
    student: [
      { label: "Dashboard", path: "/student" },
      { label: "Drives", path: "/student/drives" },
      { label: "Tracker", path: "/student/tracker" },
      { label: "Campus feed", path: "/student/feed" },
      { label: "Offers", path: "/student/offers" },
      { label: "Profile", path: "/student/profile" },
    ],
    recruiter: [
      { label: "Workspace", path: "/recruiter" },
      { label: "Post Drive", path: "/recruiter/post-drive" },
    ],
    admin: [
      { label: "Command Center", path: "/admin" },
      { label: "Analytics", path: "/admin/analytics" },
    ],
  };

  const links = user ? navLinks[user.role] || [] : publicLinks;

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-4 pt-3 sm:pt-4">
      <div className="max-w-7xl mx-auto glass-shell rounded-2xl px-3.5 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-6 min-w-0">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-base sm:text-lg shrink-0 whitespace-nowrap"
          >
            <span className="w-8 h-8 shrink-0 rounded-xl bg-teal-700 text-white flex items-center justify-center">
              <Link2 className="w-4 h-4" />
            </span>
            <span>CampusLink</span>
          </Link>

          {user && (
            <span className="hidden sm:inline-flex whitespace-nowrap text-xs font-medium px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-100 dark:border-teal-800 capitalize">
              {user.role === "admin" ? "TPO Admin Portal" : `${user.role} Portal`}
            </span>
          )}

          <nav className="hidden md:flex items-center gap-1">
            {links.map((item) => {
              const isHash = item.path.startsWith("#");
              const active = !isHash && location.pathname === item.path;
              const baseClass = `px-3 py-1.5 rounded-xl text-sm transition ${
                active
                  ? "font-semibold text-slate-900 dark:text-white"
                  : "font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800/60"
              }`;

              return isHash ? (
                <a key={item.label} href={item.path} className={baseClass}>
                  {item.label}
                </a>
              ) : (
                <Link key={item.path} to={item.path} className={baseClass}>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <form
            onSubmit={handleSearch}
            className="hidden lg:flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-full px-3.5 py-1.5 text-sm text-slate-500 dark:text-slate-400"
          >
            <Search className="w-4 h-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search drives, companies, roles..."
              className="bg-transparent outline-none w-52 text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
            />
          </form>

          <button
            type="button"
            className="hidden sm:flex p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800/70 transition cursor-pointer"
            title="Campus Network"
          >
            <Globe className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-full bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-amber-300 hover:scale-105 transition cursor-pointer"
            title={darkMode ? "Switch to Light Mode" : "Switch to Night Mode"}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <>
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-slate-800 dark:text-white leading-tight">{user.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {user.isVerified ? "Verified" : "Pending Verification"}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 transition cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <a
              href="#auth-card"
              className="px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium whitespace-nowrap transition"
            >
              Sign in
            </a>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="md:hidden p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition cursor-pointer"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden max-w-7xl mx-auto mt-2 glass-shell rounded-2xl p-4 space-y-3 max-h-[calc(100vh-5.5rem)] overflow-y-auto">
          {user && (
            <div className="sm:hidden flex items-center justify-between gap-3 pb-3 border-b border-slate-200/70 dark:border-slate-700/70">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{user.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {user.isVerified ? "Verified" : "Pending Verification"}
                </p>
              </div>
              <span className="shrink-0 text-xs font-medium px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-100 dark:border-teal-800 capitalize">
                {user.role === "admin" ? "TPO Admin Portal" : `${user.role} Portal`}
              </span>
            </div>
          )}

          <form
            onSubmit={handleSearch}
            className="flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-500 dark:text-slate-400"
          >
            <Search className="w-4 h-4 shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search drives, companies, roles..."
              className="bg-transparent outline-none w-full text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
            />
          </form>

          <nav className="flex flex-col gap-1">
            {links.map((item) => {
              const isHash = item.path.startsWith("#");
              const active = !isHash && location.pathname === item.path;
              const mobileClass = `px-3 py-2.5 rounded-xl text-sm transition ${
                active
                  ? "font-semibold text-slate-900 dark:text-white bg-white/70 dark:bg-slate-800/70"
                  : "font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800/60"
              }`;

              return isHash ? (
                <a
                  key={item.label}
                  href={item.path}
                  onClick={() => setMenuOpen(false)}
                  className={mobileClass}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMenuOpen(false)}
                  className={mobileClass}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;