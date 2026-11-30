import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import {
  CONTRACTOR_CATEGORIES,
  CONTRACTOR_CATEGORY_LABELS,
  ContractorCategory,
} from '../../../../../../shared/marketing';
import ControlBar from '../../../Atoms/ControlBar/ControlBar';
import ControlBarTitle from '../../../Atoms/ControlBar/Title/ControlBarTitle';
import SearchInput from '../../../Atoms/ControlBar/SearchInput/SearchInput';
import ViewContainer from '../../../Atoms/ViewContainer/ViewContainer';
import ListContainer from '../../../Atoms/ListContainer/ListContainer';
import CTA from '../../../Atoms/CTA/CTA';
import ModalTemplate from '../../../Templates/ModalTemplate/ModalTemplate';
import CompaniesTabs from '../../../Molecules/CompaniesTabs/CompaniesTabs';
import ContractorTile from '../ContractorTile/ContractorTile';
import ContractorForm from '../ContractorForm/ContractorForm';
import useContractorsContext from '../../../../hooks/Context/useContractorsContext';
import useModal from '../../../../hooks/useModal';
import useAuth from '../../../../hooks/useAuth';
import hasRole from '../../../../utils/hasRole';
import {
  ContractorType,
  getContractors,
} from '../../../../services/contractors-service';
import styles from './ContractorsView.module.css';

// The "Podwykonawcy" tab of the Firmy view.
function ContractorsView() {
  const { contractors, dispatch } = useContractorsContext();
  const { user } = useAuth();
  const { showModal, exitAnim, openModal, closeModal } = useModal();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ContractorCategory | ''>('');
  const [editedContractor, setEditedContractor] =
    useState<ContractorType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const canEdit = hasRole(user, ['admin', 'marketing']);
  const canDelete = hasRole(user, ['admin']);

  useEffect(() => {
    getContractors()
      .then((list) => dispatch({ type: 'SET_CONTRACTORS', payload: list }))
      .catch(() => setIsError(true))
      .finally(() => setIsLoading(false));
  }, [dispatch]);

  // The whole list is already loaded, so search and filter run locally.
  const shownContractors = contractors.filter(
    (contractor) =>
      contractor.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (!category || contractor.categories.includes(category))
  );

  const openForm = (contractor: ContractorType | null) => {
    if (!canEdit) return;
    setEditedContractor(contractor);
    openModal();
  };

  const renderList = () => {
    if (isError) {
      return (
        <p className={styles.state}>Nie udało się pobrać podwykonawców.</p>
      );
    }
    if (isLoading) {
      return (
        <div className={styles.state}>
          <Icon icon="line-md:loading-twotone-loop" width="60" height="60" />
        </div>
      );
    }
    if (contractors.length === 0) {
      return (
        <div className={styles.state}>
          <p className={styles.stateTitle}>Nie ma jeszcze podwykonawców</p>
          <p>Dodaj pierwszą drukarnię albo dostawcę gadżetów.</p>
          {canEdit && (
            <CTA onClick={() => openForm(null)}>Dodaj podwykonawcę</CTA>
          )}
        </div>
      );
    }
    if (shownContractors.length === 0) {
      return <p className={styles.state}>Nic nie pasuje do wyszukiwania.</p>;
    }
    return shownContractors.map((contractor, index) => (
      <ContractorTile
        key={contractor._id}
        contractor={contractor}
        index={index}
        onOpen={openForm}
      />
    ));
  };

  return (
    <>
      <ModalTemplate
        isOpen={showModal}
        onClose={closeModal}
        exitAnim={exitAnim}
      >
        <ContractorForm
          key={editedContractor?._id ?? 'new'}
          contractor={editedContractor}
          canDelete={canDelete}
          onDone={closeModal}
        />
      </ModalTemplate>

      <ControlBar>
        <ControlBarTitle>Firmy</ControlBarTitle>
        <CompaniesTabs />
        <select
          aria-label="Kategoria"
          className={styles.select}
          value={category}
          onChange={(e) =>
            setCategory(e.target.value as ContractorCategory | '')
          }
        >
          <option value="">Wszystkie kategorie</option>
          {CONTRACTOR_CATEGORIES.map((value) => (
            <option key={value} value={value}>
              {CONTRACTOR_CATEGORY_LABELS[value]}
            </option>
          ))}
        </select>
        <div className={styles.searchContainer}>
          <SearchInput
            aria-label="Szukaj podwykonawcy"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className={styles.buttonsWrapper}>
          {canEdit && (
            <CTA onClick={() => openForm(null)}>Dodaj podwykonawcę</CTA>
          )}
        </div>
      </ControlBar>

      <ViewContainer>
        <ListContainer>
          <div className={styles.header}>
            <span>Nazwa</span>
            <span>Kategorie</span>
            <span>NIP</span>
            <span>Kontakt</span>
            <span>Strona</span>
          </div>
          <>{renderList()}</>
        </ListContainer>
      </ViewContainer>
    </>
  );
}

export default ContractorsView;
