import { describe, expect, it } from 'vitest';
import { guideByCode, OUTAGE_GUIDES } from './guides/index.ts';
import { outageChoiceSummary, outageGuideSummary } from './staticSummary.ts';
import { BILL_HINT, guideNotice, OUTAGE_LEAD, OUTAGE_NOTICE, SAFETY } from './texts.ts';

describe('resumo das páginas de quem está sem luz (sem JavaScript)', () => {
  it('escolha: um link por distribuidora, com o estado', () => {
    const summary = outageChoiceSummary();
    expect(summary.title).toBe('Estou sem luz: como avisar a distribuidora · Luzômetro');
    expect(summary.heading).toBe('Estou sem luz');
    expect(summary.links).toHaveLength(OUTAGE_GUIDES.length);
    expect(summary.links).toContainEqual({ href: '/sem-luz/enel-ce', text: 'Enel CE (Ceará)' });
    expect(summary.links).toContainEqual({ href: '/sem-luz/elektro', text: 'Neoenergia Elektro (São Paulo)' });
    expect(summary.links).toContainEqual({ href: '/sem-luz/neoenergia-brasilia', text: 'Neoenergia Brasília (Distrito Federal)' });
    expect(summary.description).toMatch(/^Faltou luz no Ceará, no Distrito Federal, no Espírito Santo ou em São Paulo\?/);
    expect(summary.description.length).toBeLessThanOrEqual(160);
    expect(summary.intro).toEqual([OUTAGE_LEAD, BILL_HINT]);
    expect(summary.paragraphs).toContain(OUTAGE_NOTICE);
    expect(summary.link).toEqual({ href: '/', text: 'Ver como é a energia na sua cidade' });
  });

  it.each(OUTAGE_GUIDES.map((g) => [g.name, g] as const))('%s: todo canal como link, com o que ele pede', (name, guide) => {
    const summary = outageGuideSummary(guide);
    expect(summary.title).toBe(`Sem luz na área da ${name}: como avisar · Luzômetro`);
    expect(summary.links?.map((l) => l.href)).toEqual(guide.channels.map((c) => c.href));
    guide.channels.forEach((channel, i) => {
      const { text = '', note } = summary.links?.[i] ?? {};
      expect(text).toContain(channel.value);
      expect(note).toBe(channel.note);
    });
    expect(summary.description.length).toBeLessThanOrEqual(160);
    expect(summary.intro).toEqual([`${SAFETY.title} ${SAFETY.text}`]);
    expect(summary.paragraphs[0]).toMatch(/^Diga a cidade e desde que horas está sem luz/);
    expect(summary.paragraphs).toContain(guideNotice(name));
    expect(summary.link).toEqual({ href: '/sem-luz', text: 'Escolher outra distribuidora' });
  });

  it('traz a data da conferência, o aplicativo e a reclamação', () => {
    const enel = guideByCode('enel_ce');
    const text = enel ? outageGuideSummary(enel).paragraphs.join(' ') : '';
    expect(text).toContain('Contatos conferidos em 27/12/2026.');
    expect(text).toContain('No aplicativo da Enel CE, entre na sua conta');
    expect(text).toContain('reclame na ANEEL: telefone 167');
  });
});
