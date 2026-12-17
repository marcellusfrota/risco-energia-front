/** Período da ficha com os meses que ficaram de fora: "janeiro a outubro de 2026, sem setembro de 2026". */
export function periodLabel(sheet: { readonly label: string; readonly excludedLabel: string | null }): string {
  return sheet.excludedLabel === null ? sheet.label : `${sheet.label}, sem ${sheet.excludedLabel}`;
}
