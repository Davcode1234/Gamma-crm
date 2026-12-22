import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import CompanyProfileControlBar from './CompanyProfileControlBar';

const january = (year: number, hourNum: number) => ({
  createdAt: new Date(Date.UTC(year, 0, 31, 23)).toISOString(),
  hours: [{ dayIndex: 5, hourNum }],
});

it.each(['Lista', 'Suma'])(
  'exports to Excel ("%s") the same hours as on the screen',
  (exportName) => {
    const exportToExcel = vi.fn();
    const props: any = {
      company: { name: 'Firma', hourRate: 100, clientPerson: [] },
      tasks: [
        {
          title: 'Zlecenie dłuższe niż rok',
          author: { name: 'Anna' },
          participants: [
            { name: 'Anna', months: [january(2026, 8), january(2027, 3)] },
            // Worked on it only a year ago.
            { name: 'Piotr', months: [january(2026, 5)] },
          ],
        },
      ],
      currentMonthIndex: 0,
      selectedMonth: 'Styczeń',
      selectedYear: '2027',
      months: ['Styczeń'],
      years: [2026, 2027],
      clientPersonToFilter: [],
      settleStateFilter: '',
      exportToExcel,
    };
    const { container } = render(
      <MemoryRouter>
        <CompanyProfileControlBar {...props} />
      </MemoryRouter>
    );
    expect(screen.getByText('3h')).toBeTruthy();

    fireEvent.click(container.querySelector('[class*=exportButton]'));
    fireEvent.click(screen.getByText(exportName));

    const rows = exportToExcel.mock.calls[0][0];
    expect(rows.map(({ Autor, Godziny }) => [Autor, Godziny])).toEqual([
      ['Anna', 3],
    ]);
  }
);
