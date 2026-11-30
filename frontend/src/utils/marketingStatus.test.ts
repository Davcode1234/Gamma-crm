import { act, renderHook } from '@testing-library/react';
import { getCurrentDue, getDueState } from './marketingStatus';
import useScheduleEditor from '../hooks/useScheduleEditor';
import { MarketingOrder } from '../services/marketing-orders-service';

const order = (extra: Partial<MarketingOrder>): MarketingOrder => ({
  _id: '1',
  searchID: 'MK-2611-0001',
  title: 'Długopisy',
  company: { _id: 'c1', name: 'Premio' },
  members: [],
  types: [],
  contractors: [],
  schedule: [],
  statusHistory: [],
  issuer: 'gamma',
  status: 'nowe',
  createdAt: '2026-11-01T10:00:00.000Z',
  updatedAt: '2026-11-01T10:00:00.000Z',
  ...extra,
});

const schedule: MarketingOrder['schedule'] = [
  { status: 'studio', dueDate: '2026-12-03', doneAt: '2026-12-02' },
  { status: 'u_podwykonawcy', dueDate: '2026-12-10' },
  { status: 'wyslane', dueDate: '2026-12-15' },
];

describe('getCurrentDue', () => {
  it('uses the stage of the current status', () => {
    const due = getCurrentDue(order({ status: 'u_podwykonawcy', schedule }));

    expect(due).toEqual({
      date: '2026-12-10',
      label: 'Zamówione u podwykonawcy',
    });
  });

  it('uses the earliest open stage when the current one is not planned', () => {
    const due = getCurrentDue(order({ status: 'magazyn', schedule }));

    expect(due?.date).toBe('2026-12-10');
  });

  it('falls back to the final deadline without a schedule', () => {
    const due = getCurrentDue(order({ deadline: '2026-12-20' }));

    expect(due).toEqual({ date: '2026-12-20', label: 'Termin końcowy' });
  });

  it('has nothing to wait for once the order is sent', () => {
    expect(getCurrentDue(order({ status: 'wyslane', schedule }))).toBeNull();
  });
});

describe('getDueState', () => {
  const today = new Date(2026, 11, 10);

  it('tells overdue, soon and ok apart', () => {
    expect(getDueState('2026-12-09', today)).toBe('overdue');
    expect(getDueState('2026-12-10', today)).toBe('soon');
    expect(getDueState('2026-12-12', today)).toBe('soon');
    expect(getDueState('2026-12-13', today)).toBe('ok');
  });
});

describe('useScheduleEditor', () => {
  it('adds stages with statuses not used yet, never "nowe"', () => {
    const { result } = renderHook(() => useScheduleEditor());

    act(() => result.current.addStage());
    act(() => result.current.addStage());

    expect(result.current.rows.map((r) => r.status)).toEqual([
      'studio',
      'u_podwykonawcy',
    ]);
  });

  it('asks for a date in every stage', () => {
    const { result } = renderHook(() => useScheduleEditor());

    act(() => result.current.addStage());
    const missing = result.current.validationError;
    act(() => result.current.updateStage(0, { dueDate: '2026-12-03' }));

    expect(missing).not.toBe('');
    expect(result.current.validationError).toBe('');
  });

  it('ticks a stage off by hand and back', () => {
    const { result } = renderHook(() => useScheduleEditor(schedule));

    act(() => result.current.toggleDone(1));
    const ticked = result.current.rows[1].doneAt;
    act(() => result.current.toggleDone(1));

    expect(ticked).toBeTruthy();
    expect(result.current.rows[1].doneAt).toBeNull();
  });
});
