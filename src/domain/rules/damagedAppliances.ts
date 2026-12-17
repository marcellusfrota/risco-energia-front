import type { Question } from './about.ts';

const either = new Intl.ListFormat('pt-BR', { type: 'disjunction' });

/** A quem pedir: a distribuidora pelo nome, se for uma; se forem duas, a que atende o endereço, com os dois nomes. */
function whom(distributors: readonly string[]): string {
  const [only] = distributors;
  if (distributors.length === 1 && only !== undefined) return `à ${only}`;
  if (distributors.length === 2) return `à distribuidora que atende o seu endereço (${either.format(distributors)})`;
  return 'à distribuidora que atende o seu endereço';
}

/**
 * Pergunta sobre aparelhos queimados (2026-12-13). Prazos da Resolução Normativa ANEEL nº 1.000/2021
 * (arts. 599 a 620, conferidos no texto compilado em 2026-12-13) e canal de reclamação da ANEEL (167).
 * `distributors`: os nomes de quem atende o lugar (a cidade, ou todas as do estado).
 */
export function damagedAppliances(distributors: readonly string[]): Question {
  return {
    question: 'O que fazer quando queimar aparelhos eletrônicos?',
    answer:
      `Anote a data e a hora prováveis do problema e peça o ressarcimento ${whom(distributors)}, ` +
      'pelo telefone, pelas agências ou pela internet. ' +
      'Pelas regras da ANEEL, ela responde pelo dano elétrico mesmo sem ter culpa, e você tem até 5 anos para pedir; ' +
      'em pedidos feitos em até 90 dias, ela não pode exigir a nota fiscal de compra. ' +
      'A distribuidora tem até 10 dias para vistoriar o aparelho (1 dia útil se ele guarda alimentos ou remédios, como a geladeira) ' +
      'e até 15 dias para responder (30 dias se o pedido passar de 90 dias). Se aprovar, conserta, troca ou paga em até 20 dias. ' +
      'Você pode consertar antes, mas guarde dois orçamentos, o laudo do técnico, a nota do conserto e as peças trocadas. ' +
      'Se o pedido for negado, reclame na ouvidoria da distribuidora e, se não resolver, na ANEEL, pelo telefone 167. ' +
      'Essas regras valem para quem é atendido em baixa tensão (grupo B), como casas e pequenos comércios; ' +
      'o Código de Defesa do Consumidor também obriga quem presta o serviço a reparar os danos que ele causar.',
    sources: [
      {
        label: 'ANEEL, Resolução Normativa nº 1.000/2021, arts. 599 a 620',
        url: 'https://www2.aneel.gov.br/cedoc/ren20211000.html',
      },
      {
        label: 'Código de Defesa do Consumidor (Lei nº 8.078/1990), arts. 14 e 22',
        url: 'https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm',
      },
    ],
  };
}
