import { useMemo, useState } from 'react';
import { MarketingOrderStatus } from '../../../shared/marketing';
import { MarketingOrder } from '../services/marketing-orders-service';
import { MarketingCampaign } from '../services/marketing-campaigns-service';

export type OrderKind = 'all' | 'campaigns' | 'single';

// One line of the table: a campaign with its orders, or a standalone order.
export type MarketingRow =
  | { kind: 'campaign'; campaign: MarketingCampaign; orders: MarketingOrder[] }
  | { kind: 'order'; order: MarketingOrder };

const includes = (text: string | undefined, query: string) =>
  (text ?? '').toLowerCase().includes(query);

// Search, status / person / month / year filters, "Wszystko / Kampanie /
// Pojedyncze", and the grouping of orders under their campaigns.
// Month and year refer to the date the order or campaign was created.
const useMarketingOrderFilters = (
  orders: MarketingOrder[],
  campaigns: MarketingCampaign[]
) => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<MarketingOrderStatus | ''>('');
  const [kind, setKind] = useState<OrderKind>('all');
  // User id of a team member, '' for everyone.
  const [person, setPerson] = useState('');
  // 0 = January … 11 = December, '' for every month.
  const [month, setMonth] = useState<number | ''>('');
  const [year, setYear] = useState<number | ''>('');

  // Years that have any order or campaign, plus the current one.
  const years = useMemo(() => {
    const all = new Set<number>([new Date().getFullYear()]);
    [...orders, ...campaigns].forEach((item) =>
      all.add(new Date(item.createdAt).getFullYear())
    );
    return [...all].sort((a, b) => b - a);
  }, [orders, campaigns]);

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();

    const inPeriod = (iso: string) => {
      const date = new Date(iso);
      return (
        (year === '' || date.getFullYear() === year) &&
        (month === '' || date.getMonth() === month)
      );
    };
    const hasPerson = (members: { _id: string }[]) =>
      !person || members.some((member) => member._id === person);

    // Status, person and period always apply to orders.
    const passesFilters = (order: MarketingOrder) =>
      (!status || order.status === status) &&
      hasPerson(order.members) &&
      inPeriod(order.createdAt);

    const orderMatchesQuery = (order: MarketingOrder) =>
      !query ||
      includes(order.title, query) ||
      includes(order.searchID, query) ||
      includes(order.company?.name, query) ||
      order.contractors.some((c) => includes(c.name, query));

    const result: (MarketingRow & { sortDate: string })[] = [];
    const shownCampaignIds = new Set(campaigns.map((c) => c._id));

    if (kind !== 'single') {
      campaigns.forEach((campaign) => {
        const campaignMatchesQuery =
          !query ||
          includes(campaign.name, query) ||
          includes(campaign.searchID, query) ||
          includes(campaign.company?.name, query);

        // A campaign whose name matches shows all its orders that pass the
        // filters; otherwise only the orders that match the search too.
        const shownOrders = orders.filter(
          (order) =>
            order.campaign?._id === campaign._id &&
            passesFilters(order) &&
            (campaignMatchesQuery || orderMatchesQuery(order))
        );
        // Without a status filter a campaign can show up on its own
        // (e.g. a new one with no orders yet).
        const campaignMatches =
          !status &&
          campaignMatchesQuery &&
          hasPerson(campaign.members) &&
          inPeriod(campaign.createdAt);

        if (campaignMatches || shownOrders.length > 0) {
          result.push({
            kind: 'campaign',
            campaign,
            orders: shownOrders,
            sortDate: campaign.createdAt,
          });
        }
      });
    }

    if (kind !== 'campaigns') {
      orders
        // Orders whose campaign is not in this list (e.g. the campaign is
        // archived but the order was brought back) show up on their own.
        .filter(
          (order) =>
            (!order.campaign || !shownCampaignIds.has(order.campaign._id)) &&
            passesFilters(order) &&
            orderMatchesQuery(order)
        )
        .forEach((order) =>
          result.push({ kind: 'order', order, sortDate: order.createdAt })
        );
    }

    // Newest campaigns and orders first.
    return result
      .sort((a, b) => b.sortDate.localeCompare(a.sortDate))
      .map(({ sortDate, ...row }) => row as MarketingRow);
  }, [orders, campaigns, search, status, kind, person, month, year]);

  const hasFilters = Boolean(
    search || status || person || month !== '' || year !== ''
  );

  const clearFilters = () => {
    setSearch('');
    setStatus('');
    setPerson('');
    setMonth('');
    setYear('');
  };

  return {
    rows,
    years,
    search,
    setSearch,
    status,
    setStatus,
    kind,
    setKind,
    person,
    setPerson,
    month,
    setMonth,
    year,
    setYear,
    hasFilters,
    clearFilters,
  };
};

export default useMarketingOrderFilters;
