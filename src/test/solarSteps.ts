import { screen, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { STEPS, type StepId } from '../domain/rules/solar/steps.ts';

const named = (step: StepId) => {
  const found = STEPS.find(({ id }) => id === step);
  if (found === undefined) throw new Error(`Sem o passo ${step}`);
  return found;
};

/** O que há no passo aberto; falha se for outro. */
export const inStep = (step: StepId) => within(screen.getByRole('region', { name: named(step).title }));

/** Vai a um passo da calculadora pelo caminho do alto da página. */
export async function goToStep(user: UserEvent, step: StepId) {
  await user.click(await screen.findByRole('button', { name: new RegExp(`^Passo \\d: ${named(step).name}$`) }));
  return inStep(step);
}
