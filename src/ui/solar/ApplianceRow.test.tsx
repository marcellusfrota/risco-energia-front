import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_DRAFT } from '../../domain/rules/solar/draft.ts';
import { type DraftAction, reduceDraft } from '../../domain/rules/solar/draftActions.ts';
import * as labels from '../../domain/rules/solar/labels.ts';
import { applianceTypes, commonHouse as house } from '../../test/fixtures-solar.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { ApplianceSection } from './ApplianceSection.tsx';

// Cada linha desenhada pede o próprio consumo uma vez: contar os pedidos é contar os desenhos.
vi.mock('../../domain/rules/solar/labels.ts', { spy: true });
const drawn = () => vi.mocked(labels.itemConsumption).mock.calls.map(([item]) => item.id);

function List() {
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [dispatch] = useState(() => (action: DraftAction) => { setDraft((d) => reduceDraft(d, action, house)); });
  return (
    <ApplianceSection
      types={applianceTypes} items={draft.items ?? house} dispatch={dispatch}
    />
  );
}

beforeEach(() => { vi.mocked(labels.itemConsumption).mockClear(); });

describe('Linha da lista', () => {
  it('a lista explica o que já vem marcado para ficar ligado sem luz', () => {
    renderWithProviders(<List />);
    expect(screen.getByText(/^Em "Fica ligado sem luz", marque o que a bateria deve manter/)).toBeInTheDocument();
  });

  it('mexer num aparelho só redesenha a linha dele: com 60 linhas, o toque não pode ficar lento', async () => {
    renderWithProviders(<List />);
    expect(new Set(drawn()).size).toBe(house.length);
    vi.mocked(labels.itemConsumption).mockClear();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Mais: Lâmpada LED' }));
    expect(new Set(drawn())).toEqual(new Set(['lampada-led']));
  });

  it('quantidade quebrada é apontada, em vez de virar outra calada', async () => {
    const user = userEvent.setup();
    renderWithProviders(<List />);
    const field = within(screen.getByRole('group', { name: 'Ar-condicionado 9.000 BTU' })).getByRole('textbox', { name: 'Quantidade' });
    await user.clear(field);
    await user.type(field, '2,7');
    await user.tab();
    expect(field).toHaveAccessibleDescription('Digite um número inteiro, de 1 a 99. A conta segue com 2.');
  });

  it('depois de mudar um e remover outro, o foco vai para o vizinho certo', async () => {
    const user = userEvent.setup();
    renderWithProviders(<List />);
    const names = house.map(({ name }) => name);
    const [first = '', second = '', third = ''] = names;
    await user.click(screen.getByRole('button', { name: `Remover ${first}` }));
    expect(screen.getByRole('button', { name: `Remover ${second}` })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: `Remover ${second}` }));
    expect(screen.getByRole('button', { name: `Remover ${third}` })).toHaveFocus();
    const [before = '', last = ''] = names.slice(-2);
    await user.click(screen.getByRole('button', { name: `Remover ${last}` }));
    expect(screen.getByRole('button', { name: `Remover ${before}` })).toHaveFocus();
  });
});
