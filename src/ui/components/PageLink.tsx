import { BUTTON_TEXT_LIMIT, OUTLINE_BUTTON } from './buttonStyles.ts';
import { Icon } from './Icon.tsx';
import type { IconName } from './iconShapes.tsx';
import { pageIcon } from './pageIcon.ts';
import { TextLink } from './TextLink.tsx';

interface Props {
  readonly href: string;
  /** No botão que troca o que esta página mostra, o ícone de troca; sem isto, o ícone da página aonde ele leva. */
  readonly icon?: IconName;
  /** `id` de um texto lido junto com o botão. */
  readonly describedBy?: string;
  readonly children: string;
}

/** Para quem escreve a página: o texto comprido aparece como erro nos testes e no desenvolvimento, nunca no site publicado. */
function checkLength(text: string) {
  if (import.meta.env.DEV && text.length > BUTTON_TEXT_LIMIT) {
    throw new Error(`Texto de botão com mais de ${BUTTON_TEXT_LIMIT} letras: "${text}"`);
  }
}

/** O caminho para outra página: botão com ícone quando ela pede algo da pessoa, link simples quando é só texto. */
export function PageLink({ href, icon, describedBy, children }: Props) {
  const ofPage = pageIcon(href);
  if (ofPage === null) return <TextLink href={href}>{children}</TextLink>;
  checkLength(children);
  return (
    <a href={href} aria-describedby={describedBy} className={`${OUTLINE_BUTTON} justify-self-start`}>
      <Icon name={icon ?? ofPage} className="size-5" />
      {children}
    </a>
  );
}
