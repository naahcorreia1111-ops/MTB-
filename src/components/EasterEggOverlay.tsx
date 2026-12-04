import React from 'react';
import { Music, X } from 'lucide-react';

interface EasterEggOverlayProps {
  active: boolean;
  onDismiss: () => void;
}

const NOTES = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: `${(i * 4.7) % 96}%`,
  duration: `${3.2 + (i % 5) * 0.7}s`,
  delay: `${(i % 7) * 0.25}s`,
  color: i % 3 === 0 ? '#FF2A85' : i % 3 === 1 ? '#CCFF00' : '#00F0FF',
  size: 16 + (i % 3) * 6,
}));

const EQ_BARS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  delay: `${(i % 8) * 0.1}s`,
  duration: `${0.45 + (i % 4) * 0.15}s`,
}));

export const EasterEggOverlay: React.FC<EasterEggOverlayProps> = ({ active, onDismiss }) => {
  if (!active) return null;

  return (
    <>
      {/* Falling neon music notes confetti */}
      <div
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        aria-hidden="true"
      >
        {NOTES.map((n) => (
          <div
            key={n.id}
            className="note-fall absolute top-0"
            style={{
              left: n.left,
              animationDuration: n.duration,
              animationDelay: n.delay,
              color: n.color,
            }}
          >
            <Music size={n.size} strokeWidth={2.4} />
          </div>
        ))}
      </div>

      {/* Top pulsing mini equalizer ribbon */}
      <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-xl border border-[var(--accent-primary)] bg-[#13111C]/95 px-4 py-2.5 shadow-2xl backdrop-blur-md">
        <div className="flex h-6 items-end gap-0.5" aria-hidden="true">
          {EQ_BARS.slice(0, 14).map((bar) => (
            <span
              key={bar.id}
              className="eq-bar w-1 rounded-sm bg-[var(--accent-secondary)]"
              style={{
                height: '22px',
                animationDelay: bar.delay,
                animationDuration: bar.duration,
              }}
            />
          ))}
        </div>
        <span className="font-display text-xs font-bold tracking-wide text-[#F4F3F8] whitespace-nowrap">
          Modo Rhapsody Ativado
        </span>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-md p-1 text-[#A6A2B8] transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Fechar efeito especial"
        >
          <X size={15} />
        </button>
      </div>
    </>
  );
};
