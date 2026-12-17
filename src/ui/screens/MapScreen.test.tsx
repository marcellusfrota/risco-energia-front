import { act, fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { ceCities, meta, municipalities } from '../../test/fixtures.ts';
import { spCities, spMeta } from '../../test/fixtures-sp.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { MapScreen } from './MapScreen.tsx';

const shape = (code: string) => {
  const path = document.querySelector(`path[data-code="${code}"]`);
  if (!path) throw new Error(`sem o caminho ${code}`);
  return path;
};

describe('tela do mapa do estado', () => {
  beforeEach(() => {
    window.location.hash = '';
  });

  it('mapa com descrição, legenda em faixas e as cidades sem ficha', async () => {
    renderWithProviders(<MapScreen meta={meta} municipalities={municipalities} withoutSheet={ceCities.withoutSheet} />);
    const map = await screen.findByRole('img', { name: /Mapa das cidades do Ceará/ });
    expect(map).toHaveAccessibleName(/181 cidades sem ficha própria/);
    expect(document.querySelectorAll('path[data-code]')).toHaveLength(184);
    const legend = screen.getByRole('list', { name: 'Legenda do mapa' });
    expect(legend).toHaveTextContent('até');
    expect(legend).toHaveTextContent('mais de');
    expect(legend).toHaveTextContent('sem ficha própria (181)');
  });

  it('texto: título, resumo calculado e o caminho para a tabela', async () => {
    renderWithProviders(<MapScreen meta={meta} municipalities={municipalities} withoutSheet={ceCities.withoutSheet} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Onde a energia mais falta no Ceará' })).toBeInTheDocument();
    expect(screen.getByText(/Mais horas: Fortaleza, Itapajé e Abaiara\./)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'tabela' })).toHaveAttribute('href', '#m=ce&tela=circuitos');
    expect(screen.getByText(/Fontes: ANEEL/)).toHaveTextContent('IBGE');
    expect(screen.getByText(/^Horas sem energia por consumidor/)).toHaveTextContent(
      'Horas sem energia por consumidor de outubro de 2025 a setembro de 2026, cidade por cidade.',
    );
    await screen.findByRole('img', { name: /Mapa das cidades do Ceará/ });
  });

  it('clique numa cidade com ou sem ficha abre a página dela; fora das listas, nada acontece', async () => {
    renderWithProviders(<MapScreen meta={meta} municipalities={municipalities} withoutSheet={ceCities.withoutSheet} />);
    await screen.findByRole('img', { name: /Mapa das cidades do Ceará/ });
    fireEvent.click(shape('2300150'));
    expect(window.location.hash).toBe('');
    fireEvent.click(shape('2301406'));
    expect(window.location.hash).toBe('#m=2301406');
    fireEvent.click(shape('2304400'));
    expect(window.location.hash).toBe('#m=2304400');
  });

  it('a dica da cidade sem ficha diz o motivo', async () => {
    renderWithProviders(<MapScreen meta={meta} municipalities={municipalities} withoutSheet={ceCities.withoutSheet} />);
    await screen.findByRole('img', { name: /Mapa das cidades do Ceará/ });
    fireEvent.pointerMove(shape('2301406'), { clientX: 10, clientY: 10 });
    expect(screen.getByText('Aratuba · atendida por circuitos de cidades vizinhas')).toBeInTheDocument();
    expect(screen.getByText(/toque numa delas para ver o motivo/)).toBeInTheDocument();
  });

  it('o ponteiro mostra a dica com as horas e a posição', async () => {
    renderWithProviders(<MapScreen meta={meta} municipalities={municipalities} withoutSheet={ceCities.withoutSheet} />);
    await screen.findByRole('img', { name: /Mapa das cidades do Ceará/ });
    fireEvent.pointerMove(shape('2304400'), { clientX: 10, clientY: 10 });
    expect(screen.getByText('20,0 h')).toBeInTheDocument();
    expect(screen.getByText('Fortaleza · 1ª com mais horas')).toBeInTheDocument();
    fireEvent.pointerMove(shape('2300150'), { clientX: 10, clientY: 10 });
    expect(screen.getByText('Acarape')).toBeInTheDocument();
    expect(screen.getByText('sem ficha própria')).toBeInTheDocument();
  });

  it('São Paulo: a malha de SP, os meses da ficha e as cidades sem ficha', async () => {
    // Com o mapa já carregado pelos testes do Ceará, quem suspende é o `use()` da malha de SP; no React 19,
    // o `act` síncrono do `render` descarta a retomada. Aguardar o `act` mantém a fila até a malha chegar.
    await act(() =>
      renderWithProviders(<MapScreen meta={spMeta} municipalities={spCities.withSheet} withoutSheet={spCities.withoutSheet} />),
    );
    const map = await screen.findByRole('img', { name: /Mapa das cidades do estado de São Paulo/ });
    expect(map).toHaveAccessibleName(/em 9 meses/);
    expect(map).toHaveAccessibleName(/643 cidades sem ficha própria/);
    expect(document.querySelectorAll('path[data-code]')).toHaveLength(645);
    fireEvent.click(shape('3509502'));
    expect(window.location.hash).toBe('#m=3509502');
  });
});
