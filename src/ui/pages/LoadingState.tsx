/** Esqueleto enquanto os dados chegam: blocos neutros, nenhum número inventado. */
export function LoadingState() {
  const block = 'rounded-card bg-track motion-safe:animate-pulse';
  return (
    <section aria-busy="true" className="grid min-h-svh items-center bg-paper px-page pt-[calc(var(--bar-height)+2rem)] pb-12">
      <p className="sr-only" role="status">
        Carregando os dados…
      </p>
      <div aria-hidden="true" className="mx-auto grid w-full max-w-[46rem] gap-6">
        <div className={`${block} h-12 w-2/3`} />
        <div className={`${block} h-28`} />
        <div className={`${block} h-40`} />
      </div>
    </section>
  );
}
