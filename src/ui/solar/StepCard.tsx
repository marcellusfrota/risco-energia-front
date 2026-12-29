import type { ReactNode } from 'react';
import { type StepId, stepIndex, STEPS } from '../../domain/rules/solar/steps.ts';
import { Note } from '../components/text.tsx';
import { CARD, HEADING } from './styles.ts';
import { STEP_HEADING } from './useStep.ts';

/** O cartão do passo aberto, com o número, o título e para que ele serve. */
export function StepCard({ step, children }: { step: StepId; children: ReactNode }) {
  const index = stepIndex(step);
  const { title, lead } = STEPS[index] ?? { title: '', lead: null };
  return (
    // `scroll-mb`: o campo que recebe o foco não fica escondido atrás do resumo, que é fixo no pé da tela.
    <section aria-labelledby={STEP_HEADING} className={`${CARD} [&_:is(button,input,select)]:scroll-mb-28`}>
      <div className="grid gap-1">
        <p className="text-note font-bold text-ink-2">{`Passo ${index + 1} de ${STEPS.length}`}</p>
        <h2 id={STEP_HEADING} tabIndex={-1} className={HEADING}>{title}</h2>
        {lead !== null && <Note>{lead}</Note>}
      </div>
      {children}
    </section>
  );
}
