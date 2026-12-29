import { type StepId, STEPS } from '../../domain/rules/solar/steps.ts';
import { STEPS_TOP } from './useStep.ts';

interface Props {
  readonly current: StepId;
  readonly onGo: (step: StepId) => void;
}

// O traço que liga um número ao anterior passa por trás dos dois.
const LINE = 'before:absolute before:top-[21px] before:right-1/2 before:h-[2px] before:w-full before:bg-ink-2/40 first:before:hidden';
const NUMBER =
  'relative grid size-[44px] place-items-center rounded-full border-2 border-data bg-white text-rot font-bold text-data ' +
  'group-hover:bg-track group-aria-[current=step]:bg-data group-aria-[current=step]:text-white';

/** O caminho dos passos: mostra onde a pessoa está e leva a qualquer um deles. No celular, só os números. */
export function StepNav({ current, onGo }: Props) {
  return (
    <nav id={STEPS_TOP} aria-label="Passos da calculadora" className="isolate scroll-mt-4">
      <ol className="grid grid-cols-5">
        {STEPS.map(({ id, name }, index) => (
          <li key={id} className={`relative ${LINE}`}>
            <button
              type="button"
              aria-label={`Passo ${index + 1}: ${name}`}
              aria-current={id === current ? 'step' : undefined}
              onClick={() => { onGo(id); }}
              className="group relative z-10 grid w-full cursor-pointer justify-items-center gap-1 text-note"
            >
              <span className={NUMBER}>{index + 1}</span>
              <span className="group-aria-[current=step]:font-bold max-sm:hidden">{name}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
