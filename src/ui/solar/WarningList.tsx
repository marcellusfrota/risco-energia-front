import type { Warning } from '../../domain/rules/solar/warnings.ts';

/** Os avisos que acompanham o resultado, na tela e no papel. */
export function WarningList({ warnings }: { warnings: readonly Warning[] }) {
  return (
    <ul className="grid gap-3 border-t border-line pt-5">
      {warnings.map(({ id, text }) => (
        <li key={id} className="border-l-4 border-sun pl-3 text-note break-inside-avoid">{text}</li>
      ))}
    </ul>
  );
}
