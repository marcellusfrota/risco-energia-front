import type { FocusEvent, PointerEvent } from 'react';
import { useTooltip } from '../components/Tooltip.tsx';

/** Liga a dica a um alvo (barra, cenário): ponteiro e foco pelo teclado, como `ligarDica` da v1. */
export function useTooltipTarget(value: string, label: string) {
  const tooltip = useTooltip();
  return {
    onPointerMove: (e: PointerEvent) => { tooltip.show(value, label, e.clientX, e.clientY); },
    onPointerLeave: () => { tooltip.hide(); },
    onFocus: (e: FocusEvent) => {
      const r = e.currentTarget.getBoundingClientRect();
      tooltip.show(value, label, r.left + r.width / 2, r.top);
    },
    onBlur: () => { tooltip.hide(); },
  };
}
