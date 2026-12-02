import { useSearchParams } from 'react-router-dom';
import styles from './CompaniesTabs.module.css';

export type CompaniesTab = 'klienci' | 'podwykonawcy';

export const useCompaniesTab = () => {
  const [searchParams] = useSearchParams();
  if (searchParams.get('typ') === 'podwykonawcy') return 'podwykonawcy';
  return 'klienci';
};

function CompaniesTabs() {
  //   const [searchParams] = useSearchParams();
  //   const activeTab = useCompaniesTab();

  const tabs: { id: CompaniesTab; label: string }[] = [
    { id: 'klienci', label: 'Klienci' },
    { id: 'podwykonawcy', label: 'Podwykonawcy' },
  ];
  return (
    <div className={styles.tabs}>
      {tabs.map((tab) => {
        return (
          <button type="button" role="tab" key={tab.id}>
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export default CompaniesTabs;
