import { useState } from 'react';
import { MarketingOrderStatus } from '../../../shared/marketing';
import {
  MarketingOrder,
  updateMarketingOrder,
} from '../services/marketing-orders-service';
import useMarketingOrdersContext from './Context/useMarketingOrdersContext';

// Changing an order's status straight from the table.
const useMarketingOrderStatus = () => {
  const { dispatch } = useMarketingOrdersContext();
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const changeStatus = async (
    order: MarketingOrder,
    status: MarketingOrderStatus
  ) => {
    if (order.status === status) return;
    setSavingId(order._id);
    setError('');
    try {
      const saved = await updateMarketingOrder(order._id, { status });
      dispatch({ type: 'UPDATE_ORDER', payload: saved });
    } catch (e) {
      setError(`Nie udało się zmienić statusu ${order.searchID}: ${e.message}`);
    } finally {
      setSavingId(null);
    }
  };

  return { changeStatus, savingId, error, clearError: () => setError('') };
};

export default useMarketingOrderStatus;
