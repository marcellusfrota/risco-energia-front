import type { CauseCategory } from '../../domain/rules/causes.ts';
import type { IconName } from './iconShapes.tsx';

const ICONS: Readonly<Record<CauseCategory, IconName>> = {
  nature: 'natureza',
  network: 'chave',
  'third-party': 'carro',
  other: 'outras',
};

export function causeIconName(category: CauseCategory): IconName {
  return ICONS[category];
}
