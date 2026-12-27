import { onlineManager, QueryObserver } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataUnavailableError } from './errors.ts';
import { createQueryClient } from './queryClient.ts';

afterEach(() => { onlineManager.setOnline(true); });

describe('consultas sem internet', () => {
  it('falham logo, em vez de esperar para sempre, e voltam sozinhas com a internet', async () => {
    onlineManager.setOnline(false);
    const queryFn = vi.fn()
      .mockRejectedValueOnce(new DataUnavailableError('sem rede'))
      .mockResolvedValue('dados');
    const client = createQueryClient();
    client.mount();
    const observer = new QueryObserver(client, { queryKey: ['estados'], queryFn });
    const stop = observer.subscribe(() => undefined);
    await vi.waitFor(() => { expect(observer.getCurrentResult().status).toBe('error'); }, 500);
    expect(queryFn).toHaveBeenCalledOnce();

    onlineManager.setOnline(true);
    await vi.waitFor(() => { expect(observer.getCurrentResult().data).toBe('dados'); }, 500);
    stop();
    client.unmount();
  });
});
