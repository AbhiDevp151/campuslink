import { useState } from "react";

const BG_MAP = [
  "bg-teal-700",
  "bg-cyan-700",
  "bg-indigo-600",
  "bg-emerald-700",
  "bg-amber-600",
  "bg-rose-600",
];

const Avatar = ({ name = "User", src = "", size = "md", className = "" }) => {
  const [failed, setFailed] = useState(false);

  const sizes = {
    xs: "w-6 h-6 text-[10px]",
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-14 h-14 text-lg",
    xl: "w-16 h-16 text-xl",
  };

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const colorIdx = name.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % BG_MAP.length;

  if (!src || failed) {
    return (
      <span
        className={`${sizes[size] || sizes.md} ${BG_MAP[colorIdx]} text-white font-bold rounded-full inline-flex items-center justify-center shrink-0 ring-2 ring-white dark:ring-slate-800 ${className}`}
      >
        {initials || "U"}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className={`${sizes[size] || sizes.md} rounded-full object-cover shrink-0 ring-2 ring-white dark:ring-slate-800 shadow-xs ${className}`}
      loading="lazy"
    />
  );
};

export default Avatar;