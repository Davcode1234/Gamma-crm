import { useFormik } from 'formik';
import * as Yup from 'yup';
import Form from '../../Atoms/Form/Form';
import FormControl from '../../Atoms/FormControl/FormControl';
import Input from '../../Atoms/Input/Input';
import SubmitButton from '../../Atoms/SubmitBtn/SubmitBtn';
import inputStyle from '../../Atoms/Input/Input.module.css';
import styles from './ContractorForm.module.css';
import {
  CONTRACTOR_CATEGORIES,
  CONTRACTOR_CATEGORY_LABELS,
  ContractorCategory,
} from '../../../../../shared/marketing';
import { addContractor } from '../../../services/contractors-service';
import useContractorsContext from '../../../hooks/Context/useContractorsContext';

const contractorSchema = Yup.object({
  name: Yup.string().trim().required('Nazwa jest wymagana'),
  nip: Yup.string(),
  address: Yup.string(),
  website: Yup.string(),
  notes: Yup.string(),
});

type ContractorFormValues = {
  name: string;
  nip: string;
  address: string;
  website: string;
  notes: string;
  categories: ContractorCategory[];
};

const initialValues: ContractorFormValues = {
  name: '',
  nip: '',
  address: '',
  website: '',
  notes: '',
  categories: [],
};

// The text fields, in the order they appear in the form.
const TEXT_FIELDS: { id: keyof ContractorFormValues; placeholder: string }[] = [
  { id: 'name', placeholder: 'Nazwa *' },
  { id: 'nip', placeholder: 'NIP' },
  { id: 'address', placeholder: 'Adres' },
  { id: 'website', placeholder: 'Strona' },
];

type ContractorFormProps = {
  onSaved: () => void;
};

function ContractorForm({ onSaved }: ContractorFormProps) {
  const { dispatch } = useContractorsContext();

  const formik = useFormik<ContractorFormValues>({
    initialValues,
    validationSchema: contractorSchema,
    onSubmit: async (values) => {
      formik.setStatus(undefined);
      try {
        const saved = await addContractor(values);
        dispatch({ type: 'CREATE_CONTRACTOR', payload: saved });
        onSaved();
      } catch (e) {
        formik.setStatus(
          e instanceof Error ? e.message : 'Nie udało się zapisać'
        );
      }
    },
  });

  const hasError = (id: keyof ContractorFormValues) =>
    Boolean(formik.touched[id] && formik.errors[id]);

  return (
    <Form onSubmit={formik.handleSubmit} isSignInView={false}>
      <>
        {formik.status && <p className={styles.error}>{formik.status}</p>}

        {TEXT_FIELDS.map(({ id, placeholder }) => (
          <FormControl key={id}>
            <Input
              id={id}
              name={id}
              type="text"
              placeholder={placeholder}
              className={
                hasError(id) ? inputStyle.errorBorder : inputStyle.input
              }
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values[id] as string}
            />
            <p className={styles.error}>
              {hasError(id) ? (formik.errors[id] as string) : ''}
            </p>
          </FormControl>
        ))}

        <fieldset className={styles.categories}>
          <legend>Kategorie</legend>
          {CONTRACTOR_CATEGORIES.map((category) => (
            <label key={category} className={styles.category}>
              <input
                type="checkbox"
                name="categories"
                value={category}
                checked={formik.values.categories.includes(category)}
                onChange={formik.handleChange}
              />
              {CONTRACTOR_CATEGORY_LABELS[category]}
            </label>
          ))}
        </fieldset>

        <FormControl>
          <textarea
            id="notes"
            name="notes"
            placeholder="Notatki"
            className={styles.notes}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.notes}
          />
        </FormControl>

        <SubmitButton
          buttonContent={formik.isSubmitting ? 'Zapisywanie…' : 'Zapisz'}
          disabled={formik.isSubmitting}
          isSignInView={false}
        />
      </>
    </Form>
  );
}

export default ContractorForm;
