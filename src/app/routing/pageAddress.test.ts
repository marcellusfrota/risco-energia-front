import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { parseHash } from '../../domain/rules/addresses.ts';
import { useHashRoute } from './useHashRoute.ts';

describe('endereço da página estática sem # repetido', () => {
  it.each([
    [{ pagina: 'quanto-tempo-sem-luz' }, '/quanto-tempo-sem-luz', '#cidade=2304400', '#quanto-tempo-sem-luz'],
    [{ pagina: 'direitos' }, '/direitos', '', '#direitos'],
    [{ lugar: '2304400' }, '/cidade/fortaleza', '#tela=meses', '#m=2304400'],
  ])('%j: o # que só repete a página estática sai do endereço', (marks, path, before, repeated) => {
    Object.assign(document.documentElement.dataset, marks);
    window.history.replaceState(null, '', `${path}${before}`);
    try {
      const { result } = renderHook(() => useHashRoute());
      act(() => {
        window.history.replaceState(null, '', `${path}${repeated}`);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });
      expect(window.location.href).toBe(`${window.location.origin}${path}`);
      expect(result.current.route).toEqual(parseHash(repeated));
      expect(result.current.navigationId).toBe(1);
    } finally {
      for (const mark of Object.keys(marks)) Reflect.deleteProperty(document.documentElement.dataset, mark);
      window.history.replaceState(null, '', '/');
    }
  });

  it('link aberto com o # repetido também fica limpo; a tela e a cidade continuam no endereço', () => {
    document.documentElement.dataset.pagina = 'quanto-tempo-sem-luz';
    try {
      window.history.replaceState(null, '', '/quanto-tempo-sem-luz#quanto-tempo-sem-luz');
      renderHook(() => useHashRoute()).unmount();
      expect(window.location.href).toBe(`${window.location.origin}/quanto-tempo-sem-luz`);
      window.history.replaceState(null, '', '/quanto-tempo-sem-luz#cidade=2304400');
      renderHook(() => useHashRoute()).unmount();
      expect(window.location.hash).toBe('#cidade=2304400');
    } finally {
      delete document.documentElement.dataset.pagina;
      window.history.replaceState(null, '', '/');
    }
  });
});
