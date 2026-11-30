import { useState } from 'react';
import {
  MARKETING_ORDER_STATUSES,
  MARKETING_ORDER_STATUS_LABELS,
  MarketingOrderStatus,
} from '../../../../../../shared/marketing';
import { months } from '../../../../hooks/useCurrentDate';
import { User } from '../../../../services/users-service';
import CTA from '../../../Atoms/CTA/CTA';
import Overlay from '../../../Atoms/Overlay/Overlay';
import FilterDropdownContainer from '../../../Atoms/FilterDropdownContainer/FilterDropdownContainer';
import DropdownHeader from '../../../Atoms/DropdownHeader/DropdownHeader';
import FiltersClearButton from '../../../Atoms/FiltersClearButton/FiltersClearButton';
import styles from './MarketingFiltersDropdown.module.css';

type MarketingFiltersDropdownProps = {
  people: User[];
  currentUserId?: string;
  years: number[];
  status: MarketingOrderStatus | '';
  setStatus: (status: MarketingOrderStatus | '') => void;
  person: string;
  setPerson: (id: string) => void;
  month: number | '';
  setMonth: (month: number | '') => void;
  year: number | '';
  setYear: (year: number | '') => void;
  clearFilters: () => void;
};

// "Filtry" button in the control bar with a panel like in the other views:
// who, when (month and year the order was added) and in which status.
// The button shows how many of these filters are on.
function MarketingFiltersDropdown({
  people,
  currentUserId,
  years,
  status,
  setStatus,
  person,
  setPerson,
  month,
  setMonth,
  year,
  setYear,
  clearFilters,
}: MarketingFiltersDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isMine = Boolean(currentUserId) && person === currentUserId;
  const activeCount = [person, month, year, status].filter(
    (value) => value !== ''
  ).length;

  return (
    <>
      <CTA aria-expanded={isOpen} onClick={() => setIsOpen((open) => !open)}>
        {activeCount ? `Filtry (${activeCount})` : 'Filtry'}
      </CTA>

      {isOpen && (
        <>
          <Overlay closeFunction={setIsOpen} />
          <FilterDropdownContainer>
            <DropdownHeader>Filtr</DropdownHeader>

            <div className={styles.fields}>
              {currentUserId && (
                <button
                  type="button"
                  aria-pressed={isMine}
                  className={isMine ? styles.mineOn : styles.mine}
                  onClick={() => setPerson(isMine ? '' : currentUserId)}
                >
                  Tylko moje
                </button>
              )}

              <label className={styles.field} htmlFor="marketing-person">
                <span className={styles.label}>Osoba</span>
                <select
                  id="marketing-person"
                  className={styles.select}
                  value={person}
                  onChange={(e) => setPerson(e.target.value)}
                >
                  <option value="">Wszyscy</option>
                  {people.map((user) => (
                    <option key={user._id} value={user._id}>
                      {user.name} {user.lastname}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.field} htmlFor="marketing-month">
                <span className={styles.label}>Miesiąc dodania</span>
                <select
                  id="marketing-month"
                  className={styles.select}
                  value={month}
                  onChange={(e) =>
                    setMonth(
                      e.target.value === '' ? '' : Number(e.target.value)
                    )
                  }
                >
                  <option value="">Wszystkie</option>
                  {months.map((name, index) => (
                    <option key={name} value={index}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.field} htmlFor="marketing-year">
                <span className={styles.label}>Rok dodania</span>
                <select
                  id="marketing-year"
                  className={styles.select}
                  value={year}
                  onChange={(e) =>
                    setYear(e.target.value === '' ? '' : Number(e.target.value))
                  }
                >
                  <option value="">Wszystkie</option>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.field} htmlFor="marketing-status">
                <span className={styles.label}>Status</span>
                <select
                  id="marketing-status"
                  className={styles.select}
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as MarketingOrderStatus | '')
                  }
                >
                  <option value="">Wszystkie</option>
                  {MARKETING_ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {MARKETING_ORDER_STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <FiltersClearButton handleClear={clearFilters} />
          </FilterDropdownContainer>
        </>
      )}
    </>
  );
}

export default MarketingFiltersDropdown;
