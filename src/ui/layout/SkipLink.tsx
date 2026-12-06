export function SkipLink() {
  return (
    <a
      href="#conteudo"
      onClick={(event) => {
        // Com rotas por hash, o link não pode trocar o endereço: só move o foco.
        event.preventDefault();
        document.getElementById('conteudo')?.focus();
      }}
      className="absolute -top-40 left-4 z-30 rounded-lg bg-ink px-4 py-[0.6rem] text-white no-underline focus:top-4"
    >
      Pular para o conteúdo
    </a>
  );
}
