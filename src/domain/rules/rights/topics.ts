import type { RightTopic } from '../../models/right.ts';
import { damagedAppliances } from '../damagedAppliances.ts';
import { complaintSteps, COMPLAINT_SOURCE } from '../outage/texts.ts';
import { DISTRIBUTION_RULES, EMERGENCY_FAQ, EMERGENCY_RULE, mainRule, SUPPLY_QUALITY } from './sources.ts';

/** Dia em que cada regra foi lida no texto da norma. */
const CHECKED_ON = '2026-12-27';

const appliances = damagedAppliances([]);

/** Regras da ANEEL ligadas à falta de luz (D-070), na ordem da página `/direitos`. */
export const RIGHT_TOPICS: readonly RightTopic[] = [
  {
    id: 'aparelho-queimado',
    title: 'Queimou um aparelho',
    text: [
      appliances.answer,
      'Desde outubro de 2025, a distribuidora não pode mais negar o pedido só porque havia situação de emergência decretada, como num temporal.',
    ],
    sources: [...(appliances.sources ?? []), EMERGENCY_RULE],
    checkedOn: CHECKED_ON,
  },
  {
    id: 'falta-longa',
    title: 'Falta de luz longa, em emergência',
    text: [
      'Em situação de emergência, cada falta que passa de 24 horas na área urbana ou de 48 horas fora dela dá direito a desconto na conta. ' +
        'A regra vale para faltas desde 1º de janeiro de 2026, na baixa e na média tensão, o que inclui as casas.',
      'Nem todo temporal é situação de emergência para a ANEEL. Precisa ser um evento que a distribuidora não causou nem tinha como atender na hora, ' +
        'com decreto de emergência ou de calamidade pública, ou tão grande que a soma das horas sem luz de todos os clientes passe de um limite da ANEEL.',
      'O desconto é calculado pela distribuidora e entra na conta em até dois meses depois do mês da falta. Não precisa pedir.',
      'Fora de situação de emergência, vale o limite de faltas de cada ligação.',
    ],
    sources: [EMERGENCY_RULE, EMERGENCY_FAQ, DISTRIBUTION_RULES],
    checkedOn: CHECKED_ON,
  },
  {
    id: 'limite-de-faltas',
    title: 'Limite de horas e de vezes sem luz',
    text: [
      'A ANEEL define, para cada ligação, um limite de horas e de vezes sem energia. Se a distribuidora passar do limite, ' +
        'o desconto entra sozinho na conta, em até dois meses depois do período apurado. Não precisa pedir.',
    ],
    sources: [mainRule('art. 433'), SUPPLY_QUALITY],
    checkedOn: CHECKED_ON,
  },
  {
    id: 'aviso-da-falta',
    title: 'Aviso durante a falta de luz',
    text: [
      'A distribuidora precisa avisar quem ficou sem luz por SMS e por aplicativo de mensagens, com a causa provável, a área e a previsão de volta. ' +
        'O prazo é de 15 minutos depois de descobrir a causa e, em qualquer caso, de até uma hora depois de reconhecer a falta.',
      'Ela também precisa publicar na internet um mapa com o número de clientes sem luz, por bairro, atualizado a cada 30 minutos.',
      'Para receber o aviso, mantenha o seu telefone atualizado no cadastro da distribuidora.',
    ],
    sources: [EMERGENCY_RULE, EMERGENCY_FAQ],
    checkedOn: CHECKED_ON,
  },
  {
    id: 'desligamento-programado',
    title: 'Desligamento programado',
    text: [
      'Para manutenção, a distribuidora avisa com 72 horas de antecedência, no site e em outros meios.',
      'Se alguém na casa depende de aparelho elétrico para viver, cadastre a ligação na distribuidora: o aviso passa a ser por escrito, com 5 dias úteis. ' +
        'Comércio e indústria em baixa tensão também podem se cadastrar, para receber o aviso com 3 dias úteis.',
    ],
    sources: [mainRule('art. 436')],
    checkedOn: CHECKED_ON,
  },
  {
    id: 'corte-por-falta-de-pagamento',
    title: 'Corte por falta de pagamento',
    text: [
      'O corte precisa de aviso com pelo menos 15 dias de antecedência, por carta com entrega comprovada ou em destaque na própria conta de luz.',
      'Se alguém na casa depende de aparelho elétrico para viver e a ligação está cadastrada na distribuidora, o destaque na conta não basta: ' +
        'o aviso precisa ser por escrito, com entrega comprovada. Na tarifa social (baixa renda), o corte só pode acontecer pelo menos 30 dias depois do vencimento da conta.',
      'Ele só pode acontecer das 8h às 18h, de segunda a quinta-feira, e nunca em feriado nem na véspera. ' +
        'Se você mostrar o comprovante de pagamento, a equipe não pode cortar.',
      'Passados 90 dias da data da conta vencida, a distribuidora não pode mais cortar por causa dela, salvo se algo a impediu antes, como uma decisão da Justiça. Isso vale para o corte, não para a dívida.',
    ],
    sources: [mainRule('arts. 356 a 360')],
    checkedOn: CHECKED_ON,
  },
  {
    id: 'religacao-e-corte-indevido',
    title: 'Religação e corte indevido',
    text: [
      'Depois do pagamento, a energia volta em até 24 horas na área urbana e 48 horas na rural. ' +
        'O prazo conta a partir do aviso de pagamento, feito em dia útil, das 8h às 18h. Fora desse horário, conta das 8h do dia útil seguinte.',
      'O corte é indevido se a conta foi paga até a data-limite do aviso, se foi paga pelo código PIX da conta antes do corte ou se a distribuidora não seguiu as regras. ' +
        'Nesse caso, a energia volta em até 4 horas, em qualquer dia e horário, e a distribuidora dá um crédito na conta.',
    ],
    sources: [mainRule('arts. 361, 362 e 441')],
    checkedOn: CHECKED_ON,
  },
  {
    id: 'como-reclamar',
    title: 'Como reclamar',
    text: ['Primeiro, reclame nos canais da distribuidora.', ...complaintSteps(null)],
    sources: [COMPLAINT_SOURCE],
    checkedOn: CHECKED_ON,
  },
];
