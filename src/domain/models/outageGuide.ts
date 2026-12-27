import type { Source } from '../rules/about.ts';

/** `accessible`: telefone para pessoas surdas ou com deficiência na fala. */
export type ChannelKind = 'whatsapp' | 'phone' | 'site' | 'sms' | 'accessible';

/** Um canal oficial da distribuidora para avisar a falta de luz. */
export interface OutageChannel {
  readonly kind: ChannelKind;
  /** O número ou o nome do site, como aparece escrito. */
  readonly value: string;
  readonly href: string;
  /** O que o canal pede ou o que escolher nele. */
  readonly note?: string;
}

/** Guia de uma distribuidora: só canais vistos em página dela, com a fonte e a data da conferência (D-069). */
export interface OutageGuide {
  /** Código da API (`enel_ce`). */
  readonly code: string;
  readonly name: string;
  /** Sigla do estado em minúsculas. */
  readonly state: string;
  readonly channels: readonly OutageChannel[];
  /** Caminho no aplicativo, quando a distribuidora o descreve; completa a frase "No aplicativo da Enel CE, …". */
  readonly app?: string;
  /** Telefone e horário da ouvidoria; nulo sem número conferido. */
  readonly ombudsman: { readonly phone: string; readonly hours: string } | null;
  readonly sources: readonly Source[];
  /** Dia da última conferência (ISO). */
  readonly checkedOn: string;
}
