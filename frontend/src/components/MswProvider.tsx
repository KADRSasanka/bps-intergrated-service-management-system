'use client';

import { useEffect, useState } from 'react';

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === 'true';

/** Starts the mock API in the browser when NEXT_PUBLIC_USE_MOCKS=true; otherwise renders children at once. */
export function MswProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(!USE_MOCKS);

  useEffect(() => {
    if (!USE_MOCKS) return;
    let cancelled = false;
    import('@/mocks/browser')
      .then(({ worker }) => worker.start({ onUnhandledFrame: 'bypass' }))
      .then(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) return null;
  return <>{children}</>;
}
