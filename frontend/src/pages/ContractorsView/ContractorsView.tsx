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

function ContractorsView() {
  const { contractors, dispatch } = useContractorsContext();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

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
      <ControlBar>
        <ControlBarTitle>Firmy</ControlBarTitle>
        <CompaniesTabs />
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
