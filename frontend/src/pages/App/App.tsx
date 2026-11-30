import { Routes, Route, Navigate } from 'react-router-dom';
import SignIn from '../../components/Organisms/SignIn/SignIn';
import HomePage from '../HomePage/HomePage';
import MainTemplate from '../../components/Templates/MainTemplate/MainTemplate';
import useAuth from '../../hooks/useAuth';
import UsersView from '../UsersView/UsersView';
import UserProfile from '../UserProfile/UserProfile';
import TaskProfile from '../TaskProfile/TaskProfile';
import CompaniesView from '../CompaniesView/CompaniesView';
import CompanyProfile from '../CompanyProfile/CompanyProfile';
import NotAllowedPage from '../../components/Templates/NotAllowedPage/NotAllowedPage';
import StudioTaskView from '../StudioTaskView/StudioTaskView';
import TasksView from '../TasksView/TasksView';
import ReckoningView from '../ReckoningView/ReckoningView';
import Dashboard from '../Dashboard/Dashboard';
import ClientsView from '../ClientsView/ClientsView';
import ClientProfile from '../ClientProfile/ClientProfile';
import RouteProtection from '../../components/Templates/RouteProtection/RouteProtection';
import hasRole from '../../utils/hasRole';
import UserProfileGuard from '../../components/Templates/UserProfileGuard/UserProfileGuard';
import ClientPortalView from '../ClientPortalView/ClientPortalView';
import MarketingOrdersView from '../MarketingOrdersView/MarketingOrdersView';

function App() {
  const { user } = useAuth();

  // Client accounts only get their read-only portal; every other path
  // redirects there.
  if (user && hasRole(user, ['client'])) {
    return (
      <MainTemplate>
        <Routes>
          <Route path="/moje-zlecenia" element={<ClientPortalView />} />
          <Route path="*" element={<Navigate to="/moje-zlecenia" replace />} />
        </Routes>
      </MainTemplate>
    );
  }

  return user ? (
    <MainTemplate>
      <Routes>
        <Route path="*" element={<HomePage />} />
        <Route path="/403" element={<NotAllowedPage />} />
        <Route path="/signin" element={<Navigate to="/pulpit" />} />
        <Route
          path="/"
          element={
            // eslint-disable-next-line no-nested-ternary
            hasRole(user, ['admin']) ? (
              <Navigate to="/pulpit" />
            ) : hasRole(user, ['marketing']) ? (
              <Navigate to="/marketing" />
            ) : (
              <Navigate to="/zlecenia" />
            )
          }
        />
        <Route
          path="/pulpit"
          element={
            <RouteProtection roles={['admin']}>
              <Dashboard />
            </RouteProtection>
          }
        />

        <Route
          path="/użytkownicy"
          element={
            <RouteProtection roles={['admin']}>
              <UsersView />
            </RouteProtection>
          }
        />
        <Route
          path="/użytkownicy/:id"
          element={
            <UserProfileGuard>
              <UserProfile />
            </UserProfileGuard>
          }
        />
        <Route path="/zlecenia" element={<StudioTaskView />} />
        <Route path="/zlecenia/:id" element={<TaskProfile />} />
        <Route path="/rozliczenie" element={<ReckoningView />} />
        <Route path="/firmy" element={<CompaniesView />} />
        <Route
          path="/firmy/:id"
          element={
            <RouteProtection roles={['admin']}>
              <CompanyProfile />
            </RouteProtection>
          }
        />
        <Route path="/klienci" element={<ClientsView />} />
        <Route
          path="/klienci/:id"
          element={
            <RouteProtection roles={['admin']}>
              <ClientProfile />
            </RouteProtection>
          }
        />
        <Route path="/magazyn" element={<TasksView />} />
        <Route
          path="/marketing"
          element={
            <RouteProtection roles={['admin', 'marketing']}>
              <MarketingOrdersView />
            </RouteProtection>
          }
        />
      </Routes>
    </MainTemplate>
  ) : (
    <Routes>
      <Route path="/" element={<Navigate to="/signin" />} />
      <Route path="/signin" element={<SignIn />} />
      <Route path="*" element={<SignIn />} />
    </Routes>
  );
}

export default App;
