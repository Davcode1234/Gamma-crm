import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import useSort from './useSort';

const january = (year: number, hourNum: number) => ({
  createdAt: new Date(Date.UTC(year, 0, 31, 23)).toISOString(),
  hours: [{ hourNum }],
});

it('sorts by the hours of the selected year only', () => {
  const tasks = [
    { title: 'new', participants: [{ months: [january(2027, 5)] }] },
    {
      title: 'long',
      participants: [{ months: [january(2026, 40), january(2027, 1)] }],
    },
  ];
  // The year comes from a select, so it can be a text.
  const { result } = renderHook(() => useSort(tasks, 0, '2027', 100));
  act(() => result.current.handleSortChange('participants'));
  expect(result.current.sortedData.map(({ title }) => title)).toEqual([
    'long',
    'new',
  ]);
});
