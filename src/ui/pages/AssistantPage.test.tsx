import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import { ASSISTANT_EXAMPLES, ASSISTANT_PRIVACY, MCP_URL } from '../../domain/rules/assistant/texts.ts';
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

describe('Use o Luzômetro no Claude', () => {
  it('ensina as duas formas, começando pela busca no Claude', () => {
    open('#mcp');
    const main = within(screen.getByRole('main'));
    const ways = main.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
    expect(ways).toEqual(['Pela busca do Claude', 'Pelo endereço']);

    const search = within(main.getByRole('list', { name: 'Pela busca do Claude' })).getAllByRole('listitem');
    expect(search.map((item) => item.textContent)).toEqual([
      'Abra os conectores do Claude.',
      'Procure por Luzômetro e abra o resultado.',
      'Escolha conectar. Não precisa de login nem de senha do Luzômetro.',
    ]);
    const link = main.getByRole('link', { name: /^Abrir os conectores do Claude/ });
    expect(link).toHaveAttribute('href', 'https://claude.ai/customize/connectors');
    expect(link).toHaveAttribute('target', '_blank');

    const manual = within(main.getByRole('list', { name: 'Pelo endereço' })).getAllByRole('listitem');
    expect(manual.map((item) => item.textContent)).toEqual([
      'Nos conectores do Claude, escolha adicionar um conector personalizado.',
      'Cole o endereço acima e continue.',
      'Se ele perguntar sobre login, escolha a opção sem login e confirme.',
    ]);
    expect(link.compareDocumentPosition(main.getByText(MCP_URL)) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('endereço, quatro perguntas, privacidade e contato', () => {
    open('#mcp');
    expect(MCP_URL).toBe('https://mcp.luzometro.com.br/mcp');
    expect(screen.getByRole('heading', { level: 1, name: 'Use o Luzômetro no Claude' })).toBeInTheDocument();
    const main = within(screen.getByRole('main'));
    expect(main.getByText(MCP_URL)).toBeInTheDocument();
    const questions = within(main.getByRole('list', { name: 'Perguntas para começar' })).getAllByRole('listitem');
    expect(questions.map((item) => item.textContent)).toEqual(ASSISTANT_EXAMPLES);
    expect(questions).toHaveLength(4);
    expect(main.getByText(ASSISTANT_PRIVACY)).toBeInTheDocument();
    expect(main.getByRole('link', { name: /Avise um problema/ })).toHaveAttribute(
      'href', 'https://github.com/marcellusfrota/risco-energia-mcp/issues',
    );
    expect(document.title).toBe('Use o Luzômetro no Claude · Luzômetro');
    expect(document.querySelector('[rel~="sponsored"]')).toBeNull();
  });

  it('a privacidade fala com quem usa: o que não guardamos e o que não enviar, sem detalhe técnico nosso', () => {
    expect(ASSISTANT_PRIVACY).toMatch(/não guarda as perguntas nem quem perguntou/);
    expect(ASSISTANT_PRIVACY).not.toMatch(/Cloudflare|hospeda/i);
    // A cidade consultada fica 14 dias no registro da API: "só o total" não seria exato.
    expect(ASSISTANT_PRIVACY).not.toMatch(/só o total/);
    expect(ASSISTANT_PRIVACY).toMatch(/Não envie endereço, CPF nem número da conta de luz/);
  });

  it('o botão de copiar põe o endereço na área de transferência e avisa', async () => {
    const user = userEvent.setup();
    open('#mcp');
    await user.click(screen.getByRole('button', { name: 'Copiar o endereço' }));
    expect(await navigator.clipboard.readText()).toBe(MCP_URL);
    expect(within(screen.getByRole('main')).getByText('Endereço copiado. Agora é só colar no Claude.')).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('Endereço copiado.');
  });

  it('se o navegador recusar a cópia, a página diz como copiar à mão', async () => {
    const user = userEvent.setup();
    open('#mcp');
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('NotAllowedError'));
    await user.click(screen.getByRole('button', { name: 'Copiar o endereço' }));
    expect(within(screen.getByRole('main')).getByText('Não deu para copiar. Selecione o endereço e copie à mão.')).toBeVisible();
    expect(screen.queryByText(/Endereço copiado/)).not.toBeInTheDocument();
  });

  it('ensina a pedir o widget: o pedido para copiar, a autorização, a ajuda de cada celular e os limites', async () => {
    const user = userEvent.setup();
    open('#mcp');
    const widget = within(screen.getByRole('region', { name: 'Crie um widget no celular' }));
    await user.click(widget.getByRole('button', { name: 'Copiar o pedido' }));
    expect(await navigator.clipboard.readText()).toBe(
      'Crie um widget para a tela inicial do meu celular com a chance de faltar luz na próxima semana e no próximo mês, ' +
        'usando o conector Luzômetro. Deixe a cidade configurável e mostre as datas de cada período. ' +
        'Escreva que é uma estimativa e o dia em que ela foi feita. Atualize uma vez por dia.',
    );
    expect(widget.getByText('Pedido copiado. Agora é só colar no Claude.')).toBeVisible();
    expect(widget.getByText(/autorize o uso do conector/)).toBeInTheDocument();
    expect(widget.getByText(/planos pagos/)).toHaveTextContent(/Android 12 ou iOS 26\.4/);
    expect(widget.getByText(/não um aviso oficial/)).toBeInTheDocument();
    const help = widget.getAllByRole('link');
    expect(help.map((link) => link.textContent)).toEqual([
      'Ajuda do Claude para Android (abre em nova aba)', 'Ajuda do Claude para iPhone (abre em nova aba)',
    ]);
    expect(help.map((link) => link.getAttribute('href'))).toEqual([
      expect.stringMatching(/^https:\/\/support\.claude\.com\/.*18999073/),
      expect.stringMatching(/^https:\/\/support\.claude\.com\/.*18999074/),
    ]);
  });

  it('na página estática, o endereço sem # abre a página', () => {
    document.documentElement.dataset.pagina = 'mcp';
    open('');
    expect(screen.getByRole('heading', { level: 1, name: 'Use o Luzômetro no Claude' })).toBeInTheDocument();
  });
});
