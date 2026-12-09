export function BrandLogo({ className = "w-9 h-9" }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#DC2626" />
      <path
        d="M11 22C11 26.9706 15.0294 31 20 31C24.9706 31 29 26.9706 29 22H11Z"
        fill="#FFFFFF"
      />
      <path
        d="M15 17C15 14.5 17 13.5 17 11M20 17C20 14 22.5 13 22.5 10M25 17C25 14.5 27 13.5 27 11"
        stroke="#FDBA74"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M9 22H31"
        stroke="#FCA5A5"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}