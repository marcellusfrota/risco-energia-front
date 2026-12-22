import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { aratuba } from '../../test/fixtures.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { WithoutSheetTable } from './WithoutSheetTable.tsx';

describe('tabela das cidades sem ficha', () => {
  it('uma cidade só, no singular', () => {
    renderWithProviders(<WithoutSheetTable cities={[aratuba]} />);
    expect(screen.getByRole('table', { name: 'A cidade sem ficha própria' })).toBeInTheDocument();
  });

  it('várias, no plural', () => {
    renderWithProviders(<WithoutSheetTable cities={[aratuba, { ...aratuba, code: '2300000', name: 'Outra' }]} />);
    expect(screen.getByRole('table', { name: 'As 2 cidades sem ficha própria' })).toBeInTheDocument();
  });
});
