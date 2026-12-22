import { useMemo, useState } from 'react';
import isInMonth from '../utils/isInMonth';

const getSummedHours = (participants, currentMonthIndex, selectedYear) => {
  return participants.reduce((totalHours, participant) => {
    return (
      totalHours +
      participant.months.reduce((monthSum, month) => {
        if (!isInMonth(month.createdAt, currentMonthIndex, selectedYear)) {
          return monthSum;
        }

        const hoursSum = month.hours.reduce(
          (hourSum, hour) => hourSum + (hour.hourNum || 0),
          0
        );
        return monthSum + hoursSum;
      }, 0)
    );
  }, 0);
};

const compareValues = (a, b, order = 'asc') => {
  if (typeof a === 'string' && typeof b === 'string') {
    return order === 'asc' ? a.localeCompare(b) : b.localeCompare(a);
  }

  if (typeof a === 'number' && typeof b === 'number') {
    return order === 'asc' ? a - b : b - a;
  }

  if (a instanceof Date && b instanceof Date) {
    const aTime = a.getTime();
    const bTime = b.getTime();
    return order === 'asc' ? aTime - bTime : bTime - aTime;
  }

  return 0;
};

const useSort = (data, currentMonthIndex, selectedYear, companyHourRate) => {
  const [sortColumn, setSortColumn] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');

  const sortedData = useMemo(() => {
    if (!sortColumn) return data;

    return [...data].sort((a, b) => {
      let aVal = a[sortColumn];
      let bVal = b[sortColumn];

      console.log(aVal, bVal);

      if (sortColumn === 'createdAt') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }

      if (sortColumn === 'participants') {
        aVal = getSummedHours(aVal, currentMonthIndex, selectedYear);
        bVal = getSummedHours(bVal, currentMonthIndex, selectedYear);
      }

      if (sortColumn === 'hourRate' && companyHourRate) {
        aVal =
          getSummedHours(aVal, currentMonthIndex, selectedYear) *
          Number(companyHourRate);
        bVal =
          getSummedHours(bVal, currentMonthIndex, selectedYear) *
          Number(companyHourRate);
      }

      return compareValues(aVal, bVal, sortOrder);
    });
  }, [sortColumn, sortOrder, data, currentMonthIndex, selectedYear]);

  const handleSortChange = (column) => {
    if (sortColumn === column) {
      setSortOrder((prev) => {
        return prev === 'asc' ? 'desc' : 'asc';
      });
    } else {
      setSortColumn(column);
      setSortOrder('asc');
    }
  };

  return {
    sortedData,
    sortColumn,
    sortOrder,
    handleSortChange,
  };
};

export default useSort;
