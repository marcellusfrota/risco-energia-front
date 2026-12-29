import { stepAfter, stepBefore, type StepId } from '../../domain/rules/solar/steps.ts';
import { OUTLINE_BUTTON, SOLID_BUTTON } from './styles.ts';

interface Props {
  readonly step: StepId;
  readonly onGo: (step: StepId) => void;
}

/** Voltar e continuar, no pé do passo. */
export function StepButtons({ step, onGo }: Props) {
  const before = stepBefore(step);
  const after = stepAfter(step);
  return (
    <div className="flex flex-wrap items-center gap-3">
      {before !== null && <button type="button" onClick={() => { onGo(before); }} className={OUTLINE_BUTTON}>Voltar</button>}
      {after !== null && (
        <button type="button" onClick={() => { onGo(after); }} className={`${SOLID_BUTTON} ml-auto`}>
          {after === 'resultado' ? 'Ver o resultado' : 'Continuar'}
        </button>
      )}
    </div>
  );
}
