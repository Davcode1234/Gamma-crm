import {
  ContractorCategory,
  Issuer,
  MarketingOrderStatus,
  MarketingOrderType,
} from '../../../shared/marketing';
import { apiRequest, apiUrl, CompanyRef, UserRef } from './marketing-api';

// One stage of an order's schedule: which status, by when, and when it
// was actually finished (empty while it is still to do).
export type ScheduleStage = {
  status: MarketingOrderStatus;
  dueDate: string;
  doneAt?: string | null;
};

export type StatusChange = {
  status: MarketingOrderStatus;
  changedAt: string;
  changedBy?: UserRef;
};

// A marketing order as the server returns it, with linked documents filled in.
export type MarketingOrder = {
  _id: string;
  searchID: string;
  title: string;
  campaign?: { _id: string; searchID: string; name: string };
  company: CompanyRef;
  clientPerson?: string;
  members: UserRef[];
  types: MarketingOrderType[];
  contractors: {
    _id: string;
    name: string;
    categories: ContractorCategory[];
  }[];
  issuer: Issuer;
  status: MarketingOrderStatus;
  deadline?: string;
  schedule: ScheduleStage[];
  statusHistory: StatusChange[];
  quantity?: number;
  drivePath?: string;
  description?: string;
  author?: UserRef;
  // Set when the order is in the archive.
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
};

// What the form sends: linked documents as ids. `null` clears a field.
export type MarketingOrderInput = {
  title?: string;
  campaign?: string | null;
  company?: string;
  clientPerson?: string;
  members?: string[];
  types?: MarketingOrderType[];
  contractors?: string[];
  issuer?: Issuer;
  status?: MarketingOrderStatus;
  deadline?: string | null;
  schedule?: ScheduleStage[];
  quantity?: number | null;
  drivePath?: string;
  description?: string;
};

const API = apiUrl('marketing-orders');

const request = <T>(path: string, options?: RequestInit) =>
  apiRequest<T>(`${API}${path}`, options);

// Active orders, or archived ones with archived = true.
export function getMarketingOrders(archived = false) {
  return request<MarketingOrder[]>(archived ? '?archived=true' : '');
}

export function addMarketingOrder(order: MarketingOrderInput) {
  return request<MarketingOrder>('', {
    method: 'POST',
    body: JSON.stringify(order),
  });
}

export function updateMarketingOrder(id: string, changes: MarketingOrderInput) {
  return request<MarketingOrder>(`/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  });
}

export function deleteMarketingOrder(id: string) {
  return request<MarketingOrder>(`/${id}`, { method: 'DELETE' });
}

export function duplicateMarketingOrder(id: string) {
  return request<MarketingOrder>(`/${id}/duplicate`, { method: 'POST' });
}

// Moves the order to the archive (archived = true) or back.
export function setMarketingOrderArchived(id: string, archived: boolean) {
  return request<MarketingOrder>(
    `/${id}/${archived ? 'archive' : 'unarchive'}`,
    { method: 'POST' }
  );
}
