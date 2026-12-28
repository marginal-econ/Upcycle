import React from "react";

interface LogoProps {
  variant?: "dark" | "light" | "icon";
  className?: string;
  size?: number;
}

export function Logo({ variant = "dark", className = "", size = 32 }: LogoProps) {
  const isLight = variant === "light";

  const icon = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="36" height="36" rx="9" fill={isLight ? "#FFFFFF" : "#102A43"} />
      <path
        d="M10.5 10.5V19C10.5 23.1421 13.8579 26.5 18 26.5C22.1421 26.5 25.5 23.1421 25.5 19V15.5"
        stroke={isLight ? "#102A43" : "#DCEAF7"}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M22.2 10.5H25.5V13.8"
        stroke={isLight ? "#2864A8" : "#477EBA"}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.7 10.5V18.4C14.7 20.4435 16.3565 22.1 18.4 22.1C20.4435 22.1 22.1 20.4435 22.1 18.4"
        stroke={isLight ? "#2864A8" : "#477EBA"}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="10.5" r="1.7" fill={isLight ? "#102A43" : "#FFFFFF"} />
    </svg>
  );

  if (variant === "icon") {
    return <span className={`inline-flex items-center ${className}`}>{icon}</span>;
  }

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {icon}
      <span
        className={`text-[19px] font-bold tracking-[0.06em] ${
          isLight ? "text-white" : "text-heading dark:text-white"
        }`}
      >
        UPCYCLE
      </span>
    </span>
  );
}
