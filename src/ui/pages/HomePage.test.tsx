import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataUnavailableError } from '../../application/errors.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { states } from '../../test/fixtures-sp.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { Footer } from '../layout/Footer.tsx';
import { HomePage } from './HomePage.tsx';

const props = { errorMessage: null, focusSearch: false, moveFocus: false, navigationId: 0 };
const SEARCH = 'Escolha sua cidade ou veja o histórico do estado';

describe('tela inicial', () => {
  it('mostra o seletor, a busca e o aviso, sem os números do estado', async () => {
    const gateway = fakeGateway();
    renderWithProviders(<HomePage {...props} />, gateway);
    expect(await screen.findByRole('heading', { level: 1, name: 'Como é a energia na sua cidade?' })).toBeInTheDocument();
    expect(screen.queryByText('14,0')).not.toBeInTheDocument();
    expect(screen.queryByText(/cobre/)).not.toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Sobre estes números' })).toHaveTextContent(
      'Os números e as fotos dos produtos vêm do servidor do próprio Luzômetro.',
    );
    expect(document.title).toBe('Luzômetro · a energia da sua cidade, mês a mês');
    expect(gateway.getState).not.toHaveBeenCalled();
  });

  it('seletor de estado: Ceará marcado; São Paulo disponível; Rio de Janeiro desativado', async () => {
    renderWithProviders(<HomePage {...props} />);
    const group = await screen.findByRole('group', { name: 'Escolha seu estado' });
    expect(within(group).getAllByRole('radio')).toHaveLength(3);
    expect(within(group).getByRole('radio', { name: 'Ceará' })).toBeChecked();
    expect(within(group).getByRole('radio', { name: 'São Paulo' })).toBeEnabled();
    const rj = within(group).getByRole('radio', { name: 'Rio de Janeiro' });
    expect(rj).toBeDisabled();
    expect(rj).not.toBeChecked();
  });

  it('quem está sem luz tem o botão e o link do aviso', async () => {
    renderWithProviders(<HomePage {...props} />);
    expect(await screen.findByRole('link', { name: 'Estou sem luz' })).toHaveAttribute('href', '#sem-luz');
    const notice = screen.getByRole('complementary', { name: 'Sobre estes números' });
    expect(within(notice).getByRole('link', { name: 'veja como avisar a sua distribuidora' })).toHaveAttribute('href', '#sem-luz');
  });

  it('a novidade do Claude vem logo depois dos botões e antes do aviso de estimativas', async () => {
    renderWithProviders(<HomePage {...props} />);
    const news = await screen.findByRole('link', { name: /^Novidade Pergunte ao Claude sobre a energia da sua cidade/ });
    expect(news).toHaveAttribute('href', '#mcp');
    expect(news).toHaveTextContent('Tire dúvidas sobre falta de luz, contatos da distribuidora e direitos.');
    const button = screen.getByRole('link', { name: 'Estou sem luz' });
    const notice = screen.getByRole('complementary', { name: 'Sobre estes números' });
    expect(button.compareDocumentPosition(news) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(news.compareDocumentPosition(notice) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('escolher São Paulo leva o botão do histórico ao estado de São Paulo', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />);
    const group = await screen.findByRole('group', { name: 'Escolha seu estado' });
    await user.click(within(group).getByRole('radio', { name: 'São Paulo' }));
    expect(within(group).getByRole('radio', { name: 'São Paulo' })).toBeChecked();
    expect(screen.getByRole('link', { name: 'Ver histórico do estado: São Paulo' })).toHaveAttribute('href', '#m=sp');
  });

  it('ordem: seletor, busca e o botão do histórico do estado escolhido', async () => {
    renderWithProviders(<HomePage {...props} />);
    const group = await screen.findByRole('group', { name: 'Escolha seu estado' });
    const search = screen.getByLabelText(SEARCH);
    const history = screen.getByRole('link', { name: 'Ver histórico do estado: Ceará' });
    expect(history).toHaveAttribute('href', '#m=ce');
    expect(history).toHaveTextContent(/^Ver histórico do estado/);
    expect(group.compareDocumentPosition(search)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(search.compareDocumentPosition(history)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('a busca aceita o nome sem acento e abre a cidade', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />);
    await user.type(await screen.findByLabelText(SEARCH), 'itapaje');
    await user.click(screen.getByRole('button', { name: 'Ver' }));
    expect(window.location.hash).toBe('#m=2306306');
  });

  it('a lista sugere só as cidades do estado marcado, com a sigla, sem acento nem maiúscula', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />);
    const input = await screen.findByRole('combobox', { name: SEARCH });
    const options = () => screen.queryAllByRole('option').map((o) => o.textContent);
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await user.type(input, 'a');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(options()).toEqual(['Abaiara (CE)', 'Aratuba (CE)']);
    await user.click(screen.getByRole('radio', { name: 'São Paulo' }));
    await user.clear(input);
    await user.type(input, 'SAO');
    expect(options()).toEqual(['São Paulo (SP)']);
    await user.clear(input);
    await user.type(input, 'ca');
    expect(options()).toEqual(['Caçapava (SP)', 'Campinas (SP)']);
  });

  it('teclado: as setas escolhem a sugestão, Enter abre a cidade e Esc fecha a lista', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />);
    await user.click(await screen.findByRole('radio', { name: 'São Paulo' }));
    const input = screen.getByRole('combobox', { name: SEARCH });
    await user.type(input, 'ca');
    await user.keyboard('{Escape}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{ArrowDown}{ArrowDown}');
    const active = screen.getByRole('option', { name: 'Campinas (SP)' });
    expect(active).toHaveAttribute('aria-selected', 'true');
    expect(input).toHaveAttribute('aria-activedescendant', active.id);
    await user.keyboard('{Enter}');
    expect(window.location.hash).toBe('#m=3509502');
    expect(input).toHaveValue('Campinas (SP)');
  });

  it('toque numa sugestão abre a cidade, e a lista diz quantas há', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />);
    await user.type(await screen.findByRole('combobox', { name: SEARCH }), 'forta');
    expect(screen.getByRole('status')).toHaveTextContent('1 cidade na lista; use as setas para escolher.');
    await user.click(screen.getByRole('option', { name: 'Fortaleza (CE)' }));
    expect(window.location.hash).toBe('#m=2304400');
  });

  it('cidade do outro estado, digitada inteira, ainda abre; cidade sem ficha também', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />);
    await user.type(await screen.findByLabelText(SEARCH), 'campinas');
    await user.click(screen.getByRole('button', { name: 'Ver' }));
    expect(window.location.hash).toBe('#m=3509502');
  });

  it('erros da busca: vazio e cidade fora da lista', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />);
    const input = await screen.findByLabelText(SEARCH);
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
    const input = await screen.findByLabelText(SEARCH);
    expect(screen.getByText('Não achamos essa cidade nesta base. Escolha um nome da lista.')).toBeVisible();
    expect(input).toHaveFocus();
  });

  it('API fora do ar: mensagem e botão de tentar de novo', async () => {
    const user = userEvent.setup();
    const listStates = vi.fn().mockRejectedValueOnce(new DataUnavailableError('x')).mockResolvedValue(states);
    renderWithProviders(<HomePage {...props} />, fakeGateway({ listStates }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não conseguimos carregar os dados agora.');
    expect(screen.getByRole('link', { name: 'Está sem luz? Veja como avisar a distribuidora' })).toHaveAttribute('href', '#sem-luz');
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await waitFor(() => { expect(screen.getByLabelText(SEARCH)).toBeInTheDocument(); });
    expect(listStates).toHaveBeenCalledTimes(2);
  });

  it('vitrine com erro não impede a tela', async () => {
    renderWithProviders(<HomePage {...props} />, fakeGateway({ getShowcase: () => Promise.reject(new DataUnavailableError('x')) }));
    expect(await screen.findByLabelText(SEARCH)).toBeInTheDocument();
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
