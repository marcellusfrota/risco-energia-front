import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_DRAFT } from '../../domain/rules/solar/draft.ts';
import { DEFAULT_SETTINGS } from '../../domain/rules/solar/settings.ts';
import { ceDistributors } from '../../test/fixtures-distributors.ts';
import { commonHouse, enelCeTariff } from '../../test/fixtures-solar.ts';
import { priced, solarGateway } from '../../test/solarGateway.ts';
import { openSolarResult } from '../../test/solarPage.tsx';

const HOUSE = { ...EMPTY_DRAFT, items: commonHouse };
const FORTALEZA = { ...HOUSE, city: '2304400' };
const BASIS = 'Preço e tempo sem luz usados na conta';
const PRICE = /^Preço usado: R\$ 0,70 por kWh, sem impostos, da Enel CE, em vigor desde 26\/08\/2026\. Conferido na ANEEL em 29\/12\/2026\.$/;
const OUTAGE = /^Em Fortaleza, 9 de cada 10 quedas acabam em até 4 horas\. Para isso, bastaria uma bateria de /;

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date('2026-12-29T12:00:00-03:00'), toFake: ['Date'] });
  // Como em DurationPage.test.tsx: o hashchange atrasado da limpeza comum sai do caminho antes.
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, '', '/');
});

describe('Resultado: o preço e o tempo sem luz', () => {
  // O espaço que não quebra, entre "R$" e o número, conta aqui como espaço comum.
  const lines = (list: HTMLElement) => within(list).getAllByRole('listitem').map((line) => line.textContent.replaceAll('\u00a0', ' '));

  it('ficam no mesmo cartão', async () => {
    const { result } = await openSolarResult(FORTALEZA);
    const basis = lines(await result.findByRole('list', { name: BASIS }));
    expect(basis).toHaveLength(2);
    expect(basis[0]).toMatch(PRICE);
    expect(basis[1]).toMatch(OUTAGE);
  });

  it('sem a rede da rua, só o preço', async () => {
    const { result } = await openSolarResult({ ...FORTALEZA, settings: { ...DEFAULT_SETTINGS, mode: 'offGrid' } });
    expect(lines(await result.findByRole('list', { name: BASIS }))).toEqual([expect.stringMatching(PRICE)]);
  });

  it('sem o preço da distribuidora, só o tempo sem luz', async () => {
    const { result } = await openSolarResult(FORTALEZA, solarGateway({ listDistributors: () => Promise.resolve(ceDistributors) }));
    expect(lines(await result.findByRole('list', { name: BASIS }))).toEqual([expect.stringMatching(OUTAGE)]);
  });

  it('sem cidade e sem preço, não há cartão', async () => {
    const { result } = await openSolarResult(HOUSE);
    expect(result.getByText('307 kWh por mês')).toBeInTheDocument();
    expect(result.queryByRole('list', { name: BASIS })).not.toBeInTheDocument();
  });

  it('o aviso de preço vencido vai junto do preço', async () => {
    const old = priced(ceDistributors, { enel_ce: { ...enelCeTariff, validUntil: '2026-12-28' } });
    const { result } = await openSolarResult(FORTALEZA, solarGateway({ listDistributors: () => Promise.resolve(old) }));
    const [price] = within(await result.findByRole('list', { name: BASIS })).getAllByRole('listitem');
    expect(price).toHaveTextContent(/^Preço usado: .*Este preço valia até 28\/12\/2026, e o novo ainda não chegou aqui\.$/);
    expect(result.getByText('R$ 216')).toBeInTheDocument();
  });
});

describe('Resultado: o que fica em volta', () => {
  it('o link da taxação do sol fica ao lado do botão do preço, também com o campo aberto', async () => {
    const { user, result } = await openSolarResult(FORTALEZA);
    const link = () => result.getByRole('link', { name: 'Entenda a taxação do sol' });
    expect(link().parentElement).toBe(result.getByRole('button', { name: 'Usar o preço da minha conta' }).parentElement);
    await user.click(result.getByRole('button', { name: 'Usar o preço da minha conta' }));
    expect(link().parentElement).toBe(result.getByRole('button', { name: 'Voltar ao preço da ANEEL' }).parentElement);
  });

  it('os avisos ficam só na folha para imprimir', async () => {
    const { user, result } = await openSolarResult(FORTALEZA);
    await user.click(await result.findByRole('button', { name: 'Imprimir lista' }));
    const dialog = within(screen.getByRole('dialog'));
    for (const text of [/^Valor aproximado, de acordo com a lista/, /^A conta não zera\./, /^O preço da ANEEL vem sem impostos/, /^Aparelho com motor/]) {
      expect(dialog.getByText(text)).toBeInTheDocument();
    }
    await user.click(dialog.getByRole('button', { name: 'Fechar' }));
    expect(screen.queryByText(/^Valor aproximado|^A conta não zera|^O preço da ANEEL vem sem|^Aparelho com motor/)).not.toBeInTheDocument();
  });
});
