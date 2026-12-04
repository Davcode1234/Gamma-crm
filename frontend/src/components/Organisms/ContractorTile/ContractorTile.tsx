import TileWrapper from '../../Atoms/TileWrapper/TileWrapper';
import InfoBar from '../../Atoms/InfoBar/InfoBar';
import { CONTRACTOR_CATEGORY_LABELS } from '../../../../../shared/marketing';
import { ContractorType } from '../../../services/contractors-service';
import styles from './ContractorTile.module.css';

type ContractorTileProps = {
  contractor: ContractorType;
  index: number;
};

const COLUMNS = ['Nazwa', 'Kategorie', 'NIP', 'Kontakt', 'Strona'];

// Column headers for the list. Uses the tile's grid, so they line up.
export function ContractorTileHeader() {
  return (
    <InfoBar>
      <div className={styles.contractorTileContainer}>
        {COLUMNS.map((column) => (
          <div key={column} className={styles.headerElement}>
            <p>{column}</p>
          </div>
        ))}
      </div>
    </InfoBar>
  );
}

function ContractorTile({ contractor, index }: ContractorTileProps) {
  const firstContact = contractor.contactPersons[0];
  const contactText = firstContact
    ? [firstContact.name, firstContact.phone].filter(Boolean).join(' · ')
    : '';

  return (
    <TileWrapper index={index}>
      <div className={styles.contractorTileContainer}>
        <div className={styles.tileElement}>
          <p>{contractor.name}</p>
        </div>
        <div className={styles.categories}>
          {contractor.categories.map((category) => (
            <span key={category} className={styles.category}>
              {CONTRACTOR_CATEGORY_LABELS[category]}
            </span>
          ))}
        </div>
        <div className={styles.tileElement}>
          <p>{contractor.nip}</p>
        </div>
        <div className={styles.tileElement}>
          <p>{contactText}</p>
        </div>
        <div className={styles.tileElement}>
          <p>{contractor.website}</p>
        </div>
      </div>
    </TileWrapper>
  );
}

export default ContractorTile;
