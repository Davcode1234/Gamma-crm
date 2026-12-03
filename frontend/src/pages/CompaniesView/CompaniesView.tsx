import { useCompaniesTab } from '../../components/Molecules/CompaniesTabs/CompaniesTabs';
import CompaniesClientsView from '../CompaniesClientsView/CompaniesClientsView';
import ContractorsView from '../ContractorsView/ContractorsView';

function CompaniesView() {
  const activeTab = useCompaniesTab();

  return activeTab === 'podwykonawcy' ? (
    <ContractorsView />
  ) : (
    <CompaniesClientsView />
  );
}

export default CompaniesView;
