import { CONTRACTOR_CATEGORY_LABELS } from '../../../../../../shared/marketing';
import { ContractorType } from '../../../../services/contractors-service';
import styles from './ContractorTile.module.css';

type ContractorTileProps = {
  contractor: ContractorType;
  index: number;
  onOpen: (contractor: ContractorType) => void;
};

// One row of the contractors list. Click opens the edit form.
function ContractorTile({ contractor, index, onOpen }: ContractorTileProps) {
  const firstContact = contractor.contactPersons[0];

  return (
    <button
      type="button"
      className={`${styles.tile} ${index % 2 ? styles.darker : ''}`}
      onClick={() => onOpen(contractor)}
    >
      <span className={styles.name}>{contractor.name}</span>
      <span className={styles.categories}>
        {contractor.categories.map((category) => (
          <span key={category} className={styles.category}>
            {CONTRACTOR_CATEGORY_LABELS[category]}
          </span>
        ))}
      </span>
      <span className={styles.cell}>{contractor.nip}</span>
      <span className={styles.cell}>
        {firstContact
          ? [firstContact.name, firstContact.phone].filter(Boolean).join(' · ')
          : ''}
      </span>
      <span className={styles.cell}>{contractor.website}</span>
    </button>
  );
}

export default ContractorTile;
