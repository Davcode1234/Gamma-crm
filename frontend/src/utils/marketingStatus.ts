import {
  MARKETING_ORDER_STATUSES,
  MARKETING_ORDER_STATUS_LABELS,
  MarketingOrderStatus,
} from '../../../shared/marketing';
import { MarketingOrder } from '../services/marketing-orders-service';

export const formatDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString('pl-PL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : '';

// Colors of each status: chip background and text. Departments of ours are
// blue-ish, the contractor is purple, the end of the road is green.
export const STATUS_COLORS: Record<
  MarketingOrderStatus,
  { background: string; text: string }
> = {
  nowe: { background: '#e4e7ef', text: '#3b4256' },
  studio: { background: '#fde7cf', text: '#8a4a00' },
  u_podwykonawcy: { background: '#efe3fb', text: '#6b2a99' },
  kalander: { background: '#dce8ff', text: '#1f3f8f' },
  ploter: { background: '#dce8ff', text: '#1f3f8f' },
  szwalnia: { background: '#dce8ff', text: '#1f3f8f' },
  hafciarnia: { background: '#dce8ff', text: '#1f3f8f' },
  magazyn: { background: '#d9f0f2', text: '#0d5c63' },
  do_fakturowania: { background: '#fff3c4', text: '#735c00' },
  wyslane: { background: '#d8f2e0', text: '#17663a' },
};

// Solid colors for the segments of the campaign progress bar.
export const STATUS_BAR_COLORS: Record<MarketingOrderStatus, string> = {
  nowe: '#b8bfd1',
  studio: '#f68c1e',
  u_podwykonawcy: '#ad32f4',
  kalander: '#5b7fe0',
  ploter: '#5b7fe0',
  szwalnia: '#5b7fe0',
  hafciarnia: '#5b7fe0',
  magazyn: '#2a9aa5',
  do_fakturowania: '#e0b400',
  wyslane: '#2f9e5b',
};

export type CurrentDue = {
  date: string;
  // What the date is for: a stage name or "Termin końcowy".
  label: string;
};

// The date that matters now for an order:
// 1. its current status's stage, if planned and not done yet,
// 2. otherwise the earliest stage still to do,
// 3. otherwise the final deadline.
// A sent order has nothing left to wait for.
export const getCurrentDue = (order: MarketingOrder): CurrentDue | null => {
  if (order.status === 'wyslane') return null;

  const openStages = (order.schedule ?? []).filter((stage) => !stage.doneAt);
  const currentStage = openStages.find(
    (stage) => stage.status === order.status
  );
  const nextStage = [...openStages].sort((a, b) =>
    a.dueDate.localeCompare(b.dueDate)
  )[0];
  const stage = currentStage ?? nextStage;

  if (stage) {
    return {
      date: stage.dueDate,
      label: MARKETING_ORDER_STATUS_LABELS[stage.status],
    };
  }
  return order.deadline
    ? { date: order.deadline, label: 'Termin końcowy' }
    : null;
};

export type DueState = 'overdue' | 'soon' | 'ok';

// Past the date: overdue. Today or within 2 days: soon.
export const getDueState = (iso: string, today = new Date()): DueState => {
  const start = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const due = new Date(iso.slice(0, 10));
  const due0 = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const days = Math.round((due0.getTime() - start.getTime()) / 86400000);
  if (days < 0) return 'overdue';
  if (days <= 2) return 'soon';
  return 'ok';
};

// Text for the tooltip: every stage with its date and whether it is done.
export const describeSchedule = (order: MarketingOrder) =>
  (order.schedule ?? [])
    .map(
      (stage) =>
        `${MARKETING_ORDER_STATUS_LABELS[stage.status]}: ${formatDate(
          stage.dueDate
        )}${stage.doneAt ? ' ✓' : ''}`
    )
    .join('\n');

export type CampaignProgress = {
  total: number;
  sent: number;
  // How many orders are in each status, in the order of the status list.
  segments: { status: MarketingOrderStatus; count: number }[];
  // The earliest deadline among orders that are not sent yet.
  nextDeadline?: string;
};

// Progress of a campaign, worked out from its orders (nothing is stored).
export const getCampaignProgress = (
  orders: MarketingOrder[]
): CampaignProgress => {
  const segments = MARKETING_ORDER_STATUSES.map((status) => ({
    status,
    count: orders.filter((order) => order.status === status).length,
  })).filter((segment) => segment.count > 0);

  const openDeadlines = orders
    .map((order) => getCurrentDue(order)?.date)
    .filter(Boolean)
    .sort() as string[];

  return {
    total: orders.length,
    sent: orders.filter((order) => order.status === 'wyslane').length,
    segments,
    nextDeadline: openDeadlines[0],
  };
};

// "1 zlecenie", "3 zlecenia", "5 zleceń", "22 zlecenia", "12 zleceń".
export const ordersLabel = (count: number) => {
  const lastDigit = count % 10;
  const lastTwo = count % 100;
  if (count === 1) return '1 zlecenie';
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)) {
    return `${count} zlecenia`;
  }
  return `${count} zleceń`;
};
