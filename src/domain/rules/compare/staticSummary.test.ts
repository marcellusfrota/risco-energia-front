import { expect, it } from 'vitest';
import { compareSummary } from './staticSummary.ts';
import { COMPARE_LEAD, KEPT, PLACE_NOTE } from './texts.ts';

it('a página pronta diz o que a ferramenta faz, com os limites dela, e leva a Para empresas', () => {
  const summary = compareSummary();
  expect(summary.title).toBe('Comparar cidades: onde falta menos luz · Luzômetro');
  expect(summary.heading).toBe('Comparar cidades');
  expect(summary.description.length).toBeLessThanOrEqual(160);
  const text = summary.paragraphs.join(' ');
  expect(text).toContain(COMPARE_LEAD);
  expect(text).toContain(PLACE_NOTE);
  expect(text).toMatch(/estimativas/);
  expect(text).not.toMatch(/#|circuito|melhor cidade|pior cidade/);
  expect(text).toContain('quase o mesmo tempo');
  expect(KEPT.some).toContain('7 de cada 10');
  expect(text).toContain('7 de cada 10');
  expect(text).toContain('9 de cada 10');
  expect(summary.link).toEqual({ href: '/empresas', text: 'Para empresas' });
});
