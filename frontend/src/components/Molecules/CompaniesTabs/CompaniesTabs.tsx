import { useSearchParams } from 'react-router-dom';
import styles from './CompaniesTabs.module.css';

export type CompaniesTab = 'klienci' | 'podwykonawcy';

// The tab lives in the URL (/firmy?typ=podwykonawcy), so the back button
// and shared links open the right list.
export const useCompaniesTab = (): CompaniesTab => {
  const [searchParams] = useSearchParams();
  return searchParams.get('typ') === 'podwykonawcy'
    ? 'podwykonawcy'
    : 'klienci';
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
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          className={activeTab === tab.id ? styles.activeTab : styles.tab}
          onClick={() =>
            setSearchParams(tab.id === 'klienci' ? {} : { typ: tab.id })
          }
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export default CompaniesTabs;
