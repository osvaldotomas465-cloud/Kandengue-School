export default function Logo() {
  return (
    <div className="logo">
      <svg viewBox="0 0 512 512" width="36" height="36" aria-hidden="true">
        <rect width="512" height="512" rx="110" fill="#153F75" />
        <circle cx="256" cy="256" r="150" fill="#13A88A" />
        <path
          d="M190 170V342M300 170L200 262M220 252L310 342"
          stroke="#F3B544"
          strokeWidth="34"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      <span>
        KANDENGUE<strong> SCHOOL</strong>
      </span>
    </div>
  )
}
