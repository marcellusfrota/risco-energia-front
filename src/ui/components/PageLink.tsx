import { OUTLINE_BUTTON } from './buttonStyles.ts';
import { Icon } from './Icon.tsx';
import { pageIcon } from './pageIcon.ts';
import { TextLink } from './TextLink.tsx';

interface Props {
  readonly href: string;
  /** `id` de um texto lido junto com o botão. */
  readonly describedBy?: string;
  readonly children: string;
}

/** O caminho para outra página: botão com ícone quando ela pede algo da pessoa, link simples quando é só texto. */
export function PageLink({ href, describedBy, children }: Props) {
  const icon = pageIcon(href);
  if (icon === null) return <TextLink href={href}>{children}</TextLink>;
  return (
    <a href={href} aria-describedby={describedBy} className={`${OUTLINE_BUTTON} justify-self-start`}>
      <Icon name={icon} className="size-[1.2em]" />
      {children}
    </a>
  );
}
