// Constants of the marketing module, shared by the backend and the frontend.
// Each list holds the values saved in the database; each *_LABELS map holds
// the Polish names shown in the UI. Add a new value in both places.

// Kinds of work an external contractor does for us.
export const CONTRACTOR_CATEGORIES = [
  'druk',
  'gadzety',
  'szwalnia',
  'hafciarnia',
  'inne',
] as const;

export type ContractorCategory = (typeof CONTRACTOR_CATEGORIES)[number];

export const CONTRACTOR_CATEGORY_LABELS: Record<ContractorCategory, string> = {
  druk: 'Druk',
  gadzety: 'Gadżety',
  szwalnia: 'Szwalnia',
  hafciarnia: 'Hafciarnia',
  inne: 'Inne',
};

// Kinds of marketing orders ("Rodzaj" in the order form). They are the same
// as contractor categories: picking "druk" shows only print shops.
export const MARKETING_ORDER_TYPES = CONTRACTOR_CATEGORIES;

export type MarketingOrderType = ContractorCategory;

// Our own production departments (the `produkcja` role, Phase 2).
export const PRODUCTION_DEPARTMENTS = [
  'szwalnia',
  'hafciarnia',
  'ploter',
  'kalander',
] as const;

export type ProductionDepartment = (typeof PRODUCTION_DEPARTMENTS)[number];

export const PRODUCTION_DEPARTMENT_LABELS: Record<
  ProductionDepartment,
  string
> = {
  szwalnia: 'Szwalnia',
  hafciarnia: 'Hafciarnia',
  ploter: 'Ploter',
  kalander: 'Kalander',
};

// Where a marketing order is right now. The order of the list is the order
// of the status select and of the colors in the campaign progress bar.
export const MARKETING_ORDER_STATUSES = [
  'nowe',
  'studio',
  'u_podwykonawcy',
  'kalander',
  'ploter',
  'szwalnia',
  'hafciarnia',
  'magazyn',
  'do_fakturowania',
  'wyslane',
] as const;

export type MarketingOrderStatus = (typeof MARKETING_ORDER_STATUSES)[number];

export const MARKETING_ORDER_STATUS_LABELS: Record<
  MarketingOrderStatus,
  string
> = {
  nowe: 'Nowe',
  studio: 'Studio',
  u_podwykonawcy: 'Zamówione u podwykonawcy',
  kalander: 'Kalander',
  ploter: 'Ploter',
  szwalnia: 'Szwalnia',
  hafciarnia: 'Hafciarnia',
  magazyn: 'Magazyn',
  do_fakturowania: 'Do fakturowania',
  wyslane: 'Wysłane',
};

// Which of our companies issues the invoice and sends the parcel.
export const ISSUERS = ['gamma', 'cote'] as const;

export type Issuer = (typeof ISSUERS)[number];

export const ISSUER_LABELS: Record<Issuer, string> = {
  gamma: 'Gamma',
  cote: 'Cote',
};
