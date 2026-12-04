import React, { useEffect, useMemo, useState } from 'react';
import { Check, Disc3, Plus, Search, X } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { formatDuration, getArtworkForMusica } from '../lib/musicHelpers';
import type { Musica, Playlist } from '../types';

interface PlaylistModalProps {
  open: boolean;
  editingPlaylist: Playlist | null;
  initialSongIds?: number[];
  musicas: Musica[];
  onClose: () => void;
  onSubmit: (payload: {
    Nome: string;
    Descricao: string;
    musicasIds: number[];
  }) => Promise<void>;
}

export const PlaylistModal: React.FC<PlaylistModalProps> = ({
  open,
  editingPlaylist,
  initialSongIds = [],
  musicas,
  onClose,
  onSubmit,
}) => {
  const { t } = useLanguage();
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [trackSearch, setTrackSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingPlaylist) {
      setNome(editingPlaylist.Nome);
      setDescricao(editingPlaylist.Descricao || '');
      setSelectedIds(editingPlaylist.musicasIds || []);
    } else {
      setNome('');
      setDescricao('');
      setSelectedIds(initialSongIds);
    }
    setTrackSearch('');
    setError(null);
    setSaving(false);
  }, [open, editingPlaylist, initialSongIds]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, saving, onClose]);

  const filteredMusicas = useMemo(() => {
    const q = trackSearch.trim().toLowerCase();
    if (!q) return musicas;
    return musicas.filter(
      (m) =>
        m.Titulo.toLowerCase().includes(q) ||
        m.Artista.toLowerCase().includes(q)
    );
  }, [musicas, trackSearch]);

  if (!open) return null;

  const toggleTrack = (idMusica: number) => {
    setSelectedIds((prev) =>
      prev.includes(idMusica)
        ? prev.filter((id) => id !== idMusica)
        : [...prev, idMusica]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nome.trim();
    if (!trimmed) {
      setError('Informe um nome para a playlist.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSubmit({
        Nome: trimmed,
        Descricao: descricao.trim(),
        musicasIds: selectedIds,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar playlist.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="playlist-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#13111C] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-primary)]/20 text-[var(--accent-primary)]">
              <Disc3 size={18} aria-hidden="true" />
            </span>
            <h2 id="playlist-modal-title" className="font-display text-lg font-bold text-white">
              {editingPlaylist ? t('editPlaylistTitle') : t('newPlaylistTitle')}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label={t('cancel')}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A6A2B8] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="toca-scroll flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#FF2A85]/50 bg-[#FF2A85]/15 px-4 py-3 text-xs font-medium text-[#FFB8D4]"
              >
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="playlist-nome" className="block text-xs font-semibold text-[#D6D2E6]">
                {t('playlistNameLabel')} <span className="text-[var(--accent-primary)]">*</span>
              </label>
              <input
                id="playlist-nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                maxLength={80}
                placeholder="Ex: Treino Pesado, Pagode de Domingo..."
                className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#0B0A10] px-4 py-2.5 text-sm text-white placeholder-[#6D6880] focus:border-[var(--accent-primary)] focus:outline-none"
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="playlist-descricao" className="block text-xs font-semibold text-[#D6D2E6]">
                {t('playlistDescLabel')}
              </label>
              <textarea
                id="playlist-descricao"
                rows={2}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                maxLength={220}
                placeholder="..."
                className="w-full rounded-xl border border-white/15 bg-[#0B0A10] px-4 py-2.5 text-sm text-white placeholder-[#6D6880] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            {/* Track Multi-Select */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="playlist-track-search" className="text-xs font-semibold text-[#D6D2E6]">
                  {t('selectSongsLabel')}
                </label>
                <span className="font-mono text-xs text-[var(--accent-secondary)] tabular-nums">
                  {selectedIds.length} {selectedIds.length === 1 ? t('trackSingular') : t('trackPlural')}
                </span>
              </div>

              <div className="relative">
                <Search
                  size={15}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#A6A2B8]"
                />
                <input
                  id="playlist-track-search"
                  type="search"
                  value={trackSearch}
                  onChange={(e) => setTrackSearch(e.target.value)}
                  placeholder="Filtrar músicas para incluir..."
                  className="min-h-[40px] w-full rounded-xl border border-white/12 bg-[#0B0A10] py-2 pr-3.5 pl-9 text-xs text-white placeholder-[#6D6880] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div className="toca-scroll max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-white/10 bg-[#0B0A10] p-2">
                {filteredMusicas.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#6D6880]">
                    Nenhuma música encontrada com esse filtro.
                  </p>
                ) : (
                  filteredMusicas.map((musica) => {
                    const isSelected = selectedIds.includes(musica.idMusica);
                    return (
                      <button
                        key={musica.idMusica}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => toggleTrack(musica.idMusica)}
                        className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${
                          isSelected
                            ? 'border border-[var(--accent-secondary)]/50 bg-[var(--accent-secondary)]/12 text-white'
                            : 'border border-transparent text-[#D6D2E6] hover:bg-white/5'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={getArtworkForMusica(musica)}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 shrink-0 rounded-md object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-white">
                              {musica.Titulo}
                            </p>
                            <p className="truncate text-[11px] text-[#A6A2B8]">
                              {musica.Artista}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5">
                          <span className="font-mono text-[11px] text-[#A6A2B8] tabular-nums">
                            {formatDuration(musica.DuracaoSegundos)}
                          </span>
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-md border ${
                              isSelected
                                ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-[#0B0A10]'
                                : 'border-white/20 text-[#A6A2B8]'
                            }`}
                          >
                            {isSelected ? (
                              <Check size={14} strokeWidth={3} aria-hidden="true" />
                            ) : (
                              <Plus size={14} aria-hidden="true" />
                            )}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-white/10 bg-[#0F0D17] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="min-h-[40px] rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[#D6D2E6] transition-colors hover:bg-white/5 disabled:opacity-50"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[40px] rounded-xl bg-[var(--accent-primary)] px-5 py-2 font-display text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {saving
                ? t('saving')
                : editingPlaylist
                  ? t('saveChanges')
                  : t('createPlaylistBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
