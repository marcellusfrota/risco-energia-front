import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../../test/render.tsx';
import { dfSequenceData, sequenceData } from '../../test/sequence.ts';
import { AboutScreen } from './AboutScreen.tsx';
import { ChanceScreen } from './ChanceScreen.tsx';
import { HoursScreen } from './HoursScreen.tsx';

const NOTE = /^Os dados tratam o Distrito Federal como uma cidade só\. Taguatinga, Ceilândia/;

describe('Brasília, a única cidade do Distrito Federal', () => {
  it('horas: sem cidade típica, com a frase das regiões e o link da distribuidora', () => {
    renderWithProviders(<HoursScreen data={dfSequenceData()} />);
    expect(screen.getByText('5,8')).toBeInTheDocument();
    expect(screen.getByText('sem energia.')).toBeInTheDocument();
    expect(screen.queryByText(/cidade típica/)).not.toBeInTheDocument();
    expect(screen.getByText(NOTE)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Página da distribuidora Neoenergia Brasília' })).toHaveAttribute(
      'href',
      '#d=neoenergia-brasilia',
    );
  });

  it.each(['semana', 'mes'] as const)('chance (%s): não se compara com o próprio estado', (kind) => {
    renderWithProviders(<ChanceScreen kind={kind} data={dfSequenceData()} />);
    expect(screen.queryByText(/No Distrito Federal:/)).not.toBeInTheDocument();
    expect(screen.getByText(/^de chance de faltar luz/)).toHaveTextContent('de um consumidor típico de Brasília.');
  });

  it('perguntas: o período não fala em posição', () => {
    const { meta } = dfSequenceData();
    renderWithProviders(<AboutScreen meta={meta} hasProducts={false} privacy="p" distributorNames={['Neoenergia Brasília']} />);
    expect(screen.getByText(/^Horas, interrupções e causas: de novembro de 2025 a outubro de 2026\./)).toBeInTheDocument();
  });

  it('cidade de estado com mais cidades não leva a frase', () => {
    renderWithProviders(<HoursScreen data={sequenceData()} />);
    expect(screen.queryByText(/^Os dados tratam/)).not.toBeInTheDocument();
  });
});
