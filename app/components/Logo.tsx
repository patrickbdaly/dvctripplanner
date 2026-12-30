/** The castle. Its colours are the brand colours in styles.css */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M20.5 46V29h9v17ZM32 46V21h10v25Z" className="fill-soft" />
      <path d="M7.5 62V36h11v8h2.5v-3h4v3h4v-3h4v3h4v-3h4v3h4.5v-6h11v24Z" className="fill-brand" />
      <path
        d="M5.5 36Q11.60 29.70 13.0 15Q14.40 29.70 20.5 36ZM43.5 38Q49.60 32.30 51.0 19Q52.40 32.30 58.5 38ZM18.8 29Q23.60 23.90 25.0 12Q26.40 23.90 31.2 29ZM30 21Q35.60 15.90 37.0 4Q38.40 15.90 44 21Z"
        className="fill-roof stroke-roof"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="37" cy="29" r="2" className="fill-accent" />
      <path d="M26 62v-6a6.5 6.5 0 0 1 13 0v6Z" className="fill-accent" />
    </svg>
  );
}
