import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useHashRoute } from './useHashRoute.ts';

/**
 * O jsdom avisa a mudança de endereço em etapas, uma por volta da fila; sem esta espera, o aviso de um teste cai no seguinte.
 * São voltas, e não um tempo fixo: com o computador ocupado, o tempo acaba antes da segunda etapa.
 */
const settle = async () => {
  for (let turn = 0; turn < 6; turn += 1) {
    await new Promise((resolve) => { setTimeout(resolve, 2); });
  }
};

/** Um link na página, como os do rodapé; o clique cai no texto dentro dele. */
function linkTo(href: string): HTMLAnchorElement {
  const link = document.createElement('a');
  link.href = href;
  link.append(document.createElement('span'));
  document.body.append(link);
  return link;
}

function click(link: HTMLAnchorElement, init: MouseEventInit = {}) {
  act(() => {
    link.firstElementChild?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...init }));
  });
}

// O endereço não muda, então o navegador não avisa: sem isto, o clique não faria nada.
describe('link para a página já aberta', () => {
  beforeEach(async () => {
    await settle();
    window.history.replaceState(null, '', '/#sem-luz');
  });

  afterEach(() => {
    document.body.replaceChildren();
    delete document.documentElement.dataset.pagina;
    delete document.documentElement.dataset.lugar;
    window.history.replaceState(null, '', '/');
  });

  it('conta como navegação, para voltar ao topo e ao título', () => {
    const { result } = renderHook(() => useHashRoute());
    click(linkTo('#sem-luz'));
    expect(result.current).toEqual({ route: { kind: 'outage', slug: null }, fromHashChange: true, navigationId: 1 });
  });

  it('link de outra página espera o endereço mudar, sem contar duas vezes', async () => {
    const { result } = renderHook(() => useHashRoute());
    click(linkTo('#direitos'));
    await waitFor(() => { expect(result.current.navigationId).toBeGreaterThan(0); });
    await act(settle);
    expect(result.current).toMatchObject({ route: { kind: 'rights' }, navigationId: 1 });
  });

  it.each([
    ['abrir em outra aba', { ctrlKey: true }],
    ['abrir em outra aba no Mac', { metaKey: true }],
    ['abrir em outra janela', { shiftKey: true }],
    ['botão do meio', { button: 1 }],
  ])('%s não mexe na página atual', (_, init) => {
    const { result } = renderHook(() => useHashRoute());
    click(linkTo('#sem-luz'), init);
    expect(result.current.navigationId).toBe(0);
  });

  it('na página estática, o link para ela mesma não cria outra entrada no histórico', async () => {
    window.history.replaceState(null, '', '/sobre');
    document.documentElement.dataset.pagina = 'sobre';
    const { result } = renderHook(() => useHashRoute());
    const before = window.history.length;
    click(linkTo('#sobre'));
    await act(settle);
    expect(result.current).toMatchObject({ route: { kind: 'project' }, navigationId: 1 });
    expect(window.history.length).toBe(before);
    expect(window.location.pathname + window.location.hash).toBe('/sobre');
  });

  it('na página estática, o link para uma tela dela ou para outra página segue o caminho normal', async () => {
    window.history.replaceState(null, '', '/cidade/fortaleza');
    document.documentElement.dataset.lugar = '2304400';
    const { result } = renderHook(() => useHashRoute());
    click(linkTo('#m=2304400&tela=meses'));
    await waitFor(() => { expect(result.current.navigationId).toBeGreaterThan(0); });
    await act(settle);
    expect(result.current).toMatchObject({ route: { kind: 'place', screen: 'meses' }, navigationId: 1 });
    click(linkTo('#sobre'));
    await waitFor(() => { expect(result.current.navigationId).toBeGreaterThan(1); });
    await act(settle);
    expect(result.current).toMatchObject({ route: { kind: 'project' }, navigationId: 2 });
  });

  it('link que a própria página já tratou não conta', () => {
    const { result } = renderHook(() => useHashRoute());
    const link = linkTo('#sem-luz');
    link.addEventListener('click', (event) => { event.preventDefault(); });
    click(link);
    expect(result.current.navigationId).toBe(0);
  });
});
