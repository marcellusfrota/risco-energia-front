interface Props {
  readonly href: string;
  readonly children: string;
}

/** Link sozinho na linha, com altura para o toque; o comprido (um e-mail) quebra em vez de alargar a página. O endereço de fora abre em outra aba, e o link avisa. */
export function TextLink({ href, children }: Props) {
  const outside = href.startsWith('https://');
  return (
    <a
      href={href}
      {...(outside && { target: '_blank', rel: 'noopener' })}
      className="inline-block justify-self-start py-[0.55rem] font-bold wrap-anywhere"
    >
      {children}
      {outside && <span className="sr-only"> (abre em nova aba)</span>}
    </a>
  );
}
