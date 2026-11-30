import { User } from '../../../services/users-service';
import styles from '../../Organisms/Marketing/MarketingForm.module.css';

type MemberPickerProps = {
  id: string;
  users: User[];
  selected: string[];
  onToggle: (userId: string) => void;
  disabled?: boolean;
};

// Pick people from a select; each picked person shows as a removable chip.
function MemberPicker({
  id,
  users,
  selected,
  onToggle,
  disabled = false,
}: MemberPickerProps) {
  const picked = selected
    .map((userId) => users.find((u) => u._id === userId))
    .filter(Boolean) as User[];
  const available = users.filter((u) => !selected.includes(u._id));

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        Zespół
      </label>
      <select
        id={id}
        className={styles.select}
        value=""
        disabled={disabled}
        onChange={(e) => e.target.value && onToggle(e.target.value)}
      >
        <option value="">Dodaj osobę…</option>
        {available.map((user) => (
          <option key={user._id} value={user._id}>
            {user.name} {user.lastname}
          </option>
        ))}
      </select>
      {picked.length > 0 && (
        <div className={styles.members}>
          {picked.map((user) => (
            <span key={user._id} className={styles.member}>
              {user.name} {user.lastname}
              {!disabled && (
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label={`Usuń ${user.name}`}
                  onClick={() => onToggle(user._id)}
                >
                  ×
                </button>
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default MemberPicker;
