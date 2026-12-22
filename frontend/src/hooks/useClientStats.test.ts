import { renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { getAssignedReckoTasks } from '../services/companies-service';
import useClientStats from './useClientStats';

vi.mock('../services/companies-service');
vi.mock('../services/clients-service');

it('goes back to zero in a month without tasks', async () => {
  const client: any = { name: 'Jan', company: 'Firma' };
  const companies: any = [{ name: 'Firma' }];
  vi.mocked(getAssignedReckoTasks).mockImplementation(
    async ({ yearIndex }: any) => ({
      reckoTasks: yearIndex === 2026 ? [{ clientPerson: 'Jan' }] : [],
    })
  );
  const { result, rerender } = renderHook(
    ({ month, year }) =>
      useClientStats(month, year, String(month), client, companies, null),
    { initialProps: { month: 11, year: 2026 } }
  );
  await waitFor(() => expect(result.current.tasksLength).toBe(1));

  rerender({ month: 0, year: 2027 });
  await waitFor(() => expect(result.current.tasksLength).toBe(0));
});
