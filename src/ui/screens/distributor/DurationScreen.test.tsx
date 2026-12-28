import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { dfSummary, neoenergiaBrasiliaPage } from '../../../test/fixtures-df.ts';
import { nullPage, piratiningaPage, spSummary as SP } from '../../../test/fixtures-distributors.ts';
import { renderWithProviders } from '../../../test/render.tsx';
import { DurationScreen } from './DurationScreen.tsx';

describe('tela da duração', () => {
  it('mediana em minutos e as parcelas', () => {
    renderWithProviders(<DurationScreen data={{ state: SP, page: piratiningaPage }} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Quanto dura uma interrupção' })).toBeInTheDocument();
    expect(screen.getByText('38')).toBeInTheDocument();
    expect(screen.getByText('min')).toBeInTheDocument();
    expect(screen.getByText('Para metade dos consumidores atingidos, a energia voltou em até 38 minutos.')).toBeInTheDocument();
    expect(screen.getByText('Para 5% deles, a interrupção passou de 4 horas; para 0,3%, de 24 horas.')).toBeInTheDocument();
    expect(screen.getByText('25% das horas sem energia vieram de desligamentos programados, com aviso prévio.')).toBeInTheDocument();
    expect(screen.getByText('De janeiro a outubro de 2026.')).toBeInTheDocument();
  });

  it('a parcela das programadas fica no centro, com o resto da tela (2ª rodada do QA)', () => {
    renderWithProviders(<DurationScreen data={{ state: SP, page: piratiningaPage }} />);
    const chip = screen.getByText('25% das horas sem energia vieram de desligamentos programados, com aviso prévio.');
    expect(chip.className.split(/\s+/)).toContain('justify-self-center');
  });

  it('com a duração mínima, a tela diz que as curtas ficam de fora', () => {
    const { unmount } = renderWithProviders(<DurationScreen data={{ state: dfSummary, page: neoenergiaBrasiliaPage }} />);
    expect(screen.getByText('Só entram interrupções de 3 minutos ou mais.')).toBeInTheDocument();
    unmount();
    renderWithProviders(<DurationScreen data={{ state: SP, page: piratiningaPage }} />);
    expect(screen.queryByText(/3 minutos/)).not.toBeInTheDocument();
  });

  it('sem duração, a frase de falta de dado', () => {
    renderWithProviders(<DurationScreen data={{ state: SP, page: nullPage }} />);
    expect(screen.getByText('Não há registros suficientes para medir a duração.')).toBeInTheDocument();
    expect(screen.queryByText('min')).not.toBeInTheDocument();
  });
});
