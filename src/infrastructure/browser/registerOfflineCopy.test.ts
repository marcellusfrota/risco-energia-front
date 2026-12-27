import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerOfflineCopy } from './registerOfflineCopy.ts';

/** O jsdom não tem service worker: cada teste diz se o navegador tem e o que ele responde. */
function browserWith(register: () => Promise<unknown>) {
  Object.defineProperty(window.navigator, 'serviceWorker', { configurable: true, value: { register } });
}
const readyState = (value: DocumentReadyState) => {
  Object.defineProperty(document, 'readyState', { configurable: true, value });
};

afterEach(() => {
  Reflect.deleteProperty(window.navigator, 'serviceWorker');
  Reflect.deleteProperty(document, 'readyState');
});

describe('registro da cópia para uso sem internet', () => {
  it('espera a página carregar, para não disputar a rede com ela', () => {
    const register = vi.fn(() => Promise.resolve());
    browserWith(register);
    readyState('loading');
    registerOfflineCopy(window);
    expect(register).not.toHaveBeenCalled();
    window.dispatchEvent(new Event('load'));
    expect(register).toHaveBeenCalledExactlyOnceWith('/sw.js');
  });

  it('com a página já carregada, registra na hora', () => {
    const register = vi.fn(() => Promise.resolve());
    browserWith(register);
    readyState('complete');
    registerOfflineCopy(window);
    expect(register).toHaveBeenCalledOnce();
  });

  it('navegador sem o recurso, ou que recusa o registro: o site segue como antes', async () => {
    expect(() => { registerOfflineCopy(window); }).not.toThrow();
    const refused = Promise.reject(new Error('modo privado'));
    browserWith(() => refused);
    readyState('complete');
    registerOfflineCopy(window);
    await expect(refused).rejects.toThrow('modo privado');
  });
});
