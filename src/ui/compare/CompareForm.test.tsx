import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { choiceOf } from '../../domain/rules/compare/choice.ts';
import { fortalezaSide, sobralSide } from '../../test/fixtures-compare.ts';
import { CompareForm } from './CompareForm.tsx';

const cities: readonly SearchCity[] = [fortalezaSide, sobralSide].map(({ city, meta }) => ({
  code: city.code, name: city.name, state: meta.state.code, abbreviation: meta.state.abbreviation, distributors: [],
}));
const [fortaleza, sobral] = [fortalezaSide.city.code, sobralSide.city.code];
const formOf = (first: string | null, second: string | null) => (
  // A lista e o endereço nascem de novo a cada vez, como na página.
  <CompareForm cities={[...cities]} codes={[first, second]} address={choiceOf(cities, first, second)} onEdit={vi.fn()} onAsk={vi.fn()} />
);
const field = () => screen.getByRole('combobox', { name: 'Cidade' });

it('dados novos no mesmo endereço não apagam o que a pessoa digita; outro endereço troca os campos', () => {
  const { rerender } = render(formOf(null, null));
  fireEvent.change(field(), { target: { value: 'Sob' } });
  rerender(formOf(null, null));
  expect(field()).toHaveValue('Sob');
  rerender(formOf(fortaleza, sobral));
  expect(field()).toHaveValue('Fortaleza (CE)');
});
