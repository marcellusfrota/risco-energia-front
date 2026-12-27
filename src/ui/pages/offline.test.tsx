import { act, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import { DataUnavailableError } from '../../application/errors.ts';
import { watchConnection } from '../../infrastructure/browser/watchConnection.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { renderWithProviders } from '../../test/render.tsx';

const NO_INTERNET = 'Você está sem internet.';

function setOnline(value: boolean) {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, value });
  window.dispatchEvent(new Event(value ? 'online' : 'offline'));
}

const noNetwork = () => fakeGateway({ listStates: () => Promise.reject(new DataUnavailableError('sem rede')) });

function open(hash: string, gateway = noNetwork()) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />, gateway);
}

beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  act(() => { setOnline(true); });
  Reflect.deleteProperty(window.navigator, 'onLine');
  window.history.replaceState(null, '', '/');
});

describe('sem internet', () => {
  it('a tela inicial diz o que houve e leva aos contatos e aos direitos', async () => {
    setOnline(false);
    open('');
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(NO_INTERNET);
    const main = within(screen.getByRole('main'));
    expect(main.getByRole('link', { name: /Está sem luz\? Veja como avisar/ })).toHaveAttribute('href', '#sem-luz');
    expect(main.getByRole('link', { name: 'Veja seus direitos quando falta luz' })).toHaveAttribute('href', '#direitos');
    expect(main.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();
  });

  it('com internet e a API fora do ar, a tela de erro continua como era', async () => {
    open('');
    expect(await screen.findByRole('alert')).toHaveTextContent('Não conseguimos carregar os dados agora.');
    expect(screen.queryByText(NO_INTERNET, { exact: false })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
  });

  it('a escolha da distribuidora explica por que a busca não funciona e mantém a lista', async () => {
    setOnline(false);
    open('#sem-luz');
    expect(await screen.findByText('Sem internet, a busca por cidade não funciona. Escolha a distribuidora na lista.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Enel CE' })).toBeInTheDocument();
  });

  it('o guia diz o que funciona; o SMS só entra onde a distribuidora tem', () => {
    setOnline(false);
    const { unmount } = open('#sem-luz=enel-ce');
    expect(within(screen.getByRole('main')).getByText(
      'Você está sem internet. A ligação usa só o sinal do celular. O WhatsApp e o site só abrem com internet.',
    )).toBeInTheDocument();
    unmount();
    open('#sem-luz=enel-sp');
    expect(within(screen.getByRole('main')).getByText(/A ligação e o SMS usam só o sinal do celular\./)).toBeInTheDocument();
  });

  it('o aviso do guia aparece e some junto com a internet', () => {
    open('#sem-luz=enel-ce');
    expect(screen.queryByText(NO_INTERNET, { exact: false })).not.toBeInTheDocument();
    act(() => { setOnline(false); });
    expect(within(screen.getByRole('main')).getByText(NO_INTERNET, { exact: false })).toBeInTheDocument();
    // O mesmo texto vai para a região que o leitor de tela lê em voz alta.
    expect(screen.getAllByText(NO_INTERNET, { exact: false })).toHaveLength(2);
    act(() => { setOnline(true); });
    expect(screen.queryByText(NO_INTERNET, { exact: false })).not.toBeInTheDocument();
  });

  it('quando a internet volta, a tela inicial busca de novo, sem anunciar falha enquanto espera', async () => {
    setOnline(false);
    watchConnection(window);
    let finish: (error: Error) => void = () => undefined;
    const listStates = vi.fn()
      .mockRejectedValueOnce(new DataUnavailableError('sem rede'))
      .mockImplementation(() => new Promise((_, reject) => { finish = reject; }));
    open('', fakeGateway({ listStates }));
    expect(await screen.findByRole('alert')).toHaveTextContent(NO_INTERNET);
    // Tudo o que passar pela tela como alerta, até o que dure um instante: o leitor de tela lê.
    const alerts: (string | null | undefined)[] = [];
    const observer = new MutationObserver(() => { alerts.push(document.querySelector('[role=alert]')?.textContent); });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    act(() => { setOnline(true); });
    await vi.waitFor(() => { expect(listStates).toHaveBeenCalledTimes(2); });
    expect(await screen.findByText('Carregando os dados…')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    observer.disconnect();
    expect(alerts.filter((text) => text && !text.includes(NO_INTERNET))).toEqual([]);
    act(() => { finish(new DataUnavailableError('fim do teste')); });
  });

  it('uma página já carregada continua inteira', async () => {
    const gateway = fakeGateway();
    const { unmount } = open('', gateway);
    const title = await screen.findByRole('heading', { level: 1, name: 'Como é a energia na sua cidade?' });
    act(() => { setOnline(false); });
    expect(title).toBeInTheDocument();
    expect(vi.mocked(gateway.listStates)).toHaveBeenCalledOnce();
    unmount();
  });
});
