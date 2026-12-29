import type { ReactNode } from 'react';
import { Icon } from '../components/Icon.tsx';
import type { IconName } from '../components/iconShapes.tsx';
import { Note } from '../components/text.tsx';
import { SUBHEADING } from './styles.ts';

interface Props {
  readonly icon: IconName;
  readonly title: string;
  /** O que é, para quem nunca comprou um. */
  readonly text: string;
  readonly children: ReactNode;
}

/** Uma parte do passo dos equipamentos: o que é e o que dá para mudar. */
export function EquipmentGroup({ icon, title, text, children }: Props) {
  return (
    <div className="grid gap-4 border-t border-line pt-5">
      <div className="grid gap-1">
        <h3 className={`${SUBHEADING} flex items-center gap-2`}>
          <Icon name={icon} className="size-8 text-data" />
          {title}
        </h3>
        <Note>{text}</Note>
      </div>
      {children}
    </div>
  );
}
