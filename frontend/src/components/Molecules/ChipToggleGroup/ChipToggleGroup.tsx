import styles from './ChipToggleGroup.module.css';

type ChipOption = {
  value: string;
  label: string;
};

type ChipToggleGroupProps = {
  label: string;
  options: ChipOption[];
  selected: string[];
  onToggle: (value: string) => void;
  emptyText?: string;
};

// A row of on/off chips for picking several values, e.g. contractor
// categories or the contractors of an order.
function ChipToggleGroup({
  label,
  options,
  selected,
  onToggle,
  emptyText = 'Brak opcji',
}: ChipToggleGroupProps) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{label}</legend>
      <div className={styles.chips}>
        {options.length === 0 && <p className={styles.empty}>{emptyText}</p>}
        {options.map((option) => {
          const isOn = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isOn}
              className={isOn ? styles.chipOn : styles.chip}
              onClick={() => onToggle(option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export default ChipToggleGroup;
