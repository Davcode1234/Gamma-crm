import { useState } from 'react';
import { ContractorCategory } from '../../../shared/marketing';
import {
  addContractor,
  ContactPerson,
  ContractorInput,
  ContractorType,
  deleteContractor,
  updateContractor,
} from '../services/contractors-service';
import useContractorsContext from './Context/useContractorsContext';

type FormValues = {
  name: string;
  nip: string;
  address: string;
  website: string;
  notes: string;
  categories: ContractorCategory[];
  contactPersons: ContactPerson[];
};

const toFormValues = (contractor: ContractorType | null): FormValues => ({
  name: contractor?.name ?? '',
  nip: contractor?.nip ?? '',
  address: contractor?.address ?? '',
  website: contractor?.website ?? '',
  notes: contractor?.notes ?? '',
  categories: contractor?.categories ?? [],
  contactPersons: contractor?.contactPersons ?? [],
});

// State and actions of the add / edit contractor form.
// `contractor` is null when adding a new one.
const useContractorForm = (
  contractor: ContractorType | null,
  onDone: () => void
) => {
  const { contractors, dispatch } = useContractorsContext();
  const [values, setValues] = useState<FormValues>(toFormValues(contractor));
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const setField = (key: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setError('');
  };

  const toggleCategory = (category: ContractorCategory) => {
    setValues((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [...prev.categories, category],
    }));
  };

  const addContactPerson = () => {
    setValues((prev) => ({
      ...prev,
      contactPersons: [
        ...prev.contactPersons,
        { name: '', email: '', phone: '' },
      ],
    }));
  };

  const updateContactPerson = (
    index: number,
    key: keyof ContactPerson,
    value: string
  ) => {
    setValues((prev) => ({
      ...prev,
      contactPersons: prev.contactPersons.map((person, i) =>
        i === index ? { ...person, [key]: value } : person
      ),
    }));
  };

  const removeContactPerson = (index: number) => {
    setValues((prev) => ({
      ...prev,
      contactPersons: prev.contactPersons.filter((_, i) => i !== index),
    }));
  };

  // A hint, not a block: two branches of one company may share a name.
  const sameName = contractors.find(
    (c) =>
      c._id !== contractor?._id &&
      c.name.trim().toLowerCase() === values.name.trim().toLowerCase()
  );
  const duplicateWarning = sameName
    ? `Podwykonawca „${sameName.name}” już istnieje.`
    : '';

  const submit = async () => {
    if (!values.name.trim()) {
      setError('Wpisz nazwę podwykonawcy.');
      return;
    }

    const payload: ContractorInput = {
      ...values,
      // Empty rows added by mistake are not saved.
      contactPersons: values.contactPersons.filter(
        (p) => p.name || p.email || p.phone
      ),
    };

    setIsSaving(true);
    try {
      if (contractor) {
        const saved = await updateContractor(contractor._id, payload);
        dispatch({ type: 'UPDATE_CONTRACTOR', payload: saved });
      } else {
        const saved = await addContractor(payload);
        dispatch({ type: 'CREATE_CONTRACTOR', payload: saved });
      }
      onDone();
    } catch (e) {
      setError(`Nie udało się zapisać: ${e.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    if (!contractor) return;
    setIsSaving(true);
    try {
      await deleteContractor(contractor._id);
      dispatch({ type: 'DELETE_CONTRACTOR', payload: { id: contractor._id } });
      onDone();
    } catch (e) {
      setError(`Nie udało się usunąć: ${e.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    values,
    setField,
    toggleCategory,
    addContactPerson,
    updateContactPerson,
    removeContactPerson,
    duplicateWarning,
    error,
    isSaving,
    submit,
    remove,
  };
};

export default useContractorForm;
