import { useState } from "react";

const DOMAIN_MAP = {
  Atlassian: "atlassian.com",
  Google: "google.com",
  Microsoft: "microsoft.com",
  Amazon: "amazon.com",
  "Goldman Sachs": "goldmansachs.com",
  Razorpay: "razorpay.com",
  Deloitte: "deloitte.com",
  McKinsey: "mckinsey.com",
  Qualcomm: "qualcomm.com",
  Siemens: "siemens.com",
  Flipkart: "flipkart.com",
  NVIDIA: "nvidia.com",
  Adobe: "adobe.com",
};

const BG_MAP = [
  "bg-teal-700",
  "bg-indigo-600",
  "bg-sky-600",
  "bg-emerald-600",
  "bg-amber-600",
  "bg-rose-600",
];

const CompanyLogo = ({ name = "Company", src = "", size = "md", className = "" }) => {
  const [failed, setFailed] = useState(false);

  const sizes = {
    xs: "w-6 h-6 text-[10px] rounded-md",
    sm: "w-8 h-8 text-xs rounded-lg",
    md: "w-10 h-10 text-xs rounded-xl",
    lg: "w-12 h-12 text-sm rounded-2xl",
  };

  const domain = DOMAIN_MAP[name];
  const resolvedSrc =
    src || (domain ? `https://www.google.com/s2/favicons?sz=128&domain=${domain}` : "");

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const colorIdx = name.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % BG_MAP.length;

  if (!resolvedSrc || failed) {
    return (
      <span
        className={`${sizes[size] || sizes.md} ${BG_MAP[colorIdx]} text-white font-bold inline-flex items-center justify-center shrink-0 ${className}`}
      >
        {initials || "C"}
      </span>
    );
  }

  return (
    <span
      className={`${sizes[size] || sizes.md} bg-white border border-slate-200/80 dark:border-slate-700 inline-flex items-center justify-center overflow-hidden p-1 shrink-0 shadow-xs ${className}`}
    >
      <img
        src={resolvedSrc}
        alt={`${name} logo`}
        onError={() => setFailed(true)}
        className="w-full h-full object-contain"
        loading="lazy"
      />
    </span>
  );
};

export default CompanyLogo;