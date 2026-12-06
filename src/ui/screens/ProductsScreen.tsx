import type { Product } from '../../domain/models/showcase.ts';
import { Carousel } from '../components/Carousel.tsx';
import { Screen } from '../components/Screen.tsx';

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

/** Aba Produtos (D-037): publicidade, a mesma para todas as cidades, sem preço. */
export function ProductsScreen({ products }: { products: readonly Product[] }) {
  return (
    <Screen
      id="produtos"
      label="Publicidade"
      icon="sacola"
      title="Produtos para energia e conforto"
      visual={
        <Carousel id="vitrine-lista" label="Produtos">
          {products.map((p) => (
            <ProductCard key={p.url} product={p} />
          ))}
        </Carousel>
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
