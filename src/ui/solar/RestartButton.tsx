import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon.tsx';
import { DANGER_BUTTON, DANGER_OUTLINE_BUTTON, TEXT_BUTTON } from './styles.ts';

/** Volta à lista do começo. Pergunta antes, porque a lista da pessoa se perde. */
export function RestartButton({ onRestart }: { onRestart: () => void }) {
  const [asking, setAsking] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const askRef = useRef<HTMLButtonElement>(null);
  const wasAsking = useRef(false);

  // A pergunta entra no lugar do botão: o foco vai para a saída segura e, ao cancelar, volta para ele.
  useEffect(() => {
    if (asking) cancelRef.current?.focus();
    else if (wasAsking.current) askRef.current?.focus();
    wasAsking.current = asking;
  }, [asking]);

  if (!asking) {
    return (
      <button ref={askRef} type="button" onClick={() => { setAsking(true); }} className={`${DANGER_OUTLINE_BUTTON} justify-self-end`}>
        <Icon name="recomecar" className="size-5" />
        Recomeçar a lista
      </button>
    );
  }
  return (
    <div role="group" aria-labelledby="pergunta-recomecar" className="grid gap-2 rounded-card border-l-4 border-danger bg-paper px-4 py-3">
      <p id="pergunta-recomecar" className="text-rot">Apagar as suas mudanças e voltar aos três aparelhos do começo?</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <button type="button" onClick={onRestart} className={DANGER_BUTTON}>Sim, recomeçar</button>
        <button ref={cancelRef} type="button" onClick={() => { setAsking(false); }} className={TEXT_BUTTON}>Cancelar</button>
      </div>
    </div>
  );
}
