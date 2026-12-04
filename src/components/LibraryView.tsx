import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Disc3,
  Heart,
  Library,
  ListMusic,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { formatDateBR, formatDuration, getArtworkForMusica, getFallbackArtworkForMusica } from '../lib/musicHelpers';
import type { Musica, Playlist } from '../types';

export type LibrarySelection = null | 'liked' | number;

interface LibraryViewProps {
  playlists: Playlist[];
  likedIds: number[];
  musicas: Musica[];
  selectedTarget: LibrarySelection;
  onSelectTarget: (target: LibrarySelection) => void;
  onOpenCreatePlaylist: () => void;
  onOpenEditPlaylist: (playlist: Playlist) => void;
  onDeletePlaylist: (idPlaylist: number) => Promise<void>;
  onRemoveTrackFromPlaylist: (idPlaylist: number, idMusica: number) => Promise<void>;
  onToggleLike: (idMusica: number) => Promise<void>;
  onOpenSong: (musica: Musica) => void;
  onExploreCatalog: () => void;
}

const PlaylistMosaicCover: React.FC<{ tracks: Musica[]; sizeClass?: string }> = ({
  tracks,
  sizeClass = 'aspect-square w-full',
}) => {
  const uniqueCovers = tracks.slice(0, 4).map((t) => ({
    id: t.idMusica,
    src: getArtworkForMusica(t),
    fallback: getFallbackArtworkForMusica(t),
    title: t.Titulo,
  }));

  if (uniqueCovers.length === 0) {
    return (
      <div
        className={`${sizeClass} flex flex-col items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#1C1829] to-[#0B0A10] text-[#6D6880]`}
      >
        <ListMusic size={36} aria-hidden="true" />
        <span className="mt-2 font-mono text-[11px]">Vazia</span>
      </div>
    );
  }

  if (uniqueCovers.length < 4) {
    return (
      <div className={`${sizeClass} relative overflow-hidden rounded-xl bg-[#0B0A10]`}>
        <img
          src={uniqueCovers[0].src}
          alt=""
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (e.currentTarget.src !== uniqueCovers[0].fallback) {
              e.currentTarget.src = uniqueCovers[0].fallback;
            }
          }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div className={`${sizeClass} grid grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden rounded-xl bg-[#0B0A10]`}>
      {uniqueCovers.map((c) => (
        <img
          key={c.id}
          src={c.src}
          alt=""
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (e.currentTarget.src !== c.fallback) {
              e.currentTarget.src = c.fallback;
            }
          }}
          className="h-full w-full object-cover"
        />
      ))}
    </div>
  );
};

