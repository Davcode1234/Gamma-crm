import { useState } from 'react';

export const months = [
  'Styczeń',
  'Luty',
  'Marzec',
  'Kwiecień',
  'Maj',
  'Czerwiec',
  'Lipiec',
  'Sierpień',
  'Wrzesień',
  'Październik',
  'Listopad',
  'Grudzień',
];

// First year with data in the app.
const FIRST_YEAR = 2024;

// From the first year up to the current one, so a new year appears by itself.
const getYears = () =>
  Array.from(
    { length: new Date().getFullYear() - FIRST_YEAR + 1 },
    (_, i) => FIRST_YEAR + i
  );

const useCurrentDate = () => {
  const [selectedMonth, setSelectedMonth] = useState<string>(
    months[new Date().getMonth()]
  );
  const [selectedYear, setSelectedYear] = useState<number>(
    new Date().getFullYear()
  );

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
  };

  const handleYearChange = (e) => {
    setSelectedYear(e.target.value);
  };

  // useEffect(() => {
  //   const monthIndex = new Date().getMonth();
  //   const currentYear = new Date().getFullYear();
  //   setSelectedYear(currentYear);
  //   setSelectedMonth(months[monthIndex]);
  // }, []);

  return {
    selectedMonth,
    selectedYear,
    handleMonthChange,
    handleYearChange,
    months,
    years: getYears(),
  };
};

export default useCurrentDate;
