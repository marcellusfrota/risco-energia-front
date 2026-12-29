import { formatNumber } from '../../format/numbers.ts';
import type { Source } from '../about.ts';
import { CHARGE_FACTOR } from '../solar/creditRules.ts';
import { MINIMUM_KWH } from '../solar/settings.ts';
import {
  CHARGE_FACTOR_SOURCE, LAW_15269, law14300, RULE_1000, rule1059, rule1176, SANTA_MARIA, TARIFFS,
} from './sources.ts';

export type SunTaxSectionId =
  | 'cobrado' | 'percentuais' | 'encargo' | 'distribuidoras' | 'quem-ja-tinha' | 'conta-minima' | 'pagar-menos';

export interface SunTaxSection {
  readonly id: SunTaxSectionId;
  readonly title: string;
  readonly text: readonly string[];
  /** Itens depois do texto. */
  readonly list?: readonly string[];
  readonly sources: readonly Source[];
}

const FACTOR_2027 = `${formatNumber((CHARGE_FACTOR[2027] ?? 0) * 100, 1)}%`;

/** O artigo, na ordem da página. Cada parte leva a norma de onde saiu. */
export const SUN_TAX_SECTIONS: readonly SunTaxSection[] = [
  {
    id: 'cobrado',
    title: 'O que é cobrado e o que não é',
    text: [],
    list: [
      'A energia que você usa na hora, com o sol batendo no painel, não passa pela rede e não é cobrada.',
      'O que sobra vai para a rede e vira crédito. Quando você usa esse crédito, à noite por exemplo, paga uma parte do custo da rede.',
      'Quem vive sem ligação com a rede da rua não paga nada disso.',
    ],
    sources: [law14300('arts. 26 e 27'), rule1059('art. 655-I')],
  },
  {
    id: 'percentuais',
    title: 'Quanto da rede é cobrado, por ano',
    text: [
      'A lei manda cobrar uma parte do custo da rede da distribuidora, o chamado Fio B. Essa parte cresce a cada ano:',
      'A regra de 2029 em diante depende de um estudo da ANEEL que ainda não saiu. ' +
        'Quem pediu a ligação entre 8 de janeiro e 7 de julho de 2023 só entra nessa regra em 2031.',
    ],
    sources: [law14300('arts. 17 e 27')],
  },
  {
    id: 'encargo',
    title: 'O encargo novo de 2027',
    text: [
      'A partir de janeiro de 2027, além do Fio B, entra o Encargo Complementar de Recursos, o ECR. ' +
        'Uma lei de novembro de 2025 criou esse encargo. Ele corta parte do desconto que ainda sobrava para quem tem painel.',
      `Para 2027, a ANEEL fixou o corte em ${FACTOR_2027}. O percentual pode mudar.`,
      'Até junho de 2027, ele pode aparecer na conta de luz só como um desconto menor, com uma mensagem. ' +
        'Depois disso, a conta precisa mostrar o desconto, o percentual e o valor do encargo.',
    ],
    sources: [LAW_15269, rule1176('arts. 3º, 4º, 9º e 12'), CHARGE_FACTOR_SOURCE],
  },
  {
    id: 'distribuidoras',
    title: 'Quanto isso pesa na sua distribuidora',
    text: ['Quanto custam 100 kWh que vão para a rede e voltam para você, sem impostos, para quem está na regra de hoje:'],
    sources: TARIFFS,
  },
  {
    id: 'quem-ja-tinha',
    title: 'Quem já tinha painel',
    text: [
      'Quem pediu a ligação à distribuidora até 7 de janeiro de 2023, e começou a gerar no prazo, fica na regra antiga até ' +
        '31 de dezembro de 2045: não paga o Fio B sobre a energia que volta.',
      'Esse direito acaba se o contrato com a distribuidora for encerrado, se houver irregularidade no medidor ou se o sistema ' +
        'for aumentado sem avisar a distribuidora. Trocar o titular da conta não tira o direito.',
      'Quem aumenta o sistema com o aviso certo mantém a regra antiga na parte que já existia. A parte nova entra na regra nova.',
      'Nas distribuidoras com mercado abaixo de 700 GWh por ano, o ECR alcança também quem está na regra antiga. ' +
        'É o caso da Santa Maria, no Espírito Santo.',
    ],
    sources: [law14300('art. 26'), rule1059('arts. 655-O e 655-R'), rule1176('art. 12'), SANTA_MARIA],
  },
  {
    id: 'conta-minima',
    title: 'Existe conta mínima?',
    text: [
      `Sim. Mesmo gerando tudo o que usa, quem está ligado à rede paga pelo menos o valor de ${MINIMUM_KWH.single} kWh ` +
        `(ligação monofásica), ${MINIMUM_KWH.two} kWh (bifásica com três fios) ou ${MINIMUM_KWH.three} kWh (trifásica). ` +
        'A partir de janeiro de 2027, o ECR se soma a esse mínimo.',
    ],
    sources: [RULE_1000, rule1059('art. 655-I'), rule1176('art. 12')],
  },
  {
    id: 'pagar-menos',
    title: 'Como pagar menos',
    text: [
      'Use os aparelhos que mais gastam enquanto há sol: o que é usado na hora não passa pela rede. ' +
        'A energia guardada em bateria dentro de casa também não.',
    ],
    sources: [],
  },
];
