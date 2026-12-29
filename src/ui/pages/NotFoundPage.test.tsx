import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../app/App.tsx';
import { renderWithProviders } from '../../test/render.tsx';

beforeEach(() => {
  document.documentElement.dataset.pagina = 'nao-encontrada';
  window.history.replaceState(null, '', '/cidade/nao-existe');
});
afterEach(() => {
  delete document.documentElement.dataset.pagina;
  window.history.replaceState(null, '', '/');
});

describe('endereço que não existe', () => {
  it('diz o que houve e oferece a busca da cidade e o caminho de quem está sem luz', () => {
    renderWithProviders(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Não encontramos esta página' })).toBeInTheDocument();
    const main = within(screen.getByRole('main'));
    expect(main.getByText('O endereço pode ter mudado ou ter sido digitado com algum erro.')).toBeInTheDocument();
    expect(main.getByRole('link', { name: 'Buscar a sua cidade' })).toHaveAttribute('href', '#busca');
    expect(main.getByRole('link', { name: 'Estou sem luz' })).toHaveAttribute('href', '#sem-luz');
    expect(document.title).toBe('Página não encontrada · Luzômetro');
  });

  it('ao seguir um link, o endereço errado sai da barra do navegador', async () => {
    renderWithProviders(<App />);
    await userEvent.setup().click(within(screen.getByRole('main')).getByRole('link', { name: 'Estou sem luz' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Estou sem luz' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });
});
