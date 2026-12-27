/**
 * Aviso de privacidade (desenho v2 §6.4). Conferido no código: nenhum cookie, nenhum
 * armazenamento no navegador; as fontes e as fotos vêm do próprio site. Se ajusta, como na v1,
 * ao que existe: produtos (a loja recebe o clique) e formulário de anunciantes (o Google).
 */
export function privacyText(hasProducts: boolean, hasForm: boolean): string {
  const origin = hasProducts
    ? ' Os números e as fotos dos produtos vêm do servidor do próprio Luzômetro.'
    : ' Os números vêm do servidor do próprio Luzômetro.';
  let others = '';
  if (hasProducts && hasForm) {
    others =
      ' A loja só recebe algo de você se você clicar num produto, e o Google, se você abrir o formulário de anunciantes.';
  } else if (hasProducts) {
    others = ' A loja só recebe algo de você se você clicar num produto.';
  } else if (hasForm) {
    others = ' O Google só recebe algo de você pelo formulário de anunciantes se você o abrir.';
  }
  return `A página não usa cookies e não guarda nada no seu navegador.${origin}${others}`;
}
