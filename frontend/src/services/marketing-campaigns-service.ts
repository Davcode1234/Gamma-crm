import { Issuer } from '../../../shared/marketing';
import { apiRequest, apiUrl, CompanyRef, UserRef } from './marketing-api';
import { MarketingOrder } from './marketing-orders-service';

// A campaign as the server returns it.
export type MarketingCampaign = {
  _id: string;
  searchID: string;
  name: string;
  company: CompanyRef;
  clientPerson?: string;
  members: UserRef[];
  issuer: Issuer;
  drivePath?: string;
  deadline?: string;
  description?: string;
  author?: UserRef;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type MarketingCampaignInput = {
  name?: string;
  company?: string;
  clientPerson?: string;
  members?: string[];
  issuer?: Issuer;
  drivePath?: string;
  deadline?: string | null;
  description?: string;
};

const API = apiUrl('marketing-campaigns');

const request = <T>(path: string, options?: RequestInit) =>
  apiRequest<T>(`${API}${path}`, options);

export function getMarketingCampaigns(archived = false) {
  return request<MarketingCampaign[]>(archived ? '?archived=true' : '');
}

// The campaign goes to the archive (or back) together with its orders.
export function setMarketingCampaignArchived(id: string, archived: boolean) {
  return request<MarketingCampaign>(
    `/${id}/${archived ? 'archive' : 'unarchive'}`,
    { method: 'POST' }
  );
}

export function addMarketingCampaign(campaign: MarketingCampaignInput) {
  return request<MarketingCampaign>('', {
    method: 'POST',
    body: JSON.stringify(campaign),
  });
}

export function updateMarketingCampaign(
  id: string,
  changes: MarketingCampaignInput
) {
  return request<MarketingCampaign>(`/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  });
}

export function deleteMarketingCampaign(id: string) {
  return request<MarketingCampaign>(`/${id}`, { method: 'DELETE' });
}

// The server copies the campaign and all its orders.
export function duplicateMarketingCampaign(id: string) {
  return request<{ campaign: MarketingCampaign; orders: MarketingOrder[] }>(
    `/${id}/duplicate`,
    { method: 'POST' }
  );
}
