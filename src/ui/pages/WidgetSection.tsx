import {
  WIDGET_COPY, WIDGET_HELP, WIDGET_LEAD, WIDGET_LIMITS, WIDGET_PERMISSION, WIDGET_REQUEST, WIDGET_TITLE,
} from '../../domain/rules/assistant/widget.ts';
import { CopyField } from '../components/CopyField.tsx';
import { Note, Paragraph } from '../components/text.tsx';

interface Props {
  readonly headingClass: string;
}

/** Como pedir ao Claude um widget com a chance da cidade: o pedido para copiar e a ajuda de cada celular. */
export function WidgetSection({ headingClass }: Props) {
  return (
    <section aria-labelledby="titulo-widget" className="grid gap-3">
      <h2 id="titulo-widget" className={headingClass}>{WIDGET_TITLE}</h2>
      <Paragraph>{WIDGET_LEAD}</Paragraph>
      <CopyField value={WIDGET_REQUEST} texts={WIDGET_COPY} />
      <Paragraph>{WIDGET_PERMISSION}</Paragraph>
      <ul className="grid justify-items-start">
        {WIDGET_HELP.map(({ label, url }) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noopener" className="inline-block py-[0.55rem] font-bold">
              {label}
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </li>
        ))}
      </ul>
      <Note>{WIDGET_LIMITS}</Note>
    </section>
  );
}
