'use client';

import { useEffect, useState } from 'react';

/**
 * Runs an async function when `key` changes. Put a counter in the key to reload.
 *   const { data, error, loading } = useAsync(() => listHalls(), 'halls');
 */
export function useAsync<T>(fn: () => Promise<T>, key: string) {
  const [state, setState] = useState<{ key: string; data?: T; error?: unknown }>({ key: '' });

  useEffect(() => {
    let cancelled = false;
    fn()
      .then((data) => {
        if (!cancelled) setState({ key, data });
      })
      .catch((error) => {
        if (!cancelled) setState({ key, error });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const current = state.key === key;
  return {
    data: current ? state.data : undefined,
    error: current ? state.error : undefined,
    loading: !current,
  };
}
