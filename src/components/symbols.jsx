// The two drawing symbols at the ends of the line. Decoration only.

export function SourceSymbol() {
  return (
    <svg className="source" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="19" />
      <path d="M10 20c0-8 10-8 10 0s10 8 10 0" />
    </svg>
  );
}

export function EarthSymbol() {
  return (
    <svg className="earth" viewBox="0 0 40 20" aria-hidden="true">
      <path d="M2 2h36M9 10h22M16 18h8" />
    </svg>
  );
}
