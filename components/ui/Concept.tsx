// Small schematic scenes share a drawing grid for consistent optical sizing.
export function Concept({ index }: { index: number }) {
  return (
    <svg
      className="concept"
      viewBox="0 0 220 124"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g stroke="var(--accent)" opacity=".3">
        <path d="M23 104H197M38 16v95M182 16v95" strokeDasharray="3 6" />
      </g>
      {
        [
          <g key="site" transform="translate(53 25) skewY(-8)">
            <rect x="-7" y="8" width="118" height="78" rx="5" fill="var(--accent)" />
            <rect width="118" height="78" rx="5" fill="var(--paper)" />
            <path d="M0 16H118M10 8h4m5 0h4m5 0h4M12 35h41m-41 9h32m-32 16h15" />
            <path fill="var(--accent)" d="M68 28h38v39H68Z" />
          </g>,
          <g key="shop">
            <path d="M53 45l57-27 57 27-57 27z" fill="var(--paper)" />
            <path d="M53 45v40l57 25V72Z" fill="var(--accent)" />
            <path d="M167 45v40l-57 25V72Z" fill="var(--paper)" />
            <path d="M76 34l57 27v18l10-5V56L86 29Z" fill="var(--soft)" />
          </g>,
          <g key="phone" transform="rotate(14 110 62)">
            <rect x="69" y="17" width="58" height="97" rx="10" fill="var(--accent)" />
            <rect x="83" y="9" width="58" height="97" rx="10" fill="var(--paper)" />
            <path d="M103 17h18M90 68h40m-40 8h32m-32 8h26m-12 14h15" />
            <circle cx="112" cy="44" r="16" fill="var(--accent)" />
          </g>,
          <g key="saas">
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                transform={'translate(0 ' + -i * 20 + ')'}
                fill={i === 1 ? 'var(--accent)' : 'var(--paper)'}
                d="M47 86l63-29 63 29-63 28z"
              />
            ))}
          </g>,
          <g key="ai">
            {Array.from({ length: 6 }, (_, i) => (
              <g key={i} transform={'rotate(' + i * 60 + ' 110 62)'}>
                <path d="M110 62V18l38 22" />
                <circle cx="110" cy="18" r="8" fill="var(--paper)" />
              </g>
            ))}
            <path d="M110 39l20 12v22l-20 12-20-12V51z" fill="var(--accent)" />
          </g>,
          <g key="dashboard">
            {[32, 58, 44, 78].map((v, i) => (
              <g key={i} transform={'translate(' + (52 + i * 31) + ' ' + (101 - v) + ')'}>
                <rect width="19" height={v} fill={i === 3 ? 'var(--accent)' : 'var(--paper)'} />
                <path d={`M0 0l7-6h19l-7 6zm19 0 7-6v${v}l-7 6z`} fill="var(--accent)" />
              </g>
            ))}
          </g>,
        ][index]
      }
    </svg>
  )
}
