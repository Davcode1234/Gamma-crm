import {
  CONTRACTOR_CATEGORIES,
  CONTRACTOR_CATEGORY_LABELS,
  ContractorCategory,
} from '../../../../../../shared/marketing';
import { ContractorType } from '../../../../services/contractors-service';
import useContractorForm from '../../../../hooks/useContractorForm';
import ChipToggleGroup from '../../../Molecules/ChipToggleGroup/ChipToggleGroup';
import ConfirmDeleteButton from '../../../Molecules/ConfirmDeleteButton/ConfirmDeleteButton';
import styles from '../../Marketing/MarketingForm.module.css';

type ContractorFormProps = {
  contractor: ContractorType | null;
  canDelete: boolean;
  onDone: () => void;
};

const categoryOptions = CONTRACTOR_CATEGORIES.map((value) => ({
  value,
  label: CONTRACTOR_CATEGORY_LABELS[value],
}));

// Add a new contractor (contractor = null) or edit an existing one.
function ContractorForm({
  contractor,
  canDelete,
  onDone,
}: ContractorFormProps) {
  const {
    values,
    setField,
    toggleCategory,
    addContactPerson,
    updateContactPerson,
    removeContactPerson,
    duplicateWarning,
    error,
    isSaving,
    submit,
    remove,
  } = useContractorForm(contractor, onDone);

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
          {contractor ? 'Edytuj podwykonawcę' : 'Dodaj podwykonawcę'}
        </h2>
      </div>

      <div className={styles.grid}>
        <label
          className={`${styles.field} ${styles.full}`}
          htmlFor="contractor-name"
        >
          <span className={styles.label}>Nazwa *</span>
          <input
            id="contractor-name"
            className={styles.input}
            value={values.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="Drukarnia Kowalski"
          />
          {duplicateWarning && (
            <p className={styles.warning}>{duplicateWarning}</p>
          )}
        </label>
        <label className={styles.field} htmlFor="contractor-nip">
          <span className={styles.label}>NIP</span>
          <input
            id="contractor-nip"
            className={styles.input}
            value={values.nip}
            onChange={(e) => setField('nip', e.target.value)}
            placeholder="PL1234567890"
          />
        </label>
        <label className={styles.field} htmlFor="contractor-website">
          <span className={styles.label}>Strona</span>
          <input
            id="contractor-website"
            className={styles.input}
            value={values.website}
            onChange={(e) => setField('website', e.target.value)}
            placeholder="drukarnia.pl"
          />
        </label>
        <label
          className={`${styles.field} ${styles.full}`}
          htmlFor="contractor-address"
        >
          <span className={styles.label}>Adres</span>
          <input
            id="contractor-address"
            className={styles.input}
            value={values.address}
            onChange={(e) => setField('address', e.target.value)}
            placeholder="ul. Przemysłowa 5, Poznań"
          />
        </label>
      </div>

      <ChipToggleGroup
        label="Kategorie"
        options={categoryOptions}
        selected={values.categories}
        onToggle={(value) => toggleCategory(value as ContractorCategory)}
      />

      <div className={styles.field}>
        <span className={styles.label}>Osoby kontaktowe</span>
        <div className={styles.rowList}>
          {values.contactPersons.map((person, index) => (
            <div className={styles.row} key={index}>
              <input
                aria-label="Imię i nazwisko"
                className={styles.input}
                value={person.name ?? ''}
                onChange={(e) =>
                  updateContactPerson(index, 'name', e.target.value)
                }
                placeholder="Imię i nazwisko"
              />
              <input
                aria-label="Email"
                className={styles.input}
                value={person.email ?? ''}
                onChange={(e) =>
                  updateContactPerson(index, 'email', e.target.value)
                }
                placeholder="Email"
              />
              <input
                aria-label="Telefon"
                className={styles.input}
                value={person.phone ?? ''}
                onChange={(e) =>
                  updateContactPerson(index, 'phone', e.target.value)
                }
                placeholder="Telefon"
              />
              <button
                type="button"
                className={styles.iconButton}
                aria-label="Usuń osobę"
                onClick={() => removeContactPerson(index)}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            className={styles.linkButton}
            onClick={addContactPerson}
          >
            + Dodaj osobę
          </button>
        </div>
      </div>

      <label className={styles.field} htmlFor="contractor-notes">
        <span className={styles.label}>Uwagi</span>
        <textarea
          id="contractor-notes"
          className={styles.textarea}
          value={values.notes}
          onChange={(e) => setField('notes', e.target.value)}
          placeholder="Np. długi czas realizacji, minimalne zamówienie 500 szt."
        />
      </label>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.footer}>
        <div className={styles.footerGroup}>
          {contractor && canDelete && (
            <ConfirmDeleteButton onConfirm={remove} disabled={isSaving} />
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

export default ContractorForm;
