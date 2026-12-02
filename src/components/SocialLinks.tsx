// Brand icons from Tabler Icons (MIT), inlined so the footer needs no extra requests.
const LINKS = [
  {
    label: 'GitHub',
    href: 'https://github.com/grenmester',
    paths: [
      'M9 19c-4.3 1.4 -4.3 -2.5 -6 -3m12 5v-3.5c0 -1 .1 -1.4 -.5 -2c2.8 -.3 5.5 -1.4 5.5 -6a4.6 4.6 0 0 0 -1.3 -3.2a4.2 4.2 0 0 0 -.1 -3.2s-1.1 -.3 -3.5 1.3a12.3 12.3 0 0 0 -6.2 0c-2.4 -1.6 -3.5 -1.3 -3.5 -1.3a4.2 4.2 0 0 0 -.1 3.2a4.6 4.6 0 0 0 -1.3 3.2c0 4.6 2.7 5.7 5.5 6c-.6 .6 -.6 1.2 -.5 2v3.5',
    ],
  },
  {
    label: 'X (Twitter)',
    href: 'https://x.com/grenmester',
    paths: ['M4 4l11.733 16h4.267l-11.733 -16l-4.267 0', 'M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772'],
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/grenmester',
    paths: [
      'M8 11v5',
      'M8 8v.01',
      'M12 16v-5',
      'M16 16v-3a2 2 0 1 0 -4 0',
      'M3 7a4 4 0 0 1 4 -4h10a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4l0 -10',
    ],
  },
]

export default function SocialLinks() {
  return (
    <span className="social-links">
      {LINKS.map(({ label, href, paths }) => (
        <a key={label} href={href} aria-label={label} title={label}>
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {paths.map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
        </a>
      ))}
    </span>
  )
}
