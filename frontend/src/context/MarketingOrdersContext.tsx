import { createContext, ReactNode, useMemo, useReducer } from 'react';
import { MarketingOrder } from '../services/marketing-orders-service';

type MarketingOrdersState = {
  orders: MarketingOrder[];
};

export type MarketingOrdersAction =
  | { type: 'SET_ORDERS'; payload: MarketingOrder[] }
  | { type: 'CREATE_ORDERS'; payload: MarketingOrder[] }
  | { type: 'UPDATE_ORDER'; payload: MarketingOrder }
  | { type: 'DELETE_ORDER'; payload: { id: string } }
  // A deleted campaign leaves its orders as standalone orders.
  | { type: 'DETACH_CAMPAIGN'; payload: { campaignId: string } }
  // An archived (or restored) campaign takes its orders out of the list.
  | { type: 'REMOVE_CAMPAIGN_ORDERS'; payload: { campaignId: string } };

type MarketingOrdersContextType = MarketingOrdersState & {
  dispatch: React.Dispatch<MarketingOrdersAction>;
};

export const MarketingOrdersContext = createContext<
  MarketingOrdersContextType | undefined
>(undefined);

// Newest first, like the server.
const byNewest = (a: MarketingOrder, b: MarketingOrder) =>
  b.createdAt.localeCompare(a.createdAt);

export const marketingOrdersReducer = (
  state: MarketingOrdersState,
  action: MarketingOrdersAction
): MarketingOrdersState => {
  switch (action.type) {
    case 'SET_ORDERS':
      return { orders: action.payload };
    case 'CREATE_ORDERS':
      return { orders: [...action.payload, ...state.orders].sort(byNewest) };
    case 'UPDATE_ORDER':
      return {
        orders: state.orders.map((order) =>
          order._id === action.payload._id ? action.payload : order
        ),
      };
    case 'DELETE_ORDER':
      return {
        orders: state.orders.filter((order) => order._id !== action.payload.id),
      };
    case 'DETACH_CAMPAIGN':
      return {
        orders: state.orders.map((order) =>
          order.campaign?._id === action.payload.campaignId
            ? { ...order, campaign: undefined }
            : order
        ),
      };
    case 'REMOVE_CAMPAIGN_ORDERS':
      return {
        orders: state.orders.filter(
          (order) => order.campaign?._id !== action.payload.campaignId
        ),
      };
    default:
      return state;
  }
};

export function MarketingOrdersContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [state, dispatch] = useReducer(marketingOrdersReducer, { orders: [] });
  const contextValue = useMemo(
    () => ({ ...state, dispatch }),
    [state, dispatch]
  );

  return (
    <MarketingOrdersContext.Provider value={contextValue}>
      {children}
    </MarketingOrdersContext.Provider>
  );
}
