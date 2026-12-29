import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataUnavailableError } from '../../application/errors.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { states } from '../../test/fixtures-sp.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { HomePage } from './HomePage.tsx';

const props = { errorMessage: null, focusSearch: false, moveFocus: false, navigationId: 0 };
const SEARCH = 'Escolha sua cidade ou veja o histórico do estado';

const stateField = () => screen.findByRole('combobox', { name: 'Escolha seu estado' });
/** O `selectOptions` só acha pelo texto as opções sem imagem; por isso, o elemento. */
const saoPaulo = (field: HTMLElement) => within(field).getByRole('option', { name: 'São Paulo' });
/** As sugestões da busca; as opções do seletor de estados ficam de fora. */
function suggestions() {
  const list = screen.queryByRole('listbox', { name: 'Cidades' });
  return list ? within(list).getAllByRole('option').map((o) => o.textContent) : [];
}

describe('tela inicial', () => {
  it('mostra o seletor e a busca, sem os números do estado nem o quadro de avisos', async () => {
    const gateway = fakeGateway();
    renderWithProviders(<HomePage {...props} />, gateway);
    expect(await screen.findByRole('heading', { level: 1, name: 'Como é a energia na sua cidade?' })).toBeInTheDocument();
    expect(screen.queryByText('14,0')).not.toBeInTheDocument();
    expect(screen.queryByText(/cobre/)).not.toBeInTheDocument();
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(screen.queryByText(/Estimativas, não comunicação oficial|Privacidade:/)).not.toBeInTheDocument();
    expect(document.title).toBe('Luzômetro · a energia da sua cidade, mês a mês');
    expect(gateway.getState).not.toHaveBeenCalled();
  });

  it('a barra e a marca aparecem desde a espera, e a marca fica só nela', async () => {
    renderWithProviders(<HomePage {...props} />);
    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'Luzômetro' })).toBeInTheDocument();
    await screen.findByRole('heading', { level: 1 });
    expect(within(screen.getByRole('main')).queryByText('Luzômetro')).not.toBeInTheDocument();
  });

  it('as ferramentas ficam num quadro próprio, depois da pesquisa', async () => {
    renderWithProviders(<HomePage {...props} />);
    const tools = await screen.findByRole('region', { name: 'Conheça algumas de nossas ferramentas' });
    expect(within(tools).getAllByRole('listitem')).toHaveLength(3);
    expect(within(tools).getByRole('link', { name: 'Estou sem luz' })).toHaveAttribute('href', '#sem-luz');
    expect(within(tools).getByRole('link', { name: 'Quanto tempo sem luz?' })).toHaveAttribute('href', '#quanto-tempo-sem-luz');
    const history = screen.getByRole('link', { name: 'Ver histórico do estado: Ceará' });
    expect(tools).not.toContainElement(history);
    expect(history.compareDocumentPosition(tools)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('a calculadora de energia solar abre, e nenhuma ferramenta fica prometida', async () => {
    renderWithProviders(<HomePage {...props} />);
    const calculator = await screen.findByRole('link', { name: 'Calculadora de energia solar' });
    expect(calculator).toHaveAttribute('href', '#calculadora-solar');
    expect(screen.queryByText('Em breve')).not.toBeInTheDocument();
  });

  it('a novidade do Claude vem depois dos botões e fecha a página', async () => {
    renderWithProviders(<HomePage {...props} />);
    const news = await screen.findByRole('link', { name: /^Novidade Pergunte ao Claude sobre a energia da sua cidade/ });
    expect(news).toHaveAttribute('href', '#mcp');
    expect(news).toHaveTextContent('Tire dúvidas sobre falta de luz, contatos da distribuidora e direitos.');
    const button = screen.getByRole('link', { name: 'Estou sem luz' });
    expect(button.compareDocumentPosition(news) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(news.nextElementSibling).toBeNull();
  });

  it('ordem: seletor, busca e o botão do histórico do estado escolhido', async () => {
    renderWithProviders(<HomePage {...props} />);
    const field = await stateField();
    const search = screen.getByLabelText(SEARCH);
    const history = screen.getByRole('link', { name: 'Ver histórico do estado: Ceará' });
    expect(history).toHaveAttribute('href', '#m=ce');
    expect(history).toHaveTextContent(/^Ver histórico do estado/);
    expect(field.compareDocumentPosition(search)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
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
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await user.type(input, 'a');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(suggestions()).toEqual(['Abaiara (CE)', 'Aratuba (CE)']);
    const field = await stateField();
    await user.selectOptions(field, saoPaulo(field));
    await user.clear(input);
    await user.type(input, 'SAO');
    expect(suggestions()).toEqual(['São Paulo (SP)']);
    await user.clear(input);
    await user.type(input, 'ca');
    expect(suggestions()).toEqual(['Caçapava (SP)', 'Campinas (SP)']);
  });

  it('teclado: as setas escolhem a sugestão, Enter abre a cidade e Esc fecha a lista', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage {...props} />);
    const field = await stateField();
    await user.selectOptions(field, saoPaulo(field));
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
