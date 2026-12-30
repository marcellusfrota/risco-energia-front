import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../app/App.tsx';
import { DataUnavailableError } from '../../application/errors.ts';
import { PROJECT_SECTIONS } from '../../domain/rules/project/project.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { renderWithProviders } from '../../test/render.tsx';

function open(hash: string, gateway = fakeGateway()) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />, gateway);
}

beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  delete document.documentElement.dataset.pagina;
  window.history.replaceState(null, '', '/');
});

describe('Sobre o projeto', () => {
  it('todas as seções e os links, sem esperar a API', () => {
    open('#sobre', fakeGateway({ listStates: () => Promise.reject(new DataUnavailableError('x')) }));
    expect(screen.getByRole('heading', { level: 1, name: 'Sobre o projeto' })).toBeInTheDocument();
    const main = within(screen.getByRole('main'));
    expect(main.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(PROJECT_SECTIONS.map((s) => s.title));
    const shown = screen.getByRole('main').textContent.replaceAll(' (abre em nova aba)', '');
    for (const section of PROJECT_SECTIONS) for (const paragraph of section.text) expect(shown).toContain(paragraph);
    expect(main.getByText('Porque entender a energia também é uma forma de transformar o futuro.').tagName).toBe('STRONG');
    expect(main.getByRole('link', { name: /^Alpha Pixel Studio/ })).toHaveAttribute('href', 'https://alphapixelstudio.com.br');
    expect(main.getByRole('link', { name: /^Código do projeto/ })).toHaveAttribute('href', 'https://github.com/alphapixelstudio/projeto-luzometro');
    expect(main.getByRole('link', { name: 'contato@luzometro.com.br' })).toHaveAttribute('href', 'mailto:contato@luzometro.com.br');
    expect(document.title).toBe('Sobre o projeto · Luzômetro');
  });

  it('o texto fica num cartão branco, embaixo do título (pedido de 2026-12-29)', () => {
    open('#sobre');
    const titles = screen.getByRole('heading', { level: 2, name: 'Quem faz' }).closest('.bg-white')?.querySelectorAll('h1, h2') ?? [];
    expect([...titles].map((title) => title.textContent)).toEqual(PROJECT_SECTIONS.map((section) => section.title));
  });

  it('link para fora abre em outra aba e avisa; o e-mail e os de dentro, não', () => {
    open('#sobre');
    const links = within(screen.getByRole('main')).getAllByRole('link');
    for (const link of links) {
      const outside = link.getAttribute('href')?.startsWith('https://') ?? false;
      expect(link.getAttribute('target')).toBe(outside ? '_blank' : null);
      expect(link.textContent.includes('(abre em nova aba)')).toBe(outside);
    }
    expect(links.map((l) => l.getAttribute('href'))).toContain('https://www.instagram.com/projetoluzometro/');
  });

  it('na página estática, o endereço sem # abre a página', () => {
    document.documentElement.dataset.pagina = 'sobre';
    open('');
    expect(screen.getByRole('heading', { level: 1, name: 'Sobre o projeto' })).toBeInTheDocument();
  });
});
