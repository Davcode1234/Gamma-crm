import ControlBar from '../../components/Atoms/ControlBar/ControlBar';
import ControlBarTitle from '../../components/Atoms/ControlBar/Title/ControlBarTitle';
import CompaniesTabs, {
  useCompaniesTab,
} from '../../components/Molecules/CompaniesTabs/CompaniesTabs';
import CompaniesClientsView from '../CompaniesClientsView/CompaniesClientsView';

function CompaniesView() {
  const activeTab = useCompaniesTab();
  return activeTab === 'podwykonawcy' ? (
    <>
      <ControlBar>
        <ControlBarTitle>Firmy</ControlBarTitle>

        <CompaniesTabs />
      </ControlBar>
      <p>Wkrótce</p>
    </>
  ) : (
    <CompaniesClientsView />
  );
}

export default CompaniesView;
