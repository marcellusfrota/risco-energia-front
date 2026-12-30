import { onlineManager } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { aratuba, fortaleza, state } from '../../test/fixtures.ts';
import { renderWithProviders } from '../../test/render.tsx';

const NOW = 'Está sem luz agora?';
const OLD_NOTICE = 'Esta página conta o passado e não diz quando a sua luz volta.';

function open(hash: string, gateway = fakeGateway()) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />, gateway);
}

/** O relógio anda sozinho nos testes; `now` é o horário em que a página abre. */
async function openAt(now: Date, hash = '#cidade=2304400', gateway = fakeGateway()) {
  vi.useFakeTimers({ now, shouldAdvanceTime: true });
  open(hash, gateway);
  return within(await screen.findByRole('region', { name: NOW }));
}

const at = (hour: number, minute = 0) => new Date(2026, 11, 30, hour, minute);
const typeTime = (value: string) => { fireEvent.change(screen.getByLabelText('Desde que horas?'), { target: { value } }); };
const seeChance = () => { fireEvent.click(screen.getByRole('button', { name: 'Ver a chance' })); };
const day = (name: string) => screen.getByRole('radio', { name });

beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  vi.useRealTimers();
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('Desde quando você está sem luz: a pergunta', () => {
  it('vem antes dos números, com o caminho para avisar, e troca o aviso antigo', async () => {
    const panel = await openAt(at(1));
    const numbers = screen.getByRole('figure', { name: 'Em quanto tempo a luz voltou' });
    const region = screen.getByRole('region', { name: NOW });
    expect(region.compareDocumentPosition(numbers) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(panel.getByRole('link', { name: 'Avisar a Enel CE' })).toHaveAttribute('href', '#sem-luz=enel-ce');
    expect(screen.queryByText(OLD_NOTICE)).not.toBeInTheDocument();
  });

  it('o dia se marca sozinho pelo horário, e a pessoa pode mudar', async () => {
    await openAt(at(1));
    typeTime('23:00');
    expect(day('Ontem')).toBeChecked();
    typeTime('00:30');
    expect(day('Hoje')).toBeChecked();
    fireEvent.click(day('Ontem'));
    typeTime('00:10');
    expect(day('Ontem')).toBeChecked();
  });

  it('horário que não chegou e horário vazio: avisa e volta ao campo', async () => {
    await openAt(at(1));
    seeChance();
    const field = screen.getByLabelText('Desde que horas?');
    expect(field).toHaveAccessibleDescription('Informe a hora em que a luz caiu.');
    // Com Enter no próprio campo o foco não muda: só o alerta chega ao leitor de tela.
    expect(screen.getByRole('alert')).toHaveTextContent('Informe a hora em que a luz caiu.');
    expect(field).toHaveFocus();
    typeTime('23:00');
    expect(field).not.toHaveAttribute('aria-invalid');
    fireEvent.click(day('Hoje'));
    seeChance();
    expect(field).toHaveAccessibleDescription('Esse horário ainda não chegou. A luz caiu ontem?');
    expect(screen.queryByText('As probabilidades são:')).not.toBeInTheDocument();
  });
});

describe('Desde quando você está sem luz: a resposta', () => {
  it('os dois horários, a origem do número e o caminho para avisar', async () => {
    const panel = await openAt(at(1));
    typeTime('23:00');
    seeChance();
    await waitFor(() => { expect(panel.getByText('Sem luz há 2 horas, desde as 23h de ontem.')).toHaveFocus(); });
    expect(panel.getByRole('heading', { name: 'As probabilidades são:' })).toBeInTheDocument();
    expect(panel.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['50% até as 3h', '75% até as 5h']);
    expect(panel.getByText('Com base nas quedas de Fortaleza em 12 meses.')).toBeInTheDocument();
    expect(panel.getByRole('link', { name: 'Avisar a Enel CE' })).toHaveAttribute('href', '#sem-luz=enel-ce');
    expect(screen.getByRole('status')).toHaveTextContent('50% até as 3h. 75% até as 5h.');
  });

  it('o horário não vai para o endereço nem fica guardado', async () => {
    await openAt(at(1));
    typeTime('23:00');
    seeChance();
    expect(await screen.findByText('As probabilidades são:')).toBeInTheDocument();
    expect(window.location.hash).toBe('#cidade=2304400');
    expect(window.localStorage).toHaveLength(0);
  });

  it('anda com o relógio sem falar de novo e, depois de 8 horas, vira o aviso', async () => {
    const panel = await openAt(at(1));
    typeTime('23:00');
    seeChance();
    await panel.findByText('Sem luz há 2 horas, desde as 23h de ontem.');
    act(() => { vi.advanceTimersByTime(90 * 60_000); });
    expect(panel.getByText('Sem luz há 3 horas e 30 minutos, desde as 23h de ontem.')).toBeInTheDocument();
    expect(panel.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['50% até as 4h30', '75% até as 6h30']);
    expect(screen.getByRole('status')).toHaveTextContent('50% até as 3h. 75% até as 5h.');
    act(() => { vi.advanceTimersByTime(5 * 60 * 60_000); });
    expect(panel.getByText('Já são mais de 8 horas sem luz.')).toBeInTheDocument();
    expect(panel.queryByRole('list')).not.toBeInTheDocument();
  });

  it('quem volta à página vê a hora certa na mesma hora', async () => {
    const panel = await openAt(at(1));
    typeTime('00:30');
    seeChance();
    vi.setSystemTime(at(3));
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(panel.getByText(/^Sem luz há 2 horas e 30 minutos/)).toBeInTheDocument();
  });

  it('a resposta continua na tela quando a internet volta e a nova busca falha', async () => {
    const gateway = fakeGateway();
    const panel = await openAt(at(1), '#cidade=2304400', gateway);
    typeTime('23:00');
    seeChance();
    act(() => { vi.setSystemTime(at(1, 20)); });
    const failed = vi.spyOn(gateway, 'getMunicipality').mockRejectedValue(new TypeError('Failed to fetch'));
    const states = vi.spyOn(gateway, 'listStates').mockRejectedValue(new TypeError('Failed to fetch'));
    act(() => { onlineManager.setOnline(false); onlineManager.setOnline(true); });
    await waitFor(() => { expect(failed).toHaveBeenCalled(); expect(states).toHaveBeenCalled(); });
    await act(async () => { await vi.advanceTimersByTimeAsync(50); });
    expect(panel.getByText('As probabilidades são:')).toBeInTheDocument();
  });

  it('"Mudar horário" volta ao campo, já preenchido', async () => {
    const panel = await openAt(at(1));
    typeTime('23:00');
    seeChance();
    fireEvent.click(await panel.findByRole('button', { name: 'Mudar horário' }));
    const field = screen.getByLabelText('Desde que horas?');
    expect(field).toHaveValue('23:00');
    await waitFor(() => { expect(field).toHaveFocus(); });
  });

  it.each([['14:00', 'Ontem'], ['', 'Antes de ontem']])('mais de 8 horas (%j, %s): o botão para avisar', async (time, name) => {
    const panel = await openAt(at(13));
    if (time !== '') typeTime(time);
    fireEvent.click(day(name));
    seeChance();
    await waitFor(() => { expect(panel.getByText('Já são mais de 8 horas sem luz.')).toHaveFocus(); });
    expect(panel.getByRole('link', { name: 'Avisar a Enel CE' })).toHaveAttribute('href', '#sem-luz=enel-ce');
    expect(panel.getByText('Se já avisou, avise de novo e guarde o número do protocolo.')).toBeInTheDocument();
    expect(panel.getByRole('button', { name: 'Mudar horário' })).toBeInTheDocument();
  });

  it('cidade com duas distribuidoras: um caminho para cada', async () => {
    const distributors = [{ code: 'enel_sp', name: 'Enel SP' }, { code: 'edp_sp', name: 'EDP SP' }];
    const panel = await openAt(at(13), '#cidade=2304400', fakeGateway({
      getMunicipality: () => Promise.resolve({ ...fortaleza, distributors }),
    }));
    fireEvent.click(day('Antes de ontem'));
    seeChance();
    await panel.findByText('Já são mais de 8 horas sem luz.');
    expect(panel.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['#sem-luz=enel-sp', '#sem-luz=edp-sp']);
  });
});

describe('Desde quando você está sem luz: de onde vem a curva', () => {
  it('cidade sem ficha usa a do estado', async () => {
    const panel = await openAt(at(1), `#cidade=${aratuba.code}`);
    typeTime('23:00');
    seeChance();
    expect(await panel.findByText('Com base nas quedas das cidades do Ceará em 12 meses.')).toBeInTheDocument();
    expect(panel.getAllByRole('listitem')).toHaveLength(2);
  });

  it('cidade sem número próprio ainda responde, com as outras do estado', async () => {
    const panel = await openAt(at(1), '#cidade=2304400', fakeGateway({
      getMunicipality: () => Promise.resolve({ ...fortaleza, duration: null }),
    }));
    typeTime('00:30');
    seeChance();
    expect(await panel.findByText('Com base nas quedas de Fortaleza e das outras cidades do Ceará em 12 meses.')).toBeInTheDocument();
  });

  it('dados sem a curva: a página de antes', async () => {
    open('#cidade=2304400', fakeGateway({
      getMunicipality: () => Promise.resolve({ ...fortaleza, restoration: null }),
      getState: () => Promise.resolve({ ...state, restoration: null }),
    }));
    const notice = within(await screen.findByRole('complementary', { name: NOW }));
    expect(notice.getByText(OLD_NOTICE)).toBeInTheDocument();
    expect(notice.getByRole('link', { name: 'Veja como avisar a Enel CE' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Desde que horas?')).not.toBeInTheDocument();
  });
});
