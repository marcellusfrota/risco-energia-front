import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ErrorState } from './ErrorState.tsx';
import { LoadingState } from './LoadingState.tsx';

describe('telas de espera e de erro', () => {
  // Com o celular deitado ou a letra grande, o conteúdo passa da altura da janela e encosta no topo.
  it('reservam a altura da barra fixa, para ela não cobrir a primeira linha', () => {
    for (const page of [<LoadingState key="espera" />, <ErrorState key="erro" onRetry={() => undefined} />]) {
      const { container, unmount } = render(page);
      expect(container.querySelector('section')).toHaveClass('pt-[calc(var(--bar-height)+2rem)]');
      unmount();
    }
  });
});
