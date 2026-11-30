import { useState } from 'react';
import { Issuer } from '../../../shared/marketing';
import {
  addMarketingCampaign,
  deleteMarketingCampaign,
  duplicateMarketingCampaign,
  setMarketingCampaignArchived,
  getMarketingCampaigns,
  MarketingCampaign,
  updateMarketingCampaign,
} from '../services/marketing-campaigns-service';
import { getMarketingOrders } from '../services/marketing-orders-service';
import useMarketingCampaignsContext from './Context/useMarketingCampaignsContext';
import useMarketingOrdersContext from './Context/useMarketingOrdersContext';
import useCompaniesContext from './Context/useCompaniesContext';
import useUsersContext from './Context/useUsersContext';

type FormValues = {
  name: string;
  company: string;
  clientPerson: string;
  members: string[];
  issuer: Issuer;
  drivePath: string;
  deadline: string;
  description: string;
};

const toFormValues = (campaign: MarketingCampaign | null): FormValues => ({
  name: campaign?.name ?? '',
  company: campaign?.company?._id ?? '',
  clientPerson: campaign?.clientPerson ?? '',
  members: campaign?.members.map((m) => m._id) ?? [],
  issuer: campaign?.issuer ?? 'gamma',
  drivePath: campaign?.drivePath ?? '',
  deadline: campaign?.deadline?.slice(0, 10) ?? '',
  description: campaign?.description ?? '',
});

// State and actions of the add / edit campaign form.
const useMarketingCampaignForm = (
  campaign: MarketingCampaign | null,
  onDone: () => void
) => {
  const { dispatch } = useMarketingCampaignsContext();
  const { dispatch: ordersDispatch } = useMarketingOrdersContext();
  const { companies } = useCompaniesContext();
  const { users } = useUsersContext();
  const [values, setValues] = useState<FormValues>(toFormValues(campaign));
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const setField = <K extends keyof FormValues>(
    key: K,
    value: FormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setError('');
  };

  const selectCompany = (id: string) => {
    setValues((prev) => ({ ...prev, company: id, clientPerson: '' }));
    setError('');
  };

  const toggleMember = (id: string) => {
    setValues((prev) => ({
      ...prev,
      members: prev.members.includes(id)
        ? prev.members.filter((m) => m !== id)
        : [...prev.members, id],
    }));
  };

  const staffUsers = users.filter((u) => !u.roles?.includes('client'));
  const clientPersonOptions = (
    companies.find((c) => c._id === values.company)?.clientPerson ?? []
  )
    .map((person) => person.name)
    .filter(Boolean);

  const run = async (action: () => Promise<void>, failText: string) => {
    setIsSaving(true);
    try {
      await action();
      onDone();
    } catch (e) {
      setError(`${failText}: ${e.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const submit = () => {
    if (!values.name.trim()) {
      setError('Wpisz nazwę kampanii.');
      return;
    }
    if (!values.company) {
      setError('Wybierz firmę.');
      return;
    }
    const payload = {
      ...values,
      name: values.name.trim(),
      deadline: values.deadline || null,
    };
    run(async () => {
      if (campaign) {
        const saved = await updateMarketingCampaign(campaign._id, payload);
        dispatch({ type: 'UPDATE_CAMPAIGN', payload: saved });
        // The server copied the campaign's fields into its orders.
        ordersDispatch({
          type: 'SET_ORDERS',
          payload: await getMarketingOrders(),
        });
      } else {
        const saved = await addMarketingCampaign(payload);
        dispatch({ type: 'CREATE_CAMPAIGN', payload: saved });
      }
    }, 'Nie udało się zapisać');
  };

  const duplicate = () => {
    if (!campaign) return;
    run(async () => {
      const copy = await duplicateMarketingCampaign(campaign._id);
      dispatch({
        type: 'SET_CAMPAIGNS',
        payload: await getMarketingCampaigns(),
      });
      ordersDispatch({ type: 'CREATE_ORDERS', payload: copy.orders });
    }, 'Nie udało się powielić');
  };

  // The campaign and its orders leave the list that is shown now.
  const isArchived = Boolean(campaign?.archivedAt);
  const toggleArchive = () => {
    if (!campaign) return;
    run(
      async () => {
        await setMarketingCampaignArchived(campaign._id, !isArchived);
        dispatch({ type: 'DELETE_CAMPAIGN', payload: { id: campaign._id } });
        ordersDispatch({
          type: 'REMOVE_CAMPAIGN_ORDERS',
          payload: { campaignId: campaign._id },
        });
      },
      isArchived ? 'Nie udało się przywrócić' : 'Nie udało się zarchiwizować'
    );
  };

  const remove = () => {
    if (!campaign) return;
    run(async () => {
      await deleteMarketingCampaign(campaign._id);
      dispatch({ type: 'DELETE_CAMPAIGN', payload: { id: campaign._id } });
      ordersDispatch({
        type: 'DETACH_CAMPAIGN',
        payload: { campaignId: campaign._id },
      });
    }, 'Nie udało się usunąć');
  };

  return {
    values,
    setField,
    selectCompany,
    toggleMember,
    companies,
    staffUsers,
    clientPersonOptions,
    error,
    isSaving,
    submit,
    duplicate,
    remove,
    isArchived,
    toggleArchive,
  };
};

export default useMarketingCampaignForm;
