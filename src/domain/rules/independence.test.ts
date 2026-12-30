import { describe, expect, it } from 'vitest';
import { enelCePage } from '../../test/fixtures-distributors.ts';
import { meta } from '../../test/fixtures.ts';
import { aboutQuestions } from './about.ts';
import { assistantSummary } from './assistant/staticSummary.ts';
import { distributorQuestions } from './distributor/about.ts';
import { DISTRIBUTOR_NOTICE } from './distributor/opening.ts';
import { ESTIMATE_NOTICE } from './estimates.ts';
import { distributorSummary } from './distributor/staticSummary.ts';
import { INDEPENDENCE } from './independence.ts';
import { OUTAGE_GUIDES } from './outage/guides/index.ts';
import { outageChoiceSummary, outageGuideSummary } from './outage/staticSummary.ts';
import { projectSummary } from './project/staticSummary.ts';
import { rightsSummary } from './rights/staticSummary.ts';

const WHO_MAKES_IT = /projeto independente|sem relação com|não têm relação com/;
const answers = (questions: readonly { readonly answer: string }[]) => questions.map((q) => q.answer);

/** Pedido do usuário em 2026-12-29: quem faz o site mora só em "Sobre o projeto". */
describe('a frase de independência mora num lugar só', () => {
  it.each([
    ['direitos', rightsSummary().paragraphs],
    ['conector', assistantSummary().paragraphs],
    ['falta de luz, escolha', outageChoiceSummary().paragraphs],
    ['falta de luz, guias', OUTAGE_GUIDES.flatMap((guide) => outageGuideSummary(guide).paragraphs)],
    ['perguntas da cidade', answers(aboutQuestions(meta, true, 'p', ['Enel CE']))],
    ['perguntas da distribuidora', answers(distributorQuestions('Enel CE', false))],
    ['aviso da distribuidora', [DISTRIBUTOR_NOTICE]],
    ['página estática da distribuidora', distributorSummary(enelCePage, meta.state).paragraphs],
    ['aviso das estimativas', [ESTIMATE_NOTICE]],
  ])('%s: sem a frase', (_, paragraphs) => {
    expect(paragraphs.filter((paragraph) => WHO_MAKES_IT.test(paragraph))).toEqual([]);
  });

  it('Sobre o projeto: com a frase', () => {
    expect(projectSummary().paragraphs.filter((paragraph) => paragraph.includes(INDEPENDENCE))).toHaveLength(1);
  });

  it('o que cada página precisa dizer sobre os números continua', () => {
    expect(ESTIMATE_NOTICE).toMatch(/São estimativas feitas com dados públicos, não avisos oficiais\./);
    expect(DISTRIBUTOR_NOTICE).toMatch(/Não são os indicadores oficiais de continuidade \(DEC e FEC\)/);
  });
});
