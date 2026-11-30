import {
  MARKETING_ORDER_STATUSES,
  MARKETING_ORDER_STATUS_LABELS,
  MarketingOrderStatus,
} from '../../../../../shared/marketing';
import { STATUS_COLORS } from '../../../utils/marketingStatus';
import styles from './MarketingStatusSelect.module.css';

type MarketingStatusSelectProps = {
  value: MarketingOrderStatus;
  onChange: (status: MarketingOrderStatus) => void;
  disabled?: boolean;
  label: string;
};

// A status select colored like the status chip, used in table rows.
function MarketingStatusSelect({
  value,
  onChange,
  disabled = false,
  label,
}: MarketingStatusSelectProps) {
  const colors = STATUS_COLORS[value];

  return (
    <select
      aria-label={label}
      className={styles.select}
      style={{ backgroundColor: colors.background, color: colors.text }}
      value={value}
      disabled={disabled}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => onChange(e.target.value as MarketingOrderStatus)}
    >
      {MARKETING_ORDER_STATUSES.map((status) => (
        <option key={status} value={status}>
          {MARKETING_ORDER_STATUS_LABELS[status]}
        </option>
      ))}
    </select>
  );
}

export default MarketingStatusSelect;
