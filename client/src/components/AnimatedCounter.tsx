import { useEffect, useState } from 'react';

export function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || value <= 0) {
      setDisplay(value);
      return;
    }

    let frame = 0;
    const totalFrames = 24;
    const start = Math.max(0, Math.floor(value * 0.4));
    const timer = window.setInterval(() => {
      frame += 1;
      const progress = frame / totalFrames;
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (value - start) * eased));
      if (frame >= totalFrames) {
        window.clearInterval(timer);
        setDisplay(value);
      }
    }, 20);

    return () => window.clearInterval(timer);
  }, [value]);

  return (
    <span>
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}
