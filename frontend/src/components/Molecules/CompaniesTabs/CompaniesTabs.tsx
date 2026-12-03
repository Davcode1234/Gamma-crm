import { useSearchParams } from 'react-router-dom';
import styles from './CompaniesTabs.module.css';

export type CompaniesTab = 'klienci' | 'podwykonawcy';

export const useCompaniesTab = (): CompaniesTab => {
  const [searchParams] = useSearchParams();
  if (searchParams.get('typ') === 'podwykonawcy') return 'podwykonawcy';
  return 'klienci';
};

function CompaniesTabs() {
  const [, setSearchParams] = useSearchParams();
  const activeTab = useCompaniesTab();

  const tabs: { id: CompaniesTab; label: string }[] = [
    { id: 'klienci', label: 'Klienci' },
    { id: 'podwykonawcy', label: 'Podwykonawcy' },
  ];
  return (
    <div className={styles.tabs} role="tablist">
      {tabs.map((tab) => {
        return (
          <button
            type="button"
            role="tab"
            key={tab.id}
            className={activeTab === tab.id ? styles.activeTab : styles.tab}
            aria-selected={activeTab === tab.id}
            onClick={() => {
              tab.id === 'klienci'
                ? setSearchParams({})
                : setSearchParams({ typ: tab.id });
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export default CompaniesTabs;
