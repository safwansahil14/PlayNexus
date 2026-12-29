import { X, ExternalLink } from 'lucide-react';
import type { StoreLink } from '@/data/types';

interface Props {
  gameName: string;
  links: StoreLink[];
  onClose: () => void;
}

export function PlatformPickerModal({ gameName, links, onClose }: Props) {
  const unique = links.filter((l, i) => links.findIndex((o) => o.platform === l.platform) === i);
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-night-950/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="card-surface w-full max-w-md animate-fade-up p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Choose a platform for ${gameName}`}
      >
        <div className="mb-1 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Choose your platform</h3>
            <p className="mt-1 text-xs text-white/50">
              You'll be sent to the official {gameName} store page. We never host downloads.
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-white/60 hover:bg-night-700 hover:text-white" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="mt-4 space-y-2">
          {unique.map((link) => (
            <a
              key={`${link.platform}-${link.url}`}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-xl border border-night-600 bg-night-800 px-4 py-3 text-sm font-medium text-white transition-all hover:border-violet hover:bg-night-750 hover:shadow-glow-violet"
            >
              <span>
                {link.platform}
                <span className="ml-2 text-xs text-white/40">{link.label}</span>
              </span>
              <ExternalLink size={15} className="text-cyan-neon" />
            </a>
          ))}
        </div>
        <p className="mt-4 text-center text-[11px] text-white/30">
          All links lead to official, authorised storefronts.
        </p>
      </div>
    </div>
  );
}
