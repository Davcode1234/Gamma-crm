import { useEffect, useState } from 'react';
import { getMarketingOrders } from '../services/marketing-orders-service';
import { getMarketingCampaigns } from '../services/marketing-campaigns-service';
import { getContractors } from '../services/contractors-service';
import { getAllCompanies } from '../services/companies-service';
import useMarketingOrdersContext from './Context/useMarketingOrdersContext';
import useMarketingCampaignsContext from './Context/useMarketingCampaignsContext';
import useContractorsContext from './Context/useContractorsContext';
import useCompaniesContext from './Context/useCompaniesContext';

// Loads everything the marketing view and its forms need, in parallel:
// orders, campaigns, contractors and companies (for the company select).
// `archived` switches the orders and campaigns between active and archive.
const useMarketingData = (archived: boolean) => {
  const { dispatch: ordersDispatch } = useMarketingOrdersContext();
  const { dispatch: campaignsDispatch } = useMarketingCampaignsContext();
  const { dispatch: contractorsDispatch } = useContractorsContext();
  const { dispatch: companiesDispatch } = useCompaniesContext();
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    // Switching Active ↔ Archive quickly starts a second request before the
    // first one answers. Only the newest answer may fill the list; a late
    // answer for the tab the user already left is dropped.
    let isCurrent = true;
    setIsLoading(true);
    setIsError(false);
    Promise.all([
      getMarketingOrders(archived),
      getMarketingCampaigns(archived),
      getContractors(),
      getAllCompanies(),
    ])
      .then(([orders, campaigns, contractors, companies]) => {
        if (!isCurrent) return;
        ordersDispatch({ type: 'SET_ORDERS', payload: orders });
        campaignsDispatch({ type: 'SET_CAMPAIGNS', payload: campaigns });
        contractorsDispatch({ type: 'SET_CONTRACTORS', payload: contractors });
        if (companies) {
          companiesDispatch({ type: 'SET_COMPANIES', payload: companies });
        }
      })
      .catch(() => isCurrent && setIsError(true))
      .finally(() => isCurrent && setIsLoading(false));

    return () => {
      isCurrent = false;
    };
  }, [
    archived,
    ordersDispatch,
    campaignsDispatch,
    contractorsDispatch,
    companiesDispatch,
  ]);

  return { isLoading, isError };
};

export default useMarketingData;
