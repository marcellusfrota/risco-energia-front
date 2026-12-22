import { describe, expect, it } from 'vitest';
import {
  distributorCodeOf,
  distributorHash,
  distributorPath,
  distributorsHash,
  distributorsPath,
  distributorSlug,
} from './addresses.ts';

describe('endereços das distribuidoras', () => {
  it('slug e código vão e voltam, para os 8 códigos reais', () => {
    for (const code of [
      'enel_ce', 'cpfl_paulista', 'cpfl_piratininga', 'cpfl_santa_cruz', 'edp_sp', 'enel_sp', 'energisa_sul_sudeste', 'elektro',
    ]) {
      expect(distributorCodeOf(distributorSlug(code))).toBe(code);
    }
    expect(distributorSlug('energisa_sul_sudeste')).toBe('energisa-sul-sudeste');
  });

  it('distributorCodeOf recusa o que não é slug', () => {
    for (const bad of ['', 'ENEL-SP', 'enel_sp', 'enel-sp-', '-enel', 'enel--sp', 'enel sp', '../x', 'a'.repeat(41)]) {
      expect(distributorCodeOf(bad)).toBeNull();
    }
  });

  it('endereços', () => {
    expect(distributorHash('enel_sp')).toBe('#d=enel-sp');
    expect(distributorHash('enel_sp', 'anos')).toBe('#d=enel-sp&tela=anos');
    expect(distributorsHash('sp')).toBe('#distribuidoras=sp');
    expect(distributorPath('cpfl_santa_cruz')).toBe('/distribuidora/cpfl-santa-cruz');
    expect(distributorsPath('São Paulo')).toBe('/distribuidoras/sao-paulo');
    expect(distributorsPath('Ceará')).toBe('/distribuidoras/ceara');
  });
});
