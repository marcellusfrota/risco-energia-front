import { describe, expect, it } from 'vitest';
import { damagedAppliances } from '../damagedAppliances.ts';
import { RIGHT_TOPICS } from './topics.ts';
import { RIGHTS_DISCLAIMER, RIGHTS_OTHER, RIGHTS_OTHER_SOURCE } from './texts.ts';

const OFFICIAL = /^https:\/\/([a-z0-9-]+\.)*(aneel\.gov\.br|gov\.br|planalto\.gov\.br)\//;
const textOf = (id: string) => RIGHT_TOPICS.find((topic) => topic.id === id)?.text.join(' ') ?? '';

describe('direitos e regras da ANEEL', () => {
  it('os oito assuntos, nesta ordem', () => {
    expect(RIGHT_TOPICS.map((topic) => topic.id)).toEqual([
      'aparelho-queimado', 'falta-longa', 'limite-de-faltas', 'aviso-da-falta',
      'desligamento-programado', 'corte-por-falta-de-pagamento', 'religacao-e-corte-indevido', 'como-reclamar',
    ]);
  });

  it.each(RIGHT_TOPICS.map((topic) => [topic.title, topic] as const))('%s: texto, fonte oficial e data', (_, topic) => {
    expect(topic.text.length).toBeGreaterThan(0);
    expect(topic.sources.length).toBeGreaterThan(0);
    for (const source of topic.sources) expect(source.url).toMatch(OFFICIAL);
    expect(topic.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('nenhum texto promete resultado', () => {
    const all = [...RIGHT_TOPICS.flatMap((topic) => topic.text), RIGHTS_DISCLAIMER, RIGHTS_OTHER].join(' ').toLowerCase();
    for (const promise of ['garantid', 'você vai receber', 'com certeza']) expect(all).not.toContain(promise);
  });

  it('aparelho queimado: o mesmo texto das outras páginas, mais a regra de emergência', () => {
    const [first, ...rest] = RIGHT_TOPICS[0]?.text ?? [];
    expect(first).toBe(damagedAppliances([]).answer);
    expect(rest.join(' ')).toContain('situação de emergência');
  });

  it('os prazos conferidos na norma em 27/12/2026', () => {
    expect(textOf('falta-longa')).toMatch(/situação de emergência.*24 horas na área urbana ou de 48 horas/);
    expect(textOf('limite-de-faltas')).toContain('até dois meses');
    expect(textOf('aviso-da-falta')).toMatch(/15 minutos.*uma hora/);
    expect(textOf('desligamento-programado')).toMatch(/72 horas.*5 dias úteis/);
    expect(textOf('corte-por-falta-de-pagamento')).toMatch(/15 dias.*8h às 18h.*90 dias/);
    expect(textOf('religacao-e-corte-indevido')).toMatch(/24 horas.*48 horas.*dia útil.*4 horas/);
    expect(textOf('como-reclamar')).toContain('167');
  });

  it('falta longa: emergência é evento com decreto ou acima do limite da ANEEL, e nem todo temporal é', () => {
    const text = textOf('falta-longa');
    expect(text).toContain('Nem todo temporal');
    expect(text).toMatch(/decreto de emergência ou de calamidade.* ou .*limite/);
    expect(text).not.toContain('emergência, como um temporal forte');
    const topic = RIGHT_TOPICS.find(({ id }) => id === 'falta-longa');
    expect(topic?.sources.map(({ label }) => label).join(' ')).toContain('PRODIST');
  });

  it('corte: quem depende de aparelho vital recebe aviso por escrito, e a baixa renda tem 30 dias', () => {
    const text = textOf('corte-por-falta-de-pagamento');
    expect(text).toMatch(/depende de aparelho elétrico para viver.*cadastrada.*entrega comprovada/);
    expect(text).toMatch(/baixa renda.*30 dias depois do vencimento/);
  });

  it('corte indevido por PIX: só o pagamento pelo código da própria conta', () => {
    expect(textOf('religacao-e-corte-indevido')).toContain('pelo código PIX da conta');
  });

  it('o que não cobrimos leva à página da ANEEL', () => {
    expect(RIGHTS_OTHER).toContain('167');
    expect(RIGHTS_OTHER_SOURCE.url).toMatch(OFFICIAL);
  });
});
