import type { OutageGuide } from '../../domain/models/outageGuide.ts';
import { outageHash } from '../../domain/rules/outage/links.ts';

interface Props {
  readonly guides: readonly OutageGuide[];
  /** `id` do texto que dá nome à lista. */
  readonly labelledBy: string;
}

/** Distribuidoras para escolher, uma por linha. */
export function GuideLinks({ guides, labelledBy }: Props) {
  return (
    <ul aria-labelledby={labelledBy} className="grid">
      {guides.map((guide) => (
        <li key={guide.code} className="border-b border-line">
          <a href={outageHash(guide.code)} className="flex min-h-12 items-center py-2 font-bold">
            {guide.name}
          </a>
        </li>
      ))}
    </ul>
  );
}
