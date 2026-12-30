import { BUTTON_TEXT_LIMIT, COLUMN_BUTTON, OUTLINE_BUTTON } from './buttonStyles.ts';
import { SOLID_BUTTON } from './formStyles.ts';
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
  /** Botão cheio, para a ação principal de um cartão. */
  readonly solid?: boolean;
  /** Botão que enche a coluna de uma tabela. */
  readonly column?: boolean;
  /** De quem é a página, quando só o lugar do botão mostra: o leitor de tela ouve depois do texto. */
  readonly about?: string;
  readonly children: string;
}

const SOLID_LINK = `${SOLID_BUTTON} inline-flex min-w-0 items-center gap-2 py-1 wrap-anywhere no-underline hover:text-white`;

/** Para quem escreve a página: o texto comprido aparece como erro nos testes e no desenvolvimento, nunca no site publicado. */
function checkLength(text: string) {
  if (import.meta.env.DEV && text.length > BUTTON_TEXT_LIMIT) {
    throw new Error(`Texto de botão com mais de ${BUTTON_TEXT_LIMIT} letras: "${text}"`);
  }
}

/** O caminho para outra página: botão com ícone quando ela pede algo da pessoa, link simples quando é só texto. */
export function PageLink({ href, icon, describedBy, solid = false, column = false, about, children }: Props) {
  const ofPage = pageIcon(href);
  if (ofPage === null) return <TextLink href={href}>{children}</TextLink>;
  checkLength(children);
  const outline = column ? COLUMN_BUTTON : OUTLINE_BUTTON;
  return (
    <a href={href} aria-describedby={describedBy} className={`${solid ? SOLID_LINK : outline} justify-self-start`}>
      <Icon name={icon ?? ofPage} className="size-5" />
      {about === undefined ? children : <span>{children}<span className="sr-only">: {about}</span></span>}
    </a>
  );
}
