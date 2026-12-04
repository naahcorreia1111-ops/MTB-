import React, { useEffect, useRef, useState } from 'react';
import { Film, Play } from 'lucide-react';
import { getArtworkForMusica, getFallbackArtworkForMusica } from '../lib/musicHelpers';
import type { Musica } from '../types';

interface TrackCoverPreviewProps {
  musica: Musica;
  hovered: boolean;
}

export const TrackCoverPreview: React.FC<TrackCoverPreviewProps> = ({
  musica,
  hovered,
}) => {
  const [imgSrc, setImgSrc] = useState(() => getArtworkForMusica(musica));
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setImgSrc(getArtworkForMusica(musica));
    setVideoReady(false);
    setVideoFailed(false);
  }, [musica.idMusica, musica.CapaUrl, musica.VideoUrl]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (hovered) {
      el.currentTime = 0;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay blocked or aborted; animated canvas remains visible
        });
      }
    } else {
      el.pause();
      setVideoReady(false);
    }
  }, [hovered]);

  const hasVideoClip = Boolean(musica.VideoUrl && !videoFailed);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B0A10]">
      {/* Album Cover (animates like Spotify Canvas when hovered) */}
      <img
        src={imgSrc}
        alt={`Capa de ${musica.Titulo} — ${musica.Artista}`}
        referrerPolicy="no-referrer"
        onError={() => {
          const fallback = getFallbackArtworkForMusica(musica);
          if (imgSrc !== fallback) setImgSrc(fallback);
        }}
        className={`h-full w-full object-cover transition-transform duration-500 ${
          hovered ? 'canvas-clip-active brightness-110 saturate-125' : 'scale-100'
        }`}
      />

      {/* Spotify Canvas dynamic spotlight sweep when hovered */}
      {hovered && (
        <div
          aria-hidden="true"
          className="canvas-spotlight-active pointer-events-none absolute -inset-6 bg-gradient-to-tr from-[var(--accent-primary)]/35 via-transparent to-[var(--accent-secondary)]/30 mix-blend-screen"
        />
      )}

      {/* Official Music Video Mini-Clip (crossfades in on hover when available) */}
      {hovered && hasVideoClip && (
        <video
          ref={videoRef}
          src={musica.VideoUrl || undefined}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          onError={() => {
            setVideoFailed(true);
            setVideoReady(false);
          }}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Bottom readability vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#13111C] via-[#13111C]/15 to-transparent opacity-85" />

      {/* Live Mini-Clip Badge + Equalizer Bars on hover */}
      <div
        className={`pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-lg border border-white/20 bg-[#0B0A10]/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md transition-all duration-200 ${
          hovered ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'
        }`}
      >
        <Film size={11} className="text-[var(--accent-secondary)]" aria-hidden="true" />
        <span>Clipe</span>
        <span className="flex h-2.5 items-end gap-0.5" aria-hidden="true">
          <span className="eq-bar h-full w-0.5 rounded-full bg-[var(--accent-secondary)]" style={{ animationDelay: '0s' }} />
          <span className="eq-bar h-full w-0.5 rounded-full bg-[var(--accent-primary)]" style={{ animationDelay: '0.18s' }} />
          <span className="eq-bar h-full w-0.5 rounded-full bg-[var(--accent-secondary)]" style={{ animationDelay: '0.32s' }} />
        </span>
      </div>

      {/* Play badge */}
      <div
        className={`pointer-events-none absolute right-3 bottom-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#0B0A10]/85 text-[var(--accent-secondary)] backdrop-blur-sm transition-all duration-300 ${
          hovered ? 'scale-110 border-[var(--accent-secondary)] bg-[var(--accent-primary)] text-white' : ''
        }`}
      >
        <Play size={16} fill="currentColor" aria-hidden="true" />
      </div>
    </div>
  );
};