export const LibraryView: React.FC<LibraryViewProps> = ({
  playlists,
  likedIds,
  musicas,
  selectedTarget,
  onSelectTarget,
  onOpenCreatePlaylist,
  onOpenEditPlaylist,
  onDeletePlaylist,
  onRemoveTrackFromPlaylist,
  onToggleLike,
  onOpenSong,
  onExploreCatalog,
}) => {
  const { t } = useLanguage();
  const [filterTab, setFilterTab] = useState<'Tudo' | 'Playlists' | 'Curtidas'>('Tudo');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const musicaMap = useMemo(() => {
    const map = new Map<number, Musica>();
    for (const m of musicas) {
      map.set(m.idMusica, m);
    }
    return map;
  }, [musicas]);

  const likedTracks = useMemo(
    () =>
      likedIds
        .map((id) => musicaMap.get(id))
        .filter((m): m is Musica => Boolean(m)),
    [likedIds, musicaMap]
  );

  const likedTotalDuration = useMemo(
    () => likedTracks.reduce((acc, m) => acc + m.DuracaoSegundos, 0),
    [likedTracks]
  );

  const activePlaylist = useMemo(() => {
    if (typeof selectedTarget !== 'number') return null;
    return playlists.find((p) => p.idPlaylist === selectedTarget) || null;
  }, [selectedTarget, playlists]);

  // Detail View (Músicas Curtidas or Specific Playlist)
  if (selectedTarget === 'liked' || activePlaylist) {
    const isLikedCollection = selectedTarget === 'liked';
    const tracks = isLikedCollection
      ? likedTracks
      : (activePlaylist?.musicasIds || [])
          .map((id) => musicaMap.get(id))
          .filter((m): m is Musica => Boolean(m));

    const totalSeconds = tracks.reduce((acc, t) => acc + t.DuracaoSegundos, 0);
    const title = isLikedCollection ? t('likedSongs') : activePlaylist!.Nome;
    const description = isLikedCollection
      ? t('likedSongsDesc')
      : activePlaylist!.Descricao || t('defaultPlaylistDesc');

    const handleConfirmDelete = async () => {
      if (!activePlaylist) return;
      setDeleting(true);
      try {
        await onDeletePlaylist(activePlaylist.idPlaylist);
        setConfirmDeleteId(null);
        onSelectTarget(null);
      } finally {
        setDeleting(false);
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setConfirmDeleteId(null);
              onSelectTarget(null);
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/12 bg-[#13111C] px-4 py-2 text-xs font-semibold text-[#F4F3F8] transition-colors hover:border-[var(--accent-primary)] hover:text-white"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            {t('backToLibrary')}
          </button>
        </div>

        {/* Detail Header Card (YouTube Music Shelf Hero) */}
        <section className="rounded-2xl border border-white/12 bg-[#13111C] p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end">
            {isLikedCollection ? (
              <div className="flex h-44 w-44 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-[#FF2A85] via-[#7B2CBF] to-[#13111C] shadow-xl sm:h-48 sm:w-48">
                <Heart size={64} fill="currentColor" className="text-white" aria-hidden="true" />
              </div>
            ) : (
              <div className="w-44 shrink-0 sm:w-48">
                <PlaylistMosaicCover tracks={tracks} sizeClass="h-44 w-44 sm:h-48 sm:w-48" />
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-3">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                {isLikedCollection ? t('autoCollection') : t('personalPlaylist')}
              </p>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                {title}
              </h1>
              <p className="max-w-2xl text-sm text-[#C7C3D8]">{description}</p>

              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#A6A2B8] tabular-nums">
                <span>
                  {tracks.length} {tracks.length === 1 ? t('songSingular') : t('songPlural')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={13} aria-hidden="true" />
                  {formatDuration(totalSeconds)} {t('totalLabel')}
                </span>
                {activePlaylist && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{formatDateBR(activePlaylist.DataAtualizacao)}</span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {tracks.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => onOpenSong(tracks[0])}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2 font-display text-xs font-bold text-white transition-transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Play size={15} fill="currentColor" aria-hidden="true" />
                    {t('playFirst')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onExploreCatalog}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2 font-display text-xs font-bold text-white transition-opacity hover:opacity-90"
                  >
                    {t('exploreCatalogBtn')}
                  </button>
                )}

                {activePlaylist && (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenEditPlaylist(activePlaylist)}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-[#0B0A10] px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]"
                    >
                      <Pencil size={14} aria-hidden="true" />
                      {t('editManageTracks')}
                    </button>

                    {confirmDeleteId === activePlaylist.idPlaylist ? (
                      <div className="inline-flex items-center gap-2 rounded-xl border border-[#FF2A85]/50 bg-[#FF2A85]/15 px-3 py-1.5">
                        <span className="text-xs font-semibold text-[#FFB8D4]">
                          {t('deletePlaylistConfirm')}
                        </span>
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={handleConfirmDelete}
                          className="min-h-[32px] rounded-lg bg-[#FF2A85] px-3 text-xs font-bold text-white hover:opacity-90 disabled:opacity-50"
                        >
                          {deleting ? '...' : t('yes')}
                        </button>
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[32px] rounded-lg border border-white/15 px-2.5 text-xs text-white hover:bg-white/10"
                        >
                          {t('no')}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(activePlaylist.idPlaylist)}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-[#0B0A10] px-4 py-2 text-xs font-semibold text-[#FFB8D4] transition-colors hover:border-[#FF2A85] hover:bg-[#FF2A85]/15"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        {t('delete')}
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Tracklist */}
        <section className="rounded-2xl border border-white/10 bg-[#13111C] p-4 sm:p-6">
          {tracks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Disc3 size={36} className="text-[#6D6880]" aria-hidden="true" />
              <h2 className="mt-3 font-display text-base font-bold text-white">
                {isLikedCollection
                  ? t('noLikedTitle')
                  : t('emptyPlaylistTitle')}
              </h2>
              <p className="mt-1 max-w-md text-xs text-[#A6A2B8]">
                {isLikedCollection
                  ? t('noLikedDesc')
                  : t('emptyPlaylistDesc')}
              </p>
              <button
                type="button"
                onClick={
                  isLikedCollection
                    ? onExploreCatalog
                    : () => activePlaylist && onOpenEditPlaylist(activePlaylist)
                }
                className="mt-4 min-h-[40px] rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
              >
                {isLikedCollection ? t('goToCatalog') : t('addTracks')}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/8">
              {tracks.map((track, idx) => {
                const isLiked = likedIds.includes(track.idMusica);
                return (
                  <div
                    key={track.idMusica}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenSong(track)}
                      className="group flex min-w-0 flex-1 items-center gap-3.5 text-left"
                    >
                      <span className="w-6 shrink-0 text-center font-mono text-xs text-[#6D6880] tabular-nums group-hover:text-[var(--accent-secondary)]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <img
                        src={getArtworkForMusica(track)}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-white group-hover:text-[var(--accent-secondary)]">
                          {track.Titulo}
                        </p>
                        <p className="truncate text-xs text-[#A6A2B8]">
                          {track.Artista}
                          {track.generos && track.generos.length > 0
                            ? ` · ${track.generos.map((g) => g.Nome).join(', ')}`
                            : ''}
                        </p>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="mr-1 font-mono text-xs text-[#A6A2B8] tabular-nums">
                        {formatDuration(track.DuracaoSegundos)}
                      </span>

                      <button
                        type="button"
                        onClick={() => onToggleLike(track.idMusica)}
                        aria-pressed={isLiked}
                        aria-label={
                          isLiked
                            ? `Remover curtida de ${track.Titulo}`
                            : `Curtir ${track.Titulo}`
                        }
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                          isLiked
                            ? 'border-[#FF2A85]/50 bg-[#FF2A85]/15 text-[#FF2A85]'
                            : 'border-white/10 bg-[#0B0A10] text-[#A6A2B8] hover:text-white'
                        }`}
                      >
                        <Heart
                          size={15}
                          fill={isLiked ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      </button>

                      {activePlaylist && (
                        <button
                          type="button"
                          onClick={() =>
                            onRemoveTrackFromPlaylist(activePlaylist.idPlaylist, track.idMusica)
                          }
                          aria-label={`Remover ${track.Titulo} da playlist`}
                          title="Remover da playlist"
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#0B0A10] text-[#A6A2B8] transition-colors hover:border-[#FF2A85]/60 hover:text-[#FFB8D4]"
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  // Library Overview Hub (YouTube Music style)
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-secondary)]">
            <Library size={15} aria-hidden="true" />
            <span>{t('personalCollection')}</span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {t('yourLibrary')}
          </h1>
          <p className="mt-1 text-sm text-[#A6A2B8]">
            {t('librarySubtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreatePlaylist}
          className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 font-display text-xs font-bold text-white transition-transform hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
        >
          <Plus size={16} aria-hidden="true" />
          {t('newPlaylist')}
        </button>
      </div>

      {/* Filter Chips (YouTube Music Library Tabs) */}
      <div
        role="tablist"
        aria-label={t('yourLibrary')}
        className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-[#13111C] p-1"
      >
        {(['Tudo', 'Playlists', 'Curtidas'] as const).map((tab) => {
          const label =
            tab === 'Curtidas'
              ? `${t('likedSongs')} (${likedTracks.length})`
              : tab === 'Playlists'
                ? `${t('playlistsSection')} (${playlists.length})`
                : t('tabAll');
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={filterTab === tab}
              onClick={() => setFilterTab(tab)}
              className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filterTab === tab
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[#A6A2B8] hover:text-white'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Shelf Grid */}
      <section aria-label={t('yourLibrary')}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {/* Card 1: + Nova playlist */}
          {(filterTab === 'Tudo' || filterTab === 'Playlists') && (
            <button
              type="button"
              onClick={onOpenCreatePlaylist}
              className="group flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-[#13111C]/60 p-6 text-center transition-all hover:border-[var(--accent-secondary)] hover:bg-[#13111C]"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-[#0B0A10] text-[var(--accent-secondary)] transition-transform duration-200 group-hover:scale-110">
                <Plus size={28} aria-hidden="true" />
              </span>
              <span className="mt-4 font-display text-base font-bold text-white">
                {t('newPlaylist')}
              </span>
              <span className="mt-1 text-xs text-[#A6A2B8]">
                {t('newPlaylistDesc')}
              </span>
            </button>
          )}

          {/* Card 2: Músicas Curtidas */}
          {(filterTab === 'Tudo' || filterTab === 'Curtidas') && (
            <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#13111C] p-3.5 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-primary)]">
              <button
                type="button"
                onClick={() => onSelectTarget('liked')}
                className="flex h-full flex-col text-left"
              >
                <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#FF2A85] via-[#7B2CBF] to-[#13111C]">
                  <Heart
                    size={56}
                    fill="currentColor"
                    className="text-white transition-transform duration-300 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span className="absolute right-3 bottom-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#0B0A10]/85 text-[var(--accent-secondary)] backdrop-blur-sm">
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-3.5 flex flex-1 flex-col justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-white group-hover:text-[var(--accent-secondary)]">
                      {t('likedSongs')}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#A6A2B8]">
                      {t('autoPlaylist')}
                    </p>
                  </div>
                  <p className="mt-3 border-t border-white/8 pt-2.5 font-mono text-xs text-[#A6A2B8] tabular-nums">
                    {likedTracks.length} {likedTracks.length === 1 ? t('trackSingular') : t('trackPlural')} ·{' '}
                    {formatDuration(likedTotalDuration)}
                  </p>
                </div>
              </button>
            </article>
          )}

          {/* Custom User Playlists */}
          {(filterTab === 'Tudo' || filterTab === 'Playlists') &&
            playlists.map((playlist) => {
              const tracks = playlist.musicasIds
                .map((id) => musicaMap.get(id))
                .filter((m): m is Musica => Boolean(m));
              const totalSecs = tracks.reduce((acc, m) => acc + m.DuracaoSegundos, 0);

              return (
                <article
                  key={playlist.idPlaylist}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#13111C] p-3.5 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-primary)]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectTarget(playlist.idPlaylist)}
                    className="flex flex-1 flex-col text-left"
                  >
                    <div className="relative w-full">
                      <PlaylistMosaicCover tracks={tracks} />
                      <span className="absolute right-3 bottom-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0B0A10]/85 text-[var(--accent-secondary)] backdrop-blur-sm transition-transform duration-200 group-hover:scale-110">
                        <Play size={16} fill="currentColor" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="mt-3.5 flex flex-1 flex-col justify-between">
                      <div>
                        <h2 className="font-display text-base font-bold text-white group-hover:text-[var(--accent-secondary)] line-clamp-1">
                          {playlist.Nome}
                        </h2>
                        <p className="mt-0.5 line-clamp-1 text-xs text-[#A6A2B8]">
                          {playlist.Descricao || t('personalPlaylist')}
                        </p>
                      </div>
                      <p className="mt-3 border-t border-white/8 pt-2.5 font-mono text-xs text-[#A6A2B8] tabular-nums">
                        {tracks.length} {tracks.length === 1 ? t('trackSingular') : t('trackPlural')} ·{' '}
                        {formatDuration(totalSecs)}
                      </p>
                    </div>
                  </button>
                </article>
              );
            })}
        </div>
      </section>

      {/* Quick Liked Songs Section */}
      {(filterTab === 'Tudo' || filterTab === 'Curtidas') && likedTracks.length > 0 && (
        <section className="rounded-2xl border border-white/10 bg-[#13111C] p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Heart size={16} fill="currentColor" className="text-[#FF2A85]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-white">
                {t('recentLikes')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectTarget('liked')}
              className="text-xs font-semibold text-[var(--accent-secondary)] hover:underline"
            >
              {t('viewAll')} ({likedTracks.length})
            </button>
          </div>

          <div className="divide-y divide-white/8">
            {likedTracks.slice(0, 6).map((track) => (
              <div
                key={track.idMusica}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <button
                  type="button"
                  onClick={() => onOpenSong(track)}
                  className="group flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <img
                    src={getArtworkForMusica(track)}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white group-hover:text-[var(--accent-secondary)]">
                      {track.Titulo}
                    </p>
                    <p className="truncate text-xs text-[#A6A2B8]">{track.Artista}</p>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-mono text-xs text-[#A6A2B8] tabular-nums">
                    {formatDuration(track.DuracaoSegundos)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleLike(track.idMusica)}
                    aria-pressed={true}
                    aria-label={`Remover curtida de ${track.Titulo}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#FF2A85] transition-colors hover:bg-[#FF2A85]/15"
                  >
                    <Heart size={15} fill="currentColor" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
