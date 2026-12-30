import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  BUSINESS, calculate, cityField, costField, fill, findResult, openBusiness, press, salesField, select,
} from '../../test/businessPage.tsx';

beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

const names = (element: HTMLElement) => within(element).getAllByRole('option').map((option) => option.textContent);

describe('Prepare seu negócio: as perguntas', () => {
  it('abre com o título, o menu em "Para empresas" e o horário comercial marcado', async () => {
    await openBusiness();
    expect(screen.getByRole('heading', { level: 1, name: 'Prepare seu negócio para a falta de luz' })).toBeInTheDocument();
    expect(document.title).toBe('Prepare seu negócio para a falta de luz · Luzômetro');
    expect(select('Abre')).toHaveDisplayValue('8h');
    expect(select('Fecha')).toHaveDisplayValue('18h');
    expect(select('Dias')).toHaveDisplayValue('Segunda a sábado');
    expect(screen.getByText(/nada do que você digita é guardado nem enviado/)).toBeInTheDocument();
  });

  it('fecha depois de abrir: primeiro as horas do mesmo dia, depois as do dia seguinte e "Não fecha"', async () => {
    await openBusiness();
    fill(select('Abre'), '18');
    const [sameDay = '', ...others] = names(select('Fecha'));
    expect(sameDay).toBe('19h');
    expect(others.at(-1)).toBe('Não fecha');
    expect(names(within(select('Fecha')).getByRole('group', { name: 'No dia seguinte' }))[0]).toBe('0h');
  });

  it('abrir na hora em que fechava não vira 24 horas; fechar no dia seguinte é dito por escrito', async () => {
    await openBusiness();
    fill(select('Abre'), '18');
    expect(select('Fecha')).toHaveDisplayValue('4h');
    fill(select('Fecha'), '2');
    expect(select('Fecha')).toHaveAccessibleDescription('Fecha às 2h do dia seguinte.');
    fill(select('Fecha'), '22');
    expect(screen.queryByText(/do dia seguinte\.$/)).not.toBeInTheDocument();
  });

  it('"Não fecha": a hora de abrir sai da conta e fica desligada', async () => {
    await openBusiness();
    fill(select('Fecha'), 'never');
    expect(select('Abre')).toBeDisabled();
    calculate('Fortaleza');
    await findResult(/^4 horas/);
    expect(screen.getByText(/Negócio aberto de segunda a sábado, 24 horas\./)).toBeInTheDocument();
    fill(select('Fecha'), '18');
    expect(select('Abre')).toBeEnabled();
  });

  it('com os dias um a um, o teclado segue a ordem da tela: seletor, caixas e botão', async () => {
    await openBusiness();
    fill(select('Dias'), 'custom');
    const first = screen.getByRole('checkbox', { name: 'segunda' });
    const button = screen.getByRole('button', { name: 'Calcular' });
    expect(select('Dias').compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(first.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(first.closest('fieldset')).not.toHaveClass(/order-/);
  });

  it('sugere cidades de todos os estados e completa o nome digitado com a sigla', async () => {
    await openBusiness();
    fill(cityField(), 'fo');
    fireEvent.click(await screen.findByRole('option', { name: 'Fortaleza (CE)' }));
    expect(cityField()).toHaveValue('Fortaleza (CE)');
    calculate('são paulo');
    expect(cityField()).toHaveValue('São Paulo (SP)');
  });

  it('ao sair do campo, o valor aparece com os pontos', async () => {
    await openBusiness();
    fill(salesField(), '50 mil');
    fireEvent.blur(salesField());
    expect(salesField()).toHaveValue('50.000');
    fill(costField(), 'R$ 80,5');
    fireEvent.blur(costField());
    expect(costField()).toHaveValue('80,50');
    fill(costField(), 'muito');
    fireEvent.blur(costField());
    expect(costField()).toHaveValue('muito');
  });

  it('cada erro é dito uma vez e leva ao campo', async () => {
    await openBusiness();
    press('Calcular');
    expect(screen.getByRole('alert')).toHaveTextContent('Digite o nome da cidade.');
    expect(cityField()).toHaveFocus();
    fill(cityField(), 'Lisboa');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    press('Calcular');
    expect(cityField()).toHaveAccessibleDescription('Não achamos essa cidade nesta base. Escolha um nome da lista.');
    calculate('Fortaleza', 'bastante');
    expect(salesField()).toHaveFocus();
    expect(salesField()).toHaveAccessibleDescription('Digite quanto você vende por mês, como 50.000.');
    fill(salesField(), '50000');
    fill(costField(), '-3');
    press('Calcular');
    expect(costField()).toHaveFocus();
    expect(costField()).toBeInvalid();
    expect(costField()).toHaveAccessibleDescription(/Digite um valor em reais, como 500, ou deixe em branco/);
  });

  it('escolher os dias abre os sete, com os que já valiam marcados; nenhum marcado é erro', async () => {
    await openBusiness();
    fill(select('Dias'), 'custom');
    const days = within(screen.getByRole('group', { name: 'Dias em que abre' })).getAllByRole('checkbox');
    expect(days).toHaveLength(7);
    expect(days.filter((day) => (day as HTMLInputElement).checked)).toHaveLength(6);
    for (const day of days.slice(0, 6)) fireEvent.click(day);
    calculate('Fortaleza');
    expect(screen.getByRole('alert')).toHaveTextContent('Marque pelo menos um dia.');
    expect(days[0]).toHaveFocus();
    fireEvent.click(screen.getByRole('checkbox', { name: 'domingo' }));
    press('Calcular');
    await findResult(/^4 horas/);
    expect(screen.getByText(/Negócio aberto no domingo, das 8h às 18h\./)).toBeInTheDocument();
  });

  it('nada do que a pessoa digita vai para o endereço ou para o aparelho', async () => {
    await openBusiness();
    localStorage.clear();
    calculate('Fortaleza');
    await findResult(/^4 horas/);
    expect(window.location.hash).toBe(BUSINESS);
    await waitFor(() => { expect(localStorage).toHaveLength(0); });
    expect(sessionStorage).toHaveLength(0);
  });
});
