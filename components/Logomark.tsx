/**
 * The brand mark redrawn in the record's own grammar: a hairline vial in
 * graphite, its lyophilised charge as the one filled mass, and the flip-off
 * seal as the single UV element — the same place the signal colour touches
 * the 3D specimen on the landing page.
 *
 * Ink is `currentColor` so it inverts with the theme; the seal reads from
 * `--signal`. No gradient, no halo, no third hue.
 */
export default function Logomark({
  className,
  title,
}: {
  className?: string
  title?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      role={title ? 'img' : 'presentation'}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      fill="none"
    >
      {/* flip-off seal — the only coloured element */}
      <rect x="9.7" y="2" width="4.6" height="2.3" rx="0.4" fill="var(--signal)" />
      {/* aluminium crimp */}
      <rect x="8.5" y="4.3" width="7" height="1.6" rx="0.35" fill="currentColor" />
      {/* lyophilised charge */}
      <path
        d="M6.6 16.3h10.8v2.6c0 1.2-1 2.1-2.2 2.1H8.8c-1.2 0-2.2-.9-2.2-2.1z"
        fill="currentColor"
        opacity="0.22"
      />
      {/* vessel: neck, shoulder, wall, heel */}
      <path
        d="M9.7 5.9v1.8c0 .85-.7 1.45-1.5 2.05-1 .75-1.6 1.6-1.6 2.85v6.35c0 1.2 1 2.1 2.2 2.1h6.4c1.2 0 2.2-.9 2.2-2.1V12.6c0-1.25-.6-2.1-1.6-2.85-.8-.6-1.5-1.2-1.5-2.05V5.9"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      {/* fill line */}
      <path d="M6.6 16.3h10.8" stroke="currentColor" strokeWidth="1.15" />
    </svg>
  )
}
