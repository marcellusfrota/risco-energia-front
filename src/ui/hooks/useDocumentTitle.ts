import { useEffect } from 'react';

export const HOME_TITLE = 'Luzômetro · a energia da sua cidade, mês a mês';

export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
