import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { dfGateway, dfSummary } from '../../test/fixtures-df.ts';
import { states } from '../../test/fixtures-sp.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { HomePage } from '../pages/HomePage.tsx';
import { STATE_FLAGS } from './stateFlags.ts';

const props = { errorMessage: null, focusSearch: false, moveFocus: false, navigationId: 0 };
const SEARCH = 'Escolha sua cidade ou veja o histórico do estado';

const stateField = () => screen.findByRole('combobox', { name: 'Escolha seu estado' });
/** O `selectOptions` só acha pelo texto as opções sem imagem; por isso, o elemento. */
const option = (field: HTMLElement, name: string) => within(field).getByRole('option', { name });
/** A bandeira do campo fechado; as da lista ficam dentro do seletor. */
const closedFlag = (field: HTMLElement) => field.parentElement?.querySelector(':scope > img');

describe('escolha do estado', () => {
  it('os quatro em ordem alfabética, com o Ceará marcado e sem o Rio de Janeiro', async () => {
    const es = { code: 'es', abbreviation: 'ES', name: 'Espírito Santo', municipalityCount: 0, dataUntil: '2026-10-31' };
    const base = dfGateway();
    const gateway = dfGateway({
      listStates: () => Promise.resolve([...states, es, dfSummary]),
      listMunicipalities: (uf) => (uf === 'es' ? Promise.resolve({ withSheet: [], withoutSheet: [] }) : base.listMunicipalities(uf)),
    });
    renderWithProviders(<HomePage {...props} />, gateway);
    const field = await stateField();
    // O nome de cada opção é só o do estado: a bandeira não acrescenta nada para o leitor de tela.
    expect(within(field).getAllByRole('option').map((o) => o.textContent)).toEqual([
      'Ceará', 'Distrito Federal', 'Espírito Santo', 'São Paulo',
    ]);
    expect(within(field).getByRole('option', { name: 'Espírito Santo' })).toBeInTheDocument();
    expect(field).toHaveValue('ce');
  });

  it('só os estados que a API já tem', async () => {
    renderWithProviders(<HomePage {...props} />);
    expect(within(await stateField()).getAllByRole('option').map((o) => o.textContent)).toEqual(['Ceará', 'São Paulo']);
  });

  it('a bandeira do campo fechado acompanha o estado marcado e é decorativa', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />);
    const field = await stateField();
    expect(closedFlag(field)).toHaveAttribute('src', STATE_FLAGS.ce);
    expect(closedFlag(field)).toHaveAttribute('alt', '');
    await user.selectOptions(field, option(field, 'São Paulo'));
    expect(closedFlag(field)).toHaveAttribute('src', STATE_FLAGS.sp);
  });

  it('todo estado do seletor tem bandeira, também na lista', async () => {
    renderWithProviders(<HomePage {...props} />, dfGateway());
    const flags = within(await stateField()).getAllByRole('option').map((o) => o.querySelector('img')?.getAttribute('src'));
    expect(flags).toEqual([STATE_FLAGS.ce, STATE_FLAGS.df, STATE_FLAGS.sp]);
    expect(Object.keys(STATE_FLAGS)).toEqual(['ce', 'df', 'es', 'sp']);
  });

  it('sem aviso do React com imagens nas opções', async () => {
    const error = vi.spyOn(console, 'error');
    renderWithProviders(<HomePage {...props} />);
    await stateField();
    expect(error).not.toHaveBeenCalled();
  });

  it('Distrito Federal: a frase no lugar da busca, e o botão leva a Brasília', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />, dfGateway());
    const field = await stateField();
    await user.selectOptions(field, option(field, 'Distrito Federal'));
    expect(
      screen.getByText(
        'Os dados tratam o Distrito Federal como uma cidade só. Taguatinga, Ceilândia e as outras regiões entram no mesmo número.',
      ),
    ).toBeVisible();
    expect(screen.queryByRole('combobox', { name: SEARCH })).not.toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'Ver histórico do DF' });
    expect(link).toHaveAttribute('href', '#m=5300108');
    expect(link).toHaveAccessibleDescription(/^Os dados tratam o Distrito Federal como uma cidade só\./);
    await user.selectOptions(field, option(field, 'Ceará'));
    expect(screen.getByRole('link', { name: /^Ver histórico do estado/ })).not.toHaveAttribute('aria-describedby');
    expect(screen.getByRole('combobox', { name: SEARCH })).toBeInTheDocument();
    expect(screen.queryByText(/Taguatinga/)).not.toBeInTheDocument();
  });

  it('"brasilia" digitada com o Ceará marcado abre Brasília', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />, dfGateway());
    await user.type(await screen.findByLabelText(SEARCH), 'brasilia');
    await user.click(screen.getByRole('button', { name: 'Ver' }));
    expect(window.location.hash).toBe('#m=5300108');
  });

  it('escolher São Paulo leva o botão do histórico ao estado de São Paulo', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />);
    const field = await stateField();
    await user.selectOptions(field, option(field, 'São Paulo'));
    expect(field).toHaveValue('sp');
    expect(screen.getByRole('link', { name: 'Ver histórico do estado: São Paulo' })).toHaveAttribute('href', '#m=sp');
  });
});
