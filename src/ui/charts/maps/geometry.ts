/** Malha de um estado, no formato que `scripts/malha.mjs` grava (escala 0,0001). */
export interface Geometry {
  readonly viewBox: string;
  readonly transform: string;
  readonly municipalities: readonly { readonly code: string; readonly name: string; readonly d: string }[];
}

/** Uma malha por estado, cada uma num pedaço do build: a página do Ceará não baixa a de São Paulo. */
const LOADERS: Readonly<Record<string, () => Promise<Geometry>>> = {
  ce: () => import('./ceara.json').then((m) => m.default),
  es: () => import('./espirito-santo.json').then((m) => m.default),
  sp: () => import('./sao-paulo.json').then((m) => m.default),
};

const cache = new Map<string, Promise<Geometry | null>>();

/** A malha do estado; nula se não houver. A promessa é a mesma em todo pedido, como o `use()` do React pede. */
export function loadGeometry(state: string): Promise<Geometry | null> {
  let promise = cache.get(state);
  if (!promise) {
    const loader = LOADERS[state];
    promise = loader ? loader() : Promise.resolve(null);
    cache.set(state, promise);
  }
  return promise;
}

/** Período da hachura em unidades da malha: cerca de 92 listras na largura do mapa (452 no CE, 240 no ES, 972 em SP). */
export function hatchSize(viewBox: string): number {
  const width = Number(viewBox.split(' ')[2]);
  return Math.round((width * 10000) / 92);
}

/** Proporção da caixa de espera, parecida com a do mapa. Classes inteiras, para o Tailwind achá-las. */
const ASPECTS: Readonly<Record<string, string>> = { ce: 'aspect-[4/5]', es: 'aspect-[2/3]', sp: 'aspect-[8/5]' };

export function mapAspect(state: string): string {
  return ASPECTS[state] ?? 'aspect-[4/5]';
}
