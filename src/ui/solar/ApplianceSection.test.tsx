import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import { DataUnavailableError } from '../../application/errors.ts';
import { EMPTY_DRAFT } from '../../domain/rules/solar/draft.ts';
import { commonHouse } from '../../test/fixtures-solar.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { solarGateway } from '../../test/solarGateway.ts';
import { goToStep, inStep } from '../../test/solarSteps.ts';

async function open(gateway = solarGateway()) {
  window.history.replaceState(null, '', '/#calculadora-solar');
  const store = { load: () => ({ ...EMPTY_DRAFT, city: '2304400', items: commonHouse }), save: vi.fn(), clear: vi.fn() };
  const view = renderWithProviders(<App />, gateway, undefined, store);
  const user = userEvent.setup();
  await goToStep(user, 'aparelhos');
  await screen.findByText(/5 painéis/);
  return { ...view, user };
}

const row = (name: string) => within(screen.getByRole('group', { name }));
/** O resumo preso ao pé da lista. */
const summary = (text: string) => inStep('aparelhos').getByText((_, element) => element?.tagName === 'SPAN' && element.textContent.startsWith(text));

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date('2026-12-29T12:00:00-03:00'), toFake: ['Date'] });
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, '', '/');
});

describe('Lista de aparelhos', () => {
  it('trocar a quantidade muda o consumo, pelo botão ou digitando', async () => {
    const { user } = await open();
    const air = row('Ar-condicionado 9.000 BTU');
    expect(air.getByText(/^191,5 kWh por mês/)).toBeInTheDocument();
    expect(air.getByRole('button', { name: /Menos/ })).toBeDisabled();
    await user.click(air.getByRole('button', { name: /Mais/ }));
    expect(air.getByRole('textbox', { name: 'Quantidade' })).toHaveValue('2');
    expect(summary('499 kWh por mês')).toBeInTheDocument();
    const lamps = row('Lâmpada LED').getByRole('textbox', { name: 'Quantidade' });
    await user.clear(lamps);
    await user.type(lamps, '20');
    expect(row('Lâmpada LED').getByText('24 kWh por mês')).toBeInTheDocument();
  });

  it('o uso aceita vírgula, e o campo vazio não zera a conta', async () => {
    const { user } = await open();
    const hours = row('Ar-condicionado 9.000 BTU').getByRole('textbox', { name: 'Horas por dia' });
    await user.clear(hours);
    expect(summary('307 kWh por mês')).toBeInTheDocument();
    await user.tab();
    expect(hours).toHaveAccessibleDescription('Digite de 0 a 24. A conta segue com 8.');
    await user.type(hours, '0,5');
    expect(hours).toHaveAccessibleDescription('');
    expect(row('Ar-condicionado 9.000 BTU').getByText(/^12 kWh por mês/)).toBeInTheDocument();
  });

  it('cada aparelho pergunta do jeito dele', async () => {
    await open();
    expect(row('Geladeira duplex').getByRole('switch', { name: 'Ligado o dia todo' })).toBeChecked();
    expect(row('TV de 43 polegadas').getByRole('switch', { name: 'Ligado o dia todo' })).not.toBeChecked();
    expect(row('Micro-ondas').queryByRole('switch', { name: 'Ligado o dia todo' })).not.toBeInTheDocument();
    expect(row('Micro-ondas').getByRole('textbox', { name: 'Minutos por dia' })).toHaveValue('20');
    expect(row('Máquina de lavar').getByRole('textbox', { name: 'Lavagens por semana' })).toHaveValue('3');
    expect(row('Ferro de passar').getByText(/Este valor é o máximo\./)).toBeInTheDocument();
    expect(row('TV de 43 polegadas').queryByText(/máximo/)).not.toBeInTheDocument();
  });

  it('"Ligado o dia todo" trava as horas em 24 e, ao desligar, devolve as de antes', async () => {
    const { user } = await open();
    const tv = row('TV de 43 polegadas');
    const hours = tv.getByRole('textbox', { name: 'Horas por dia' });
    expect(hours).toHaveValue('5');
    await user.click(tv.getByRole('switch', { name: 'Ligado o dia todo' }));
    expect(hours).toBeDisabled();
    expect(hours).toHaveValue('24');
    expect(tv.getByText('43,9 kWh por mês')).toBeInTheDocument();
    await user.click(tv.getByRole('switch', { name: 'Ligado o dia todo' }));
    expect(hours).toBeEnabled();
    expect(hours).toHaveValue('5');
  });

  it('a geladeira também pode ficar só algumas horas', async () => {
    const { user } = await open();
    const fridge = row('Geladeira duplex');
    expect(fridge.getByRole('textbox', { name: 'Horas por dia' })).toBeDisabled();
    await user.click(fridge.getByRole('switch', { name: 'Ligado o dia todo' }));
    const hours = fridge.getByRole('textbox', { name: 'Horas por dia' });
    await user.clear(hours);
    await user.type(hours, '12');
    expect(fridge.getByText('12,6 kWh por mês')).toBeInTheDocument();
  });

  it('marcar o que fica ligado sem luz muda quanto a bateria dura', async () => {
    const { user } = await open();
    expect((await goToStep(user, 'resultado')).getByText(/dura cerca de 25 horas/)).toBeInTheDocument();
    await goToStep(user, 'aparelhos');
    const air = row('Ar-condicionado 9.000 BTU').getByRole('switch', { name: 'Fica ligado sem luz' });
    expect(air).not.toBeChecked();
    await user.click(air);
    const result = await goToStep(user, 'resultado');
    expect(result.queryByText(/dura cerca de 25 horas/)).not.toBeInTheDocument();
    expect(result.getByText(/duram? cerca de/)).toBeInTheDocument();
  });

  it('remover leva o foco ao próximo; lista vazia não tem resultado', async () => {
    const { user } = await open();
    await user.click(screen.getByRole('button', { name: 'Remover Geladeira duplex' }));
    expect(screen.queryByRole('group', { name: 'Geladeira duplex' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remover TV de 43 polegadas' })).toHaveFocus();
    for (const button of screen.getAllByRole('button', { name: /^Remover / })) await user.click(button);
    expect(screen.getByText('A lista está vazia. Adicione o primeiro aparelho.')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Adicionar aparelho' })).toHaveFocus();
    const result = await goToStep(user, 'resultado');
    expect(result.getByText('Adicione um aparelho, com o tempo de uso, para ver o resultado.')).toBeInTheDocument();
    expect(result.queryByText(/kWh por mês/)).not.toBeInTheDocument();
    await user.click(result.getByRole('button', { name: 'Voltar aos aparelhos' }));
    expect(inStep('aparelhos').getByText('A lista está vazia. Adicione o primeiro aparelho.')).toBeInTheDocument();
  });

  it('adiciona da lista, separada por assunto', async () => {
    const { user } = await open();
    const select = screen.getByRole('combobox', { name: 'Adicionar aparelho' });
    expect(within(select).getByRole('group', { name: 'Banheiro' })).toBeInTheDocument();
    await user.selectOptions(select, 'Chuveiro elétrico');
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    expect(row('Chuveiro elétrico').getByRole('textbox', { name: 'Minutos por dia' })).toHaveValue('40');
    expect(summary('407 kWh por mês')).toBeInTheDocument();
  });

  it('recomeçar pergunta antes e volta aos três aparelhos do começo, com a cidade', async () => {
    const { user } = await open();
    await user.click(screen.getByRole('button', { name: 'Remover Geladeira duplex' }));
    await user.click(screen.getByRole('button', { name: 'Recomeçar a lista' }));
    expect(screen.queryByRole('group', { name: 'Geladeira duplex' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sim, recomeçar' }));
    const names = screen.getAllByRole('button', { name: /^Remover / }).map((button) => button.getAttribute('aria-label'));
    expect(names).toEqual(['Remover Geladeira duplex', 'Remover Ar-condicionado 9.000 BTU', 'Remover TV de 43 polegadas']);
    expect(screen.getByRole('heading', { name: 'Adicione os seus aparelhos' })).toHaveFocus();
    expect(summary('4 painéis')).toBeInTheDocument();
  });
});

describe('Aparelho que não está na lista', () => {
  it('diz o que falta e entra com nome, potência e horas', async () => {
    const { user } = await open();
    await user.click(screen.getByRole('button', { name: 'Aparelho que não está na lista' }));
    await user.click(screen.getByRole('button', { name: 'Adicionar à lista' }));
    const name = screen.getByRole('textbox', { name: 'Nome do aparelho' });
    expect(name).toHaveAccessibleDescription('Escreva o nome do aparelho.');
    expect(name).toHaveFocus();
    await user.type(name, 'Bomba da caixa');
    await user.type(screen.getByRole('textbox', { name: 'Potência, em W' }), '370');
    const form = within(name.closest('form') ?? document.body);
    await user.type(form.getByRole('textbox', { name: 'Horas por dia' }), '2');
    await user.click(form.getByRole('checkbox', { name: /Tem motor/ }));
    await user.click(screen.getByRole('button', { name: 'Adicionar à lista' }));
    expect(row('Bomba da caixa').getByText('22,2 kWh por mês')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Nome do aparelho' })).not.toBeInTheDocument();
  });

  it('ou com o consumo do mês', async () => {
    const { user } = await open();
    await user.click(screen.getByRole('button', { name: 'Aparelho que não está na lista' }));
    await user.type(screen.getByRole('textbox', { name: 'Nome do aparelho' }), 'Adega');
    await user.type(screen.getByRole('textbox', { name: 'Potência, em W' }), '70');
    await user.click(screen.getByRole('radio', { name: 'O consumo em kWh por mês' }));
    await user.type(screen.getByRole('textbox', { name: 'kWh por mês' }), '14,5');
    await user.click(screen.getByRole('button', { name: 'Adicionar à lista' }));
    expect(row('Adega').getByText('14,5 kWh por mês')).toBeInTheDocument();
    // O consumo já é o do mês inteiro: não há horas nem "o dia todo" para escolher.
    expect(row('Adega').getByText('Consumo do mês informado por você.')).toBeInTheDocument();
    expect(row('Adega').queryByRole('switch', { name: 'Ligado o dia todo' })).not.toBeInTheDocument();
  });
});

describe('Sei o modelo', () => {
  it('busca por marca e modelo, troca o valor e o nome, e volta ao comum', async () => {
    const { user, gateway } = await open();
    const fridge = row('Geladeira duplex');
    expect(row('Notebook').queryByRole('button', { name: /modelo/ })).not.toBeInTheDocument();
    await user.click(fridge.getByRole('button', { name: /Sei o modelo/ }));
    expect(gateway.listApplianceModels).toHaveBeenCalledExactlyOnceWith('geladeira', expect.anything());
    expect(await fridge.findByText('3 modelos')).toBeInTheDocument();
    await user.type(fridge.getByRole('searchbox', { name: 'Marca ou modelo' }), 'frio');
    expect(fridge.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Marca A Frio 300, 300 L20 kWh por mês', 'Marca Á Frio 32022,5 kWh por mês']);
    await user.click(fridge.getByRole('button', { name: /Frio 300/ }));
    expect(fridge.getByText('Marca A Frio 300, 300 L')).toBeInTheDocument();
    expect(fridge.getByText('20 kWh por mês')).toBeInTheDocument();
    expect(fridge.getByRole('button', { name: /Trocar modelo/ })).toHaveFocus();
    await user.click(fridge.getByRole('button', { name: /Trocar modelo/ }));
    await user.click(await fridge.findByRole('button', { name: 'Usar o valor comum' }));
    expect(fridge.getByText('25,2 kWh por mês')).toBeInTheDocument();
  });

  it('nenhum resultado: diz isso e o valor comum continua', async () => {
    const { user } = await open();
    const fridge = row('Geladeira duplex');
    await user.click(fridge.getByRole('button', { name: /Sei o modelo/ }));
    await user.type(await fridge.findByRole('searchbox', { name: 'Marca ou modelo' }), 'zzz');
    expect(fridge.getByText('Nenhum modelo com esse nome. O valor comum continua valendo.')).toBeInTheDocument();
  });

  it('modelos fora do ar: a calculadora continua com os valores comuns', async () => {
    const { user } = await open(solarGateway({ listApplianceModels: () => Promise.reject(new DataUnavailableError('x')) }));
    const fridge = row('Geladeira duplex');
    await user.click(fridge.getByRole('button', { name: /Sei o modelo/ }));
    expect(await fridge.findByText('A lista de modelos não está disponível agora. O valor comum continua valendo.')).toBeInTheDocument();
    expect(fridge.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
    expect(summary('5 painéis')).toBeInTheDocument();
  });
});
