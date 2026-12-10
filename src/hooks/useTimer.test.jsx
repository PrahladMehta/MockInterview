import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTimer } from "./useTimer";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("useTimer", () => {
  it("counts down and calls onExpire once at zero", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useTimer(3, { onExpire }));

    act(() => result.current.start());
    expect(result.current.running).toBe(true);

    act(() => vi.advanceTimersByTime(1100));
    expect(result.current.remaining).toBe(2);

    act(() => vi.advanceTimersByTime(2500));
    expect(result.current.remaining).toBe(0);
    expect(result.current.expired).toBe(true);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("calls the latest onExpire, not the one from when it started", () => {
    const first = vi.fn();
    const latest = vi.fn();
    const { result, rerender } = renderHook(({ cb }) => useTimer(1, { onExpire: cb }), {
      initialProps: { cb: first },
    });

    act(() => result.current.start());
    rerender({ cb: latest });
    act(() => vi.advanceTimersByTime(1500));

    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledTimes(1);
  });

  it("can be stopped and restarted with a different duration", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useTimer(60, { onExpire }));

    act(() => result.current.start());
    act(() => result.current.stop());
    act(() => vi.advanceTimersByTime(120_000));
    expect(onExpire).not.toHaveBeenCalled();

    act(() => result.current.start(5));
    expect(result.current.remaining).toBe(5);
    act(() => vi.advanceTimersByTime(5000));
    expect(onExpire).toHaveBeenCalledTimes(1);
  });
});
