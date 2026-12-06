/** Sem `VITE_API_URL` válido não há de onde ler os dados: o aviso é para quem publica o site. */
export function ConfigProblem({ message }: { message: string }) {
  return (
    <main id="conteudo" className="grid min-h-svh items-center bg-paper px-page py-12">
      <div className="mx-auto grid w-full max-w-[46rem] gap-4">
        <h1 className="font-title text-tit font-semibold">O Luzômetro não está configurado</h1>
        <p role="alert">{message}</p>
      </div>
    </main>
  );
}
