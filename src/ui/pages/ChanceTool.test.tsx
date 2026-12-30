import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLocalOutageMemory } from '../../infrastructure/browser/localOutageMemory.ts';
import {
  area, ask, at, cityField, dayField, ENEL_CE, fill, openAt, openPage, seeChance, timeField,
} from '../../test/chancePage.tsx';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { dfGateway } from '../../test/fixtures-df.ts';
import { memoryStorage } from '../../test/memoryStorage.ts';
import { outageMemory } from '../../test/outageMemory.ts';

beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, '', '/');
});

describe('Chance de a luz voltar: a pergunta', () => {
  it('fica na página da distribuidora, antes do aviso de fio partido', async () => {
    await openAt(at(1));
    const safety = screen.getByRole('complementary', { name: 'Fio partido ou caído?' });
    expect((await area()).compareDocumentPosition(safety) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByText('Está sem luz agora?')).not.toBeInTheDocument();
  });

  it('sugere só as cidades da distribuidora, pelo nome', async () => {
    await openAt(at(1));
    fill(cityField(), 'fo');
    fireEvent.click(await screen.findByRole('option', { name: 'Fortaleza' }));
    expect(cityField()).toHaveValue('Fortaleza');
    fill(cityField(), 'são paulo');
    expect(screen.queryByRole('listbox', { name: 'Cidades' })).not.toBeInTheDocument();
  });

  it('o dia se marca sozinho pelo horário, e a pessoa pode mudar', async () => {
    await openAt(at(1));
    expect(within(dayField()).getAllByRole('option').map((o) => o.textContent)).toEqual(['Hoje', 'Ontem', 'Anteontem']);
    fill(timeField(), '23:00');
    expect(dayField()).toHaveDisplayValue('Ontem');
    fill(timeField(), '00:30');
    expect(dayField()).toHaveDisplayValue('Hoje');
    fill(dayField(), 'yesterday');
    fill(timeField(), '00:10');
    expect(dayField()).toHaveDisplayValue('Ontem');
  });

  it('cidade vazia ou de outra distribuidora: avisa e volta ao campo', async () => {
    await openAt(at(1));
    seeChance();
    // Com Enter no próprio campo o foco não muda: só o alerta chega ao leitor de tela.
    expect(screen.getByRole('alert')).toHaveTextContent('Digite o nome da cidade.');
    expect(cityField()).toHaveFocus();
    fill(cityField(), 'São Paulo');
    expect(cityField()).not.toHaveAttribute('aria-invalid');
    seeChance();
    expect(cityField()).toHaveAccessibleDescription('Não achamos essa cidade na área da Enel CE. Escolha um nome da lista.');
  });

  it('horário vazio e horário que não chegou: avisa e volta ao campo', async () => {
    await openAt(at(1));
    fill(cityField(), 'Fortaleza');
    seeChance();
    expect(timeField()).toHaveAccessibleDescription('Informe a hora em que a luz caiu.');
    expect(timeField()).toHaveFocus();
    fill(timeField(), '23:00');
    expect(timeField()).not.toHaveAttribute('aria-invalid');
    fill(dayField(), 'today');
    seeChance();
    expect(timeField()).toHaveAccessibleDescription('Esse horário ainda não chegou. A luz caiu ontem?');
    expect(screen.queryByText('As probabilidades são:')).not.toBeInTheDocument();
  });

  it('no Distrito Federal, que é uma cidade só, não pergunta a cidade', async () => {
    const panel = await openAt(at(1), '#sem-luz=neoenergia-brasilia', dfGateway());
    expect(screen.queryByRole('combobox', { name: 'Cidade' })).not.toBeInTheDocument();
    fill(timeField(), '23:00');
    seeChance();
    expect(await panel.findByText(/^Com base nas quedas de Brasília/)).toBeInTheDocument();
    expect(panel.getByRole('button', { name: 'Mudar horário' })).toBeInTheDocument();
  });
});

describe('Chance de a luz voltar: a cidade já preenchida', () => {
  it('a que a pessoa viu antes de vir, sem guardar', async () => {
    const memory = outageMemory();
    openPage('#cidade=2304400', fakeGateway(), memory);
    fireEvent.click(await screen.findByRole('link', { name: 'Ver a chance de a luz voltar' }));
    await waitFor(() => { expect(cityField()).toHaveValue('Fortaleza'); });
    expect(memory.city.load()).toBeNull();
  });

  it('a da última vez, se for da distribuidora', async () => {
    await openAt(at(1), ENEL_CE, fakeGateway(), outageMemory({ city: '2304400' }));
    expect(cityField()).toHaveValue('Fortaleza');
  });

  it('a de outra distribuidora não aparece', async () => {
    await openAt(at(1), ENEL_CE, fakeGateway(), outageMemory({ city: '3550308' }));
    expect(cityField()).toHaveValue('');
  });

  it('guarda no aparelho a cidade quando a pessoa pede a chance, e nunca o horário', async () => {
    const storage = memoryStorage();
    const save = vi.spyOn(storage, 'setItem');
    await openAt(at(1), ENEL_CE, fakeGateway(), createLocalOutageMemory(() => storage));
    expect(save.mock.calls).toEqual([['luzometro:distribuidora', 'enel_ce']]);
    ask('fortaleza', '23:00');
    expect(await screen.findByText('As probabilidades são:')).toBeInTheDocument();
    expect(save.mock.calls).toEqual([['luzometro:distribuidora', 'enel_ce'], ['luzometro:cidade', '2304400']]);
    expect(window.localStorage).toHaveLength(0);
    expect(window.location.hash).toBe(ENEL_CE);
  });
});
