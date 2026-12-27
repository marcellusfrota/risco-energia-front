import type { ChannelKind, OutageChannel } from '../../../models/outageGuide.ts';

const digits = (text: string) => text.replace(/\D/g, '');

/** O endereço sai do número escrito: os dois nunca discordam. */
function numbered(kind: ChannelKind, value: string, href: string, note?: string): OutageChannel {
  return { kind, value, href, ...(note === undefined ? {} : { note }) };
}

export const whatsapp = (value: string, note?: string) => numbered('whatsapp', value, `https://wa.me/55${digits(value)}`, note);
export const phone = (value: string, note?: string) => numbered('phone', value, `tel:${digits(value)}`, note);
export const accessible = (value: string, note?: string) => numbered('accessible', value, `tel:${digits(value)}`, note);
export const sms = (value: string, note: string) => numbered('sms', value, `sms:${digits(value)}`, note);
export const site = (value: string, href: string, note?: string) => numbered('site', value, href, note);

export const ALL_DAY = '24 horas';
export const BUSINESS_HOURS = 'de segunda a sexta, das 8h às 18h';
export const BUSINESS_HOURS_NO_HOLIDAYS = `${BUSINESS_HOURS}, menos feriados`;
