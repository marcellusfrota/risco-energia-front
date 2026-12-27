import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../app/App.tsx';
import { ASSISTANT_EXAMPLES, ASSISTANT_PRIVACY, ASSISTANT_STEPS, MCP_URL } from '../../domain/rules/assistant/texts.ts';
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
  it('endereço, passos, quatro perguntas, privacidade e contato', () => {
    open('#mcp');
    expect(MCP_URL).toBe('https://mcp.luzometro.com.br/mcp');
    expect(screen.getByRole('heading', { level: 1, name: 'Use o Luzômetro no Claude' })).toBeInTheDocument();
    const main = within(screen.getByRole('main'));
    expect(main.getByText(MCP_URL)).toBeInTheDocument();
    expect(within(main.getByRole('list', { name: 'Como conectar' })).getAllByRole('listitem')).toHaveLength(ASSISTANT_STEPS.length);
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
    expect(ASSISTANT_PRIVACY).toMatch(/Não envie endereço, CPF nem número da conta de luz/);
  });

  it('na página estática, o endereço sem # abre a página', () => {
    document.documentElement.dataset.pagina = 'mcp';
    open('');
    expect(screen.getByRole('heading', { level: 1, name: 'Use o Luzômetro no Claude' })).toBeInTheDocument();
  });
});
