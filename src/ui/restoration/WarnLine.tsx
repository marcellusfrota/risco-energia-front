import { noticeLinks } from '../../domain/rules/outage/links.ts';
import { NOT_WARNED } from '../../domain/rules/restoration/texts.ts';

/** "Ainda não avisou? Avisar a Enel CE": desde o começo, para ninguém esperar sem ter avisado. */
export function WarnLine({ codes }: { codes: readonly string[] }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-3 text-rot">
      {NOT_WARNED}
      {noticeLinks(codes).map((link) => (
        <a key={link.href} href={link.href} className="inline-block py-[0.55rem] font-bold">
          {link.text}
        </a>
      ))}
    </p>
  );
}
