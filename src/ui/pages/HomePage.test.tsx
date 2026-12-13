import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataUnavailableError } from '../../application/errors.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { meta } from '../../test/fixtures.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { Footer } from '../layout/Footer.tsx';
import { HomePage } from './HomePage.tsx';

const props = { errorMessage: null, focusSearch: false, moveFocus: false, navigationId: 0 };

describe('tela inicial', () => {
  it('mostra os números do Ceará e o aviso', async () => {
    renderWithProviders(<HomePage {...props} />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Como é a energia na sua cidade?' })).toBeInTheDocument();
    expect(screen.getByText('14,0')).toBeInTheDocument();
    expect(screen.getByText('30%')).toBeInTheDocument();
    expect(screen.getByText(`de chance em ${meta.forecast.monthLabel}`)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver histórico do Ceará/ })).toHaveAttribute('href', '#m=ce');
    expect(screen.getByRole('complementary', { name: 'Sobre estes números' })).toHaveTextContent(
      'Os números e as fotos dos produtos vêm do servidor do próprio Luzômetro.',
    );
    expect(document.title).toBe('Luzômetro · a energia da sua cidade, mês a mês');
  });

  it('a busca aceita o nome sem acento e abre a cidade', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />);
    await user.type(await screen.findByLabelText('Sua cidade no Ceará'), 'itapaje');
    await user.click(screen.getByRole('button', { name: 'Ver' }));
    expect(window.location.hash).toBe('#m=2306306');
  });

  it('erros da busca: vazio e cidade fora da lista', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />);
    const input = await screen.findByLabelText('Sua cidade no Ceará');
    await user.click(screen.getByRole('button', { name: 'Ver' }));
    expect(screen.getByText('Digite o nome de uma cidade.')).toBeVisible();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    await user.type(input, 'Recife');
    await user.click(screen.getByRole('button', { name: 'Ver' }));
    expect(screen.getByText('Não achamos essa cidade. Escolha um nome da lista.')).toBeVisible();
    expect(input).toHaveFocus();
  });

  it('chega com a mensagem de cidade desconhecida e o foco na busca', async () => {
    renderWithProviders(<HomePage {...props} errorMessage="Não achamos essa cidade nesta base. Escolha um nome da lista." />);
    const input = await screen.findByLabelText('Sua cidade no Ceará');
    expect(screen.getByText('Não achamos essa cidade nesta base. Escolha um nome da lista.')).toBeVisible();
    expect(input).toHaveFocus();
  });

  it('API fora do ar: mensagem e botão de tentar de novo', async () => {
    const user = userEvent.setup();
    const getState = vi.fn().mockRejectedValueOnce(new DataUnavailableError('x')).mockResolvedValue((await fakeGateway().getState()));
    renderWithProviders(<HomePage {...props} />, fakeGateway({ getState }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não conseguimos carregar os dados agora.');
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await waitFor(() => { expect(screen.getByText('14,0')).toBeInTheDocument(); });
    expect(getState).toHaveBeenCalledTimes(2);
  });

  it('vitrine com erro não impede a tela', async () => {
    renderWithProviders(<HomePage {...props} />, fakeGateway({ getShowcase: () => Promise.reject(new DataUnavailableError('x')) }));
    expect(await screen.findByText('14,0')).toBeInTheDocument();
  });
});

describe('rodapé', () => {
  it('mostra o formulário de anunciantes quando existe', async () => {
    renderWithProviders(<Footer />);
    expect(await screen.findByRole('link', { name: /Preencha o formulário/ })).toHaveAttribute('href', 'https://forms.example/anunciar');
  });

  it('mostra quem desenvolveu, mesmo sem o formulário', async () => {
    renderWithProviders(<Footer />, fakeGateway({ getShowcase: () => Promise.reject(new DataUnavailableError('x')) }));
    const credit = await screen.findByRole('link', { name: /Alpha Pixel Studio/ });
    expect(credit).toHaveAttribute('href', 'https://alphapixelstudio.com.br');
    expect(credit.closest('p')).toHaveTextContent('Desenvolvido por Alpha Pixel Studio');
    expect(screen.queryByRole('link', { name: /Preencha o formulário/ })).not.toBeInTheDocument();
  });
});
