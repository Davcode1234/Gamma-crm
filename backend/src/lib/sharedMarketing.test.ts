import {
  CONTRACTOR_CATEGORIES,
  CONTRACTOR_CATEGORY_LABELS,
  PRODUCTION_DEPARTMENTS,
  PRODUCTION_DEPARTMENT_LABELS,
  MARKETING_ORDER_STATUSES,
  MARKETING_ORDER_STATUS_LABELS,
  ISSUERS,
  ISSUER_LABELS,
} from '../../../shared/marketing';

// Every value saved in the database needs a name to show in the UI,
// and every name must belong to a value.
const pairs: [string, readonly string[], Record<string, string>][] = [
  ['contractor categories', CONTRACTOR_CATEGORIES, CONTRACTOR_CATEGORY_LABELS],
  [
    'production departments',
    PRODUCTION_DEPARTMENTS,
    PRODUCTION_DEPARTMENT_LABELS,
  ],
  [
    'marketing order statuses',
    MARKETING_ORDER_STATUSES,
    MARKETING_ORDER_STATUS_LABELS,
  ],
  ['issuers', ISSUERS, ISSUER_LABELS],
];

describe.each(pairs)('shared %s', (_name, values, labels) => {
  it('has a label for every value and no extra labels', () => {
    expect(Object.keys(labels).sort()).toEqual([...values].sort());
  });

  it('has no duplicate values', () => {
    expect(new Set(values).size).toBe(values.length);
  });
});
