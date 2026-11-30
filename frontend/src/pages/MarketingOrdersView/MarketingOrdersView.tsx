import { useState } from 'react';
import { Icon } from '@iconify/react';
import ControlBar from '../../components/Atoms/ControlBar/ControlBar';
import ControlBarTitle from '../../components/Atoms/ControlBar/Title/ControlBarTitle';
import SearchInput from '../../components/Atoms/ControlBar/SearchInput/SearchInput';
import ViewContainer from '../../components/Atoms/ViewContainer/ViewContainer';
import ListContainer from '../../components/Atoms/ListContainer/ListContainer';
import CTA from '../../components/Atoms/CTA/CTA';
import ModalTemplate from '../../components/Templates/ModalTemplate/ModalTemplate';
import MarketingOrderForm from '../../components/Organisms/Marketing/MarketingOrderForm/MarketingOrderForm';
import MarketingCampaignForm from '../../components/Organisms/Marketing/MarketingCampaignForm/MarketingCampaignForm';
import MarketingOrderRow from '../../components/Organisms/Marketing/MarketingOrdersTable/MarketingOrderRow';
import MarketingCampaignRow from '../../components/Organisms/Marketing/MarketingOrdersTable/MarketingCampaignRow';
import MarketingFiltersDropdown from '../../components/Organisms/Marketing/MarketingFiltersDropdown/MarketingFiltersDropdown';
import useUsersContext from '../../hooks/Context/useUsersContext';
import tableStyles from '../../components/Organisms/Marketing/MarketingOrdersTable/MarketingOrdersTable.module.css';
import useMarketingData from '../../hooks/useMarketingData';
import useMarketingOrderFilters, {
  OrderKind,
} from '../../hooks/useMarketingOrderFilters';
import useMarketingOrderStatus from '../../hooks/useMarketingOrderStatus';
import useMarketingOrdersContext from '../../hooks/Context/useMarketingOrdersContext';
import useMarketingCampaignsContext from '../../hooks/Context/useMarketingCampaignsContext';
import useModal from '../../hooks/useModal';
import useAuth from '../../hooks/useAuth';
import hasRole from '../../utils/hasRole';
import { MarketingOrder } from '../../services/marketing-orders-service';
import { MarketingCampaign } from '../../services/marketing-campaigns-service';
import styles from './MarketingOrdersView.module.css';

// What the modal shows right now.
type ModalContent =
  | { kind: 'order'; order: MarketingOrder | null; campaignId?: string }
  | { kind: 'campaign'; campaign: MarketingCampaign | null };

// The toggle above the table. The first three show active orders and
// campaigns; "Archiwum" shows the archived ones (all kinds).
type Tab = OrderKind | 'archive';

const tabs: { id: Tab; label: string }[] = [
  { id: 'all', label: 'Wszystko' },
  { id: 'campaigns', label: 'Kampanie' },
  { id: 'single', label: 'Pojedyncze' },
  { id: 'archive', label: 'Archiwum' },
];

