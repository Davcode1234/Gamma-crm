import { ReactNode } from 'react';
import { Icon } from '@iconify/react';
import styles from './ListStatus.module.css';

type ListStatusProps = {
  isLoading: boolean;
  error: string;
  isEmpty: boolean;
  emptyText: string;
  children: ReactNode;
};

// Shows the list (children) or, instead of it, one of:
// error → spinner while loading → "nothing here" text.
function ListStatus({
  isLoading,
  error,
  isEmpty,
  emptyText,
  children,
}: ListStatusProps): ReactNode {
  if (error) {
    return (
      <div className={styles.iconWrapper}>
        <Icon
          icon="line-md:close-small"
          width="70"
          height="70"
          className={styles.errorIcon}
        />
        <p>{error}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={styles.iconWrapper}>
        <Icon
          icon="line-md:loading-twotone-loop"
          width="121"
          height="121"
          className={styles.loadingIcon}
        />
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className={styles.iconWrapper}>
        <p>{emptyText}</p>
      </div>
    );
  }

  return children;
}

export default ListStatus;
