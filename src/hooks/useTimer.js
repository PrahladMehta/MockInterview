import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Countdown timer. It measures against the wall clock, so it stays accurate
 * when the browser throttles a background tab, and onExpire is read from a
 * ref so it always sees the latest state (no stale closures).
 */
export function useTimer(durationSeconds, { onExpire } = {}) {
  const [remaining, setRemaining] = useState(durationSeconds);
  const [running, setRunning] = useState(false);
  const endAtRef = useRef(0);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    if (!running) return undefined;
    let expired = false;
    const id = setInterval(() => {
      if (expired) return;
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        // Stop here rather than waiting for the re-render, so ticks that
        // run before React updates cannot fire onExpire again
        expired = true;
        clearInterval(id);
        setRunning(false);
        onExpireRef.current?.();
      }
    }, 250);
    return () => clearInterval(id);
  }, [running]);

  const start = useCallback(
    (seconds = durationSeconds) => {
      endAtRef.current = Date.now() + seconds * 1000;
      setRemaining(seconds);
      setRunning(true);
    },
    [durationSeconds]
  );

  const stop = useCallback(() => setRunning(false), []);

  const reset = useCallback(
    (seconds = durationSeconds) => {
      setRunning(false);
      setRemaining(seconds);
    },
    [durationSeconds]
  );

  return { remaining, running, expired: !running && remaining === 0, start, stop, reset };
}
