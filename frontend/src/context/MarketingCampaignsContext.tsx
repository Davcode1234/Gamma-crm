import { createContext, ReactNode, useMemo, useReducer } from 'react';
import { MarketingCampaign } from '../services/marketing-campaigns-service';

type MarketingCampaignsState = {
  campaigns: MarketingCampaign[];
};

export type MarketingCampaignsAction =
  | { type: 'SET_CAMPAIGNS'; payload: MarketingCampaign[] }
  | { type: 'CREATE_CAMPAIGN'; payload: MarketingCampaign }
  | { type: 'UPDATE_CAMPAIGN'; payload: MarketingCampaign }
  | { type: 'DELETE_CAMPAIGN'; payload: { id: string } };

type MarketingCampaignsContextType = MarketingCampaignsState & {
  dispatch: React.Dispatch<MarketingCampaignsAction>;
};

export const MarketingCampaignsContext = createContext<
  MarketingCampaignsContextType | undefined
>(undefined);

export const marketingCampaignsReducer = (
  state: MarketingCampaignsState,
  action: MarketingCampaignsAction
): MarketingCampaignsState => {
  switch (action.type) {
    case 'SET_CAMPAIGNS':
      return { campaigns: action.payload };
    case 'CREATE_CAMPAIGN':
      return { campaigns: [action.payload, ...state.campaigns] };
    case 'UPDATE_CAMPAIGN':
      return {
        campaigns: state.campaigns.map((campaign) =>
          campaign._id === action.payload._id ? action.payload : campaign
        ),
      };
    case 'DELETE_CAMPAIGN':
      return {
        campaigns: state.campaigns.filter(
          (campaign) => campaign._id !== action.payload.id
        ),
      };
    default:
      return state;
  }
};

export function MarketingCampaignsContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [state, dispatch] = useReducer(marketingCampaignsReducer, {
    campaigns: [],
  });
  const contextValue = useMemo(
    () => ({ ...state, dispatch }),
    [state, dispatch]
  );

  return (
    <MarketingCampaignsContext.Provider value={contextValue}>
      {children}
    </MarketingCampaignsContext.Provider>
  );
}
