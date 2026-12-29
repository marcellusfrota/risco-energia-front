import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Method } from './Method.tsx';

describe('Como fazemos esta conta', () => {
  it('cada item começa com o nome dele em negrito', async () => {
    render(<Method sources={[]} />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Como fazemos esta conta' }));
    expect(screen.getAllByRole('strong').map((term) => term.textContent)).toEqual([
      'Consumo', 'Painéis solares', 'Bateria', 'Inversor', 'Conta com painéis solares',
    ]);
    expect(screen.getByText('Inversor').closest('p')).toHaveTextContent(/^Inversor: a soma da potência do que liga junto\./);
  });
});
