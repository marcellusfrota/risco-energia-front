import { describe, expect, it } from 'vitest';
import { hatchSize, loadGeometry, mapAspect } from './geometry.ts';

describe('malhas por estado', () => {
  it('uma malha por estado, e a mesma promessa a cada pedido', async () => {
    expect(loadGeometry('sp')).toBe(loadGeometry('sp'));
    expect((await loadGeometry('sp'))?.municipalities).toHaveLength(645);
    expect((await loadGeometry('ce'))?.municipalities).toHaveLength(184);
    expect((await loadGeometry('es'))?.municipalities).toHaveLength(78);
  });

  it('Espírito Santo: só o continente, sem a ilha de Trindade (29° O), que encolheria o mapa', async () => {
    const map = await loadGeometry('es');
    const [left = 0, , width = 0] = (map?.viewBox ?? '').split(' ').map(Number);
    expect(left + width).toBeLessThan(-39);
    const starts = map?.municipalities.flatMap((m) => [...m.d.matchAll(/M(-?\d+)/g)].map((p) => Number(p[1]) / 10_000)) ?? [];
    expect(starts.length).toBeGreaterThanOrEqual(78);
    expect(Math.max(...starts)).toBeLessThan(-39);
  });

  it('estado sem malha: nulo, sem erro', async () => {
    expect(await loadGeometry('rj')).toBeNull();
  });

  it('hachura com o mesmo passo na tela; caixa de espera na proporção do estado', () => {
    expect(hatchSize('-41.4144 2.7843 4.161700000000003 5.0613')).toBe(452);
    expect(hatchSize('-53.1079 19.7799 8.942300000000003 5.529')).toBe(972);
    expect(mapAspect('ce')).toBe('aspect-[4/5]');
    expect(mapAspect('sp')).toBe('aspect-[8/5]');
    expect(mapAspect('es')).toBe('aspect-[2/3]');
    expect(mapAspect('rj')).toBe('aspect-[4/5]');
  });
});
