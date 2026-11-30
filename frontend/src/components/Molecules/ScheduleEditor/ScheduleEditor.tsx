import {
  MARKETING_ORDER_STATUS_LABELS,
  MarketingOrderStatus,
} from '../../../../../shared/marketing';
import useScheduleEditor from '../../../hooks/useScheduleEditor';
import { formatDate } from '../../../utils/marketingStatus';
import styles from './ScheduleEditor.module.css';

type ScheduleEditorProps = {
  schedule: ReturnType<typeof useScheduleEditor>;
};

// "Harmonogram" in the order form: a date for each stage the order goes
// through. A stage is ticked off by itself when the order leaves its status,
// or by hand when stages run at the same time.
function ScheduleEditor({ schedule }: ScheduleEditorProps) {
  const { rows, addStage, canAddStage, updateStage, toggleDone, removeStage } =
    schedule;

  return (
    <fieldset className={styles.schedule}>
      <legend className={styles.legend}>Harmonogram</legend>
      <p className={styles.hint}>
        Do kiedy zlecenie ma przejść przez każdy etap. Etap odhacza się sam, gdy
        zlecenie zmieni status na kolejny.
      </p>

      {rows.length > 0 && (
        <div className={styles.rows}>
          {rows.map((row, index) => (
            <div className={styles.row} key={index}>
              <select
                aria-label={`Etap ${index + 1}`}
                className={styles.select}
                value={row.status}
                onChange={(e) =>
                  updateStage(index, {
                    status: e.target.value as MarketingOrderStatus,
                  })
                }
              >
                {schedule.statusOptions(row).map((status) => (
                  <option key={status} value={status}>
                    {MARKETING_ORDER_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
              <input
                type="date"
                aria-label={`Termin etapu ${
                  MARKETING_ORDER_STATUS_LABELS[row.status]
                }`}
                className={row.dueDate ? styles.input : styles.inputEmpty}
                value={row.dueDate}
                onChange={(e) =>
                  updateStage(index, { dueDate: e.target.value })
                }
              />
              <label
                className={styles.done}
                htmlFor={`stage-done-${row.status}`}
              >
                <input
                  id={`stage-done-${row.status}`}
                  type="checkbox"
                  checked={Boolean(row.doneAt)}
                  onChange={() => toggleDone(index)}
                />
                {row.doneAt ? `Zrobione ${formatDate(row.doneAt)}` : 'Zrobione'}
              </label>
              <button
                type="button"
                className={styles.remove}
                aria-label={`Usuń etap ${
                  MARKETING_ORDER_STATUS_LABELS[row.status]
                }`}
                onClick={() => removeStage(index)}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {canAddStage && (
        <button type="button" className={styles.add} onClick={addStage}>
          + Dodaj etap
        </button>
      )}
    </fieldset>
  );
}

export default ScheduleEditor;
