import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { fortaleza } from '../../test/fixtures.ts';
import { NotFoundError } from '../errors.ts';
import { GatewayProvider } from '../GatewayContext.tsx';
import type { LuzometroGateway } from '../ports/luzometroGateway.ts';
import { createQueryClient } from '../queryClient.ts';
import { useApplianceModels, useAppliances, useCitiesOf, useMeta, useMunicipality } from './queries.ts';

function wrapper(gateway: LuzometroGateway, client = new QueryClient({ defaultOptions: { queries: { retry: false } } })) {
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <GatewayProvider gateway={gateway}>{children}</GatewayProvider>
    </QueryClientProvider>
  );
}

describe('consultas', () => {
  it('busca o município pela porta', async () => {
    const gateway = fakeGateway();
    const { result } = renderHook(() => useMunicipality('2304400'), { wrapper: wrapper(gateway) });
    await waitFor(() => { expect(result.current.data).toEqual(fortaleza); });
  });

  it('não busca sem código', () => {
    const gateway = fakeGateway();
    renderHook(() => useMunicipality(null), { wrapper: wrapper(gateway) });
    expect(gateway.getMunicipality).not.toHaveBeenCalled();
  });

  it('"não existe" não é tentado de novo', async () => {
    const gateway = fakeGateway();
    const { result } = renderHook(() => useMunicipality('9999999'), { wrapper: wrapper(gateway, createQueryClient()) });
    await waitFor(() => { expect(result.current.error).toBeInstanceOf(NotFoundError); });
    expect(gateway.getMunicipality).toHaveBeenCalledTimes(1);
  });

  it('sem estado, não busca a meta', () => {
    const gateway = fakeGateway();
    renderHook(() => useMeta(null), { wrapper: wrapper(gateway) });
    expect(gateway.getMeta).not.toHaveBeenCalled();
  });

  it('os aparelhos da calculadora; os modelos, só do grupo aberto', async () => {
    const gateway = fakeGateway();
    const list = renderHook(() => useAppliances(), { wrapper: wrapper(gateway) });
    await waitFor(() => { expect(list.result.current.data?.types.length).toBeGreaterThan(5); });
    renderHook(() => useApplianceModels(null), { wrapper: wrapper(gateway) });
    expect(gateway.listApplianceModels).not.toHaveBeenCalled();
    const models = renderHook(() => useApplianceModels('geladeira'), { wrapper: wrapper(gateway) });
    await waitFor(() => { expect(models.result.current.data?.items).toHaveLength(3); });
  });

  it('busca as cidades de cada estado, com e sem ficha', async () => {
    const gateway = fakeGateway();
    const { result } = renderHook(() => useCitiesOf(['ce', 'sp']), { wrapper: wrapper(gateway) });
    await waitFor(() => { expect(result.current.every((q) => q.data !== undefined)).toBe(true); });
    expect(result.current.map((q) => q.data?.withoutSheet.map((c) => c.name))).toEqual([['Aratuba'], ['Campinas', 'Holambra']]);
  });
});
