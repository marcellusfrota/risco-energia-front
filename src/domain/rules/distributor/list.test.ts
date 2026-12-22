import { describe, expect, it } from 'vitest';
import { distributorsTitle, servedLine, sizeLine, stateDistributorsLink } from './list.ts';

const CE = { code: 'ce', name: 'Ceará' };
const SP = { code: 'sp', name: 'São Paulo' };
const item = { code: 'enel_sp', name: 'Enel SP', customers: 5_238_165, circuits: 1774, municipalitiesWithSheet: 160, municipalitiesWithoutSheet: 74 };
const four = [
  { code: 'enel_sp', name: 'Enel SP' },
  { code: 'cpfl_paulista', name: 'CPFL Paulista' },
  { code: 'edp_sp', name: 'EDP SP' },
  { code: 'neoenergia_elektro', name: 'Neoenergia Elektro' },
];

describe('listagem das distribuidoras de um estado', () => {
  it('título no singular e no plural', () => {
    expect(distributorsTitle(SP, 7)).toBe('As distribuidoras do estado de São Paulo');
    expect(distributorsTitle(CE, 1)).toBe('A distribuidora do Ceará');
  });

  it('cidades atendidas e tamanho, sem número de desempenho', () => {
    expect(servedLine(item)).toBe('234 cidades atendidas, 160 com ficha própria');
    expect(servedLine({ ...item, municipalitiesWithSheet: 1, municipalitiesWithoutSheet: 0 })).toBe('1 cidade atendida, 1 com ficha própria');
    expect(sizeLine(item)).toBe('5.238.165 consumidores e 1.774 circuitos');
  });

  it('o link na página do estado: a página da única ou a listagem', () => {
    expect(stateDistributorsLink(CE, [{ code: 'enel_ce', name: 'Enel CE' }])).toEqual({ href: '#d=enel-ce', text: 'Página da distribuidora Enel CE' });
    expect(stateDistributorsLink(SP, four)).toEqual({ href: '#distribuidoras=sp', text: 'As 4 distribuidoras do estado de São Paulo' });
    expect(stateDistributorsLink(SP, [])).toBeNull();
  });
});
