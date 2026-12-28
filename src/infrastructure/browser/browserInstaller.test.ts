import { afterEach, describe, expect, it, vi } from 'vitest';
import { createBrowserInstaller } from './browserInstaller.ts';

const offer = (prompt = vi.fn(() => Promise.resolve())) => {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt });
  window.dispatchEvent(event);
  return { event, prompt };
};

afterEach(() => { vi.restoreAllMocks(); });

describe('instalação pelo navegador', () => {
  it('só dá para instalar depois que o navegador oferece, e o convite dele não aparece sozinho', () => {
    const installer = createBrowserInstaller(window);
    const listener = vi.fn();
    installer.subscribe(listener);
    expect(installer.way()).toBeNull();
    const { event } = offer();
    expect(installer.way()).toBe('offer');
    expect(event.defaultPrevented).toBe(true);
    expect(listener).toHaveBeenCalledOnce();
  });

  it('instalar usa a oferta uma vez só', async () => {
    const installer = createBrowserInstaller(window);
    const { prompt } = offer();
    await installer.install();
    await installer.install();
    expect(prompt).toHaveBeenCalledOnce();
    expect(installer.way()).toBeNull();
  });

  it('instalado pelo menu do navegador: a oferta some', () => {
    const installer = createBrowserInstaller(window);
    offer();
    window.dispatchEvent(new Event('appinstalled'));
    expect(installer.way()).toBeNull();
  });

  it('no iPhone, que nunca oferece, o caminho é o menu Compartilhar', () => {
    vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Mobile/15E148 Safari/604.1',
    );
    expect(createBrowserInstaller(window).way()).toBe('share-menu');
  });

  it('quem deixa de ouvir não é mais avisado', () => {
    const installer = createBrowserInstaller(window);
    const listener = vi.fn();
    installer.subscribe(listener)();
    offer();
    expect(listener).not.toHaveBeenCalled();
  });
});
