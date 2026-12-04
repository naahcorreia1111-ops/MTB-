import React, { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Cast, Clock, FileText, Heart, ListPlus, Pause, Play, RotateCcw, Tv } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import {
  formatDateBR,
  formatDuration,
  getArtworkForMusica,
  getFallbackArtworkForMusica,
} from '../lib/musicHelpers';
import type { PlaybackDevice } from './ConnectDeviceModal';
import type { Musica } from '../types';

interface SongDetailViewProps {
  musica: Musica;
  onBack: () => void;
  onFilterByGenre: (idGenero: number) => void;
  isLiked: boolean;
  onToggleLike: (idMusica: number) => void;
  onOpenAddToPlaylist: (musica: Musica) => void;
  connectedDevice?: PlaybackDevice;
  onOpenConnectDevice?: () => void;
}

const WAVEFORM_BARS = [
  32, 65, 48, 86, 54, 92, 40, 74, 88, 60, 44, 95, 70, 52, 84, 38, 68, 90, 56, 78, 42, 85, 62, 46,
];

export const SongDetailView: React.FC<SongDetailViewProps> = ({
  musica,
  onBack,
  onFilterByGenre,
  isLiked,
  onToggleLike,
  onOpenAddToPlaylist,
  connectedDevice,
  onOpenConnectDevice,
}) => {
  const { t } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    setElapsed(0);
    setIsPlaying(true);
  }, [musica.idMusica]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= musica.DuracaoSegundos) {
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, musica.DuracaoSegundos]);

  const artwork = getArtworkForMusica(musica);
  const progressPct = Math.min(100, (elapsed / Math.max(1, musica.DuracaoSegundos)) * 100);

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#13111C] px-4 py-2 text-xs font-semibold text-[#F4F3F8] transition-colors hover:border-[var(--accent-primary)] hover:text-white"
        >
          <ArrowLeft size={15} />
          {t('backToCatalog')}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Simulated Vinyl Player & Metadata */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-2xl border border-white/10 bg-[#13111C] p-6 sm:p-8">
            <div className="flex flex-col items-center">
              {/* Vinyl Turntable */}
              <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
                {/* Subtle outer glow */}
                <div
                  className="absolute inset-4 rounded-full opacity-25 blur-2xl transition-opacity duration-300"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    opacity: isPlaying ? 0.35 : 0.12,
                  }}
                />

                {/* Spinning Vinyl Record */}
                <div
                  className={`vinyl-spin relative flex h-full w-full items-center justify-center rounded-full border-4 border-[#232030] bg-[#0B0A10] shadow-2xl ${
                    isPlaying ? '' : 'vinyl-paused'
                  }`}
                >
                  {/* Vinyl grooves */}
                  <div className="absolute inset-3 rounded-full border border-white/8" />
                  <div className="absolute inset-7 rounded-full border border-white/6" />
                  <div className="absolute inset-11 rounded-full border border-white/8" />
                  <div className="absolute inset-16 rounded-full border border-white/6" />

                  {/* Center Artwork Label */}
                  <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-[var(--accent-secondary)] sm:h-28 sm:w-28">
                    <img
                      src={artwork}
                      alt={`Rótulo do vinil de ${musica.Titulo}`}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const fallback = getFallbackArtworkForMusica(musica);
                        if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                      }}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute top-1/2 left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/80 bg-[#0B0A10]" />
                  </div>
                </div>

                {/* Tonearm */}
                <div
                  className={`pointer-events-none absolute -top-2 right-2 h-28 w-2 origin-top rounded-full bg-gradient-to-b from-[#D6D2E6] to-[#6D6880] shadow-lg transition-transform duration-300 ${
                    isPlaying ? 'rotate-[24deg]' : 'rotate-2'
                  }`}
                >
                  <div className="absolute -top-2 -left-2 h-6 w-6 rounded-full border-2 border-white/30 bg-[#1F1B2E]" />
                  <div className="absolute bottom-0 -left-1 h-4 w-4 rounded-sm bg-[var(--accent-primary)]" />
                </div>
              </div>

              {/* Track Title & Artist */}
              <div className="mt-6 w-full text-center">
                <span className="font-mono text-xs text-[var(--accent-secondary)]">
                  {t('trackLabel')} #{String(musica.idMusica).padStart(3, '0')}
                </span>
                <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
                  {musica.Titulo}
                </h1>
                <p className="mt-1 text-base font-medium text-[#C7C3D8]">
                  {musica.Artista}
                </p>
              </div>

              {/* Animated Audio Wave Visualizer */}
              <div
                className="mt-6 flex h-12 w-full items-end justify-center gap-1"
                aria-hidden="true"
              >
                {WAVEFORM_BARS.map((heightPct, idx) => (
                  <span
                    key={idx}
                    className={`w-1.5 rounded-t-sm transition-all duration-150 ${
                      isPlaying ? 'eq-bar bg-[var(--accent-primary)]' : 'bg-white/15'
                    }`}
                    style={{
                      height: isPlaying ? `${Math.max(20, heightPct)}%` : '22%',
                      animationDelay: `${(idx % 6) * 0.11}s`,
                      animationDuration: `${0.55 + (idx % 4) * 0.14}s`,
                    }}
                  />
                ))}
              </div>

              {/* Progress Scrubber */}
              <div className="mt-5 w-full space-y-2">
                <input
                  type="range"
                  min={0}
                  max={musica.DuracaoSegundos}
                  value={elapsed}
                  onChange={(e) => setElapsed(Number(e.target.value))}
                  aria-label="Progresso da faixa"
                  aria-valuetext={`${formatDuration(elapsed)} de ${formatDuration(musica.DuracaoSegundos)}`}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/15 accent-[var(--accent-primary)]"
                />
                <div className="flex items-center justify-between font-mono text-xs text-[#A6A2B8]">
                  <span>{formatDuration(elapsed)}</span>
                  <span>{Math.round(progressPct)}%</span>
                  <span>{formatDuration(musica.DuracaoSegundos)}</span>
                </div>
              </div>

              {/* Player Controls */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setElapsed(0)}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-[#0B0A10] text-[#C7C3D8] transition-colors hover:border-white/30 hover:text-white"
                  title={t('restartTrack')}
                  aria-label={t('restartTrack')}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-pressed={isPlaying}
                  aria-label={isPlaying ? t('pauseVinyl') : t('playVinyl')}
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 font-display text-sm font-bold text-white transition-transform duration-150 hover:scale-105 active:scale-95"
                >
                  {isPlaying ? <Pause size={16} fill="currentColor" aria-hidden="true" /> : <Play size={16} fill="currentColor" aria-hidden="true" />}
                  {isPlaying ? t('pauseVinyl') : t('playVinyl')}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLike(musica.idMusica)}
                  aria-pressed={isLiked}
                  aria-label={`${t('like')}: ${musica.Titulo}`}
                  title={isLiked ? t('liked') : t('like')}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
                    isLiked
                      ? 'border-[#FF2A85]/60 bg-[#FF2A85]/15 text-[#FF2A85]'
                      : 'border-white/12 bg-[#0B0A10] text-[#C7C3D8] hover:border-white/30 hover:text-white'
                  }`}
                >
                  <Heart size={17} fill={isLiked ? 'currentColor' : 'none'} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAddToPlaylist(musica)}
                  aria-label={`${t('saveToPlaylist')}: ${musica.Titulo}`}
                  title={t('saveToPlaylist')}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-[#0B0A10] text-[#C7C3D8] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]"
                >
                  <ListPlus size={17} aria-hidden="true" />
                </button>
                {onOpenConnectDevice && (
                  <button
                    type="button"
                    onClick={onOpenConnectDevice}
                    aria-label={t('connectDevice')}
                    title={
                      connectedDevice && connectedDevice.tipo !== 'local'
                        ? `${t('castingTo')} ${connectedDevice.nome}`
                        : t('connectDevice')
                    }
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
                      connectedDevice && connectedDevice.tipo !== 'local'
                        ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)]/15 text-[var(--accent-secondary)]'
                        : 'border-white/12 bg-[#0B0A10] text-[#C7C3D8] hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]'
                    }`}
                  >
                    <Cast size={17} aria-hidden="true" />
                  </button>
                )}
              </div>

              {connectedDevice && connectedDevice.tipo !== 'local' && onOpenConnectDevice && (
                <button
                  type="button"
                  onClick={onOpenConnectDevice}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[var(--accent-secondary)]/40 bg-[var(--accent-secondary)]/10 px-3.5 py-2 text-xs font-semibold text-[var(--accent-secondary)] transition-colors hover:bg-[var(--accent-secondary)]/20"
                >
                  <Tv size={14} aria-hidden="true" />
                  <span>{t('castingTo')} {connectedDevice.nome}</span>
                </button>
              )}
            </div>
          </div>

          {/* Track Metadata Panel */}
          <div className="rounded-2xl border border-white/10 bg-[#13111C] p-6">
            <h2 className="font-display text-base font-bold text-white">
              {t('techSheet')}
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="flex items-center gap-1.5 text-xs text-[#A6A2B8]">
                  <Calendar size={13} /> {t('releaseDate')}
                </span>
                <p className="mt-1 font-mono text-sm font-medium text-white">
                  {formatDateBR(musica.DataLancamento)}
                </p>
              </div>

              <div>
                <span className="flex items-center gap-1.5 text-xs text-[#A6A2B8]">
                  <Clock size={13} /> {t('duration')}
                </span>
                <p className="mt-1 font-mono text-sm font-medium text-white">
                  {formatDuration(musica.DuracaoSegundos)} ({musica.DuracaoSegundos}s)
                </p>
              </div>

              <div>
                <span className="text-xs text-[#A6A2B8]">{t('createdAt')}</span>
                <p className="mt-1 font-mono text-xs text-[#D6D2E6]">
                  {formatDateBR(musica.DataCadastro)}
                </p>
              </div>

              <div>
                <span className="text-xs text-[#A6A2B8]">{t('updatedAt')}</span>
                <p className="mt-1 font-mono text-xs text-[#D6D2E6]">
                  {formatDateBR(musica.DataAtualizacao)}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-white/10 pt-4">
              <span className="text-xs font-medium text-[#A6A2B8]">
                {t('linkedGenres')}
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {musica.generos && musica.generos.length > 0 ? (
                  musica.generos.map((g) => (
                    <button
                      key={g.idGenero}
                      type="button"
                      onClick={() => onFilterByGenre(g.idGenero)}
                      className="rounded-lg border border-[var(--accent-secondary)]/45 bg-[var(--accent-secondary)]/10 px-3 py-1.5 text-xs font-semibold text-[var(--accent-secondary)] transition-colors hover:bg-[var(--accent-secondary)] hover:text-[#0B0A10]"
                    >
                      {g.Nome}
                    </button>
                  ))
                ) : (
                  <span className="text-xs text-[#6D6880]">{t('noLinkedGenres')}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Lyrics Card */}
        <div className="lg:col-span-6">
          <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#13111C] p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <FileText size={18} className="text-[var(--accent-primary)]" />
                <h2 className="font-display text-lg font-bold text-white">
                  {t('lyricsTitle')}
                </h2>
              </div>
              <span className="font-mono text-xs text-[#A6A2B8]">
                {musica.Letra ? `${musica.Letra.split('\n').length} ${t('linesLabel')}` : t('unavailable')}
              </span>
            </div>

            <div className="toca-scroll mt-5 max-h-[560px] flex-1 overflow-y-auto pr-3">
              {musica.Letra ? (
                <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed text-[#E4E1F0]">
                  {musica.Letra}
                </pre>
              ) : (
                <div className="flex h-48 flex-col items-center justify-center text-center">
                  <p className="text-sm text-[#A6A2B8]">
                    {t('noLyricsDesc')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
