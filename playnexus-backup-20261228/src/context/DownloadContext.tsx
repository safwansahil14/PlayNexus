import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { Game } from '@/data/types';
import { PlatformPickerModal } from '@/components/PlatformPickerModal';

interface DownloadContextValue {
  openDownload: (game: Game) => void;
}

const DownloadContext = createContext<DownloadContextValue | null>(null);

export function DownloadProvider({ children }: { children: ReactNode }) {
  const [game, setGame] = useState<Game | null>(null);

  const openDownload = useCallback((g: Game) => {
    if (g.storeLinks.length === 1) {
      window.open(g.storeLinks[0].url, '_blank', 'noopener,noreferrer');
    } else {
      setGame(g);
    }
  }, []);

  return (
    <DownloadContext.Provider value={{ openDownload }}>
      {children}
      {game && (
        <PlatformPickerModal
          gameName={game.name}
          links={game.storeLinks}
          onClose={() => setGame(null)}
        />
      )}
    </DownloadContext.Provider>
  );
}

export function useDownload(): DownloadContextValue {
  const ctx = useContext(DownloadContext);
  if (!ctx) throw new Error('useDownload must be used inside DownloadProvider');
  return ctx;
}
