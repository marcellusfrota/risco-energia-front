import { useCallback, useEffect, useRef, useState } from 'react';
import { readStep, type StepId, stepState } from '../../domain/rules/solar/steps.ts';

/** `id` do caminho dos passos e do título do passo aberto. */
export const STEPS_TOP = 'passos';
export const STEP_HEADING = 'titulo-passo';

export interface StepControl {
  readonly step: StepId;
  readonly goTo: (step: StepId) => void;
}

/**
 * O passo aberto. Ele fica no histórico, com o mesmo endereço: o botão de voltar do navegador volta um passo, em vez de
 * sair da calculadora, e recarregar a página não perde o lugar.
 */
export function useStep(): StepControl {
  const [step, setStep] = useState(() => readStep(window.history.state));
  // Na abertura da página nada se mexe; só depois de trocar de passo.
  const moved = useRef(false);

  useEffect(() => {
    const address = window.location.href;
    const onPopState = (event: PopStateEvent) => {
      // Voltar para outra página também avisa aqui, pouco antes de a calculadora sair da tela.
      if (window.location.href !== address) return;
      moved.current = true;
      setStep(readStep(event.state));
    };
    window.addEventListener('popstate', onPopState);
    return () => { window.removeEventListener('popstate', onPopState); };
  }, []);

  // Ao voltar, o navegador poria a página onde ela estava, longe do título do passo, que recebe o foco.
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    // Sempre `auto`, e não o valor da chegada: quem volta à calculadora pelo histórico já a encontra em `manual`.
    return () => { window.history.scrollRestoration = 'auto'; };
  }, []);

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    document.getElementById(STEPS_TOP)?.scrollIntoView({ block: 'start' });
    document.getElementById(STEP_HEADING)?.focus({ preventScroll: true });
  }, [step]);

  const goTo = useCallback((next: StepId) => {
    if (next === step) return;
    moved.current = true;
    window.history.pushState(stepState(next), '');
    setStep(next);
  }, [step]);

  return { step, goTo };
}
