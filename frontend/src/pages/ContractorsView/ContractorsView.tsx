import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import styles from './ContractorsView.module.css';
import ViewContainer from '../../components/Atoms/ViewContainer/ViewContainer';
import ListContainer from '../../components/Atoms/ListContainer/ListContainer';
import ControlBar from '../../components/Atoms/ControlBar/ControlBar';
import ControlBarTitle from '../../components/Atoms/ControlBar/Title/ControlBarTitle';
import CompaniesTabs from '../../components/Molecules/CompaniesTabs/CompaniesTabs';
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

  const renderContent = () => {
    if (error) {
      return (
        <div className={styles.iconWrapper}>
          <Icon
            icon="line-md:close-small"
            width="70"
            height="70"
            className={styles.errorIcon}
          />
          <p>{error}</p>
        </div>
      );
    }

    if (isLoading) {
      return (
        <div className={styles.iconWrapper}>
          <Icon
            icon="line-md:loading-twotone-loop"
            width="121"
            height="121"
            className={styles.loadingIcon}
          />
        </div>
      );
    }

    if (contractors.length === 0) {
      return (
        <div className={styles.iconWrapper}>
          <p>Brak podwykonawców</p>
        </div>
      );
    }

    return contractors.map((contractor) => (
      <p key={contractor._id}>{contractor.name}</p>
    ));
  };

  return (
    <>
      <ControlBar>
        <ControlBarTitle>Firmy</ControlBarTitle>
        <CompaniesTabs />
      </ControlBar>
      <ViewContainer>
        <ListContainer>{renderContent()}</ListContainer>
      </ViewContainer>
    </>
  );
}

export default ContractorsView;
