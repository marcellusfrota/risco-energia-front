import { guideBySlug } from '../../domain/rules/outage/guides/index.ts';
import { OutageChoice } from './OutageChoice.tsx';
import { OutageGuideView } from './OutageGuideView.tsx';

interface Props {
  /** Distribuidora do endereço; nula na página de escolha. */
  readonly slug: string | null;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Endereços `#sem-luz` e `#sem-luz=<slug>`; distribuidora sem guia cai na escolha. */
export function OutagePage({ slug, moveFocus, navigationId }: Props) {
  const guide = slug === null ? null : guideBySlug(slug);
  if (guide === null) return <OutageChoice key={navigationId} moveFocus={moveFocus} navigationId={navigationId} />;
  return <OutageGuideView key={guide.code} guide={guide} moveFocus={moveFocus} navigationId={navigationId} />;
}
