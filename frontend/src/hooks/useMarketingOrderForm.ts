import { useState } from 'react';
import {
  Issuer,
  MarketingOrderStatus,
  MarketingOrderType,
} from '../../../shared/marketing';
import {
  addMarketingOrder,
  deleteMarketingOrder,
  duplicateMarketingOrder,
  setMarketingOrderArchived,
  MarketingOrder,
  MarketingOrderInput,
  updateMarketingOrder,
} from '../services/marketing-orders-service';
import { MarketingCampaign } from '../services/marketing-campaigns-service';
import useMarketingOrdersContext from './Context/useMarketingOrdersContext';
import useMarketingCampaignsContext from './Context/useMarketingCampaignsContext';
import useContractorsContext from './Context/useContractorsContext';
import useCompaniesContext from './Context/useCompaniesContext';
import useUsersContext from './Context/useUsersContext';
import useScheduleEditor from './useScheduleEditor';

type FormValues = {
  title: string;
  campaign: string;
  company: string;
  clientPerson: string;
  members: string[];
  types: MarketingOrderType[];
  contractors: string[];
  issuer: Issuer;
  status: MarketingOrderStatus;
  deadline: string;
  quantity: string;
  drivePath: string;
  description: string;
};

const toFormValues = (
  order: MarketingOrder | null,
  campaign: MarketingCampaign | undefined
): FormValues => ({
  title: order?.title ?? '',
  campaign: order?.campaign?._id ?? campaign?._id ?? '',
  company: order?.company?._id ?? campaign?.company?._id ?? '',
  clientPerson: order?.clientPerson ?? campaign?.clientPerson ?? '',
  members:
    order?.members.map((m) => m._id) ??
    campaign?.members.map((m) => m._id) ??
    [],
  types: order?.types ?? [],
  contractors: order?.contractors.map((c) => c._id) ?? [],
  issuer: order?.issuer ?? campaign?.issuer ?? 'gamma',
  status: order?.status ?? 'nowe',
  // <input type="date"> wants YYYY-MM-DD.
  deadline: order?.deadline?.slice(0, 10) ?? '',
  quantity: order?.quantity != null ? String(order.quantity) : '',
  drivePath: order?.drivePath ?? campaign?.drivePath ?? '',
  description: order?.description ?? '',
});

// State and actions of the add / edit marketing order form.
// `order` is null when adding; `campaignId` pre-selects a campaign.
const useMarketingOrderForm = (
  order: MarketingOrder | null,
  campaignId: string | undefined,
  onDone: () => void
) => {
  const { dispatch } = useMarketingOrdersContext();
  const { campaigns } = useMarketingCampaignsContext();
  const { contractors } = useContractorsContext();
  const { companies } = useCompaniesContext();
  const { users } = useUsersContext();

  const [values, setValues] = useState<FormValues>(() =>
    toFormValues(
      order,
      campaigns.find((c) => c._id === campaignId)
    )
  );
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const schedule = useScheduleEditor(order?.schedule);

  const selectedCampaign = campaigns.find((c) => c._id === values.campaign);
  // In a campaign these fields come from the campaign and are locked.
  const isInherited = Boolean(selectedCampaign);

  const setField = <K extends keyof FormValues>(
    key: K,
    value: FormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setError('');
  };

  const toggleIn = <K extends 'types' | 'contractors' | 'members'>(
    key: K,
    value: string
  ) => {
    setValues((prev) => {
      const list = prev[key] as string[];
      return {
        ...prev,
        [key]: list.includes(value)
          ? list.filter((v) => v !== value)
          : [...list, value],
      };
    });
  };

  const selectCampaign = (id: string) => {
    const campaign = campaigns.find((c) => c._id === id);
    setValues((prev) =>
      campaign
        ? {
            ...prev,
            campaign: id,
            company: campaign.company._id,
            members: campaign.members.map((m) => m._id),
            issuer: campaign.issuer,
            drivePath: campaign.drivePath ?? '',
            clientPerson: prev.clientPerson || campaign.clientPerson || '',
          }
        : { ...prev, campaign: '' }
    );
  };

  const selectCompany = (id: string) => {
    setValues((prev) => ({ ...prev, company: id, clientPerson: '' }));
    setError('');
  };

  // Options for the selects and chips.
  const staffUsers = users.filter((u) => !u.roles?.includes('client'));
  const selectedCompany = companies.find((c) => c._id === values.company);
  const clientPersonOptions = (selectedCompany?.clientPerson ?? [])
    .map((person) => person.name)
    .filter(Boolean);
  // With types picked, only contractors of those categories are offered
  // (plus the ones already chosen, so nothing disappears from the form).
  const contractorOptions = contractors.filter(
    (contractor) =>
      values.types.length === 0 ||
      values.contractors.includes(contractor._id) ||
      contractor.categories.some((category) => values.types.includes(category))
  );

  const toPayload = (): MarketingOrderInput => ({
    title: values.title.trim(),
    campaign: values.campaign || null,
    company: values.company,
    clientPerson: values.clientPerson,
    members: values.members,
    types: values.types,
    contractors: values.contractors,
    issuer: values.issuer,
    status: values.status,
    deadline: values.deadline || null,
    quantity: values.quantity === '' ? null : Number(values.quantity),
    drivePath: values.drivePath,
    description: values.description,
    schedule: schedule.toPayload(),
  });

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
    if (!values.title.trim()) {
      setError('Wpisz tytuł zlecenia.');
      return;
    }
    if (!values.company) {
      setError('Wybierz firmę.');
      return;
    }
    if (schedule.validationError) {
      setError(schedule.validationError);
      return;
    }
    run(async () => {
      if (order) {
        const saved = await updateMarketingOrder(order._id, toPayload());
        dispatch({ type: 'UPDATE_ORDER', payload: saved });
      } else {
        const saved = await addMarketingOrder(toPayload());
        dispatch({ type: 'CREATE_ORDERS', payload: [saved] });
      }
    }, 'Nie udało się zapisać');
  };

  const duplicate = () => {
    if (!order) return;
    run(async () => {
      const copy = await duplicateMarketingOrder(order._id);
      dispatch({ type: 'CREATE_ORDERS', payload: [copy] });
    }, 'Nie udało się powielić');
  };

  // Archive an active order, or bring an archived one back. Either way it
  // leaves the list that is shown now.
  const isArchived = Boolean(order?.archivedAt);
  const toggleArchive = () => {
    if (!order) return;
    run(
      async () => {
        await setMarketingOrderArchived(order._id, !isArchived);
        dispatch({ type: 'DELETE_ORDER', payload: { id: order._id } });
      },
      isArchived ? 'Nie udało się przywrócić' : 'Nie udało się zarchiwizować'
    );
  };

  const remove = () => {
    if (!order) return;
    run(async () => {
      await deleteMarketingOrder(order._id);
      dispatch({ type: 'DELETE_ORDER', payload: { id: order._id } });
    }, 'Nie udało się usunąć');
  };

  return {
    values,
    setField,
    toggleIn,
    selectCampaign,
    selectCompany,
    isInherited,
    selectedCampaign,
    campaigns,
    companies,
    staffUsers,
    clientPersonOptions,
    contractorOptions,
    error,
    isSaving,
    submit,
    duplicate,
    remove,
    schedule,
    isArchived,
    toggleArchive,
  };
};

export default useMarketingOrderForm;
