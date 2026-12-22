import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../../test/render.tsx';
import { WorstDaysList } from './WorstDaysList.tsx';

const days = (n: number) => Array.from({ length: n }, (_, i) => ({ day: `2026-03-${String(10 + i)}`, share: 0.05 - i * 0.003 }));
const items = (name: string) => within(screen.getByRole('list', { name })).getAllByRole('listitem');

describe('lista dos piores dias', () => {
  it('começa com os 5 primeiros; o botão mostra os 10 e leva o foco ao sexto', async () => {
    renderWithProviders(<WorstDaysList days={days(10)} />);
    expect(items('Os 10 piores dias')).toHaveLength(5);
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar os 10 dias' }));
    const all = items('Os 10 piores dias');
    expect(all).toHaveLength(10);
    expect(all[5]).toHaveTextContent('15/03/2026');
    expect(all[5]).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Mostrar os 10 dias' })).not.toBeInTheDocument();
  });

  it('com 5 dias ou menos, mostra todos e não tem botão', () => {
    renderWithProviders(<WorstDaysList days={days(5)} />);
    expect(items('Os 5 piores dias')).toHaveLength(5);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
