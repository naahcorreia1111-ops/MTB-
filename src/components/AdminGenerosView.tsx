import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Search, X } from 'lucide-react';
import { api } from '../lib/api';
import type { CategoriaGenero, Genero } from '../types';

interface AdminGenerosViewProps {
  generos: Genero[];
  onDataChanged: () => Promise<void>;
  onNotify: (type: 'success' | 'error', text: string) => void;
  onCelebrate: () => void;
}

export const AdminGenerosView: React.FC<AdminGenerosViewProps> = ({
  generos,
  onDataChanged,
  onNotify,
  onCelebrate,
}) => {
  const [filter, setFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState<CategoriaGenero>('Internacional');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!formOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFormOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [formOpen]);

  const filteredGeneros = generos.filter((g) => {
    const q = filter.trim().toLowerCase();
    if (!q) return true;
    return (
      g.Nome.toLowerCase().includes(q) ||
      g.Descricao.toLowerCase().includes(q) ||
      g.Categoria.toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setEditingId(null);
    setNome('');
    setDescricao('');
    setCategoria('Internacional');
    setFormOpen(true);
  };

  const openEdit = (g: Genero) => {
    setEditingId(g.idGenero);
    setNome(g.Nome);
    setDescricao(g.Descricao);
    setCategoria(g.Categoria);
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !descricao.trim()) {
      onNotify('error', 'Nome e descrição do gênero são obrigatórios.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        Nome: nome.trim(),
        Descricao: descricao.trim(),
        Categoria: categoria,
      };
      if (editingId) {
        const res = await api.updateGenero(editingId, payload);
        onNotify('success', res.message || 'Gênero atualizado!');
      } else {
        const res = await api.createGenero(payload);
        onNotify('success', res.message || 'Gênero cadastrado!');
        onCelebrate();
      }
      setFormOpen(false);
      await onDataChanged();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Erro ao salvar gênero.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Gestão de Gêneros
          </h1>
          <p className="mt-1 text-sm text-[#A6A2B8]">
            Cadastre e edite os gêneros musicais internacionais e brasileiros do acervo.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 font-display text-xs font-bold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
        >
          <Plus size={16} />
          Novo Gênero
        </button>
      </div>

      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-genero-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#13111C] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 id="modal-genero-title" className="font-display text-xl font-bold text-white">
                {editingId ? `Editar Gênero #${editingId}` : 'Cadastrar Novo Gênero'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#A6A2B8] hover:bg-white/10 hover:text-white"
                aria-label="Fechar formulário"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="genero-nome" className="block text-xs font-medium text-[#C7C3D8]">
                  Nome do Gênero *
                </label>
                <input
                  id="genero-nome"
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: Synthwave"
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#0B0A10] px-3.5 py-2 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-[#C7C3D8]">
                  Categoria *
                </span>
                <div role="group" aria-label="Categoria do gênero" className="mt-1.5 grid grid-cols-2 gap-2">
                  {(['Internacional', 'Brasileiro'] as CategoriaGenero[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={categoria === cat}
                      onClick={() => setCategoria(cat)}
                      className={`min-h-[40px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                        categoria === cat
                          ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-[#0B0A10]'
                          : 'border-white/12 bg-[#0B0A10] text-[#C7C3D8]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="genero-descricao" className="block text-xs font-medium text-[#C7C3D8]">
                  Descrição *
                </label>
                <textarea
                  id="genero-descricao"
                  rows={3}
                  required
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Descreva a sonoridade e atmosfera do gênero..."
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#0B0A10] p-3.5 text-sm text-white placeholder-[#6D6880] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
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
                  {saving ? 'Salvando...' : editingId ? 'Salvar Alterações' : 'Cadastrar Gênero'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
              placeholder="Filtrar gêneros..."
              className="w-full rounded-xl border border-white/10 bg-[#0B0A10] py-2 pr-3.5 pl-9 text-xs text-white placeholder-[#6D6880] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
          <span className="font-mono text-xs text-[#A6A2B8]">
            {filteredGeneros.length} de {generos.length} gêneros
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs font-medium text-[#A6A2B8]">
              <tr>
                <th className="px-4 py-3 font-mono">ID</th>
                <th className="px-4 py-3">Gênero</th>
                <th className="px-4 py-3">Categoria</th>
                <th className="px-4 py-3">Descrição</th>
                <th className="px-4 py-3 text-right">Faixas</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {filteredGeneros.map((g) => (
                <tr key={g.idGenero} className="transition-colors hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-mono text-xs text-[#A6A2B8]">
                    #{String(g.idGenero).padStart(2, '0')}
                  </td>
                  <td className="px-4 py-3 font-semibold text-white">{g.Nome}</td>
                  <td className="px-4 py-3 text-xs text-[#C7C3D8]">{g.Categoria}</td>
                  <td className="max-w-md px-4 py-3 text-xs text-[#A6A2B8]">{g.Descricao}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-[var(--accent-secondary)]">
                    {g.totalMusicas ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(g)}
                      className="rounded-lg border border-white/12 p-1.5 text-[#C7C3D8] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]"
                      title="Editar gênero"
                      aria-label={`Editar ${g.Nome}`}
                    >
                      <Pencil size={14} />
                    </button>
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
