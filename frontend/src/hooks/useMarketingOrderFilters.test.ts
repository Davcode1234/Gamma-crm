import { act, renderHook } from '@testing-library/react';
import useMarketingOrderFilters from './useMarketingOrderFilters';
import { MarketingOrder } from '../services/marketing-orders-service';
import { MarketingCampaign } from '../services/marketing-campaigns-service';
import { getCampaignProgress, ordersLabel } from '../utils/marketingStatus';
import { marketingOrdersReducer } from '../context/MarketingOrdersContext';

const company = { _id: 'c1', name: 'Premio' };

const order = (
  id: string,
  title: string,
  extra: Partial<MarketingOrder> = {}
): MarketingOrder => ({
  _id: id,
  searchID: `MK-2611-000${id}`,
  title,
  company,
  members: [],
  types: [],
  contractors: [],
  schedule: [],
  statusHistory: [],
  issuer: 'gamma',
  status: 'nowe',
  createdAt: `2026-11-0${id}T10:00:00.000Z`,
  updatedAt: `2026-11-0${id}T10:00:00.000Z`,
  ...extra,
});

const campaign: MarketingCampaign = {
  _id: 'k1',
  searchID: 'KM-2611-0001',
  name: 'Kampania Premio',
  company,
  members: [],
  issuer: 'gamma',
  createdAt: '2026-11-05T10:00:00.000Z',
  updatedAt: '2026-11-05T10:00:00.000Z',
};

const inCampaign = {
  campaign: { _id: 'k1', searchID: 'KM-2611-0001', name: 'Kampania Premio' },
};

const orders = [
  order('1', 'Długopisy', { ...inCampaign, status: 'wyslane' }),
  order('2', 'Notesy', {
    ...inCampaign,
    status: 'szwalnia',
    deadline: '2026-12-10',
  }),
  order('3', 'Ulotki'),
  order('7', 'Koszulki', { status: 'szwalnia' }),
];

const describeRows = (rows) =>
  rows.map((row) =>
    row.kind === 'campaign'
      ? `${row.campaign.name}: ${row.orders.map((o) => o.title).join(', ')}`
      : row.order.title
  );

describe('useMarketingOrderFilters', () => {
  it('groups campaign orders under the campaign, newest first', () => {
    const { result } = renderHook(() =>
      useMarketingOrderFilters(orders, [campaign])
    );

    expect(describeRows(result.current.rows)).toEqual([
      'Koszulki',
      'Kampania Premio: Długopisy, Notesy',
      'Ulotki',
    ]);
  });

  it('shows only matching orders inside a campaign', () => {
    const { result } = renderHook(() =>
      useMarketingOrderFilters(orders, [campaign])
    );

    act(() => result.current.setSearch('notes'));

    expect(describeRows(result.current.rows)).toEqual([
      'Kampania Premio: Notesy',
    ]);
  });

  it('shows the whole campaign when its name matches', () => {
    const { result } = renderHook(() =>
      useMarketingOrderFilters(orders, [campaign])
    );

    act(() => result.current.setSearch('kampania'));

    expect(describeRows(result.current.rows)).toEqual([
      'Kampania Premio: Długopisy, Notesy',
    ]);
  });

  it('filters by status across campaigns and standalone orders', () => {
    const { result } = renderHook(() =>
      useMarketingOrderFilters(orders, [campaign])
    );

    act(() => result.current.setStatus('szwalnia'));

    expect(describeRows(result.current.rows)).toEqual([
      'Koszulki',
      'Kampania Premio: Notesy',
    ]);
  });

  it('shows only campaigns or only standalone orders', () => {
    const { result } = renderHook(() =>
      useMarketingOrderFilters(orders, [campaign])
    );

    act(() => result.current.setKind('campaigns'));
    const campaignsOnly = describeRows(result.current.rows);
    act(() => result.current.setKind('single'));
    const singleOnly = describeRows(result.current.rows);

    expect(campaignsOnly).toEqual(['Kampania Premio: Długopisy, Notesy']);
    expect(singleOnly).toEqual(['Koszulki', 'Ulotki']);
  });
});

describe('getCampaignProgress', () => {
  it('counts sent orders, statuses and the next open deadline', () => {
    const progress = getCampaignProgress(orders.slice(0, 2));

    expect(progress.total).toBe(2);
    expect(progress.sent).toBe(1);
    expect(progress.segments).toEqual([
      { status: 'szwalnia', count: 1 },
      { status: 'wyslane', count: 1 },
    ]);
    expect(progress.nextDeadline).toBe('2026-12-10');
  });
});

describe('ordersLabel', () => {
  it('uses the right Polish form', () => {
    expect([1, 2, 5, 12, 22, 25].map(ordersLabel)).toEqual([
      '1 zlecenie',
      '2 zlecenia',
      '5 zleceń',
      '12 zleceń',
      '22 zlecenia',
      '25 zleceń',
    ]);
  });
});

describe('marketingOrdersReducer', () => {
  it('turns orders of a deleted campaign into standalone orders', () => {
    const state = marketingOrdersReducer(
      { orders },
      { type: 'DETACH_CAMPAIGN', payload: { campaignId: 'k1' } }
    );

    expect(state.orders.every((o) => !o.campaign)).toBe(true);
  });

  it('keeps newest first after adding copies', () => {
    const state = marketingOrdersReducer(
      { orders: [orders[0]] },
      { type: 'CREATE_ORDERS', payload: [order('9', 'Kopia')] }
    );

    expect(state.orders.map((o) => o.title)).toEqual(['Kopia', 'Długopisy']);
  });
});

describe('useMarketingOrderFilters: person, month, year', () => {
  const marta = { _id: 'u1', name: 'Marta', lastname: 'Marketing' };
  const filterOrders = [
    order('1', 'Długopisy', { ...inCampaign, members: [marta] }),
    order('2', 'Notesy', inCampaign),
    order('3', 'Ulotki', { members: [marta] }),
    order('4', 'Kubki', { createdAt: '2025-10-15T10:00:00.000Z' }),
  ];
  const martasCampaign = { ...campaign, members: [marta] };

  it('shows only orders and campaigns of the picked person', () => {
    const { result } = renderHook(() =>
      useMarketingOrderFilters(filterOrders, [martasCampaign])
    );

    act(() => result.current.setPerson('u1'));

    expect(describeRows(result.current.rows)).toEqual([
      'Kampania Premio: Długopisy',
      'Ulotki',
    ]);
  });

  it('filters by the month and year the order was added', () => {
    const { result } = renderHook(() =>
      useMarketingOrderFilters(filterOrders, [martasCampaign])
    );

    act(() => {
      result.current.setMonth(9);
      result.current.setYear(2025);
    });

    expect(describeRows(result.current.rows)).toEqual(['Kubki']);
    expect(result.current.years).toEqual(expect.arrayContaining([2026, 2025]));
  });

  it('clears all filters at once', () => {
    const { result } = renderHook(() =>
      useMarketingOrderFilters(filterOrders, [martasCampaign])
    );

    act(() => {
      result.current.setPerson('u1');
      result.current.setYear(2025);
    });
    act(() => result.current.clearFilters());

    expect(result.current.hasFilters).toBe(false);
    expect(result.current.rows).toHaveLength(3);
  });

  it('shows an order on its own when its campaign is not in the list', () => {
    const { result } = renderHook(() =>
      useMarketingOrderFilters(filterOrders.slice(0, 1), [])
    );

    expect(describeRows(result.current.rows)).toEqual(['Długopisy']);
  });
});
