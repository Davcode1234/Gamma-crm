// fetch with the app's settings, shared by the marketing services
// (contractors, orders, campaigns). On failure it throws an Error with the
// server's message (e.g. "title is required"), so forms can show it.
export async function apiRequest<T>(url: string, options: RequestInit = {}) {
  const response = await fetch(url, {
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

export const apiUrl = (path: string) =>
  `${import.meta.env.VITE_API_URL}/api/${path}`;

// Small references the server sends inside orders and campaigns.
export type UserRef = {
  _id: string;
  name: string;
  lastname: string;
  color?: string;
};

export type CompanyRef = {
  _id: string;
  name: string;
  clientPerson?: { name: string }[];
};
