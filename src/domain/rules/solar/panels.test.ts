import { describe, expect, it } from 'vitest';
import { offGridPanels, onGridPanels } from './panels.ts';

const DAILY = 10.2461;

describe('painéis', () => {
  it.each([[5.49, 5, 2.75], [4.64, 6, 3.3]])('com a rede, sol de %d: %i painéis de 550 W', (sun, count, kw) => {
    const panels = onGridPanels(DAILY, sun, 550);
    expect(panels.count).toBe(count);
    expect(panels.kw).toBeCloseTo(kw, 10);
  });

  it.each([
    [4.46, 'lithium', 8], [4.13, 'lithium', 9], [4.46, 'lead', 9], [4.13, 'lead', 10],
  ] as const)('sem a rede, pior mês de %d com bateria %s: %i painéis', (worst, chemistry, count) => {
    expect(offGridPanels(DAILY, worst, 550, chemistry).count).toBe(count);
  });

  it('sempre inteiro, para cima, e pelo menos um', () => {
    expect(onGridPanels(0.1, 5.49, 550).count).toBe(1);
    // Conta exata: 1 painel de 1.000 W gera 4 kWh com sol de 5,333…; não pode virar 2 por sobra do ponto flutuante.
    expect(onGridPanels(4, 16 / 3, 1000).count).toBe(1);
  });
});
