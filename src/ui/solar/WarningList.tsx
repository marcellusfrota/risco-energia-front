import type { Warning } from '../../domain/rules/solar/warnings.ts';
import { TextLink } from '../components/TextLink.tsx';

interface Props {
  readonly warnings: readonly Warning[];
  /** No papel o link não serve para nada: vai só o texto. */
  readonly withLinks: boolean;
}

/** Os avisos que acompanham o resultado, na tela e no papel. */
export function WarningList({ warnings, withLinks }: Props) {
  return (
    <ul className="grid gap-3 border-t border-line pt-5">
      {warnings.map(({ id, text, link }) => (
        <li key={id} className="grid border-l-4 border-sun pl-3 text-note break-inside-avoid">
          <p>{text}</p>
          {withLinks && link && <TextLink href={link.href}>{link.text}</TextLink>}
        </li>
      ))}
    </ul>
  );
}
