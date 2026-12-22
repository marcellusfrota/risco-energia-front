/** Dia em ISO (`AAAA-MM-DD`) como dd/mm/aaaa. Só corta o texto, sem `Date`, para não depender do fuso. */
export function formatDate(iso: string): string {
  const [year = '', month = '', day = ''] = iso.slice(0, 10).split('-');
  return `${day}/${month}/${year}`;
}
