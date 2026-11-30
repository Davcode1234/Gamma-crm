import {
  ISSUERS,
  ISSUER_LABELS,
  Issuer,
  MARKETING_ORDER_STATUSES,
  MARKETING_ORDER_STATUS_LABELS,
  MARKETING_ORDER_TYPES,
  CONTRACTOR_CATEGORY_LABELS,
  MarketingOrderStatus,
} from '../../../../../../shared/marketing';
import { MarketingOrder } from '../../../../services/marketing-orders-service';
import useMarketingOrderForm from '../../../../hooks/useMarketingOrderForm';
import ChipToggleGroup from '../../../Molecules/ChipToggleGroup/ChipToggleGroup';
import ConfirmDeleteButton from '../../../Molecules/ConfirmDeleteButton/ConfirmDeleteButton';
import MemberPicker from '../../../Molecules/MemberPicker/MemberPicker';
import ScheduleEditor from '../../../Molecules/ScheduleEditor/ScheduleEditor';
import styles from '../MarketingForm.module.css';

type MarketingOrderFormProps = {
  order: MarketingOrder | null;
  campaignId?: string;
  onDone: () => void;
};

const typeOptions = MARKETING_ORDER_TYPES.map((value) => ({
  value,
  label: CONTRACTOR_CATEGORY_LABELS[value],
}));

