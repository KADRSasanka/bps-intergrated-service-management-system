'use client';

import { useEffect, useRef, useState } from 'react';
import { SABHA_STATS } from '@/lib/stats';

const DURATION_MS = 1600;

/**
 * Background measured from the Sabha website's statistics panel:
 * a 116deg gradient (#430003 -> #A7043D at 55% -> #722835) with a plus pattern every 38px.
 */
const PLUS =
  "<svg xmlns='http://www.w3.org/2000/svg' width='38' height='38'><path d='M19 12v14M12 19h14' stroke='white' stroke-opacity='0.1' stroke-width='2' stroke-linecap='round'/></svg>";

const bandStyle = {
  backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(PLUS)}"), linear-gradient(116deg, #430003 0%, #a7043d 55%, #722835 100%)`,
  backgroundSize: '38px 38px, auto',
};

/** true once the element has been at least 30% on screen (then it stays true). */
function useSeen() {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [seen]);

  return [ref, seen] as const;
}

function CountUp({ target, plus, run }: { target: number; plus: boolean; run: boolean }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!run) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target); // no animation for people who ask for less motion
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      setValue(Math.round(target * (1 - Math.pow(1 - progress, 3)))); // ease-out
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, target]);

  const suffix = plus ? '+' : '';
  return (
    <>
      {/* screen readers get the final figure at once, not every step of the count */}
      <span aria-hidden="true" className="tabular-nums">{value.toLocaleString('en-US')}{suffix}</span>
      <span className="sr-only">{target.toLocaleString('en-US')}{suffix}</span>
    </>
  );
}

/** The Sabha's key figures in one horizontal band. They count up the first time they scroll into view. */
export function StatsBand({ className = '' }: { className?: string }) {
  const [ref, seen] = useSeen();

  return (
    <section
      ref={ref}
      aria-label="The Sabha at a glance"
      className={`rounded-[28px] p-6 text-white shadow-[0_18px_40px_rgba(2,6,23,0.2)] sm:p-8 lg:px-12 lg:py-10 ${className}`}
      style={bandStyle}
    >
      <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
        {SABHA_STATS.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse">
            <dt className="mt-2 text-[11px] font-bold uppercase tracking-[0.18em] text-mist/80 sm:text-xs">{stat.label}</dt>
            <dd className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              <CountUp target={stat.value} plus={stat.plus} run={seen} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
