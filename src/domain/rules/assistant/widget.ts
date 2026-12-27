import type { Source } from '../about.ts';

/**
 * Widget da tela inicial, feito pelo Claude a partir do conector. Planos, versões e autorização
 * conferidos na ajuda oficial em 2026-12-27 (os dois endereços de `WIDGET_HELP`).
 */
export const WIDGET_TITLE = 'Crie um widget no celular';

export const WIDGET_LEAD =
  'Com o conector ligado, o Claude pode pôr a chance de faltar luz na tela inicial do seu celular. Copie o pedido e cole numa conversa:';

/** O pedido diz que é estimativa e de que dia ela é: na tela inicial, o número sozinho parece um aviso. */
export const WIDGET_REQUEST =
  'Crie um widget para a tela inicial do meu celular com a chance de faltar luz na próxima semana e no próximo mês, ' +
  'usando o conector Luzômetro. Deixe a cidade configurável e mostre as datas de cada período. ' +
  'Escreva que é uma estimativa e o dia em que ela foi feita. Atualize uma vez por dia.';

export const WIDGET_COPY = {
  button: 'Copiar o pedido',
  done: 'Pedido copiado. Agora é só colar no Claude.',
  failed: 'Não deu para copiar. Selecione o pedido e copie à mão.',
} as const;

export const WIDGET_PERMISSION =
  'Se o widget ficar esperando, abra o Claude e autorize o uso do conector. O jeito de pôr na tela inicial muda de um celular para o outro:';

export const WIDGET_HELP: readonly Source[] = [
  { label: 'Ajuda do Claude para Android', url: 'https://support.claude.com/pt/articles/18999073' },
  { label: 'Ajuda do Claude para iPhone', url: 'https://support.claude.com/pt/articles/18999074' },
];

export const WIDGET_LIMITS =
  'Por enquanto, os widgets estão em teste e só nos planos pagos do Claude, com Android 12 ou iOS 26.4, ou mais novos. ' +
  'A chance é uma estimativa, não um aviso oficial.';
