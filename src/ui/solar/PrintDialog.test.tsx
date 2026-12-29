import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import { EMPTY_DRAFT } from '../../domain/rules/solar/draft.ts';
import { commonHouse } from '../../test/fixtures-solar.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { solarGateway } from '../../test/solarGateway.ts';
import { goToStep } from '../../test/solarSteps.ts';

const SHEET = 'Lista para energia solar';
const paper = () => document.querySelector('[data-print-sheet]');

async function openPage(draft: unknown) {
  window.history.replaceState(null, '', '/#calculadora-solar');
  renderWithProviders(<App />, solarGateway(), undefined, { load: () => draft, save: vi.fn(), clear: vi.fn() });
  const user = userEvent.setup();
  await goToStep(user, 'resultado');
  return user;
}

async function openDialog(draft: unknown = { ...EMPTY_DRAFT, city: '2304400', items: commonHouse }) {
  const user = await openPage(draft);
  await user.click(await screen.findByRole('button', { name: 'Imprimir lista' }));
  return { user, dialog: within(screen.getByRole('dialog', { name: SHEET })) };
}

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date('2026-12-29T12:00:00-03:00'), toFake: ['Date'] });
  // Como em DurationPage.test.tsx: o hashchange atrasado da limpeza comum sai do caminho antes.
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '/');
});

describe('Imprimir lista', () => {
  it('mostra a marca, o endereço, a cidade e a data', async () => {
    const { dialog } = await openDialog();
    expect(dialog.getByRole('heading', { level: 1, name: SHEET })).toBeInTheDocument();
    expect(dialog.getByText('Luzômetro')).toBeInTheDocument();
    expect(dialog.getByText('luzometro.com.br/calculadora-solar')).toBeInTheDocument();
    expect(dialog.getByText(/^O Luzômetro é um projeto independente de pesquisa/)).toBeInTheDocument();
    expect(dialog.getByText('Fortaleza (CE), 29/12/2026')).toBeInTheDocument();
  });

  it('abre no começo da folha, com a marca à vista, mesmo com o foco no botão do pé', async () => {
    // Como o navegador: ao abrir, ele rola a janela até o botão que recebe o foco.
    vi.spyOn(HTMLDialogElement.prototype, 'showModal').mockImplementation(function open(this: HTMLDialogElement) {
      this.setAttribute('open', '');
      this.scrollTop = 104;
    });
    await openDialog();
    expect(screen.getByRole('dialog').scrollTop).toBe(0);
  });

  it('mostra os aparelhos, o resultado, o preço e os avisos', async () => {
    const { dialog } = await openDialog();
    expect(within(dialog.getByRole('list', { name: 'Aparelhos' })).getAllByRole('listitem')).toHaveLength(10);
    expect(dialog.getByText('5 painéis solares de 550 W')).toBeInTheDocument();
    expect(dialog.getByText(/^Preço usado: R\$ 0,70/)).toBeInTheDocument();
    expect(dialog.getByText(/^Valor aproximado, de acordo com a lista/)).toBeInTheDocument();
  });

  it('"Imprimir" chama a impressão, com a folha pronta fora da janela', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const { user, dialog } = await openDialog();
    expect(paper()).toHaveTextContent('5 painéis solares de 550 W');
    await user.click(dialog.getByRole('button', { name: 'Imprimir' }));
    expect(print).toHaveBeenCalledOnce();
    expect(screen.getByRole('dialog', { name: SHEET })).toBeInTheDocument();
  });

  it('"Fechar" tira a janela e a folha', async () => {
    const { user, dialog } = await openDialog();
    await user.click(dialog.getByRole('button', { name: 'Fechar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(paper()).toBeNull();
  });

  it('sem cidade, imprime os aparelhos e o consumo', async () => {
    const { dialog } = await openDialog(null);
    expect(dialog.getByText('29/12/2026')).toBeInTheDocument();
    expect(dialog.getByText('226 kWh por mês')).toBeInTheDocument();
    expect(dialog.queryByRole('heading', { name: 'Com a rede da rua' })).not.toBeInTheDocument();
  });

  it('com a lista vazia, não há o que imprimir', async () => {
    await openPage({ ...EMPTY_DRAFT, items: [] });
    expect(screen.queryByRole('button', { name: 'Imprimir lista' })).not.toBeInTheDocument();
  });
});
