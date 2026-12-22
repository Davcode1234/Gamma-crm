import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import ReckoningTaskList from './ReckoningTaskList';

vi.mock('../ReckoningTile/ReckoningTile', () => ({
  default: ({ reckTask }) => <p data-testid="task">{reckTask.title}</p>,
}));
vi.mock('../../../hooks/useReckoningActions', () => ({ default: () => ({}) }));

const january = (year: number, addedToRecko: string) => ({
  createdAt: new Date(Date.UTC(year, 0, 31, 23)).toISOString(),
  addedToRecko,
});
const task = (title: string, months: object[]) => ({
  _id: title,
  title,
  participants: [{ _id: 'me', months }],
});

it('keeps the order in which tasks were added in the selected year', () => {
  render(
    <ReckoningTaskList
      tasks={[
        task('second', [
          january(2026, '2026-01-02'),
          january(2027, '2027-01-20'),
        ]),
        task('first', [january(2027, '2027-01-10')]),
      ]}
      isLoading={false}
      currentUserId="me"
      selectedMonthIndex={1}
      selectedYear="2027"
      companies={[]}
      user={[]}
    />
  );
  expect(screen.getAllByTestId('task').map((el) => el.textContent)).toEqual([
    'first',
    'second',
  ]);
});
