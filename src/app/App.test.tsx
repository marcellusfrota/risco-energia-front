import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { fakeGateway } from '../test/fakeGateway.ts';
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
    expect(screen.getByRole('banner')).toHaveTextContent(/^Luzômetro/);

    navigate('#m=2304400');
    expect(await screen.findByRole('navigation', { name: 'Telas de Fortaleza' })).toBeInTheDocument();
    await waitFor(() => { expect(document.getElementById('titulo-horas')).toHaveFocus(); });
    expect(screen.getByRole('banner')).toHaveTextContent('Fortaleza');

    navigate('#m=2304400&tela=sobre');
    await waitFor(() => { expect(document.getElementById('titulo-sobre')).toHaveFocus(); });
    expect(document.getElementById('tela-sobre')?.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    expect(gateway.getMunicipality).toHaveBeenCalledTimes(1);
  });

  it('o menu aberto durante a espera continua aberto e com o foco quando os dados chegam, e fecha na página seguinte', async () => {
    const user = userEvent.setup();
    const ready = fakeGateway();
    let arrive = (): void => undefined;
    const wait = new Promise<void>((resolve) => { arrive = resolve; });
    const slow = fakeGateway({ getMunicipality: (code) => wait.then(() => ready.getMunicipality(code)) });
    const menu = () => screen.queryByRole('navigation', { name: 'Principal' });
    renderWithProviders(<App />, slow);
    await screen.findByRole('heading', { level: 1 });

    navigate('#m=2304400');
    expect(await screen.findByText('Carregando os dados…')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    expect(menu()).toBeInTheDocument();
    arrive();
    expect(await screen.findByRole('navigation', { name: 'Telas de Fortaleza' })).toBeInTheDocument();
    // O título fica atrás do menu: o foco que a página põe nele volta para o botão.
    await waitFor(() => { expect(screen.getByRole('button', { name: 'Menu' })).toHaveFocus(); });
    expect(menu()).toBeInTheDocument();

    navigate('#direitos');
    expect(await screen.findByRole('heading', { level: 1, name: 'Seus direitos quando falta luz' })).toBeInTheDocument();
    expect(menu()).not.toBeInTheDocument();
  });

  it('o rodapé com o formulário fica em todas as páginas', async () => {
    renderWithProviders(<App />);
    expect(await screen.findByRole('link', { name: /^Anuncie/ })).toHaveAttribute('rel', 'noopener');
    navigate('#m=ce');
    expect(await screen.findByRole('navigation', { name: 'Telas de Ceará' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Anuncie/ })).toBeInTheDocument();
  });
});
