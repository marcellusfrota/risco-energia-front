import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../app/App.tsx';
import { POLICY_SECTIONS } from '../../domain/rules/privacy/policy.ts';
import { renderWithProviders } from '../../test/render.tsx';

function open(hash: string) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />);
}

beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  delete document.documentElement.dataset.pagina;
  window.history.replaceState(null, '', '/');
});

describe('Política de privacidade', () => {
  it('todas as seções, a data e o contato', () => {
    open('#privacidade');
    expect(screen.getByRole('heading', { level: 1, name: 'Política de privacidade' })).toBeInTheDocument();
    const main = within(screen.getByRole('main'));
    expect(main.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(POLICY_SECTIONS.map((s) => s.title));
    for (const section of POLICY_SECTIONS) for (const paragraph of section.text) expect(main.getByText(paragraph)).toBeInTheDocument();
    expect(main.getByText(/Em vigor desde 27\/12\/2026/)).toBeInTheDocument();
    expect(main.getByRole('link', { name: 'contato@luzometro.com.br' })).toHaveAttribute('href', 'mailto:contato@luzometro.com.br');
    // Pedido sobre dados pessoais não pode ir para uma página pública.
    expect(main.queryByRole('link', { name: /GitHub/ })).not.toBeInTheDocument();
    expect(document.title).toBe('Política de privacidade · Luzômetro');
  });

  it('na página estática, o endereço sem # abre a página', () => {
    document.documentElement.dataset.pagina = 'privacidade';
    open('');
    expect(screen.getByRole('heading', { level: 1, name: 'Política de privacidade' })).toBeInTheDocument();
  });

  it.each(['#mcp', '#direitos', '#sem-luz'])('o rodapé de %s leva à política', (hash) => {
    open(hash);
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('link', { name: 'Política de privacidade' })).toHaveAttribute('href', '#privacidade');
  });

  it('a página do Claude também leva à política, na seção de privacidade', () => {
    open('#mcp');
    expect(within(screen.getByRole('main')).getByRole('link', { name: 'Leia a política de privacidade' })).toHaveAttribute('href', '#privacidade');
  });
});
