import { useSyncExternalStore } from 'react';

function subscribeResize(onChange: () => void) {
  window.addEventListener('resize', onChange);
  return () => {
    window.removeEventListener('resize', onChange);
  };
}

/** Largura da janela, para desenhar os gráficos perto do tamanho real (o texto não encolhe). */
export function useViewportWidth(): number {
  return useSyncExternalStore(subscribeResize, () => window.innerWidth);
}

/** Verdadeiro enquanto a consulta de mídia vale (ex.: `(width >= 80rem)`). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => {
        list.removeEventListener('change', onChange);
      };
    },
    () => window.matchMedia(query).matches,
  );
}

/** Largura do desenho: perto da janela, entre 300 e 640 px (como `reguaCidades` da v1). */
export function chartWidth(viewport: number): number {
  return Math.round(Math.min(640, Math.max(300, viewport - 48)));
}
