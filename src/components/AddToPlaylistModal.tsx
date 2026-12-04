import React, { useEffect, useState } from 'react';
import { Check, ListMusic, Plus, X } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { getArtworkForMusica } from '../lib/musicHelpers';
import type { Musica, Playlist } from '../types';

interface AddToPlaylistModalProps {
  musica: Musica | null;
  playlists: Playlist[];
  onClose: () => void;
  onToggleTrackInPlaylist: (playlist: Playlist, idMusica: number) => Promise<void>;
  onCreateNewWithSong: (musica: Musica) => void;
}

export const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({
  musica,
  playlists,
  onClose,
  onToggleTrackInPlaylist,
  onCreateNewWithSong,
}) => {
  const { t } = useLanguage();
  const [busyPlaylistId, setBusyPlaylistId] = useState<number | null>(null);

  useEffect(() => {
    if (!musica) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [musica, onClose]);

  if (!musica) return null;

  const handleToggle = async (playlist: Playlist) => {
    setBusyPlaylistId(playlist.idPlaylist);
    try {
      await onToggleTrackInPlaylist(playlist, musica.idMusica);
    } finally {
      setBusyPlaylistId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-to-playlist-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#13111C] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 id="add-to-playlist-title" className="font-display text-base font-bold text-white">
            {t('saveInPlaylist')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('cancel')}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A6A2B8] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Target Song Summary */}
        <div className="flex items-center gap-3 border-b border-white/10 bg-[#0F0D17] px-5 py-3">
          <img
            src={getArtworkForMusica(musica)}
            alt=""
            referrerPolicy="no-referrer"
            className="h-11 w-11 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-white">
              {musica.Titulo}
            </p>
            <p className="truncate text-xs text-[#A6A2B8]">{musica.Artista}</p>
          </div>
        </div>

        {/* Playlists List */}
        <div className="toca-scroll max-h-72 space-y-1.5 overflow-y-auto p-4">
          {playlists.length === 0 ? (
            <div className="py-6 text-center">
              <ListMusic size={28} className="mx-auto text-[#6D6880]" aria-hidden="true" />
              <p className="mt-2 text-xs text-[#A6A2B8]">
                {t('noPlaylistsYet')}
              </p>
            </div>
          ) : (
            playlists.map((pl) => {
              const includes = pl.musicasIds.includes(musica.idMusica);
              const isBusy = busyPlaylistId === pl.idPlaylist;
              return (
                <button
                  key={pl.idPlaylist}
                  type="button"
                  disabled={isBusy}
                  aria-pressed={includes}
                  onClick={() => handleToggle(pl)}
                  className={`flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors disabled:opacity-60 ${
                    includes
                      ? 'border-[var(--accent-secondary)]/60 bg-[var(--accent-secondary)]/12 text-white'
                      : 'border-white/10 bg-[#0B0A10] text-[#D6D2E6] hover:border-white/25 hover:text-white'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{pl.Nome}</p>
                    <p className="font-mono text-[11px] text-[#A6A2B8] tabular-nums">
                      {pl.musicasIds.length} {pl.musicasIds.length === 1 ? t('trackSingular') : t('trackPlural')}
                    </p>
                  </div>

                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                      includes
                        ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-[#0B0A10]'
                        : 'border-white/20 text-[#A6A2B8]'
                    }`}
                  >
                    {includes ? (
                      <Check size={15} strokeWidth={3} aria-hidden="true" />
                    ) : (
                      <Plus size={15} aria-hidden="true" />
                    )}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Action: Create New Playlist */}
        <div className="border-t border-white/10 bg-[#0F0D17] p-4">
          <button
            type="button"
            onClick={() => onCreateNewWithSong(musica)}
            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/15 px-4 py-2 font-display text-xs font-bold text-white transition-colors hover:bg-[var(--accent-primary)]"
          >
            <Plus size={16} aria-hidden="true" />
            {t('newPlaylistWithSong')}
          </button>
        </div>
      </div>
    </div>
  );
};
