import { noticeLinks } from '../../domain/rules/outage/links.ts';
import { WARN_AGAIN } from '../../domain/rules/restoration/texts.ts';

const BUTTON =
  'inline-flex min-h-12 items-center rounded-[0.7rem] bg-data px-5 py-1 text-rot font-bold text-white no-underline ' +
  'hover:bg-data-dark hover:text-white';

/** Depois de 8 horas, os canais da distribuidora valem mais do que uma chance. */
export function LongOutage({ codes }: { codes: readonly string[] }) {
  return (
    <>
      <div className="flex flex-wrap gap-3">
        {noticeLinks(codes).map((link) => (
          <a key={link.href} href={link.href} className={BUTTON}>
            {link.text}
          </a>
        ))}
      </div>
      <p className="text-rot">{WARN_AGAIN}</p>
    </>
  );
}
