/** Amostras das faixas, na mesma ordem das cores do mapa. Classes inteiras, para o Tailwind achá-las. */
const SWATCHES = ['bg-map-1', 'bg-map-2', 'bg-map-3', 'bg-map-4', 'bg-map-5'] as const;

const HATCH =
  'bg-[repeating-linear-gradient(45deg,var(--color-map-none)_0_3px,var(--color-paper)_3px_6px)] outline outline-1 outline-line';

/** Legenda do mapa: uma amostra e o intervalo de horas por faixa, e a hachura das cidades sem ficha. */
export function MapLegend({ labels, missing }: { labels: readonly string[]; missing: number }) {
  return (
    <ul aria-label="Legenda do mapa" className="flex flex-wrap gap-x-5 gap-y-2 text-note">
      {labels.map((label, i) => (
        <li key={label} className="flex items-center gap-2">
          <span aria-hidden="true" className={`h-3.5 w-5 rounded-[3px] ${SWATCHES[i] ?? ''}`} />
          {label}
        </li>
      ))}
      {missing > 0 && (
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className={`h-3.5 w-5 rounded-[3px] ${HATCH}`} />
          sem ficha própria ({missing})
        </li>
      )}
    </ul>
  );
}
