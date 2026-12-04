import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../lib/api';
import { formatDateBR, formatDuration } from '../lib/musicHelpers';
import type { Genero, Musica } from '../types';

interface AdminMusicasViewProps {
  musicas: Musica[];
  generos: Genero[];
  onDataChanged: () => Promise<void>;
  onNotify: (type: 'success' | 'error', text: string) => void;
  onCelebrate: () => void;
}

export const AdminMusicasView: React.FC<AdminMusicasViewProps> = ({
  musicas,
  generos,
  onDataChanged,
  onNotify,
  onCelebrate,
}) => {
  const [filter, setFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [titulo, setTitulo] = useState('');
  const [artista, setArtista] = useState('');
  const [dataLancamento, setDataLancamento] = useState('');
  const [duracaoSegundos, setDuracaoSegundos] = useState('');
  const [letra, setLetra] = useState('');
  const [selectedGeneros, setSelectedGeneros] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Musica | null>(null);

  useEffect(() => {
    if (!formOpen && !deleteTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFormOpen(false);
        setDeleteTarget(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [formOpen, deleteTarget]);

  const filteredMusicas = musicas.filter((m) => {
    const q = filter.trim().toLowerCase();
    if (!q) return true;
    return m.Titulo.toLowerCase().includes(q) || m.Artista.toLowerCase().includes(q);
  });

  const openCreateForm = () => {
    setEditingId(null);
    setTitulo('');
    setArtista('');
    setDataLancamento('2024-01-01');
    setDuracaoSegundos('210');
    setLetra('');
    setSelectedGeneros([]);
    setFormOpen(true);
  };

  const openEditForm = (m: Musica) => {
    setEditingId(m.idMusica);
    setTitulo(m.Titulo);
    setArtista(m.Artista);
    setDataLancamento(m.DataLancamento);
    setDuracaoSegundos(String(m.DuracaoSegundos));
    setLetra(m.Letra || '');
    setSelectedGeneros((m.generos || []).map((g) => g.idGenero));
    setFormOpen(true);
  };

  const toggleGenero = (idGenero: number) => {
    setSelectedGeneros((prev) =>
      prev.includes(idGenero) ? prev.filter((id) => id !== idGenero) : [...prev, idGenero]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side pre-checks matching RN05, RN06, RN07, RN08
    if (!titulo.trim() || !artista.trim() || !dataLancamento.trim() || !duracaoSegundos.trim()) {
      onNotify('error', 'Título, Artista, Data de Lançamento e Duração são obrigatórios.');
      return;
    }
    const dur = Number(duracaoSegundos);
    if (!Number.isInteger(dur) || dur <= 0) {
      onNotify('error', 'A duração em segundos deve ser um número inteiro maior que zero.');
      return;
    }
    const year = Number(dataLancamento.slice(0, 4));
    if (!Number.isFinite(year) || year < 1860 || year > 2026) {
      onNotify('error', 'O ano de lançamento deve estar entre 1860 e 2026.');
      return;
    }
    if (selectedGeneros.length < 1) {
      onNotify('error', 'Selecione pelo menos 1 gênero musical para a faixa.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        Titulo: titulo.trim(),
        Artista: artista.trim(),
        DataLancamento: dataLancamento,
        DuracaoSegundos: dur,
        Letra: letra.trim() ? letra.trim() : null,
        generosIds: selectedGeneros,
      };

      if (editingId) {
        const res = await api.updateMusica(editingId, payload);
        onNotify('success', res.message || 'Música atualizada com sucesso!');
      } else {
        const res = await api.createMusica(payload);
        onNotify('success', res.message || 'Música cadastrada com sucesso!');
        onCelebrate();
      }
      setFormOpen(false);
      await onDataChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Erro ao salvar música.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await api.deleteMusica(deleteTarget.idMusica);
      onNotify('success', res.message || 'Música excluída.');
      setDeleteTarget(null);
      await onDataChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Erro ao excluir música.');
    }
  };

  const intlGenres = generos.filter((g) => g.Categoria === 'Internacional');
  const brGenres = generos.filter((g) => g.Categoria === 'Brasileiro');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Gestão de Músicas
          </h1>
          <p className="mt-1 text-sm text-[#A6A2B8]">
            Cadastre, edite e gerencie faixas e seus vínculos com gêneros musicais.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 font-display text-xs font-bold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
        >
          <Plus size={16} />
          Nova Música
        </button>
      </div>

      {/* Create / Edit Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-musica-title"
        >
          <div className="toca-scroll max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#13111C] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 id="modal-musica-title" className="font-display text-xl font-bold text-white">
                {editingId ? `Editar Música #${editingId}` : 'Cadastrar Nova Música'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1.5 text-[#A6A2B8] hover:bg-white/10 hover:text-white"
                aria-label="Fechar formulário"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="musica-titulo" className="block text-xs font-medium text-[#C7C3D8]">
                    Título *
                  </label>
                  <input
                    id="musica-titulo"
                    type="text"
                    required
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder="Ex: Bohemian Rhapsody"
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#0B0A10] px-3.5 py-2 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="musica-artista" className="block text-xs font-medium text-[#C7C3D8]">
                    Artista *
                  </label>
                  <input
                    id="musica-artista"
                    type="text"
                    required
                    value={artista}
                    onChange={(e) => setArtista(e.target.value)}
                    placeholder="Ex: Queen"
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#0B0A10] px-3.5 py-2 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="musica-data" className="block text-xs font-medium text-[#C7C3D8]">
                    Data de Lançamento (1860–2026) *
                  </label>
                  <input
                    id="musica-data"
                    type="date"
                    required
                    min="1860-01-01"
                    max="2026-12-31"
                    value={dataLancamento}
                    onChange={(e) => setDataLancamento(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#0B0A10] px-3.5 py-2 font-mono text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="musica-duracao" className="block text-xs font-medium text-[#C7C3D8]">
                    Duração em Segundos (&gt; 0) *
                  </label>
                  <input
                    id="musica-duracao"
                    type="number"
                    required
                    min={1}
                    step={1}
                    value={duracaoSegundos}
                    onChange={(e) => setDuracaoSegundos(e.target.value)}
                    placeholder="Ex: 354"
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#0B0A10] px-3.5 py-2 font-mono text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
              </div>

              {/* Multi-select Generos */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-[#0B0A10] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">
                    Gêneros Musicais * (mínimo 1)
                  </span>
                  <span className="font-mono text-xs text-[var(--accent-secondary)]">
                    {selectedGeneros.length} selecionado(s)
                  </span>
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] font-medium text-[#A6A2B8]">Internacionais</p>
                  <div className="flex flex-wrap gap-1.5">
                    {intlGenres.map((g) => {
                      const active = selectedGeneros.includes(g.idGenero);
                      return (
                        <button
                          key={g.idGenero}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleGenero(g.idGenero)}
                          className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-[#0B0A10]'
                              : 'border-white/12 bg-[#13111C] text-[#C7C3D8] hover:border-white/30'
                          }`}
                        >
                          {g.Nome}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] font-medium text-[#A6A2B8]">Brasileiros</p>
                  <div className="flex flex-wrap gap-1.5">
                    {brGenres.map((g) => {
                      const active = selectedGeneros.includes(g.idGenero);
                      return (
                        <button
                          key={g.idGenero}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleGenero(g.idGenero)}
                          className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-[#0B0A10]'
                              : 'border-white/12 bg-[#13111C] text-[#C7C3D8] hover:border-white/30'
                          }`}
                        >
                          {g.Nome}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="musica-letra" className="block text-xs font-medium text-[#C7C3D8]">
                  Letra da Música (opcional)
                </label>
                <textarea
                  id="musica-letra"
                  rows={5}
                  value={letra}
                  onChange={(e) => setLetra(e.target.value)}
                  placeholder="Cole ou escreva a letra completa da faixa..."
                  className="toca-scroll mt-1.5 w-full rounded-xl border border-white/12 bg-[#0B0A10] p-3.5 text-sm text-white placeholder-[#6D6880] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border border-white/12 px-4 py-2 text-xs font-semibold text-[#C7C3D8] hover:bg-white/5"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[var(--accent-primary)] px-5 py-2 font-display text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {saving ? 'Salvando...' : editingId ? 'Salvar Alterações' : 'Cadastrar Música'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-musica-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#FF2A85]/40 bg-[#13111C] p-6 shadow-2xl">
            <h3 id="delete-musica-title" className="font-display text-lg font-bold text-white">
              Excluir música do catálogo?
            </h3>
            <p className="mt-2 text-sm text-[#A6A2B8]">
              Tem certeza que deseja remover <strong className="text-white">{deleteTarget.Titulo}</strong> ({deleteTarget.Artista})? Esta ação não pode ser desfeita.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-white/12 px-4 py-2 text-xs font-semibold text-[#C7C3D8] hover:bg-white/5"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-xl bg-[#FF2A85] px-4 py-2 font-display text-xs font-bold text-white hover:bg-[#ff4293]"
              >
                Confirmar Exclusão
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search & Table */}
      <div className="rounded-2xl border border-white/10 bg-[#13111C]">
        <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={15}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#A6A2B8]"
            />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Buscar na tabela..."
              className="w-full rounded-xl border border-white/10 bg-[#0B0A10] py-2 pr-3.5 pl-9 text-xs text-white placeholder-[#6D6880] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
          <span className="font-mono text-xs text-[#A6A2B8]">
            {filteredMusicas.length} de {musicas.length} faixas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs font-medium text-[#A6A2B8]">
              <tr>
                <th className="px-4 py-3 font-mono">ID</th>
                <th className="px-4 py-3">Título / Artista</th>
                <th className="px-4 py-3">Gêneros</th>
                <th className="px-4 py-3">Lançamento</th>
                <th className="px-4 py-3 text-right">Duração</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {filteredMusicas.map((m) => (
                <tr key={m.idMusica} className="transition-colors hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-mono text-xs text-[#A6A2B8]">
                    #{String(m.idMusica).padStart(3, '0')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{m.Titulo}</div>
                    <div className="text-xs text-[#A6A2B8]">{m.Artista}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#C7C3D8]">
                    {(m.generos || []).map((g) => g.Nome).join(' · ') || '—'}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#C7C3D8]">
                    {formatDateBR(m.DataLancamento)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-[#C7C3D8]">
                    {formatDuration(m.DuracaoSegundos)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditForm(m)}
                        className="rounded-lg border border-white/12 p-1.5 text-[#C7C3D8] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]"
                        title="Editar música"
                        aria-label={`Editar ${m.Titulo}`}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(m)}
                        className="rounded-lg border border-white/12 p-1.5 text-[#C7C3D8] transition-colors hover:border-[#FF2A85] hover:text-[#FF2A85]"
                        title="Excluir música"
                        aria-label={`Excluir ${m.Titulo}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