// Add a new marketing order (order = null) or edit an existing one.
function MarketingOrderForm({
  order,
  campaignId,
  onDone,
}: MarketingOrderFormProps) {
  const {
    values,
    setField,
    toggleIn,
    selectCampaign,
    selectCompany,
    isInherited,
    selectedCampaign,
    campaigns,
    companies,
    staffUsers,
    clientPersonOptions,
    contractorOptions,
    error,
    isSaving,
    submit,
    duplicate,
    remove,
    isArchived,
    toggleArchive,
    schedule,
  } = useMarketingOrderForm(order, campaignId, onDone);

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className={styles.header}>
        <h2 className={styles.title}>
          {order ? 'Edytuj zlecenie' : 'Nowe zlecenie'}
        </h2>
        {order && <span className={styles.searchId}>{order.searchID}</span>}
      </div>

      <div className={styles.grid}>
        <label
          className={`${styles.field} ${styles.full}`}
          htmlFor="order-title"
        >
          <span className={styles.label}>Tytuł *</span>
          <input
            id="order-title"
            className={styles.input}
            value={values.title}
            onChange={(e) => setField('title', e.target.value)}
            placeholder="Długopisy z logo, 500 szt."
          />
        </label>

        <label className={styles.field} htmlFor="order-campaign">
          <span className={styles.label}>Kampania</span>
          <select
            id="order-campaign"
            className={styles.select}
            value={values.campaign}
            onChange={(e) => selectCampaign(e.target.value)}
          >
            <option value="">Bez kampanii (pojedyncze zlecenie)</option>
            {campaigns.map((campaign) => (
              <option key={campaign._id} value={campaign._id}>
                {campaign.name} · {campaign.searchID}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.field} htmlFor="order-status">
          <span className={styles.label}>Status</span>
          <select
            id="order-status"
            className={styles.select}
            value={values.status}
            onChange={(e) =>
              setField('status', e.target.value as MarketingOrderStatus)
            }
          >
            {MARKETING_ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {MARKETING_ORDER_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>

        {isInherited && (
          <p className={`${styles.hint} ${styles.full}`}>
            Firma, zespół, wystawca i ścieżka do dysku pochodzą z kampanii „
            {selectedCampaign?.name}”. Zmienisz je w edycji kampanii.
          </p>
        )}

        <label className={styles.field} htmlFor="order-company">
          <span className={styles.label}>Firma *</span>
          <select
            id="order-company"
            className={styles.select}
            value={values.company}
            disabled={isInherited}
            onChange={(e) => selectCompany(e.target.value)}
          >
            <option value="">Wybierz firmę…</option>
            {companies.map((company) => (
              <option key={company._id} value={company._id}>
                {company.name}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.field} htmlFor="order-client-person">
          <span className={styles.label}>Osoba kontaktowa</span>
          <select
            id="order-client-person"
            className={styles.select}
            value={values.clientPerson}
            onChange={(e) => setField('clientPerson', e.target.value)}
          >
            <option value="">—</option>
            {values.clientPerson &&
              !clientPersonOptions.includes(values.clientPerson) && (
                <option value={values.clientPerson}>
                  {values.clientPerson}
                </option>
              )}
            {clientPersonOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.field} htmlFor="order-deadline">
          <span className={styles.label}>Termin końcowy</span>
          <input
            id="order-deadline"
            type="date"
            className={styles.input}
            value={values.deadline}
            onChange={(e) => setField('deadline', e.target.value)}
          />
        </label>

        <label className={styles.field} htmlFor="order-quantity">
          <span className={styles.label}>Ilość (szt.)</span>
          <input
            id="order-quantity"
            type="number"
            min="0"
            className={styles.input}
            value={values.quantity}
            onChange={(e) => setField('quantity', e.target.value)}
            placeholder="500"
          />
        </label>
      </div>

      <ScheduleEditor schedule={schedule} />

      <ChipToggleGroup
        label="Rodzaj"
        options={typeOptions}
        selected={values.types}
        onToggle={(value) => toggleIn('types', value)}
      />

      <ChipToggleGroup
        label={
          values.types.length
            ? 'Podwykonawcy (pasujący do rodzaju)'
            : 'Podwykonawcy'
        }
        options={contractorOptions.map((c) => ({
          value: c._id,
          label: c.name,
        }))}
        selected={values.contractors}
        onToggle={(value) => toggleIn('contractors', value)}
        emptyText="Brak podwykonawców tego rodzaju. Dodasz ich w Firmy → Podwykonawcy."
      />

      <div className={styles.grid}>
        <MemberPicker
          id="order-members"
          users={staffUsers}
          selected={values.members}
          onToggle={(id) => toggleIn('members', id)}
          disabled={isInherited}
        />

        <fieldset
          className={styles.field}
          style={{ border: 'none', padding: 0, margin: 0 }}
        >
          <legend className={styles.label}>Wystawia</legend>
          <select
            aria-label="Wystawia"
            className={styles.select}
            value={values.issuer}
            disabled={isInherited}
            onChange={(e) => setField('issuer', e.target.value as Issuer)}
          >
            {ISSUERS.map((issuer) => (
              <option key={issuer} value={issuer}>
                {ISSUER_LABELS[issuer]}
              </option>
            ))}
          </select>
        </fieldset>

        <label
          className={`${styles.field} ${styles.full}`}
          htmlFor="order-drive"
        >
          <span className={styles.label}>Ścieżka do dysku</span>
          <input
            id="order-drive"
            className={styles.input}
            value={values.drivePath}
            disabled={isInherited}
            onChange={(e) => setField('drivePath', e.target.value)}
            placeholder="G:/Klienci/Premio/2026/Długopisy"
          />
        </label>

        <label
          className={`${styles.field} ${styles.full}`}
          htmlFor="order-description"
        >
          <span className={styles.label}>Opis</span>
          <textarea
            id="order-description"
            className={styles.textarea}
            value={values.description}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="Kolor nadruku, wymiary, uwagi dla produkcji"
          />
        </label>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.footer}>
        <div className={styles.footerGroup}>
          {order && (
            <ConfirmDeleteButton onConfirm={remove} disabled={isSaving} />
          )}
          {order && (
            <button
              type="button"
              className={styles.secondary}
              disabled={isSaving}
              onClick={duplicate}
            >
              Powiel
            </button>
          )}
          {order && (
            <button
              type="button"
              className={styles.secondary}
              disabled={isSaving}
              onClick={toggleArchive}
            >
              {isArchived ? 'Przywróć z archiwum' : 'Do archiwum'}
            </button>
          )}
        </div>
        <div className={styles.footerGroup}>
          <button type="button" className={styles.secondary} onClick={onDone}>
            Anuluj
          </button>
          <button type="submit" className={styles.primary} disabled={isSaving}>
            {isSaving ? 'Zapisywanie…' : 'Zapisz'}
          </button>
        </div>
      </div>
    </form>
  );
}

export default MarketingOrderForm;
