import type { ChannelKind, OutageGuide } from '../../models/outageGuide.ts';
import type { Source } from '../about.ts';

export const OUTAGE_TITLE = 'Estou sem luz';
/** Título da aba e da página estática de escolha. */
export const OUTAGE_PAGE_TITLE = 'Estou sem luz: como avisar a distribuidora';
export const OUTAGE_LEAD =
  'Descubra qual é a sua distribuidora e avise pelos canais oficiais dela. Por enquanto, só no Ceará e em São Paulo.';
export const OUTAGE_SEARCH = 'Qual é a sua cidade?';
export const OUTAGE_SEARCH_OFF = 'A busca por cidade não está disponível agora. Escolha a distribuidora na lista.';
export const OUTAGE_SEARCH_OFFLINE = 'Sem internet, a busca por cidade não funciona. Escolha a distribuidora na lista.';
export const BILL_HINT = 'Não sabe qual é a sua distribuidora? O nome está na conta de luz.';
export const HAVE_BILL = 'Deixe a conta de luz por perto: ela traz o número que identifica a sua ligação.';

/** Convite para instalar o site (D-071): só nas páginas de falta de luz. */
export const INSTALL_INVITE = {
  text: 'Guarde o Luzômetro neste aparelho para abrir esta página sem internet.',
  button: 'Instalar',
} as const;

export const CHANNEL_LABELS: Readonly<Record<ChannelKind, string>> = {
  whatsapp: 'WhatsApp',
  phone: 'Telefone',
  site: 'Site',
  sms: 'SMS',
  accessible: 'Telefone para pessoas surdas',
};

/** Orientação das próprias distribuidoras para fio partido ou caído (páginas lidas em 2026-12-27). */
export const SAFETY: { readonly title: string; readonly text: string; readonly sources: readonly Source[] } = {
  title: 'Fio partido ou caído?',
  text: 'Não chegue perto nem toque, nem com madeira ou plástico. Avise os bombeiros (193) e a distribuidora, por telefone.',
  sources: [
    { label: 'Neoenergia Elektro, cabos partidos', url: 'https://www.neoenergia.com/web/sp/w/durante-tempestades-aten%C3%A7%C3%A3o-com-cabos-partidos' },
    {
      label: 'Enel São Paulo, fios elétricos',
      url: 'https://www.enel.com.br/pt-saopaulo/midia/news/d2025-3/Por-que-os-passaros-nao-tomam-choque-em-fios-eletricos.html',
    },
  ],
};

/** De onde vem a ordem distribuidora, ouvidoria, ANEEL (página lida em 2026-12-27). */
export const COMPLAINT_SOURCE: Source = {
  label: 'Governo federal, reclamação à ANEEL',
  url: 'https://www.gov.br/pt-br/servicos/registrar-reclamacao-sobre-demanda-junto-a-distribuidora-de-energia-eletrica-ANEEL',
};

export function guideTitle(name: string): string {
  return `Sem luz na área da ${name}`;
}

/** Título da aba e da página estática de um guia. */
export function guidePageTitle(name: string): string {
  return `${guideTitle(name)}: como avisar`;
}

/** Caminho no aplicativo; nulo quando a distribuidora não o descreve. */
export function appLine(guide: OutageGuide): string | null {
  return guide.app === undefined ? null : `No aplicativo da ${guide.name}, ${guide.app}`;
}

/** O que ainda funciona sem internet. Toda distribuidora tem telefone, WhatsApp e site; SMS, só algumas. */
export function offlineNote(guide: OutageGuide): string {
  const hasSms = guide.channels.some((channel) => channel.kind === 'sms');
  const signal = hasSms ? 'A ligação e o SMS usam' : 'A ligação usa';
  return `Você está sem internet. ${signal} só o sinal do celular. O WhatsApp e o site só abrem com internet.`;
}

/** O que fazer depois de avisar: protocolo, ouvidoria e ANEEL. Sem guia, vale para qualquer distribuidora. */
export function complaintSteps(guide: OutageGuide | null): string[] {
  const ombudsman = guide?.ombudsman ?? null;
  // Espaço que não quebra: o número fica inteiro na mesma linha.
  const contact = ombudsman === null ? '' : `: ${ombudsman.phone.replaceAll(' ', '\u00a0')}, ${ombudsman.hours}`;
  return [
    'Guarde o número do protocolo: a ouvidoria pede esse número.',
    `Se não resolver, fale com a ouvidoria da ${guide?.name ?? 'distribuidora'}${contact}.`,
    'Se ainda assim não resolver, reclame na ANEEL: telefone 167, de segunda a sábado, das 8h às 20h.',
  ];
}

const independence = (whom: string) =>
  `O Luzômetro é um projeto independente, sem relação com ${whom}. Não registramos a falta de luz, não sabemos ` +
  'quando ela volta e não pedimos seus dados.';

export const OUTAGE_NOTICE = independence('as distribuidoras');

export function guideNotice(name: string): string {
  return independence(`a ${name}`);
}
