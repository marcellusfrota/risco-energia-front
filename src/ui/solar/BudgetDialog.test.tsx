import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_DRAFT } from '../../domain/rules/solar/draft.ts';
import { DEFAULT_SETTINGS } from '../../domain/rules/solar/settings.ts';
import { commonHouse } from '../../test/fixtures-solar.ts';
import { openSolarResult } from '../../test/solarPage.tsx';

const HOUSE = { ...EMPTY_DRAFT, items: commonHouse };
const FORTALEZA = { ...HOUSE, city: '2304400' };
const OPEN = 'Comparar com um orçamento';
const FIELD = 'Preço do sistema instalado, em reais';

const dialog = () => within(screen.getByRole('dialog', { name: 'Compare com um orçamento' }));

async function openBudget(draft: unknown = FORTALEZA) {
  const page = await openSolarResult(draft);
  await page.user.click(await page.result.findByRole('button', { name: OPEN }));
  return page;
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

describe('Comparar com um orçamento', () => {
  it('é um botão ao lado de "Imprimir lista"; o campo só aparece na janela', async () => {
    const { user, result } = await openSolarResult(FORTALEZA);
    const button = await result.findByRole('button', { name: OPEN });
    expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    expect(button.parentElement).toBe(result.getByRole('button', { name: 'Imprimir lista' }).parentElement);
    expect(screen.queryByRole('textbox', { name: FIELD })).not.toBeInTheDocument();
    await user.click(button);
    expect(dialog().getByRole('heading', { level: 1, name: 'Compare com um orçamento' })).toBeInTheDocument();
    expect(dialog().getByText(/^Já sabe quanto custa instalar\?/)).toBeInTheDocument();
    expect(dialog().getByRole('textbox', { name: FIELD })).toBeInTheDocument();
  });

  it('o preço do sistema vira tempo de conta de luz, sem falar em retorno garantido', async () => {
    const { user } = await openBudget();
    await user.type(dialog().getByRole('textbox', { name: FIELD }), '20.000');
    const sentence = dialog().getByText('Com R$ 20.000 você pagaria a sua conta de luz de hoje, de R$ 216 por mês, durante 7 anos e 8 meses.');
    // O valor não pode se separar do "R$" na virada da linha.
    expect(sentence.textContent).toContain('de R$\u00a0216 por mês');
    expect(dialog().getByText(/^Esse não é o tempo para o sistema se pagar\. Mesmo com painéis solares, uma parte da conta de luz continua\./)).toBeInTheDocument();
  });

  it('com a letra grande, o campo que recebe o foco não fica escondido', async () => {
    // Como o navegador: ao abrir, ele dá o foco ao primeiro controle da janela.
    vi.spyOn(HTMLDialogElement.prototype, 'showModal').mockImplementation(function open(this: HTMLDialogElement) {
      this.setAttribute('open', '');
      this.querySelector('input')?.focus();
    });
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    await openBudget();
    expect(scroll.mock.contexts).toContain(dialog().getByRole('textbox', { name: FIELD }));
  });

  it('"Fechar" tira a janela; o valor fica guardado e volta ao abrir de novo', async () => {
    const { user, result, store } = await openBudget();
    await user.type(dialog().getByRole('textbox', { name: FIELD }), '20.000');
    await user.click(dialog().getByRole('button', { name: 'Fechar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(result.queryByText(/^Com R\$ 20\.000/)).not.toBeInTheDocument();
    expect(store.save).toHaveBeenLastCalledWith(expect.objectContaining({ budget: 20_000 }));
    await user.click(result.getByRole('button', { name: OPEN }));
    expect(dialog().getByRole('textbox', { name: FIELD })).toHaveValue('20.000');
    expect(dialog().getByText(/^Com R\$ 20\.000 você pagaria/)).toBeInTheDocument();
  });

  it('sem a rede da rua, a ressalva não fala em conta de luz que continua', async () => {
    await openBudget({ ...FORTALEZA, budget: 20_000, settings: { ...DEFAULT_SETTINGS, mode: 'offGrid' } });
    expect(dialog().getByText('Esse não é o tempo para o sistema se pagar. Manutenção e troca de peças ficam de fora.')).toBeInTheDocument();
  });

  it('sem preço da energia não há com o que comparar', async () => {
    const { result } = await openSolarResult(HOUSE);
    expect(await result.findByRole('button', { name: 'Imprimir lista' })).toBeInTheDocument();
    expect(result.queryByRole('button', { name: OPEN })).not.toBeInTheDocument();
  });
});
