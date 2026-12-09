// Simple diagrams for the guides. Plain SVG so they stay sharp and tiny.

export function Figure({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <figure className="my-6 rounded-xl border bg-muted p-4">
      <div className="flex justify-center">{children}</div>
      <figcaption className="mt-3 text-center text-sm text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}

export function QualitySearchDiagram() {
  const steps = [
    { q: 95, kb: 182, ok: false },
    { q: 10, kb: 21, ok: true },
    { q: 52, kb: 61, ok: false },
    { q: 31, kb: 44, ok: true },
    { q: 41, kb: 49, ok: true },
  ];
  return (
    <svg
      viewBox="0 0 520 230"
      className="w-full max-w-lg"
      role="img"
      aria-label="Each attempt tries a quality between the last too-big and last small-enough result"
    >
      <line x1="40" y1="190" x2="500" y2="190" stroke="#94a3b8" />
      <line x1="40" y1="20" x2="40" y2="190" stroke="#94a3b8" />
      <line x1="40" y1="118" x2="500" y2="118" stroke="#b91c1c" strokeDasharray="5 4" />
      <text x="496" y="111" textAnchor="end" fontSize="12" fill="#b91c1c">
        50 KB limit
      </text>
      {steps.map((s, i) => {
        const h = Math.min(165, s.kb * 0.9);
        const x = 70 + i * 88;
        return (
          <g key={i}>
            <rect x={x} y={190 - h} width="46" height={h} rx="4" fill={s.ok ? "#16a34a" : "#93c5fd"} />
            <text x={x + 23} y={184 - h} textAnchor="middle" fontSize="12" fill="#0f172a">
              {s.kb} KB
            </text>
            <text x={x + 23} y="207" textAnchor="middle" fontSize="12" fill="#334155">
              q {s.q}%
            </text>
            <text x={x + 23} y="224" textAnchor="middle" fontSize="11" fill="#64748b">
              try {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function SignatureTrimDiagram() {
  const stroke = "M30 70 C 50 30, 70 90, 90 55 S 130 40, 150 65 S 190 80, 210 50";
  return (
    <svg
      viewBox="0 0 520 170"
      className="w-full max-w-lg"
      role="img"
      aria-label="Before: signature on grey paper with wide margins. After: trimmed, on white, at 140 by 60 pixels"
    >
      <rect x="10" y="10" width="240" height="150" rx="6" fill="#e7e2d8" stroke="#cbd5e1" />
      <g transform="translate(20 25)">
        <path d={stroke} fill="none" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
      </g>
      <text x="130" y="152" textAnchor="middle" fontSize="12" fill="#475569">
        Before: off-white paper, big margins
      </text>
      <path d="M262 85 h28" stroke="#1d4ed8" strokeWidth="3" markerEnd="url(#arrow)" />
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill="#1d4ed8" />
        </marker>
      </defs>
      <rect x="310" y="40" width="196" height="84" rx="4" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2" />
      <g transform="translate(296 20) scale(0.9)">
        <path d={stroke} fill="none" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
      </g>
      <text x="408" y="148" textAnchor="middle" fontSize="12" fill="#475569">
        After: trimmed, white, 140 × 60 px
      </text>
    </svg>
  );
}

export function ImagesToPdfDiagram() {
  return (
    <svg viewBox="0 0 520 160" className="w-full max-w-lg" role="img" aria-label="Three photos become three pages of one PDF">
      {[0, 1, 2].map((i) => (
        <g key={i} transform={"translate(" + (20 + i * 62) + " " + (30 + i * 8) + ")"}>
          <rect width="56" height="72" rx="4" fill="#dbeafe" stroke="#93c5fd" />
          <circle cx="18" cy="22" r="7" fill="#60a5fa" />
          <path d="M6 62 L24 40 L36 52 L44 44 L52 62 z" fill="#3b82f6" />
          <text x="28" y="92" textAnchor="middle" fontSize="12" fill="#334155">
            {i + 1}
          </text>
        </g>
      ))}
      <path d="M230 80 h40" stroke="#1d4ed8" strokeWidth="3" markerEnd="url(#arrow2)" />
      <defs>
        <marker id="arrow2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill="#1d4ed8" />
        </marker>
      </defs>
      {[2, 1, 0].map((i) => (
        <g key={i} transform={"translate(" + (300 + i * 14) + " " + (18 + i * 10) + ")"}>
          <rect width="96" height="124" rx="3" fill="#fff" stroke="#94a3b8" />
          <rect x="12" y="14" width="72" height="56" fill="#dbeafe" />
        </g>
      ))}
      <text x="430" y="152" textAnchor="middle" fontSize="12" fill="#334155">
        One PDF, 3 pages
      </text>
    </svg>
  );
}
