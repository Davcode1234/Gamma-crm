import { useContext } from 'react';
import { MarketingOrdersContext } from '../../context/MarketingOrdersContext';

const useMarketingOrdersContext = () => {
  const context = useContext(MarketingOrdersContext);

  if (!context) {
    throw Error(
      'useMarketingOrdersContext must be used inside MarketingOrdersContextProvider'
    );
  }

  return context;
};

export default useMarketingOrdersContext;
