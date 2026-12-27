import { RIGHTS_HASH } from '../../domain/rules/addresses.ts';

/** Das páginas de falta de luz para as regras da ANEEL. */
export function RightsLink() {
  return (
    <a href={RIGHTS_HASH} className="inline-block justify-self-start py-[0.55rem] font-bold">
      Veja seus direitos quando falta luz
    </a>
  );
}
