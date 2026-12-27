import { onlineManager, QueryObserver } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataUnavailableError } from '../../application/errors.ts';
import { createQueryClient } from '../../application/queryClient.ts';
import { watchConnection } from './watchConnection.ts';

/** Navegador com o estado da conexão na mão do teste; `change` avisa como o navegador de verdade. */
function fakeBrowser(online: boolean) {
  const navigator = { onLine: online };
  const browser = Object.assign(new EventTarget(), { navigator });
  const change = (next: boolean) => {
    navigator.onLine = next;
    browser.dispatchEvent(new Event(next ? 'online' : 'offline'));
  };
  return { browser: browser as unknown as Window, change };
}

afterEach(() => {
  watchConnection(window);
  onlineManager.setOnline(true);
});

describe('estado da conexão para as consultas', () => {
  it('site aberto já sem internet: falha logo e busca sozinho quando ela volta', async () => {
    const { browser, change } = fakeBrowser(false);
    watchConnection(browser);
    const queryFn = vi.fn()
      .mockRejectedValueOnce(new DataUnavailableError('sem rede'))
      .mockResolvedValue('dados');
    const client = createQueryClient();
    client.mount();
    const observer = new QueryObserver(client, { queryKey: ['estados'], queryFn });
    const stop = observer.subscribe(() => undefined);
    await vi.waitFor(() => { expect(observer.getCurrentResult().status).toBe('error'); }, 500);
    expect(queryFn).toHaveBeenCalledOnce();

    change(true);
    await vi.waitFor(() => { expect(observer.getCurrentResult().data).toBe('dados'); }, 500);
    stop();
    client.unmount();
  });

  it('acompanha a queda e a volta com o site aberto', () => {
    const { browser, change } = fakeBrowser(true);
    watchConnection(browser);
    expect(onlineManager.isOnline()).toBe(true);
    change(false);
    expect(onlineManager.isOnline()).toBe(false);
    change(true);
    expect(onlineManager.isOnline()).toBe(true);
  });
});
