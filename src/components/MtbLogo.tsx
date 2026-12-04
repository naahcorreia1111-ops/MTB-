import React, { useState } from 'react';
import { ASSETS } from '../lib/musicHelpers';

interface MtbLogoProps {
  size?: 'sm' | 'lg';
  showSubtitle?: boolean;
}

export const MtbLogo: React.FC<MtbLogoProps> = ({
  size = 'sm',
  showSubtitle = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const isLarge = size === 'lg';

  return (
    <div className="group flex items-center gap-3 select-none">
      <div
        className={`relative shrink-0 overflow-hidden border border-[var(--accent-secondary)]/55 bg-[#0B0A10] transition-all duration-200 group-hover:scale-105 group-hover:-rotate-3 group-hover:border-[var(--accent-primary)] ${
          isLarge
            ? 'h-14 w-14 rounded-2xl shadow-[0_0_26px_rgba(204,255,0,0.22),0_0_18px_rgba(255,42,133,0.22)]'
            : 'h-10 w-10 rounded-xl shadow-[0_0_16px_rgba(204,255,0,0.18)]'
        }`}
      >
        {!imgError ? (
          <img
            src={ASSETS.mtbLogo}
            alt="Logo MTB Musics"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full scale-115 object-cover"
          />
        ) : (
          <svg
            viewBox="0 0 64 64"
            className="h-full w-full p-1.5"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 50V14L26 32L38 14V50"
              stroke="#CCFF00"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M8 34H18L23 23L31 43L38 27L44 34H56"
              stroke="#FF2A85"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M49 10L51.5 16.5L58 19L51.5 21.5L49 28L46.5 21.5L40 19L46.5 16.5L49 10Z"
              fill="#F4F3F8"
            />
          </svg>
        )}
      </div>

      <div className="min-w-0">
        <div
          className={`flex items-baseline gap-1 font-display font-extrabold tracking-tighter whitespace-nowrap ${
            isLarge ? 'text-2xl sm:text-3xl' : 'text-lg'
          }`}
        >
          <span className="text-white">MTB</span>
          <span className="bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent-primary)] bg-clip-text text-transparent">
            Musics
          </span>
        </div>
        {showSubtitle && (
          <p className="text-xs font-medium text-[#A6A2B8]">
            Sua cena, seu som
          </p>
        )}
      </div>
    </div>
  );
};
