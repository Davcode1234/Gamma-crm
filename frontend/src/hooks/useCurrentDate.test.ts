import { renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import useCurrentDate from './useCurrentDate';

afterEach(() => {
  vi.useRealTimers();
});

it.each([
  ['2026-12-31T12:00:00', [2024, 2025, 2026]],
  ['2027-01-01T12:00:00', [2024, 2025, 2026, 2027]],
])('on %s lists years up to the current one', (now, years) => {
  vi.useFakeTimers({ now: new Date(now), toFake: ['Date'] });
  const { result } = renderHook(() => useCurrentDate());
  expect(result.current.years).toEqual(years);
  expect(result.current.selectedYear).toBe(years[years.length - 1]);
});
