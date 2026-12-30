import { OUTLINE_BUTTON } from './buttonStyles.ts';

/** Pede de novo os dados que falharam. */
export function RetryButton({ onRetry }: { onRetry: () => void }) {
  return (
    <button type="button" onClick={onRetry} className={OUTLINE_BUTTON}>
      Tentar de novo
    </button>
  );
}
