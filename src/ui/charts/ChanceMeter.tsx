const toPercent = (x: number) => `${Math.max(0, Math.min(1, x)) * 100}%`;

/**
 * Barra da chance; a marca escura é o estado (só no município). Decorativa: o número e a
 * comparação estão em texto logo acima e abaixo.
 */
export function ChanceMeter({ value, stateValue }: { value: number | null; stateValue: number | null }) {
  return (
    <div aria-hidden="true" className="relative mt-3 mb-1 h-[0.9rem] justify-self-stretch rounded-full bg-track">
      <span
        className="block h-full rounded-full bg-data forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none"
        style={{ inlineSize: toPercent(value ?? 0) }}
      />
      {stateValue !== null && (
        <span
          className="absolute -inset-y-[0.45rem] w-[3px] -translate-x-1/2 rounded-[2px] bg-ink"
          style={{ insetInlineStart: toPercent(stateValue) }}
        />
      )}
    </div>
  );
}
