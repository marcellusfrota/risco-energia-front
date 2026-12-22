import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../../test/render.tsx';
import { WorstDaysList } from './WorstDaysList.tsx';

const days = (n: number) => Array.from({ length: n }, (_, i) => ({ day: `2026-03-${String(10 + i)}`, share: 0.05 - i * 0.003 }));
const items = (name: string) => within(screen.getByRole('list', { name })).getAllByRole('listitem');

describe('lista dos piores dias', () => {
  it('dos 10 dias da API, mostra só os 5 primeiros, sem botão (QA de 2026-12-22)', () => {
    renderWithProviders(<WorstDaysList days={days(10)} />);
    const shown = items('Os 5 piores dias');
    expect(shown).toHaveLength(5);
    expect(shown[0]).toHaveTextContent('10/03/2026');
    expect(shown[4]).toHaveTextContent('14/03/2026');
    expect(screen.queryByText('15/03/2026')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('com menos de 5 dias, mostra todos', () => {
    renderWithProviders(<WorstDaysList days={days(3)} />);
    expect(items('Os 3 piores dias')).toHaveLength(3);
  });

  it('com um dia só, o título fica no singular', () => {
    renderWithProviders(<WorstDaysList days={days(1)} />);
    expect(items('O pior dia')).toHaveLength(1);
  });
});