// Marketing orders and campaigns: one table where campaigns open like an
// accordion and standalone orders sit between them, newest first.
function MarketingOrdersView() {
  // false: active orders and campaigns, true: the archive.
  const [archived, setArchived] = useState(false);
  const { isLoading, isError } = useMarketingData(archived);
  const { orders } = useMarketingOrdersContext();
  const { campaigns } = useMarketingCampaignsContext();
  const { users } = useUsersContext();
  const filters = useMarketingOrderFilters(orders, campaigns);
  const { rows, search, setSearch, kind, setKind } = filters;
  const {
    changeStatus,
    savingId,
    error: statusError,
  } = useMarketingOrderStatus();
  const { showModal, exitAnim, openModal, closeModal } = useModal();
  const [modal, setModal] = useState<ModalContent | null>(null);
  const { user } = useAuth();
  const canEdit = hasRole(user, ['admin', 'marketing']);
  const people = users.filter((u) => !u.roles?.includes('client'));

  const open = (content: ModalContent) => {
    setModal(content);
    openModal();
  };

  const selectTab = (tab: Tab) => {
    setArchived(tab === 'archive');
    setKind(tab === 'archive' ? 'all' : tab);
  };

  const openOrder = (order: MarketingOrder) =>
    canEdit && open({ kind: 'order', order });

  const renderModal = () => {
    if (!modal) return <span />;
    if (modal.kind === 'campaign') {
      return (
        <MarketingCampaignForm
          key={modal.campaign?._id ?? 'new-campaign'}
          campaign={modal.campaign}
          ordersCount={
            orders.filter((o) => o.campaign?._id === modal.campaign?._id).length
          }
          onDone={closeModal}
        />
      );
    }
    return (
      <MarketingOrderForm
        key={modal.order?._id ?? `new-order-${modal.campaignId ?? ''}`}
        order={modal.order}
        campaignId={modal.campaignId}
        onDone={closeModal}
      />
    );
  };

  const renderRows = () => {
    if (isError) {
      return (
        <p className={styles.state}>
          Nie udało się pobrać zleceń. Odśwież stronę.
        </p>
      );
    }
    if (isLoading) {
      return (
        <div className={styles.state}>
          <Icon icon="line-md:loading-twotone-loop" width="60" height="60" />
        </div>
      );
    }
    if (orders.length === 0 && campaigns.length === 0 && archived) {
      return (
        <div className={styles.state}>
          <p className={styles.stateTitle}>Archiwum jest puste</p>
          <p>
            Zakończone zlecenia i kampanie przeniesiesz tu przyciskiem „Do
            archiwum” w ich edycji.
          </p>
        </div>
      );
    }
    if (orders.length === 0 && campaigns.length === 0) {
      return (
        <div className={styles.state}>
          <p className={styles.stateTitle}>Dodaj pierwsze zlecenie</p>
          <p>
            Małe zlecenie dodasz od razu. Dla większej akcji z kilkoma
            podwykonawcami najpierw utwórz kampanię.
          </p>
        </div>
      );
    }
    if (rows.length === 0) {
      return (
        <p className={styles.state}>Nic nie pasuje do wybranych filtrów.</p>
      );
    }
    return rows.map((row) =>
      row.kind === 'campaign' ? (
        <MarketingCampaignRow
          key={row.campaign._id}
          campaign={row.campaign}
          orders={row.orders}
          canEdit={canEdit}
          savingId={savingId}
          onOpenCampaign={(campaign) => open({ kind: 'campaign', campaign })}
          onOpenOrder={openOrder}
          onAddOrder={(campaign) =>
            open({ kind: 'order', order: null, campaignId: campaign._id })
          }
          onStatusChange={changeStatus}
        />
      ) : (
        <MarketingOrderRow
          key={row.order._id}
          order={row.order}
          canEdit={canEdit}
          isSaving={savingId === row.order._id}
          onOpen={openOrder}
          onStatusChange={changeStatus}
        />
      )
    );
  };

  return (
    <>
      <ModalTemplate
        isOpen={showModal}
        onClose={closeModal}
        exitAnim={exitAnim}
      >
        {renderModal()}
      </ModalTemplate>

      <ControlBar>
        <ControlBarTitle>Marketing</ControlBarTitle>
        <div className={styles.kinds} role="group" aria-label="Rodzaj wpisów">
          {tabs.map((tab) => {
            const isOn = archived ? tab.id === 'archive' : kind === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isOn}
                className={isOn ? styles.kindOn : styles.kind}
                onClick={() => selectTab(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <div className={styles.searchContainer}>
          <SearchInput
            aria-label="Szukaj zlecenia"
            placeholder="Szukaj: tytuł, numer, firma"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className={styles.buttons}>
          <MarketingFiltersDropdown
            people={people}
            currentUserId={user?.[0]?._id}
            years={filters.years}
            status={filters.status}
            setStatus={filters.setStatus}
            person={filters.person}
            setPerson={filters.setPerson}
            month={filters.month}
            setMonth={filters.setMonth}
            year={filters.year}
            setYear={filters.setYear}
            clearFilters={filters.clearFilters}
          />
          {canEdit && !archived && (
            <>
              <CTA onClick={() => open({ kind: 'campaign', campaign: null })}>
                Nowa kampania
              </CTA>
              <CTA onClick={() => open({ kind: 'order', order: null })}>
                Nowe zlecenie
              </CTA>
            </>
          )}
        </div>
      </ControlBar>

      {statusError && <p className={styles.error}>{statusError}</p>}

      <ViewContainer>
        <ListContainer>
          <div className={tableStyles.header}>
            <span />
            <span>Nr</span>
            <span>Tytuł</span>
            <span>Firma</span>
            <span>Rodzaj</span>
            <span>Podwykonawcy</span>
            <span>Status</span>
            <span>Termin</span>
            <span>Zespół</span>
          </div>
          <>{renderRows()}</>
        </ListContainer>
      </ViewContainer>
    </>
  );
}

export default MarketingOrdersView;
