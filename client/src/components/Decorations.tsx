export function GeometricDivider() {
  return (
    <div className="my-8 flex items-center justify-center gap-3" aria-hidden="true">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gold-400/60 to-gold-500/40" />
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        className="text-gold-500 dark:text-gold-400"
      >
        <path
          d="M14 2 L26 14 L14 26 L2 14 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle cx="14" cy="14" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-gold-400/60 to-gold-500/40" />
    </div>
  );
}

export function PlaceholderBadge({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/60 bg-gold-50 px-3 py-1 text-xs font-medium text-gold-800 dark:border-gold-600/40 dark:bg-gold-950/50 dark:text-gold-200">
      <span className="h-1.5 w-1.5 rounded-full bg-gold-500" aria-hidden="true" />
      {text}
    </span>
  );
}
