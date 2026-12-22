import { monthName } from './months.ts';

/** Dia em ISO (`AAAA-MM-DD`) como dd/mm/aaaa. Só corta o texto, sem `Date`, para não depender do fuso. */
export function formatDate(iso: string): string {
  const [year = '', month = '', day = ''] = iso.slice(0, 10).split('-');
  return `${day}/${month}/${year}`;
}

/** Mês em ISO (`AAAA-MM-DD`, dia 1) por extenso: "junho de 2022". */
export function monthYearLabel(iso: string): string {
  return `${monthName(Number(iso.slice(5, 7)))} de ${iso.slice(0, 4)}`;
}
