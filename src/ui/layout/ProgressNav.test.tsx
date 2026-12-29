import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProgressNav } from './ProgressNav.tsx';

const NAMES = { horas: 'Horas', causas: 'Causas' } as const;

function setup() {
  const onSelect = vi.fn();
  render(
    <ProgressNav
      hrefOf={(id) => `#m=ce&tela=${id}`}
      placeName="Ceará"
      order={['horas', 'causas']}
      names={NAMES as never}
      current="horas"
      onSelect={onSelect}
    />,
  );
  return { onSelect, nav: within(screen.getByRole('navigation', { name: 'Telas de Ceará' })) };
}

describe('progresso lateral', () => {
  it('um link por tela, com o nome mesmo quando ele não está à vista; o clique rola em vez de navegar', async () => {
    const { onSelect, nav } = setup();
    expect(nav.getByRole('link', { name: 'Horas' })).toHaveAttribute('aria-current', 'step');
    const causes = nav.getByRole('link', { name: 'Causas' });
    expect(causes).toHaveAttribute('href', '#m=ce&tela=causas');
    expect(causes).not.toHaveAttribute('aria-current');
    await userEvent.setup().click(causes);
    expect(onSelect).toHaveBeenCalledWith('causas');
  });

  // O conteúdo chega até a margem: um nome escondido não pode ficar na frente de um botão da página.
  it('o nome escondido não recebe o clique', () => {
    const { nav } = setup();
    for (const name of Object.values(NAMES)) expect(nav.getByText(name)).toHaveClass('pointer-events-none', 'absolute');
  });
});
