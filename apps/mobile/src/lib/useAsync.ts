/* eslint-disable react-hooks/use-memo -- caller-supplied dependency list is intentional */
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

type ReadState<T> = {
  owner: () => Promise<T>;
  data: T | null;
  error: Error | null;
  loading: boolean;
};

/**
 * Last-request-wins fetch hook. A new read scope must also hide previously
 * resolved data on its very first render, before effects start the next read.
 */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<ReadState<T> | null>(null);
  const active = useRef<(() => Promise<T>) | null>(null);
  const generation = useRef(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const read = useCallback(fn, deps);
  const run = useCallback(async (): Promise<void> => {
    if (active.current !== read) return;
    const request = ++generation.current;
    try {
      const data = await read();
      if (active.current === read && request === generation.current) {
        setState({ owner: read, data, error: null, loading: false });
      }
    } catch (e) {
      if (active.current === read && request === generation.current) {
        const error = e instanceof Error ? e : new Error(String(e));
        setState({ owner: read, data: null, error, loading: false });
      }
    }
  }, [read]);

  useLayoutEffect(() => {
    active.current = read;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) return run();
    });
    return () => {
      cancelled = true;
      active.current = null;
    };
  }, [read, run]);

  const reload = useCallback(async () => {
    if (active.current !== read) return;
    setState({ owner: read, data: null, error: null, loading: true });
    await run();
  }, [read, run]);

  const setData = useCallback((data: T | null) => {
    if (active.current !== read) return;
    setState(previous => previous?.owner === read ? { ...previous, data } : previous);
  }, [read]);

  const current = state?.owner === read ? state : null;
  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: current?.loading ?? true,
    reload,
    setData,
  };
}
