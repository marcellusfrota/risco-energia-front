import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataUnavailableError } from '../../application/errors.ts';
import type { ScreenId } from '../../domain/rules/screens.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { meta, showcase, state } from '../../test/fixtures.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { PlacePage } from './PlacePage.tsx';

const FORTALEZA = '2304400';

function renderPlace(code: string, gateway = fakeGateway(), screenId: ScreenId | null = null, moveFocus = false) {
  return renderWithProviders(<PlacePage code={code} screen={screenId} moveFocus={moveFocus} navigationId={0} />, gateway);
}

const shownScreens = () =>
  Array.from(document.querySelectorAll<HTMLElement>('section[data-screen]'), (s) => s.dataset.screen);

describe('página de um lugar', () => {
  it('município: telas na ordem da v1, barra, progresso e aviso', async () => {
    renderPlace(FORTALEZA);
    await screen.findByRole('heading', { level: 2, name: 'Perguntas e respostas' });
    expect(shownScreens()).toEqual([
      'horas', 'posicao', 'semana', 'mes', 'quadra', 'meses', 'causas', 'circuitos', 'produtos', 'sobre',
    ]);
    const bar = screen.getByRole('banner');
    expect(within(bar).getByText('Fortaleza')).toBeInTheDocument();
    expect(within(bar).getByRole('link', { name: 'Trocar cidade' })).toHaveAttribute('href', '#busca');
    const nav = screen.getByRole('navigation', { name: 'Telas de Fortaleza' });
    expect(within(nav).getAllByRole('link').map((a) => a.textContent)).toEqual([
      'Horas', 'Posição', 'Semana', 'Mês', 'Quadra', 'Meses', 'Causas', 'Circuitos', 'Produtos', 'F.A.Q.',
    ]);
    expect(within(nav).getByRole('link', { name: 'Horas' })).toHaveAttribute('aria-current', 'step');
    expect(screen.getByRole('status')).toHaveTextContent('Fortaleza: 10 telas. Role para avançar.');
    expect(document.title).toBe('Fortaleza · Luzômetro');
    expect(window.location.hash).toBe(`#m=${FORTALEZA}&tela=horas`);
  });

  it('estado: lista de cidades no lugar dos circuitos, sem pedir a ficha de município', async () => {
    const gateway = fakeGateway();
    renderPlace('ce', gateway);
    expect(
      await screen.findByRole('heading', { level: 2, name: `As ${state.municipalityCount} cidades com ficha própria no Ceará` }),
    ).toBeInTheDocument();
    const bar = within(screen.getByRole('banner'));
    expect(bar.getByRole('link', { name: 'Trocar estado' })).toHaveAttribute('href', '#inicio');
    expect(bar.queryByRole('link', { name: 'Trocar cidade' })).not.toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Telas de Ceará' });
    expect(within(nav).getByRole('link', { name: 'Cidades' })).toHaveAttribute('href', '#m=ce&tela=posicao');
    expect(within(nav).getByRole('link', { name: 'Tabela' })).toHaveAttribute('href', '#m=ce&tela=circuitos');
    expect(gateway.getMunicipality).not.toHaveBeenCalled();
  });

  it('sem quadra e sem produtos: oito telas e o Sobre sem a pergunta dos produtos', async () => {
    const gateway = fakeGateway({
      getMeta: () => Promise.resolve({ ...meta, season: null }),
      getShowcase: () => Promise.resolve({ ...showcase, products: [] }),
    });
    renderPlace(FORTALEZA, gateway);
    await screen.findByRole('heading', { level: 2, name: 'Perguntas e respostas' });
    expect(shownScreens()).toEqual(['horas', 'posicao', 'semana', 'mes', 'meses', 'causas', 'circuitos', 'sobre']);
    expect(screen.queryByText('Por que há produtos nesta página?')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Fortaleza: 8 telas. Role para avançar.');
  });

  it('Sobre com produtos traz a pergunta da publicidade; a aba marca os links como patrocinados', async () => {
    renderPlace(FORTALEZA);
    expect(await screen.findByRole('heading', { level: 3, name: 'Por que há produtos nesta página?' })).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'Ver na loja: Nobreak 600 VA (Loja A, abre em nova aba)' });
    expect(link).toHaveAttribute('rel', 'sponsored noopener');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('município fora da lista volta à busca com a mensagem da v1, sem pedir a ficha', async () => {
    const gateway = fakeGateway();
    renderPlace('9999999', gateway);
    expect(await screen.findByText('Não achamos essa cidade nesta base. Escolha um nome da lista.')).toBeVisible();
    expect(screen.getByLabelText('Escolha sua cidade ou veja o histórico do estado')).toHaveFocus();
    expect(gateway.getMunicipality).not.toHaveBeenCalled();
  });

  it('ficha que a API não acha (404) também volta à busca', async () => {
    renderPlace('2300101');
    expect(await screen.findByText('Não achamos essa cidade nesta base. Escolha um nome da lista.')).toBeVisible();
  });

  it('endereço com tela: rola até ela e põe o foco no título', async () => {
    renderPlace(FORTALEZA, fakeGateway(), 'causas', true);
    await screen.findByRole('heading', { level: 2, name: 'Perguntas e respostas' });
    const title = document.getElementById('titulo-causas');
    await waitFor(() => { expect(title).toHaveFocus(); });
    expect(document.getElementById('tela-causas')?.scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
    expect(window.location.hash).toBe(`#m=${FORTALEZA}&tela=causas`);
  });

  it('clicar no progresso leva à tela sem trocar de página', async () => {
    const user = userEvent.setup();
    renderPlace(FORTALEZA);
    const nav = await screen.findByRole('navigation', { name: 'Telas de Fortaleza' });
    await user.click(within(nav).getByRole('link', { name: 'F.A.Q.' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Perguntas e respostas' })).toHaveFocus();
    expect(document.getElementById('tela-sobre')?.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
  });

  it('API fora do ar: mensagem e botão de tentar de novo', async () => {
    const user = userEvent.setup();
    const getMunicipality = vi.fn().mockRejectedValueOnce(new DataUnavailableError('x'));
    const gateway = fakeGateway({ getMunicipality });
    getMunicipality.mockImplementation((code: string) => fakeGateway().getMunicipality(code));
    renderPlace(FORTALEZA, gateway);
    expect(await screen.findByRole('alert')).toHaveTextContent('Não conseguimos carregar os dados agora.');
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'Perguntas e respostas' })).toBeInTheDocument();
  });

  it('vitrine com erro: as telas seguem, sem a aba de produtos', async () => {
    renderPlace(FORTALEZA, fakeGateway({ getShowcase: () => Promise.reject(new DataUnavailableError('x')) }));
    await screen.findByRole('heading', { level: 2, name: 'Perguntas e respostas' });
    expect(shownScreens()).not.toContain('produtos');
  });

  it('estado sem dados ou código fora dos estados volta à busca', async () => {
    const gateway = fakeGateway();
    renderPlace('rj', gateway);
    expect(await screen.findByText('Não achamos essa cidade nesta base. Escolha um nome da lista.')).toBeVisible();
    expect(gateway.getMeta).not.toHaveBeenCalled();
  });

  it('cidade sem ficha: página própria com o motivo, a distribuidora e o link para o estado, sem pedir a ficha', async () => {
    const gateway = fakeGateway();
    renderPlace('3509502', gateway);
    expect(await screen.findByRole('heading', { level: 1, name: 'Campinas (SP) não tem ficha própria' })).toBeInTheDocument();
    expect(screen.getByText('Distribuidora: CPFL Paulista')).toBeInTheDocument();
    expect(screen.getByText(/não pôde ser ligada a um circuito/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver a ficha do estado de São Paulo' })).toHaveAttribute('href', '#m=sp');
    expect(within(screen.getByRole('banner')).getByText('Campinas')).toBeInTheDocument();
    expect(document.title).toBe('Campinas (SP) · Luzômetro');
    expect(screen.getByRole('link', { name: 'Está sem luz? Veja como avisar a CPFL Paulista' })).toHaveAttribute('href', '#sem-luz=cpfl-paulista');
    expect(gateway.getMunicipality).not.toHaveBeenCalled();
  });

  it('sem distribuidora (Holambra), a linha some; o motivo cita o ano dos dados', async () => {
    renderPlace('3519055');
    await screen.findByRole('heading', { level: 1, name: 'Holambra (SP) não tem ficha própria' });
    expect(screen.queryByText(/^Distribuidora/)).toBeNull();
    expect(screen.getByRole('link', { name: 'Está sem luz? Veja como avisar a distribuidora' })).toHaveAttribute('href', '#sem-luz');
    expect(
      screen.getByText('O arquivo de interrupções que a ANEEL publica para 2026 não tem nenhum registro de Holambra.'),
    ).toBeInTheDocument();
  });

  it('cidade do Ceará sem ficha: os números entram na ficha do Ceará', async () => {
    renderPlace('2301406');
    expect(await screen.findByText(/na ficha do Ceará\.$/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver a ficha do Ceará' })).toHaveAttribute('href', '#m=ce');
  });

  it('estado de São Paulo: sem quadra, "Estado de São Paulo" na barra e no título', async () => {
    const gateway = fakeGateway();
    renderPlace('sp', gateway);
    await screen.findByRole('heading', { level: 2, name: 'Perguntas e respostas' });
    expect(shownScreens()).toEqual(['horas', 'mapa', 'posicao', 'semana', 'mes', 'meses', 'causas', 'circuitos', 'produtos', 'sobre']);
    expect(within(screen.getByRole('banner')).getByText('Estado de São Paulo')).toBeInTheDocument();
    expect(document.title).toBe('Estado de São Paulo · Luzômetro');
    expect(gateway.getMeta).toHaveBeenCalledWith('sp', expect.anything());
    expect(gateway.getMunicipality).not.toHaveBeenCalled();
  });

  it('cidade de São Paulo: o estado sai do código do IBGE', async () => {
    renderPlace('3550308');
    await screen.findByRole('heading', { level: 2, name: 'Perguntas e respostas' });
    expect(within(screen.getByRole('banner')).getByText('São Paulo')).toBeInTheDocument();
    expect(shownScreens()).not.toContain('quadra');
    expect(screen.getByText('Distribuidora: Enel SP')).toBeInTheDocument();
  });

  it('Caçapava: as notas da EDP SP nas duas chances e o ressarcimento pedido à EDP SP', async () => {
    renderPlace('3508504');
    await screen.findByRole('heading', { level: 2, name: 'Perguntas e respostas' });
    expect(screen.getAllByText(/Leia este número com mais cautela\.$/)).toHaveLength(2);
    expect(screen.getByText(/peça o ressarcimento à EDP SP, pelo telefone/)).toBeInTheDocument();
  });
});
