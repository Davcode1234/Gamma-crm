import { useState } from 'react';
import {
  MARKETING_ORDER_STATUSES,
  MarketingOrderStatus,
} from '../../../shared/marketing';
import { ScheduleStage } from '../services/marketing-orders-service';

// A row of the schedule in the form. dueDate is YYYY-MM-DD for the date input.
export type ScheduleRow = {
  status: MarketingOrderStatus;
  dueDate: string;
  doneAt: string | null;
};

// "nowe" is where every order starts, so it is not a stage to plan.
const PLANNABLE_STATUSES = MARKETING_ORDER_STATUSES.filter(
  (status) => status !== 'nowe'
);

const toRows = (schedule: ScheduleStage[] = []): ScheduleRow[] =>
  schedule.map((stage) => ({
    status: stage.status,
    dueDate: stage.dueDate.slice(0, 10),
    doneAt: stage.doneAt ?? null,
  }));

// Editing the list of stages with their dates in the order form.
const useScheduleEditor = (initial?: ScheduleStage[]) => {
  const [rows, setRows] = useState<ScheduleRow[]>(toRows(initial));

  const usedStatuses = rows.map((row) => row.status);
  const freeStatuses = PLANNABLE_STATUSES.filter(
    (status) => !usedStatuses.includes(status)
  );

  // A new row takes the first status that is not planned yet.
  const addStage = () => {
    if (freeStatuses.length === 0) return;
    setRows((prev) => [
      ...prev,
      { status: freeStatuses[0], dueDate: '', doneAt: null },
    ]);
  };

  const updateStage = (
    index: number,
    changes: Partial<Pick<ScheduleRow, 'status' | 'dueDate'>>
  ) => {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...changes } : row))
    );
  };

  // For stages that run in parallel the status alone does not say which one
  // is finished, so a stage can also be ticked off by hand.
  const toggleDone = (index: number) => {
    setRows((prev) =>
      prev.map((row, i) =>
        i === index
          ? { ...row, doneAt: row.doneAt ? null : new Date().toISOString() }
          : row
      )
    );
  };

  const removeStage = (index: number) => {
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  // Statuses a row may switch to: its own plus the ones not used elsewhere.
  const statusOptions = (row: ScheduleRow) =>
    PLANNABLE_STATUSES.filter(
      (status) => status === row.status || !usedStatuses.includes(status)
    );

  const validationError = rows.some((row) => !row.dueDate)
    ? 'Uzupełnij datę każdego etapu harmonogramu.'
    : '';

  const toPayload = (): ScheduleStage[] =>
    rows.map((row) => ({
      status: row.status,
      dueDate: row.dueDate,
      doneAt: row.doneAt,
    }));

  return {
    rows,
    addStage,
    canAddStage: freeStatuses.length > 0,
    updateStage,
    toggleDone,
    removeStage,
    statusOptions,
    validationError,
    toPayload,
  };
};

export default useScheduleEditor;
