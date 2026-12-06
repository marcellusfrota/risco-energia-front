import { act, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../test/render.tsx';
import { App } from './App.tsx';

/** O jsdom dispara o `hashchange` sozinho, como o navegador. */
function navigate(hash: string) {
  act(() => {
    window.location.hash = hash;
  });
}

describe('app', () => {
  it('da tela inicial à cidade, e de uma tela à outra da mesma cidade', async () => {
    const { gateway } = renderWithProviders(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Como é a energia na sua cidade?' })).toBeInTheDocument();
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();

    navigate('#m=2304400');
    expect(await screen.findByRole('navigation', { name: 'Telas de Fortaleza' })).toBeInTheDocument();
    await waitFor(() => { expect(document.getElementById('titulo-horas')).toHaveFocus(); });
    expect(screen.getByRole('banner')).toHaveTextContent('Fortaleza');

    navigate('#m=2304400&tela=sobre');
    await waitFor(() => { expect(document.getElementById('titulo-sobre')).toHaveFocus(); });
    expect(document.getElementById('tela-sobre')?.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    expect(gateway.getMunicipality).toHaveBeenCalledTimes(1);
  });

  it('o rodapé com o formulário fica em todas as páginas', async () => {
    renderWithProviders(<App />);
    expect(await screen.findByRole('link', { name: /Preencha o formulário/ })).toHaveAttribute('rel', 'noopener');
    navigate('#m=ce');
    expect(await screen.findByRole('navigation', { name: 'Telas de Ceará' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Preencha o formulário/ })).toBeInTheDocument();
  });
});
