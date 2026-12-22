import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DISTRIBUTOR_SCREEN_IDS } from '../../domain/rules/distributor/screens.ts';
import { ceSummary, enelCePage, nullPage } from '../../test/fixtures-distributors.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { DistributorSequence } from './DistributorSequence.tsx';

const MISSING = [
  'Ainda não há anos publicados para mostrar',
  'Não há registros suficientes para medir a duração.',
  'Não há registros suficientes para achar os piores dias.',
  'Não há registros suficientes para ver a hora do dia.',
  'Ainda não há registros por ano para mostrar.',
  'Ainda não há resultado do teste final para esta distribuidora.',
];

afterEach(() => { vi.restoreAllMocks(); });

describe('sequência da distribuidora', () => {
  it('página só com nulos monta as oito telas', () => {
    const errors = vi.spyOn(console, 'error');
    const { container } = renderWithProviders(<DistributorSequence data={{ state: ceSummary, page: nullPage }} screen={null} moveFocus={false} navigationId={0} />);
    expect(container.querySelectorAll('section[data-screen]')).toHaveLength(8);
    MISSING.forEach((text) => { expect(screen.getByText(text)).toBeInTheDocument(); });
    expect(errors).not.toHaveBeenCalled();
  });

  it('as oito telas da Enel CE, na ordem do desenho, sem a das cidades (QA de 2026-12-22)', () => {
    const { container } = renderWithProviders(<DistributorSequence data={{ state: ceSummary, page: enelCePage }} screen={null} moveFocus={false} navigationId={0} />);
    const ids = [...container.querySelectorAll<HTMLElement>('section[data-screen]')].map((s) => s.dataset.screen);
    expect(ids).toEqual(['abertura', 'anos', 'duracao', 'extremos', 'hora', 'dados', 'modelo', 'sobre']);
    expect(ids).toEqual([...DISTRIBUTOR_SCREEN_IDS]);
  });
});
