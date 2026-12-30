import { describe, expect, it } from 'vitest';
import { outageEntryHash } from './entry.ts';

describe('para onde vai o "Estou sem luz"', () => {
  it('página de uma distribuidora só: a dela, mesmo com outra lembrada', () => {
    expect(outageEntryHash(['enel_ce'], null)).toBe('#sem-luz=enel-ce');
    expect(outageEntryHash(['enel_ce'], 'enel_sp')).toBe('#sem-luz=enel-ce');
  });

  it('página com mais de uma, ou com uma sem guia: a escolha', () => {
    expect(outageEntryHash(['enel_sp', 'edp_sp'], 'enel_sp')).toBe('#sem-luz');
    expect(outageEntryHash([], 'enel_sp')).toBe('#sem-luz');
    expect(outageEntryHash(['outra'], 'enel_sp')).toBe('#sem-luz');
  });

  it('página sem lugar: a última aberta no dispositivo ou a escolha', () => {
    expect(outageEntryHash(null, 'enel_sp')).toBe('#sem-luz=enel-sp');
    expect(outageEntryHash(null, null)).toBe('#sem-luz');
    expect(outageEntryHash(null, 'distribuidora_que_saiu')).toBe('#sem-luz');
  });
});
