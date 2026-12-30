import { COMPANIES_HASH } from '../addresses.ts';
import { COMPANIES } from '../audience/audiences.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { BUSINESS_LEAD, BUSINESS_PRIVACY, BUSINESS_TITLE } from './texts.ts';

/** Página estática de "Prepare seu negócio": o que a conta faz e como, para quem lê sem abrir a ferramenta. */
export function businessSummary(): StaticSummary {
  return {
    title: `${BUSINESS_TITLE} · Luzômetro`,
    description:
      'Informe a cidade, as vendas e o horário e veja quantas horas de gerador ou bateria bastam e quanto você vende no tempo sem luz.',
    heading: BUSINESS_TITLE,
    paragraphs: [
      BUSINESS_LEAD,
      'Você informa a cidade, as vendas do mês e o horário em que abre. Se já sabe quanto vale uma hora aberta, usa esse valor. ' +
        'Dá para incluir o que cada queda custa, como a mercadoria perdida.',
      'A reserva é o tempo que cobre 9 de cada 10 quedas da cidade. O tempo sem luz com o negócio aberto usa as horas da cidade e ' +
        'o horário em que costuma faltar luz no estado.',
      'É uma estimativa feita com as quedas que já aconteceram: vale para a cidade como um todo, não para um endereço. Não indicamos ' +
        'marca nem loja.',
      BUSINESS_PRIVACY,
    ],
    link: { href: `/${COMPANIES_HASH.slice(1)}`, text: COMPANIES.name },
  };
}
