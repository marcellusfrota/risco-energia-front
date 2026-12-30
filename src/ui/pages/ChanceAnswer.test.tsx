import { onlineManager } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataUnavailableError } from '../../application/errors.ts';
import {
  AREA, ask, at, cityField, ENEL_CE, dayField, fill, openAt, openPage, seeChance, timeField,
} from '../../test/chancePage.tsx';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { aratuba, fortaleza, state } from '../../test/fixtures.ts';

beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, '', '/');
});

describe('Chance de a luz voltar: a resposta', () => {
  it('os dois horários e a origem do número', async () => {
    const panel = await openAt(at(1));
    ask('Fortaleza', '23:00');
    await waitFor(() => { expect(panel.getByText('Sem luz há 2 horas, desde as 23h de ontem.')).toHaveFocus(); });
    expect(panel.getByRole('heading', { name: 'As probabilidades são:' })).toBeInTheDocument();
    expect(panel.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['50% até as 3h', '75% até as 5h']);
    expect(panel.getByText('Com base nas quedas de Fortaleza e das outras cidades do Ceará em 12 meses.')).toBeInTheDocument();
    expect(panel.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('50% até as 3h. 75% até as 5h.');
  });

  it('anda com o relógio sem falar de novo e, depois de 8 horas, vira o aviso, dito uma vez, sem perder o foco', async () => {
    const panel = await openAt(at(1));
    ask('Fortaleza', '23:00');
    await panel.findByText('Sem luz há 2 horas, desde as 23h de ontem.');
    act(() => { vi.advanceTimersByTime(90 * 60_000); });
    expect(panel.getByText('Sem luz há 3 horas e 30 minutos, desde as 23h de ontem.')).toBeInTheDocument();
    expect(panel.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['50% até as 4h30', '75% até as 6h30']);
    expect(screen.getByRole('status')).toHaveTextContent('50% até as 3h. 75% até as 5h.');
    act(() => { vi.advanceTimersByTime(5 * 60 * 60_000); });
    expect(panel.getByText('Já são mais de 8 horas sem luz.')).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Já são mais de 8 horas sem luz.');
    expect(panel.queryByRole('list')).not.toBeInTheDocument();
  });

  it('quem volta à página vê a hora certa na mesma hora', async () => {
    const panel = await openAt(at(1));
    ask('Fortaleza', '00:30');
    await panel.findByText(/^Sem luz há 30 minutos/);
    vi.setSystemTime(at(3));
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(panel.getByText(/^Sem luz há 2 horas e 30 minutos/)).toBeInTheDocument();
  });

  it('continua na tela quando a internet volta e a nova busca falha', async () => {
    const gateway = fakeGateway();
    const panel = await openAt(at(1), ENEL_CE, gateway);
    ask('Fortaleza', '23:00');
    await panel.findByText('As probabilidades são:');
    act(() => { vi.setSystemTime(at(1, 20)); });
    const failed = vi.spyOn(gateway, 'getMunicipality').mockRejectedValue(new TypeError('Failed to fetch'));
    const meta = vi.spyOn(gateway, 'getMeta').mockRejectedValue(new TypeError('Failed to fetch'));
    act(() => { onlineManager.setOnline(false); onlineManager.setOnline(true); });
    await waitFor(() => { expect(failed).toHaveBeenCalled(); expect(meta).toHaveBeenCalled(); });
    await act(async () => { await vi.advanceTimersByTimeAsync(50); });
    expect(panel.getByText('As probabilidades são:')).toBeInTheDocument();
  });

  it('"Mudar cidade ou horário" volta ao primeiro campo, com tudo preenchido', async () => {
    const panel = await openAt(at(1));
    ask('fortaleza', '23:00');
    const change = await panel.findByRole('button', { name: 'Mudar cidade ou horário' });
    expect(change).toHaveClass('border-2');
    expect(change.querySelector('svg')).not.toBeNull();
    fireEvent.click(change);
    expect(cityField()).toHaveValue('Fortaleza');
    expect(timeField()).toHaveValue('23:00');
    await waitFor(() => { expect(cityField()).toHaveFocus(); });
  });

  it.each([['14:00', 'yesterday'], ['', 'before']])('mais de 8 horas (%j, %s): avisar de novo, pelos canais da página', async (time, day) => {
    const panel = await openAt(at(13));
    fill(cityField(), 'Fortaleza');
    if (time !== '') fill(timeField(), time);
    fill(dayField(), day);
    seeChance();
    await waitFor(() => { expect(panel.getByText('Já são mais de 8 horas sem luz.')).toHaveFocus(); });
    expect(panel.getByText('Avise a Enel CE pelos canais abaixo. Se já avisou, avise de novo e guarde o número do protocolo.')).toBeInTheDocument();
    expect(panel.getByRole('button', { name: 'Mudar cidade ou horário' })).toBeInTheDocument();
  });
});

describe('Chance de a luz voltar: de onde vem a curva', () => {
  it('cidade sem ficha usa a do estado', async () => {
    const panel = await openAt(at(1));
    ask(aratuba.name, '23:00');
    expect(await panel.findByText('Com base nas quedas das cidades do Ceará em 12 meses.')).toBeInTheDocument();
    expect(panel.getAllByRole('listitem')).toHaveLength(2);
  });

  it('cidade sem número próprio ainda responde, com as outras do estado', async () => {
    const panel = await openAt(at(1), ENEL_CE, fakeGateway({
      getMunicipality: () => Promise.resolve({ ...fortaleza, duration: null }),
    }));
    ask('Fortaleza', '00:30');
    expect(await panel.findByText('Com base nas quedas de Fortaleza e das outras cidades do Ceará em 12 meses.')).toBeInTheDocument();
  });

  it('cidade sem curva usa a do estado', async () => {
    const panel = await openAt(at(1), ENEL_CE, fakeGateway({
      getMunicipality: () => Promise.resolve({ ...fortaleza, restoration: null }),
    }));
    ask('Fortaleza', '23:00');
    expect(await panel.findByText('Com base nas quedas das cidades do Ceará em 12 meses.')).toBeInTheDocument();
  });

  it('dados da cidade que não chegam: avisa, e o mesmo botão tenta de novo', async () => {
    const getMunicipality = vi.fn(() => Promise.resolve(fortaleza)).mockRejectedValueOnce(new DataUnavailableError('x'));
    const panel = await openAt(at(1), ENEL_CE, fakeGateway({ getMunicipality }));
    ask('Fortaleza', '23:00');
    expect(await screen.findByRole('alert')).toHaveTextContent('Não conseguimos carregar os dados de Fortaleza. Tente de novo.');
    seeChance();
    expect(await panel.findByText('As probabilidades são:')).toBeInTheDocument();
  });
});

describe('Chance de a luz voltar: sem os dados, a página continua', () => {
  const channels = () => screen.getByRole('list', { name: 'Avise a Enel CE' });

  it('estado ainda sem a curva: só os contatos', async () => {
    const { gateway } = openPage(ENEL_CE, fakeGateway({ getState: () => Promise.resolve({ ...state, restoration: null }) }));
    await waitFor(() => { expect(gateway.listMunicipalities).toHaveBeenCalled(); });
    await waitFor(() => { expect(screen.queryByRole('region', { name: AREA })).not.toBeInTheDocument(); });
    expect(screen.queryByText('A chance de a luz voltar não está disponível agora.')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();
    expect(channels()).toBeInTheDocument();
  });

  it('API fora do ar: diz que a conta não está disponível e deixa tentar de novo, sem perder o foco', async () => {
    const getMeta = vi.fn(fakeGateway().getMeta).mockRejectedValueOnce(new DataUnavailableError('x')).mockRejectedValueOnce(new DataUnavailableError('x'));
    openPage(ENEL_CE, fakeGateway({ getMeta }));
    expect(await screen.findByText('A chance de a luz voltar não está disponível agora.')).toBeInTheDocument();
    expect(channels()).toBeInTheDocument();
    const retry = screen.getByRole('button', { name: 'Tentar de novo' });
    retry.focus();
    fireEvent.click(retry);
    await waitFor(() => { expect(getMeta).toHaveBeenCalledTimes(2); });
    expect(await screen.findByText('A chance de a luz voltar não está disponível agora.')).toBeInTheDocument();
    expect(retry).toHaveFocus();
    fireEvent.click(retry);
    await screen.findByLabelText('Desde que horas?');
    expect(cityField()).toHaveFocus();
  });

  it('sem internet: só os contatos, sem outro aviso', async () => {
    Object.defineProperty(window.navigator, 'onLine', { configurable: true, value: false });
    const getMeta = vi.fn(() => Promise.reject(new DataUnavailableError('sem rede')));
    openPage(ENEL_CE, fakeGateway({ getMeta }));
    await waitFor(() => { expect(screen.queryByRole('region', { name: AREA })).not.toBeInTheDocument(); });
    expect(getMeta).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();
    expect(channels()).toBeInTheDocument();
    Reflect.deleteProperty(window.navigator, 'onLine');
  });
});
