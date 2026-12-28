import { describe, expect, it } from 'vitest';
import { compareNames } from '../../format/text.ts';
import type { OutageChannel } from '../../models/outageGuide.ts';
import { guideByCode, guideBySlug, OUTAGE_GUIDES } from './guides/index.ts';
import { overdueNames, REVIEW_DAYS } from './review.ts';

const digits = (text: string) => text.replace(/\D/g, '');
const channels: [string, OutageChannel][] = OUTAGE_GUIDES.flatMap((g) => g.channels.map((c): [string, OutageChannel] => [g.name, c]));

describe('guias de falta de luz', () => {
  it('um guia para cada distribuidora da base, em ordem alfabética', () => {
    expect(OUTAGE_GUIDES.map((g) => g.code)).toEqual([
      'cpfl_paulista', 'cpfl_piratininga', 'cpfl_santa_cruz', 'edp_es', 'edp_sp', 'enel_ce', 'enel_sp', 'energisa_sul_sudeste',
      'neoenergia_brasilia', 'elektro', 'santa_maria',
    ]);
    const names = OUTAGE_GUIDES.map((g) => g.name);
    expect(names).toEqual([...names].sort(compareNames));
    expect(OUTAGE_GUIDES.filter((g) => g.state === 'ce').map((g) => g.name)).toEqual(['Enel CE']);
  });

  it.each(OUTAGE_GUIDES.map((g) => [g.name, g] as const))('%s: telefone, WhatsApp e site, com fonte oficial e data', (_, guide) => {
    const kinds = guide.channels.map((c) => c.kind);
    expect(kinds).toEqual(expect.arrayContaining(['whatsapp', 'phone', 'site']));
    expect(new Set(kinds).size).toBe(kinds.length);
    expect(guide.sources.length).toBeGreaterThan(0);
    for (const source of guide.sources) expect(source.url).toMatch(/^https:\/\/([a-z0-9-]+\.)*(enel|cpfl|edp|neoenergia|energisa|elfsm)\.com(\.br)?\//);
    expect(guide.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it.each(channels)('%s: o endereço do botão leva ao mesmo número que está escrito', (_, channel) => {
    if (channel.kind === 'whatsapp') expect(channel.href).toBe(`https://wa.me/55${digits(channel.value)}`);
    else if (channel.kind === 'phone' || channel.kind === 'accessible') expect(channel.href).toBe(`tel:${digits(channel.value)}`);
    else if (channel.kind === 'sms') expect(channel.href).toBe(`sms:${digits(channel.value)}`);
    else expect(channel.href).toMatch(/^https:\/\//);
  });

  const numbers = (code: string) => guideByCode(code)?.channels.filter((c) => c.kind !== 'site').map((c) => digits(c.value));

  it('os números do Espírito Santo e do Distrito Federal, conferidos em 28/12/2026', () => {
    expect(numbers('edp_es')).toEqual(['27997722549', '08007210707', '08007272655']);
    expect(numbers('santa_maria')).toEqual(['08009709196', '08009709196', '08007272299']);
    expect(numbers('neoenergia_brasilia')).toEqual(['6134659318', '116', '08007010155']);
    expect(['edp_es', 'santa_maria', 'neoenergia_brasilia'].map((code) => digits(guideByCode(code)?.ombudsman?.phone ?? ''))).toEqual([
      '08007213321', '08007070909', '08006446116',
    ]);
    expect(guideByCode('neoenergia_brasilia')?.channels.find((c) => c.kind === 'phone')?.note).toContain('0800 061 0196');
  });

  it('o portal da Santa Maria vem com a ressalva: ela não diz se ele aceita o aviso', () => {
    expect(guideByCode('santa_maria')?.channels.find((c) => c.kind === 'site')?.note).toMatch(/prefira o WhatsApp ou o telefone/);
  });

  it('os números conferidos em 27/12/2026', () => {
    expect(numbers('enel_ce')).toEqual(['21996019608', '08002850196', '08002801887']);
    expect(numbers('enel_sp')).toEqual(['21996019608', '08007272196', '27373', '08007728626']);
    expect(numbers('cpfl_paulista')).toEqual(['19999088888', '08000101010', '27351', '08007744120']);
    expect(numbers('cpfl_piratininga')).toEqual(['19999088888', '08000102570', '27304', '08007744120']);
    expect(numbers('cpfl_santa_cruz')).toEqual(['19999088888', '08007722196', '26805', '08007744120']);
    expect(numbers('edp_sp')).toEqual(['11934652888', '08007210123', '08007272872']);
    expect(numbers('elektro')).toEqual(['1921221696', '08007010102', '08007010155']);
    expect(numbers('energisa_sul_sudeste')).toEqual(['18991203365', '08007010326']);
  });

  it('acha pelo código da API e pelo endereço', () => {
    expect(guideByCode('enel_sp')?.name).toBe('Enel SP');
    expect(guideBySlug('enel-sp')?.name).toBe('Enel SP');
    expect(guideByCode('outra')).toBeNull();
    expect(guideBySlug('Enel SP')).toBeNull();
  });
});

describe('revisão dos guias', () => {
  it(`avisa quando a conferência passou de ${String(REVIEW_DAYS)} dias`, () => {
    const guides = [{ name: 'A', checkedOn: '2026-12-27' }, { name: 'B', checkedOn: '2026-09-27' }];
    expect(overdueNames(guides, new Date('2026-12-27T12:00:00Z'))).toEqual(['B']);
    expect(overdueNames(guides, new Date('2027-03-27T12:00:00Z'))).toEqual(['B']);
    expect(overdueNames(guides, new Date('2027-03-28T12:00:00Z'))).toEqual(['A', 'B']);
  });
});
