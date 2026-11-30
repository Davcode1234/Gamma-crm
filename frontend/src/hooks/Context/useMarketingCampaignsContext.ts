import { useContext } from 'react';
import { MarketingCampaignsContext } from '../../context/MarketingCampaignsContext';

const useMarketingCampaignsContext = () => {
  const context = useContext(MarketingCampaignsContext);

  if (!context) {
    throw Error(
      'useMarketingCampaignsContext must be used inside MarketingCampaignsContextProvider'
    );
  }

  return context;
};

export default useMarketingCampaignsContext;
