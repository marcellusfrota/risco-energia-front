import { useMediaQuery } from '../hooks/viewport.ts';

/** Daqui para cima cabem na barra a marca, o nome do lugar e o menu inteiro. */
const WIDE_MENU = '(width >= 75rem)';

/** Verdadeiro quando o menu aparece aberto na barra, sem o botão. */
export const useWideMenu = (): boolean => useMediaQuery(WIDE_MENU);
