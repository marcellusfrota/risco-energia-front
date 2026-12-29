import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useHashRoute } from './useHashRoute.ts';

/** O jsdom avisa a mudança de endereço em duas etapas; sem esta espera, o aviso de um teste cai no seguinte. */
const settle = () => new Promise((resolve) => { setTimeout(resolve, 20); });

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

  it('link que a própria página já tratou não conta', () => {
    const { result } = renderHook(() => useHashRoute());
    const link = linkTo('#sem-luz');
    link.addEventListener('click', (event) => { event.preventDefault(); });
    click(link);
    expect(result.current.navigationId).toBe(0);
  });
});
