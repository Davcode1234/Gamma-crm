import { ContractorCategory } from '../../../shared/marketing';

export type ContactPerson = {
  _id?: string;
  name?: string;
  email?: string;
  phone?: string;
};

// A contractor as the server returns it.
export type ContractorType = {
  _id: string;
  name: string;
  nip?: string;
  address?: string;
  website?: string;
  categories: ContractorCategory[];
  contactPersons: ContactPerson[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

// What the form sends. The server sets _id and the dates itself.
export type ContractorInput = Partial<
  Omit<ContractorType, '_id' | 'createdAt' | 'updatedAt'>
>;

export type ContractorFilters = {
  q?: string;
  category?: ContractorCategory;
};

const API = `${import.meta.env.VITE_API_URL}/api/contractors`;

// One place for fetch settings and errors. On failure it throws an Error with
// the server's message (e.g. "name is required"), so the form can show it.
async function request<T>(path: string, options: RequestInit = {}) {
  const response = await fetch(`${API}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(
      data?.message || `${response.status} ${response.statusText}`
    );
  }
  return (await response.json()) as T;
}

export function getContractors(filters: ContractorFilters = {}) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.category) params.set('category', filters.category);
  const query = params.toString();

  return request<ContractorType[]>(query ? `?${query}` : '');
}

export function getContractor(id: string) {
  return request<ContractorType>(`/${id}`);
}

export function addContractor(contractor: ContractorInput) {
  return request<ContractorType>('', {
    method: 'POST',
    body: JSON.stringify(contractor),
  });
}

export function updateContractor(id: string, changes: ContractorInput) {
  return request<ContractorType>(`/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  });
}

export function deleteContractor(id: string) {
  return request<ContractorType>(`/${id}`, { method: 'DELETE' });
}
