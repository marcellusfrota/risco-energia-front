import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ScreenId } from '../../domain/rules/screens.ts';
import { dfGateway } from '../../test/fixtures-df.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { PlacePage } from './PlacePage.tsx';

const BRASILIA = '5300108';
const SCREENS = ['horas', 'semana', 'mes', 'meses', 'causas', 'circuitos', 'produtos', 'sobre'];

async function open(code: string, screenId: ScreenId | null = null) {
  renderWithProviders(<PlacePage code={code} screen={screenId} moveFocus={false} navigationId={0} />, dfGateway());
  await screen.findByRole('heading', { level: 2, name: 'Perguntas e respostas' });
}

const shownScreens = () =>
  Array.from(document.querySelectorAll<HTMLElement>('section[data-screen]'), (s) => s.dataset.screen);

describe('estado com uma cidade só', () => {
  it.each([['pela cidade', BRASILIA], ['pelo estado', 'df']])('%s: a página de Brasília, sem mapa nem posição', async (_, code) => {
    await open(code);
    expect(shownScreens()).toEqual(SCREENS);
    const bar = within(screen.getByRole('banner'));
    expect(bar.getByText('Brasília')).toBeInTheDocument();
    expect(bar.getByRole('link', { name: 'Trocar cidade' })).toHaveAttribute('href', '#busca');
    expect(document.title).toBe('Brasília · Luzômetro');
    expect(window.location.hash).toBe(`#m=${BRASILIA}&tela=horas`);
    expect(screen.getByRole('status')).toHaveTextContent('Brasília: 8 telas. Role para avançar.');
    expect(screen.getByRole('heading', { level: 2, name: '2 circuitos atendem Brasília' })).toBeInTheDocument();
  });

  it.each(['mapa', 'posicao'] as const)('o endereço de uma tela que Brasília não tem (%s) abre a primeira', async (screenId) => {
    await open('df', screenId);
    expect(window.location.hash).toBe(`#m=${BRASILIA}&tela=horas`);
  });

  it('a tela pedida pelo endereço do estado abre na cidade', async () => {
    await open('df', 'causas');
    expect(window.location.hash).toBe(`#m=${BRASILIA}&tela=causas`);
  });
});
