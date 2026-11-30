import { CONTRACTOR_CATEGORY_LABELS } from '../../../../../../shared/marketing';
import { MarketingOrder } from '../../../../services/marketing-orders-service';
import { User } from '../../../../services/users-service';
import {
  describeSchedule,
  formatDate,
  getCurrentDue,
  getDueState,
} from '../../../../utils/marketingStatus';
import MarketingStatusSelect from '../../../Molecules/MarketingStatusSelect/MarketingStatusSelect';
import UserInitialBatch from '../../../Atoms/UserInitialsBatch/UserInitialsBatch';
import styles from './MarketingOrdersTable.module.css';

type MarketingOrderRowProps = {
  order: MarketingOrder;
  canEdit: boolean;
  isSaving: boolean;
  onOpen: (order: MarketingOrder) => void;
  onStatusChange: (
    order: MarketingOrder,
    status: MarketingOrder['status']
  ) => void;
};

function MarketingOrderRow({
  order,
  canEdit,
  isSaving,
  onOpen,
  onStatusChange,
}: MarketingOrderRowProps) {
  // The date of the stage the order is in now (or the next one).
  const due = getCurrentDue(order);
  const dueState = due ? getDueState(due.date) : 'ok';
  const dueTitle = [
    due ? `${due.label}: ${formatDate(due.date)}` : '',
    describeSchedule(order),
  ]
    .filter(Boolean)
    .join('\n\n');

  return (
    <div className={styles.row}>
      <span />
      <span className={styles.number}>{order.searchID}</span>
      <button
        type="button"
        className={styles.titleButton}
        title={order.title}
        onClick={() => onOpen(order)}
      >
        {order.title}
      </button>
      <span className={styles.cell}>{order.company?.name}</span>
      <span className={styles.chips}>
        {order.types.map((type) => (
          <span key={type} className={styles.chip}>
            {CONTRACTOR_CATEGORY_LABELS[type]}
          </span>
        ))}
      </span>
      <span className={styles.cell}>
        {order.contractors.map((c) => c.name).join(', ')}
      </span>
      <span>
        <MarketingStatusSelect
          label={`Status ${order.searchID}`}
          value={order.status}
          disabled={!canEdit || isSaving}
          onChange={(status) => onStatusChange(order, status)}
        />
      </span>
      <span
        className={`${styles.due} ${styles[dueState]}`}
        title={dueTitle || undefined}
      >
        {due && (
          <>
            <span>{formatDate(due.date)}</span>
            <span className={styles.dueLabel}>{due.label}</span>
          </>
        )}
      </span>
      <span className={styles.avatars}>
        {order.members.map((member) => (
          <UserInitialBatch key={member._id} user={member as User} isSmaller />
        ))}
      </span>
    </div>
  );
}

export default MarketingOrderRow;
