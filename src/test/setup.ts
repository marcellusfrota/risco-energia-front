// Preparação dos testes: o jsdom não tem algumas APIs do navegador que as telas usam.
import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// O padrão é 1 s. Com a suíte inteira nos 8 núcleos, só montar a primeira página de um arquivo já passa disso.
configure({ asyncUtilTimeout: 4000 });

afterEach(() => {
  cleanup();
  window.location.hash = '';
});

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }),
});

// O jsdom conhece <dialog>, mas não o abre como janela.
HTMLDialogElement.prototype.showModal = function showModal() { this.setAttribute('open', ''); };
HTMLDialogElement.prototype.close = function close() {
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
};

class NoopObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => []);
}

Object.defineProperty(window, 'IntersectionObserver', { writable: true, value: NoopObserver });
Object.defineProperty(window, 'ResizeObserver', { writable: true, value: NoopObserver });
Element.prototype.scrollIntoView = vi.fn();
Element.prototype.scrollBy = vi.fn();
window.scrollTo = vi.fn();
