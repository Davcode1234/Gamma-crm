import { useEffect, useState } from 'react';
import ViewContainer from '../../components/Atoms/ViewContainer/ViewContainer';
import ListContainer from '../../components/Atoms/ListContainer/ListContainer';
import ListStatus from '../../components/Atoms/ListStatus/ListStatus';
import ControlBar from '../../components/Atoms/ControlBar/ControlBar';
import ControlBarTitle from '../../components/Atoms/ControlBar/Title/ControlBarTitle';
import CompaniesTabs from '../../components/Molecules/CompaniesTabs/CompaniesTabs';
import ContractorTile, {
  ContractorTileHeader,
} from '../../components/Organisms/ContractorTile/ContractorTile';
import { getContractors } from '../../services/contractors-service';
import useContractorsContext from '../../hooks/Context/useContractorsContext';
import useModal from '../../hooks/useModal';
import useAuth from '../../hooks/useAuth';
import ModalTemplate from '../../components/Templates/ModalTemplate/ModalTemplate';
import CTA from '../../components/Atoms/CTA/CTA';
import hasRole from '../../utils/hasRole';
import ContractorForm from '../../components/Organisms/ContractorForm/ContractorForm';

function ContractorsView() {
  const { contractors, dispatch } = useContractorsContext();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { showModal, exitAnim, openModal, closeModal } = useModal();
  const { user } = useAuth();

  useEffect(() => {
    const fetchContractors = async () => {
      try {
        const list = await getContractors();
        dispatch({ type: 'SET_CONTRACTORS', payload: list });
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Nie udało się pobrać listy');
      } finally {
        setIsLoading(false);
      }
    };
    fetchContractors();
  }, [dispatch]);

  return (
    <>
      <ModalTemplate
        isOpen={showModal}
        onClose={closeModal}
        exitAnim={exitAnim}
      >
        <h2>Dodaj podwykonawcę</h2>

        <ContractorForm onSaved={closeModal} />
      </ModalTemplate>
      <ControlBar>
        <ControlBarTitle>Firmy</ControlBarTitle>
        <CompaniesTabs />
        {hasRole(user, ['admin', 'marketing']) && (
          <CTA onClick={openModal}>Dodaj podwykonawcę</CTA>
        )}
      </ControlBar>
      <ViewContainer>
        <ListContainer>
          <ContractorTileHeader />
          <ListStatus
            isLoading={isLoading}
            error={error}
            isEmpty={contractors.length === 0}
            emptyText="Brak podwykonawców"
          >
            {contractors.map((contractor, index) => (
              <ContractorTile
                key={contractor._id}
                contractor={contractor}
                index={index}
              />
            ))}
          </ListStatus>
        </ListContainer>
      </ViewContainer>
    </>
  );
}

export default ContractorsView;
