import { useState } from 'react';
import type { Product, ProductCategory } from '../../domain/models/showcase.ts';
import { activeCategory, filterAnnouncement, productsIn } from '../../domain/rules/showcase.ts';
import { Carousel } from '../components/Carousel.tsx';
import { CategoryFilter } from '../components/CategoryFilter.tsx';
import { useAnnounce } from '../components/LiveAnnouncer.tsx';
import { Screen } from '../components/Screen.tsx';

const LIST_ID = 'vitrine-lista';

function ProductCard({ product }: { product: Product }) {
  return (
    // relative: referência do texto oculto do link (sem isso ele escapa e alarga a página no celular).
    <li className="relative grid snap-start grid-rows-[auto_auto_1fr_auto] gap-3 rounded-card bg-white p-4">
      {/* alt vazio: o título vem logo abaixo, no cartão (o leitor de tela não lê o nome duas vezes). */}
      <img
        src={product.photoUrl}
        alt=""
        loading="lazy"
        decoding="async"
        className="aspect-[4/3] w-full rounded-[0.6rem] bg-white object-contain"
      />
      <p className="justify-self-start rounded-full bg-bg-circuits px-[0.7rem] py-[0.15rem] text-[0.875rem] font-bold text-ink-2">
        {product.store}
      </p>
      <h3 className="line-clamp-3 text-note leading-[1.35] font-bold">{product.title}</h3>
      <a
        href={product.url}
        target="_blank"
        rel="sponsored noopener"
        className="inline-flex min-h-[3.25rem] items-center justify-center gap-[0.6rem] rounded-[0.9rem] border-2 border-data bg-white px-6 font-bold text-data no-underline hover:bg-data hover:text-white"
      >
        Ver na loja<span className="sr-only">{`: ${product.title} (${product.store}, abre em nova aba)`}</span>
      </a>
    </li>
  );
}

interface Props {
  readonly products: readonly Product[];
  /** Só as categorias que têm produto. Com menos de duas, o filtro não aparece. */
  readonly categories: readonly ProductCategory[];
}

/** Aba Produtos (D-037): publicidade, a mesma para todas as cidades, sem preço. */
export function ProductsScreen({ products, categories }: Props) {
  const announce = useAnnounce();
  const [selected, setSelected] = useState<string | null>(null);
  const category = activeCategory(categories, selected);
  const shown = productsIn(products, category);
  const select = (slug: string | null, label: string) => {
    setSelected(slug);
    announce(filterAnnouncement(label, productsIn(products, slug).length));
  };
  return (
    <Screen
      id="produtos"
      label="Publicidade"
      icon="sacola"
      title="Produtos para energia e conforto"
      visual={
        <div className="grid min-w-0 gap-4">
          {categories.length >= 2 && (
            <CategoryFilter categories={categories} selected={category} onSelect={select} controls={LIST_ID} />
          )}
          {/* key: um carrossel novo a cada filtro, que volta ao começo e recalcula as setas. */}
          <Carousel key={category ?? ''} id={LIST_ID} label="Produtos">
            {shown.map((p) => (
              <ProductCard key={p.url} product={p} />
            ))}
          </Carousel>
        </div>
      }
    >
      {/* Mais largo que o parágrafo comum (46rem, como na v1): a aba tem uma coluna só. */}
      <p className="max-w-[46rem] text-pretty">
        Os links desta aba são de afiliado ou de anunciantes: se você comprar por eles, o projeto pode receber uma
        comissão, sem custo extra para você. A seleção é a mesma para todas as cidades e não depende dos números desta
        página. Preço e condições estão na loja.
      </p>
    </Screen>
  );
}
