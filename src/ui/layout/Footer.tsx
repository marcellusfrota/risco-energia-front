import { useShowcase } from '../../application/queries/queries.ts';
import { INSTAGRAM_URL, STUDIO_URL } from '../../domain/rules/project/links.ts';
import { Icon } from '../components/Icon.tsx';
import { footerColumns, type FooterLink } from './footerLinks.ts';

/** Cor e foco dos links sobre o fundo escuro: o verde do resto do site não teria contraste aqui. */
const ON_INK = 'text-paper hover:text-paper focus-visible:outline-sun';

function FooterItem({ href, text, newTab }: FooterLink) {
  return (
    <a
      href={href}
      {...(newTab !== undefined && { target: '_blank', rel: 'noopener' })}
      className={`inline-block py-[0.4rem] no-underline hover:underline ${ON_INK}`}
    >
      {text}
      {newTab !== undefined && <span className="sr-only">{` (${newTab})`}</span>}
    </a>
  );
}

/**
 * Rodapé de todas as páginas: a marca e a rede social, os caminhos do site em colunas e os créditos. Passa por
 * cima do progresso lateral, que é fixo e cobriria os links da última coluna.
 */
export function Footer() {
  const columns = footerColumns(useShowcase().data?.advertiserFormUrl ?? null);
  return (
    <footer className="relative z-9 bg-ink px-page pt-12 pb-8 text-note text-paper">
      <div className="mx-auto grid max-w-[72rem] gap-10">
        <div className="grid gap-10 wide:grid-cols-[2fr_3fr]">
          <div className="grid content-start justify-items-start gap-4">
            <a
              href="#inicio"
              className={`inline-flex items-center gap-[0.35rem] font-title text-[min(1.75rem,10vw)] leading-[1.2] font-bold tracking-[-0.01em] no-underline ${ON_INK}`}
            >
              <Icon name="lampada" className="size-[1.15em] [&_.fill-sun]:opacity-100" />
              <span>Luzômetro</span>
            </a>
            <p className="text-paper-dim">A energia da sua cidade, mês a mês</p>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener"
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-line-ink px-4 font-bold no-underline hover:border-paper ${ON_INK}`}
            >
              <Icon name="instagram" />
              <span>
                Instagram
                <span className="sr-only"> do Luzômetro (abre em nova aba)</span>
              </span>
            </a>
          </div>
          <nav aria-label="Rodapé" className="grid gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.id} className="grid content-start gap-1">
                <h2 id={column.id} className="font-bold text-sun">
                  {column.title}
                </h2>
                <ul aria-labelledby={column.id}>
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <FooterItem {...link} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-1 border-t border-line-ink pt-5 text-paper-dim">
          <p>Dados públicos da ANEEL</p>
          <p>
            Desenvolvido por{' '}
            <a href={STUDIO_URL} target="_blank" rel="noopener" className={ON_INK}>
              Alpha Pixel Studio
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
