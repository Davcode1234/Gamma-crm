// Whether hours saved with this `createdAt` belong to the month of the year.
// A task can last over a year, so the month alone is not enough.
// `monthIndex`: 0 is January. The date is read in UTC, like on the backend.
const isInMonth = (
  createdAt: Date | string,
  monthIndex: number,
  year: number | string
): boolean => {
  const date = new Date(createdAt);
  return (
    date.getUTCMonth() === monthIndex && date.getUTCFullYear() === Number(year)
  );
};

export default isInMonth;
