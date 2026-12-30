import { useShowcase } from '../../application/queries/queries.ts';
import { STUDIO_URL } from '../../domain/rules/project/links.ts';
import { useOutageHref } from '../outage/OutageEntry.tsx';
import { FooterBrand } from './FooterBrand.tsx';
import { footerColumns, type FooterLink } from './footerLinks.ts';
import { ON_INK } from './onInk.ts';

// A largura que conta é a das colunas, medida com o tamanho da letra: com a letra aumentada, elas voltam a ficar uma
// embaixo da outra.
const COLUMNS = 'grid gap-x-6 gap-y-8 @min-[16.5rem]:grid-cols-2 @min-[34rem]:grid-cols-4';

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
 * Rodapé de todas as páginas: a marca e os perfis, os caminhos do site em colunas e os créditos. Passa por cima do
 * progresso lateral, que é fixo e cobriria os links da última coluna.
 */
export function Footer() {
  const columns = footerColumns(useOutageHref(), useShowcase().data?.advertiserFormUrl ?? null);
  return (
    <footer className="relative z-9 bg-ink px-page pt-12 pb-8 text-note text-paper">
      <div className="mx-auto grid max-w-site gap-10">
        <div className="grid gap-10 wide:grid-cols-[2fr_3fr]">
          <FooterBrand />
          <nav aria-label="Rodapé" className="@container">
            <div className={COLUMNS}>
              {columns.map((column) => (
                <div key={column.id} className="grid content-start gap-1">
                  <h2 id={column.id} className="font-bold text-sun">
                    {column.title}
                  </h2>
                  <ul aria-labelledby={column.id}>
                    {column.links.map((link) => (
                      <li key={link.text}>
                        <FooterItem {...link} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
        </div>
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-1 border-t border-line-ink pt-5 text-paper-dim">
          <p>Dados públicos da ANEEL, do Inmetro e da NASA</p>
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
