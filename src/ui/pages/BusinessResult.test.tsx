import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataUnavailableError } from '../../application/errors.ts';
import { calculate, cityField, costField, fill, findResult, openBusiness, press, salesField, select } from '../../test/businessPage.tsx';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { dfGateway } from '../../test/fixtures-df.ts';
import { cacapava, saoPaulo, spState } from '../../test/fixtures-sp.ts';
import { fortaleza, state } from '../../test/fixtures.ts';

beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

const cards = () =>
  within(screen.getByRole('region', { name: 'Resultado' })).getAllByRole('listitem')
    .map((item) => item.textContent.replaceAll('\u00a0', ' '));

describe('Prepare seu negócio: o resultado', () => {
  it('a reserva em primeiro lugar, com o foco; depois o tempo e as vendas', async () => {
    await openBusiness();
    calculate('Fortaleza');
    const heading = await findResult('4 horas de gerador ou bateria bastam em 9 de cada 10 quedas de Fortaleza.');
    expect(heading).toHaveFocus();
    expect(cards()).toEqual([
      'Cerca de 8 horas sem luz com o negócio aberto, em 12 meses',
      'Cerca de R$ 1.600 é o que você vende nesse tempo',
    ]);
    expect(screen.getByText(/Negócio aberto de segunda a sábado, das 8h às 18h\. Conta feita com as quedas de Fortaleza/)).toBeInTheDocument();
    expect(screen.queryByText(/No total/)).not.toBeInTheDocument();
  });

  it('com o custo a cada queda, mais um cartão e o total', async () => {
    await openBusiness();
    fill(costField(), '500');
    calculate('Fortaleza');
    await findResult(/^4 horas/);
    expect(cards().at(-1)).toBe('R$ 2.000 em cerca de 4 quedas, a R$ 500 cada');
    expect(screen.getByText('No total, cerca de R$ 3.600.')).toBeInTheDocument();
  });

  it('quem sabe o valor por hora troca o campo, e pode voltar', async () => {
    await openBusiness();
    fill(salesField(), '50.000');
    press('Já sei o valor por hora');
    const perHour = screen.getByRole('textbox', { name: 'Valor por hora em reais' });
    expect(perHour).toHaveFocus();
    expect(perHour).toHaveValue('');
    fill(perHour, '200');
    fill(cityField(), 'Fortaleza');
    press('Calcular');
    await findResult(/^4 horas/);
    expect(cards()[1]).toBe('Cerca de R$ 1.600 é quanto vale esse tempo, a R$ 200 por hora');
    press('Usar as vendas do mês');
    expect(salesField()).toHaveValue('');
  });

  it('mudar uma resposta tira o resultado antigo da tela', async () => {
    await openBusiness();
    calculate('Fortaleza');
    await findResult(/^4 horas/);
    fill(select('Fecha'), '20');
    expect(screen.queryByRole('region', { name: 'Resultado' })).not.toBeInTheDocument();
    press('Calcular');
    expect(await findResult(/^4 horas/)).toHaveFocus();
    expect(screen.getByText(/das 8h às 20h/)).toBeInTheDocument();
  });

  it('São Paulo: 9 meses', async () => {
    await openBusiness();
    calculate('São Paulo');
    await findResult(/quedas de São Paulo\.$/);
    expect(cards()[0]).toMatch(/em 9 meses$/);
  });

  it('cidade sem o tempo de volta usa o do estado e diz por quê', async () => {
    const getMunicipality = vi.fn(() => Promise.resolve({ ...cacapava, duration: null }));
    await openBusiness(fakeGateway({ getMunicipality }));
    calculate('Caçapava');
    await findResult(/quedas no estado de São Paulo\.$/);
    expect(screen.getByText(/^Caçapava teve poucas quedas registradas no período/)).toBeInTheDocument();
  });

  it('cidade sem ficha, ou sem as horas: diz que não há dados', async () => {
    await openBusiness();
    calculate('Campinas');
    expect(await screen.findByText('Campinas ainda não tem dados suficientes para esta conta.')).toHaveFocus();
  });

  it('cidade com ficha e sem horas também', async () => {
    await openBusiness(fakeGateway({ getMunicipality: vi.fn(() => Promise.resolve({ ...fortaleza, hours: null })) }));
    calculate('Fortaleza');
    expect(await screen.findByText('Fortaleza ainda não tem dados suficientes para esta conta.')).toHaveFocus();
  });

  it('estado sem o padrão de horário: a conta ainda não está disponível', async () => {
    await openBusiness(fakeGateway({ getState: vi.fn(() => Promise.resolve({ ...state, hourProfile: null })) }));
    calculate('Fortaleza');
    expect(await screen.findByText('A conta ainda não está disponível no Ceará.')).toHaveFocus();
  });

  it('Brasília: não cita o estado', async () => {
    await openBusiness(dfGateway());
    calculate('Brasília');
    await findResult(/quedas de Brasília\.$/);
    expect(screen.getByText(/com o horário em que costuma faltar luz\. É uma estimativa/)).toBeInTheDocument();
  });

  it('falha da API: avisa e tenta de novo', async () => {
    const getMunicipality = vi.fn()
      .mockRejectedValueOnce(new DataUnavailableError('fora do ar'))
      .mockResolvedValue(saoPaulo);
    await openBusiness(fakeGateway({ getMunicipality, getState: vi.fn(() => Promise.resolve(spState)) }));
    calculate('São Paulo');
    expect(await screen.findByRole('alert')).toHaveTextContent('Não conseguimos carregar os dados de São Paulo.');
    press('Tentar de novo');
    expect(await findResult(/quedas de São Paulo\.$/)).toHaveFocus();
    await waitFor(() => { expect(screen.queryByRole('alert')).not.toBeInTheDocument(); });
  });
});
