import type { AnyScreenId } from '../../domain/rules/distributor/screens.ts';

interface Options {
  /** Rolagem suave, se a pessoa não pediu movimento reduzido. */
  readonly smooth?: boolean;
  /** Foco no título da tela, para o leitor de tela começar dali. */
  readonly focus?: boolean;
}

/** Leva a uma tela da sequência (`irPara` da v1). */
export function goToScreen(id: AnyScreenId, { smooth = true, focus = true }: Options = {}): void {
  const section = document.getElementById(`tela-${id}`);
  if (!section) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  section.scrollIntoView({ behavior: smooth && !reduced ? 'smooth' : 'auto', block: 'start' });
  if (focus) document.getElementById(`titulo-${id}`)?.focus({ preventScroll: true });
}
