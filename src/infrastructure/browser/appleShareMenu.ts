/** O que se usa do `navigator`. `standalone` é da Apple e fica fora da biblioteca de tipos: verdadeiro no site aberto pelo ícone. */
interface AppleNavigator {
  readonly userAgent: string;
  readonly maxTouchPoints: number;
  readonly standalone?: boolean | undefined;
}

/** Navegador de dentro de outro aplicativo: o menu dele não tem "Adicionar à Tela de Início". */
const INSIDE_APP = /Instagram|FBAN|FBAV|GSA\//;

/**
 * No iPhone e no iPad, instala-se pelo menu Compartilhar, e o navegador não avisa o site que dá. A
 * resposta vem do aparelho: iPhone, ou iPad (que se apresenta como Mac, mas tem tela de toque), num
 * navegador completo e fora do ícone da tela inicial.
 */
export function installsByShareMenu({ userAgent, maxTouchPoints, standalone }: AppleNavigator): boolean {
  const apple = /iPhone|iPad|iPod/.test(userAgent) || (userAgent.includes('Macintosh') && maxTouchPoints > 1);
  const fullBrowser = userAgent.includes('Safari/') && !INSIDE_APP.test(userAgent);
  return apple && fullBrowser && standalone !== true;
}
