import React, { useMemo, useState } from 'react';
import { Disc3, Heart, ListPlus, Play, RotateCcw, Search, Sparkles } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import {
  ASSETS,
  extractYear,
  formatDuration,
  getArtworkForMusica,
} from '../lib/musicHelpers';
import type { CategoriaGenero, Genero, Musica } from '../types';
import { TrackCoverPreview } from './TrackCoverPreview';

interface CatalogViewProps {
  musicas: Musica[];
  generos: Genero[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedGenreId: number | null;
  onSelectGenre: (id: number | null) => void;
  onOpenSong: (musica: Musica) => void;
  featuredSong: Musica | null;
  vibeLabel: string | null;
  onResetVibe: () => void;
  likedIds: number[];
  onToggleLike: (idMusica: number) => void;
  onOpenAddToPlaylist: (musica: Musica) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  musicas,
  generos,
  searchQuery,
  onSearchChange,
  selectedGenreId,
  onSelectGenre,
  onOpenSong,
  featuredSong,
  vibeLabel,
  onResetVibe,
  likedIds,
  onToggleLike,
  onOpenAddToPlaylist,
}) => {
  const { t } = useLanguage();
  const [categoryTab, setCategoryTab] = useState<'Todos' | CategoriaGenero>('Todos');
  const [hoveredSongId, setHoveredSongId] = useState<number | null>(null);

  const visibleGenres = useMemo(() => {
    if (categoryTab === 'Todos') return generos;
    return generos.filter((g) => g.Categoria === categoryTab);
  }, [generos, categoryTab]);

  const heroTrack =
    featuredSong ||
    musicas.find((m) => m.Titulo.toLowerCase().includes('bohemian')) ||
    musicas[0] ||
    null;

  const activeGenreObj = selectedGenreId
    ? generos.find((g) => g.idGenero === selectedGenreId) || null
    : null;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      {heroTrack && (
        <section className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#13111C]">
          <div className="relative grid items-stretch lg:grid-cols-12">
            <div className="relative z-10 flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--accent-secondary)]">
                  <span>{vibeLabel ? vibeLabel : t('featuredTrack')}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#C7C3D8]">
                    {extractYear(heroTrack.DataLancamento)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#C7C3D8]">
                    {formatDuration(heroTrack.DuracaoSegundos)}
                  </span>
                </div>

                <h1 className="mt-3 max-w-2xl font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl [text-wrap:balance]">
                  {heroTrack.Titulo}
                </h1>

                <p className="mt-2 text-base font-medium text-[#D6D2E6] sm:text-lg">
                  {heroTrack.Artista}
                </p>

                {heroTrack.generos && heroTrack.generos.length > 0 && (
                  <p className="mt-3 text-xs font-medium text-[#A6A2B8]">
                    {heroTrack.generos.map((g) => g.Nome).join(' · ')}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenSong(heroTrack)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 font-display text-sm font-bold text-white transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  <Play size={16} fill="currentColor" aria-hidden="true" />
                  {t('openPlayerLyrics')}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleLike(heroTrack.idMusica)}
                  aria-pressed={likedIds.includes(heroTrack.idMusica)}
                  aria-label={`${t('like')}: ${heroTrack.Titulo}`}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    likedIds.includes(heroTrack.idMusica)
                      ? 'border-[#FF2A85]/60 bg-[#FF2A85]/20 text-[#FFB8D4]'
                      : 'border-white/15 bg-white/5 text-[#F4F3F8] hover:border-white/30'
                  }`}
                >
                  <Heart
                    size={15}
                    fill={likedIds.includes(heroTrack.idMusica) ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  {likedIds.includes(heroTrack.idMusica) ? t('liked') : t('like')}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenAddToPlaylist(heroTrack)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#F4F3F8] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)] whitespace-nowrap shrink-0"
                >
                  <ListPlus size={15} aria-hidden="true" />
                  {t('saveToPlaylist')}
                </button>

                {vibeLabel && (
                  <button
                    type="button"
                    onClick={onResetVibe}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-[#F4F3F8] transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    {t('resetTheme')}
                  </button>
                )}
              </div>
            </div>

            {/* Right Visual Backdrop */}
            <div className="relative min-h-[220px] lg:col-span-5">
              <img
                src={getArtworkForMusica(heroTrack)}
                alt={`Capa de ${heroTrack.Titulo} — ${heroTrack.Artista}`}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  if (e.currentTarget.src !== ASSETS.heroStage) {
                    e.currentTarget.src = ASSETS.heroStage;
                  }
                }}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#13111C] via-[#13111C]/30 to-transparent lg:bg-gradient-to-r lg:from-[#13111C] lg:via-[#13111C]/35 lg:to-transparent" />
            </div>
          </div>
        </section>
      )}

      {/* Search & Genre Filters */}
      <section className="space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {/* Category Segmented Tabs */}
          <div role="tablist" aria-label={t('allGenres')} className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#13111C] p-1">
            <button
              type="button"
              role="tab"
              aria-selected={categoryTab === 'Todos'}
              onClick={() => setCategoryTab('Todos')}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                categoryTab === 'Todos'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[#A6A2B8] hover:text-white'
              }`}
            >
              {t('allTab')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoryTab === 'Internacional'}
              onClick={() => setCategoryTab('Internacional')}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                categoryTab === 'Internacional'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[#A6A2B8] hover:text-white'
              }`}
            >
              {t('intlTab')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoryTab === 'Brasileiro'}
              onClick={() => setCategoryTab('Brasileiro')}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                categoryTab === 'Brasileiro'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[#A6A2B8] hover:text-white'
              }`}
            >
              {t('brTab')}
            </button>
          </div>

          {/* Local / Sync Search Input */}
          <div className="relative w-full md:max-w-xs">
            <Search
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#A6A2B8]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('filterPlaceholder')}
              aria-label={t('filterPlaceholder')}
              className="min-h-[40px] w-full rounded-xl border border-white/10 bg-[#13111C] py-2 pr-3.5 pl-9 text-sm text-white placeholder-[#6D6880] transition-colors focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
        </div>

        {/* Interactive Genre Sticker Strip */}
        <div role="group" aria-label={t('allGenres')} className="toca-scroll flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            aria-pressed={selectedGenreId === null}
            onClick={() => onSelectGenre(null)}
            className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
              selectedGenreId === null
                ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-[#0B0A10]'
                : 'border-white/12 bg-[#13111C] text-[#C7C3D8] hover:border-white/30 hover:text-white'
            }`}
          >
            {t('allGenres')}
          </button>

          {visibleGenres.map((genre) => {
            const isSelected = selectedGenreId === genre.idGenero;
            return (
              <button
                key={genre.idGenero}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectGenre(isSelected ? null : genre.idGenero)}
                title={genre.Descricao}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-[#0B0A10] -rotate-1'
                    : 'border-white/12 bg-[#13111C] text-[#C7C3D8] hover:border-[var(--accent-primary)] hover:text-white'
                }`}
              >
                {genre.Nome}
              </button>
            );
          })}
        </div>

        {activeGenreObj && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#13111C] px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-[#D6D2E6]">
              <Sparkles size={14} className="text-[var(--accent-secondary)]" />
              <span className="font-semibold text-white">{activeGenreObj.Nome}:</span>
              <span className="text-[#A6A2B8]">{activeGenreObj.Descricao}</span>
            </div>
            <button
              type="button"
              onClick={() => onSelectGenre(null)}
              className="font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
            >
              {t('clearGenre')}
            </button>
          </div>
        )}
      </section>

      {/* Track Grid */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-white">
            {t('catalogTitle')}
          </h2>
          <span className="font-mono text-xs text-[#A6A2B8] tabular-nums">
            {musicas.length} {musicas.length === 1 ? t('trackSingular') : t('trackPlural')}
          </span>
        </div>

        {musicas.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#13111C] px-6 py-16 text-center">
            <Disc3 size={40} className="text-[#6D6880]" />
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              {t('noSongsTitle')}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-[#A6A2B8]">
              {t('noSongsDesc')}
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectGenre(null);
              }}
              className="mt-5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
            >
              {t('clearFilters')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {musicas.map((musica) => {
              const year = extractYear(musica.DataLancamento);
              const genreText =
                musica.generos && musica.generos.length > 0
                  ? musica.generos.map((g) => g.Nome).join(' / ')
                  : t('noGenre');
              const isLiked = likedIds.includes(musica.idMusica);
              const isHovered = hoveredSongId === musica.idMusica;

              return (
                <article
                  key={musica.idMusica}
                  onMouseEnter={() => setHoveredSongId(musica.idMusica)}
                  onMouseLeave={() => setHoveredSongId((prev) => (prev === musica.idMusica ? null : prev))}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#13111C] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-primary)]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenSong(musica)}
                    onFocus={() => setHoveredSongId(musica.idMusica)}
                    onBlur={() => setHoveredSongId((prev) => (prev === musica.idMusica ? null : prev))}
                    className="flex flex-1 flex-col text-left focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]"
                  >
                    {/* Cover & Spotify-style Hover Mini Video Clip */}
                    <TrackCoverPreview musica={musica} hovered={isHovered} />

                    {/* Content */}
                    <div className="flex flex-1 flex-col justify-between p-4 pb-3">
                      <div>
                        <h3 className="font-display text-base font-bold leading-snug text-white group-hover:text-[var(--accent-secondary)] [text-wrap:balance]">
                          {musica.Titulo}
                        </h3>
                        <p className="mt-1 text-sm text-[#C7C3D8] truncate">
                          {musica.Artista}
                        </p>
                      </div>

                      <div className="mt-4 space-y-1.5 border-t border-white/8 pt-3">
                        <div className="flex items-center gap-2 font-mono text-xs text-[#A6A2B8] tabular-nums">
                          <span>{year}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatDuration(musica.DuracaoSegundos)}</span>
                          <span aria-hidden="true">·</span>
                          <span>#{String(musica.idMusica).padStart(3, '0')}</span>
                        </div>
                        <p className="truncate text-xs font-medium text-[var(--accent-primary)]">
                          {genreText}
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Card Library Actions Row (sibling to primary open button) */}
                  <div className="flex items-center justify-between gap-2 border-t border-white/8 bg-[#0F0D17]/70 px-3 py-2">
                    <button
                      type="button"
                      onClick={() => onToggleLike(musica.idMusica)}
                      aria-pressed={isLiked}
                      aria-label={`${t('like')}: ${musica.Titulo}`}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                        isLiked
                          ? 'bg-[#FF2A85]/15 text-[#FF2A85]'
                          : 'text-[#A6A2B8] hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Heart
                        size={14}
                        fill={isLiked ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                      <span>{isLiked ? t('liked') : t('like')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenAddToPlaylist(musica)}
                      aria-label={`${t('saveToPlaylist')}: ${musica.Titulo}`}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#C7C3D8] transition-colors hover:bg-white/5 hover:text-[var(--accent-secondary)]"
                    >
                      <ListPlus size={14} aria-hidden="true" />
                      <span>{t('playlistBtn')}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
