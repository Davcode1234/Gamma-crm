import { useState } from 'react';
import { Icon } from '@iconify/react';
import { MARKETING_ORDER_STATUS_LABELS } from '../../../../../../shared/marketing';
import { MarketingCampaign } from '../../../../services/marketing-campaigns-service';
import { MarketingOrder } from '../../../../services/marketing-orders-service';
import { User } from '../../../../services/users-service';
import {
  formatDate,
  getCampaignProgress,
  ordersLabel,
  STATUS_BAR_COLORS,
} from '../../../../utils/marketingStatus';
import UserInitialBatch from '../../../Atoms/UserInitialsBatch/UserInitialsBatch';
import MarketingOrderRow from './MarketingOrderRow';
import styles from './MarketingOrdersTable.module.css';

type MarketingCampaignRowProps = {
  campaign: MarketingCampaign;
  orders: MarketingOrder[];
  canEdit: boolean;
  savingId: string | null;
  onOpenCampaign: (campaign: MarketingCampaign) => void;
  onOpenOrder: (order: MarketingOrder) => void;
  onAddOrder: (campaign: MarketingCampaign) => void;
  onStatusChange: (
    order: MarketingOrder,
    status: MarketingOrder['status']
  ) => void;
};

// A campaign line with a progress bar; opens like an accordion to show
// its orders.
function MarketingCampaignRow({
  campaign,
  orders,
  canEdit,
  savingId,
  onOpenCampaign,
  onOpenOrder,
  onAddOrder,
  onStatusChange,
}: MarketingCampaignRowProps) {
  const [isOpen, setIsOpen] = useState(false);
  const progress = getCampaignProgress(orders);
  const deadline = progress.nextDeadline ?? campaign.deadline;
  const listId = `campaign-orders-${campaign._id}`;

  return (
    <>
      <div className={styles.campaignRow}>
        <button
          type="button"
          className={styles.expander}
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-label={isOpen ? 'Zwiń kampanię' : 'Rozwiń kampanię'}
          onClick={() => setIsOpen((open) => !open)}
        >
          <Icon
            icon={isOpen ? 'mdi:chevron-down' : 'mdi:chevron-right'}
            width="20"
            height="20"
          />
        </button>
        <span className={styles.number}>{campaign.searchID}</span>
        <button
          type="button"
          className={styles.titleButton}
          title={campaign.name}
          onClick={() => (canEdit ? onOpenCampaign(campaign) : setIsOpen(true))}
        >
          {campaign.name}
        </button>
        <span className={styles.cell}>{campaign.company?.name}</span>
        <span className={styles.progress}>
          <span
            className={styles.bar}
            role="img"
            aria-label={progress.segments
              .map(
                (s) => `${MARKETING_ORDER_STATUS_LABELS[s.status]}: ${s.count}`
              )
              .join(', ')}
          >
            {progress.segments.map((segment) => (
              <span
                key={segment.status}
                title={`${MARKETING_ORDER_STATUS_LABELS[segment.status]}: ${
                  segment.count
                }`}
                style={{
                  flex: segment.count,
                  backgroundColor: STATUS_BAR_COLORS[segment.status],
                }}
              />
            ))}
          </span>
          <span className={styles.barLabel}>
            {progress.sent} / {progress.total} wysłane
          </span>
        </span>
        <span className={styles.barLabel}>{ordersLabel(progress.total)}</span>
        <span className={styles.cell}>{formatDate(deadline)}</span>
        <span className={styles.avatars}>
          {campaign.members.map((member) => (
            <UserInitialBatch
              key={member._id}
              user={member as User}
              isSmaller
            />
          ))}
        </span>
      </div>

      {isOpen && (
        <div className={styles.campaignOrders} id={listId}>
          {orders.length === 0 && (
            <p className={styles.emptyCampaign}>
              Kampania nie ma jeszcze zleceń.
            </p>
          )}
          {orders.map((order) => (
            <MarketingOrderRow
              key={order._id}
              order={order}
              canEdit={canEdit}
              isSaving={savingId === order._id}
              onOpen={onOpenOrder}
              onStatusChange={onStatusChange}
            />
          ))}
          {canEdit && (
            <button
              type="button"
              className={styles.addToCampaign}
              onClick={() => onAddOrder(campaign)}
            >
              + Dodaj zlecenie do kampanii
            </button>
          )}
        </div>
      )}
    </>
  );
}

export default MarketingCampaignRow;
