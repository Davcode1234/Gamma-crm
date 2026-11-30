import {
  ISSUERS,
  ISSUER_LABELS,
  Issuer,
} from '../../../../../../shared/marketing';
import { MarketingCampaign } from '../../../../services/marketing-campaigns-service';
import useMarketingCampaignForm from '../../../../hooks/useMarketingCampaignForm';
import ConfirmDeleteButton from '../../../Molecules/ConfirmDeleteButton/ConfirmDeleteButton';
import MemberPicker from '../../../Molecules/MemberPicker/MemberPicker';
import { ordersLabel } from '../../../../utils/marketingStatus';
import styles from '../MarketingForm.module.css';

type MarketingCampaignFormProps = {
  campaign: MarketingCampaign | null;
  ordersCount: number;
  onDone: () => void;
};

// Add a new campaign (campaign = null) or edit an existing one.
function MarketingCampaignForm({
  campaign,
  ordersCount,
  onDone,
}: MarketingCampaignFormProps) {
  const {
    values,
    setField,
    selectCompany,
    toggleMember,
    companies,
    staffUsers,
    clientPersonOptions,
    error,
    isSaving,
    submit,
    duplicate,
    remove,
    isArchived,
    toggleArchive,
  } = useMarketingCampaignForm(campaign, onDone);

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
          {campaign ? 'Edytuj kampanię' : 'Nowa kampania'}
        </h2>
        {campaign && (
          <span className={styles.searchId}>{campaign.searchID}</span>
        )}
      </div>

      {campaign && ordersCount > 0 && (
        <p className={styles.hint}>
          Zmiana firmy, zespołu, wystawcy albo ścieżki do dysku obejmie też
          zlecenia tej kampanii ({ordersLabel(ordersCount)}).
        </p>
      )}

      <div className={styles.grid}>
        <label
          className={`${styles.field} ${styles.full}`}
          htmlFor="campaign-name"
        >
          <span className={styles.label}>Nazwa *</span>
          <input
            id="campaign-name"
            className={styles.input}
            value={values.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="Kampania Premio 2026"
          />
        </label>

        <label className={styles.field} htmlFor="campaign-company">
          <span className={styles.label}>Firma *</span>
          <select
            id="campaign-company"
            className={styles.select}
            value={values.company}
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

        <label className={styles.field} htmlFor="campaign-client-person">
          <span className={styles.label}>Osoba kontaktowa</span>
          <select
            id="campaign-client-person"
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

        <label className={styles.field} htmlFor="campaign-deadline">
          <span className={styles.label}>Termin końcowy</span>
          <input
            id="campaign-deadline"
            type="date"
            className={styles.input}
            value={values.deadline}
            onChange={(e) => setField('deadline', e.target.value)}
          />
        </label>

        <label className={styles.field} htmlFor="campaign-issuer">
          <span className={styles.label}>Wystawia</span>
          <select
            id="campaign-issuer"
            className={styles.select}
            value={values.issuer}
            onChange={(e) => setField('issuer', e.target.value as Issuer)}
          >
            {ISSUERS.map((issuer) => (
              <option key={issuer} value={issuer}>
                {ISSUER_LABELS[issuer]}
              </option>
            ))}
          </select>
        </label>

        <div className={styles.full}>
          <MemberPicker
            id="campaign-members"
            users={staffUsers}
            selected={values.members}
            onToggle={toggleMember}
          />
        </div>

        <label
          className={`${styles.field} ${styles.full}`}
          htmlFor="campaign-drive"
        >
          <span className={styles.label}>Ścieżka do dysku</span>
          <input
            id="campaign-drive"
            className={styles.input}
            value={values.drivePath}
            onChange={(e) => setField('drivePath', e.target.value)}
            placeholder="G:/Klienci/Premio/2026"
          />
        </label>

        <label
          className={`${styles.field} ${styles.full}`}
          htmlFor="campaign-description"
        >
          <span className={styles.label}>Opis</span>
          <textarea
            id="campaign-description"
            className={styles.textarea}
            value={values.description}
            onChange={(e) => setField('description', e.target.value)}
          />
        </label>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.footer}>
        <div className={styles.footerGroup}>
          {campaign && (
            <ConfirmDeleteButton
              onConfirm={remove}
              disabled={isSaving}
              label="Usuń kampanię"
            />
          )}
          {campaign && (
            <button
              type="button"
              className={styles.secondary}
              disabled={isSaving}
              onClick={duplicate}
            >
              Powiel ze zleceniami
            </button>
          )}
          {campaign && (
            <button
              type="button"
              className={styles.secondary}
              disabled={isSaving}
              onClick={toggleArchive}
            >
              {isArchived ? 'Przywróć z archiwum' : 'Do archiwum ze zleceniami'}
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
      {campaign && (
        <p className={styles.hint}>
          Usunięcie kampanii nie usuwa jej zleceń: zostają jako pojedyncze.
          Archiwizacja przenosi kampanię razem ze zleceniami.
        </p>
      )}
    </form>
  );
}

export default MarketingCampaignForm;
