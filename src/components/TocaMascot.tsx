import React from 'react';
import type { MascotMood } from '../types';

interface TocaMascotProps {
  mood: MascotMood;
  tip: string;
  onMascotClick: () => void;
  compact?: boolean;
}

export const TocaMascot: React.FC<TocaMascotProps> = ({
  mood,
  tip,
  onMascotClick,
  compact = false,
}) => {
  const isParty = mood === 'party' || mood === 'celebrate';

  return (
    <div
      className={`rounded-xl border border-white/10 bg-[#161322] p-3.5 transition-colors duration-200 ${
        compact ? 'flex items-center gap-3' : 'flex flex-col gap-2.5'
      }`}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMascotClick}
          title="Clique 5x seguidas para surpresa"
          className="group relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#0B0A10] transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
          aria-label="Mascote interativo TOCA-BOT"
        >
          <svg
            viewBox="0 0 64 64"
            className={`h-10 w-10 transition-transform duration-200 ${
              isParty ? 'scale-105' : ''
            }`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Headphone Band */}
            <path
              d="M14 34V28C14 18.0589 22.0589 10 32 10C41.9411 10 50 18.0589 50 28V34"
              stroke="var(--accent-secondary)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Ear Cups */}
            <rect x="7" y="29" width="8" height="16" rx="4" fill="var(--accent-primary)" />
            <rect x="49" y="29" width="8" height="16" rx="4" fill="var(--accent-primary)" />
            {/* Vinyl Face */}
            <circle cx="32" cy="35" r="17" fill="#1F1B2E" stroke="#F4F3F8" strokeWidth="2" />
            <circle cx="32" cy="35" r="13" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />

            {/* Pixel Visor Shades / Eyes based on mood */}
            {mood === 'wink' && (
              <>
                <rect x="21" y="29" width="9" height="5" rx="1" fill="var(--accent-secondary)" />
                <path d="M35 32H43" stroke="var(--accent-secondary)" strokeWidth="2.5" strokeLinecap="round" />
              </>
            )}
            {mood === 'confused' && (
              <>
                <rect x="21" y="28" width="8" height="6" rx="1" fill="#F5B700" />
                <rect x="35" y="30" width="8" height="4" rx="1" fill="#F5B700" />
              </>
            )}
            {(mood === 'idle' || mood === 'celebrate' || mood === 'party') && (
              <>
                <rect x="21" y="29" width="9" height="5" rx="1" fill={isParty ? 'var(--accent-primary)' : 'var(--accent-secondary)'} />
                <rect x="34" y="29" width="9" height="5" rx="1" fill={isParty ? 'var(--accent-secondary)' : 'var(--accent-secondary)'} />
                <rect x="30" y="31" width="4" height="2" fill="#F4F3F8" />
              </>
            )}

            {/* Mouth expression */}
            {mood === 'confused' && (
              <path
                d="M27 43C29 41 31 44 33 42C35 40 37 43 38 42"
                stroke="#F4F3F8"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
            {(mood === 'celebrate' || mood === 'party') && (
              <path
                d="M25 40C27 45 37 45 39 40Z"
                fill="var(--accent-primary)"
              />
            )}
            {(mood === 'idle' || mood === 'wink') && (
              <path
                d="M26 41C28.5 44 35.5 44 38 41"
                stroke="#F4F3F8"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-xs font-bold tracking-wide text-[#F4F3F8]">
              MTB-BOT
            </span>
            <span className="font-mono text-[11px] text-[var(--accent-secondary)]">
              {mood === 'idle' && 'Pronto'}
              {mood === 'wink' && 'Logado!'}
              {mood === 'celebrate' && 'Sucesso!'}
              {mood === 'confused' && 'Sem faixa'}
              {mood === 'party' && 'Modo Festa'}
            </span>
          </div>
          <p className="mt-0.5 text-xs leading-snug text-[#A6A2B8]">{tip}</p>
        </div>
      </div>
    </div>
  );
};
