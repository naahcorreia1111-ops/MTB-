import React, { useEffect, useState } from 'react';
import { CheckCircle2, Pencil, Plus, Power, Shield, User, X, XCircle } from 'lucide-react';
import { api } from '../lib/api';
import { POP_AVATARS } from '../lib/avatars';
import { formatDateBR } from '../lib/musicHelpers';
import type { TipoUsuario, Usuario } from '../types';
import { UserAvatar } from './UserAvatar';

interface AdminUsuariosViewProps {
  currentUserId: number;
  onNotify: (type: 'success' | 'error', text: string) => void;
  onCelebrate: () => void;
}

export const AdminUsuariosView: React.FC<AdminUsuariosViewProps> = ({
  currentUserId,
  onNotify,
  onCelebrate,
}) => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [tipoUsuario, setTipoUsuario] = useState<TipoUsuario>('Comum');
  const [ativo, setAtivo] = useState(true);
  const [avatarId, setAvatarId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadUsuarios = async () => {
    setLoading(true);
    try {
      const res = await api.listUsuarios();
      setUsuarios(res.usuarios);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Erro ao carregar usuários.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUsuarios();
  }, []);

  useEffect(() => {
    if (!formOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFormOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [formOpen]);

  const openCreate = () => {
    setEditingId(null);
    setNome('');
    setEmail('');
    setSenha('');
    setTipoUsuario('Comum');
    setAtivo(true);
    setAvatarId(null);
    setFormOpen(true);
  };

  const openEdit = (u: Usuario) => {
    setEditingId(u.idUsuario);
    setNome(u.Nome);
    setEmail(u.Email);
    setSenha('');
    setTipoUsuario(u.TipoUsuario);
    setAtivo(u.Ativo);
    setAvatarId(u.AvatarId ?? null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !email.trim()) {
      onNotify('error', 'Nome e E-mail são obrigatórios.');
      return;
    }
    if (!editingId && senha.length < 6) {
      onNotify('error', 'Informe uma senha com pelo menos 6 caracteres.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const res = await api.updateUsuario(editingId, {
          Nome: nome.trim(),
          Email: email.trim(),
          TipoUsuario: tipoUsuario,
          Ativo: ativo,
          AvatarId: avatarId,
          NovaSenha: senha.trim() ? senha : undefined,
        });
        onNotify('success', res.message || 'Usuário atualizado!');
      } else {
        const res = await api.createUsuario({
          Nome: nome.trim(),
          Email: email.trim(),
          Senha: senha,
          TipoUsuario: tipoUsuario,
          Ativo: ativo,
          AvatarId: avatarId,
        });
        onNotify('success', res.message || 'Usuário cadastrado!');
        onCelebrate();
      }
      setFormOpen(false);
      await loadUsuarios();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Erro ao salvar usuário.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (u: Usuario) => {
    try {
      const res = await api.toggleUsuarioStatus(u.idUsuario, !u.Ativo);
      onNotify('success', res.message);
      await loadUsuarios();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Erro ao alterar status.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Gestão de Usuários
          </h1>
          <p className="mt-1 text-sm text-[#A6A2B8]">
            Gerencie permissões (Admin ou Comum), cadastre contas e ative ou desative acessos.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 font-display text-xs font-bold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
        >
          <Plus size={16} />
          Novo Usuário
        </button>
      </div>

      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-usuario-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#13111C] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 id="modal-usuario-title" className="font-display text-xl font-bold text-white">
                {editingId ? `Editar Usuário #${editingId}` : 'Cadastrar Novo Usuário'}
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
                <label htmlFor="usuario-nome" className="block text-xs font-medium text-[#C7C3D8]">
                  Nome Completo *
                </label>
                <input
                  id="usuario-nome"
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#0B0A10] px-3.5 py-2 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="usuario-email" className="block text-xs font-medium text-[#C7C3D8]">
                  E-mail *
                </label>
                <input
                  id="usuario-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#0B0A10] px-3.5 py-2 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="usuario-senha" className="block text-xs font-medium text-[#C7C3D8]">
                  {editingId ? 'Nova Senha (deixe em branco para manter)' : 'Senha (mín. 6 caracteres) *'}
                </label>
                <input
                  id="usuario-senha"
                  type="password"
                  required={!editingId}
                  minLength={6}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#0B0A10] px-3.5 py-2 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-medium text-[#C7C3D8]">
                    Perfil de Acesso
                  </span>
                  <div role="group" aria-label="Perfil de acesso" className="mt-1.5 grid grid-cols-2 gap-2">
                    {(['Comum', 'Admin'] as TipoUsuario[]).map((tipo) => (
                      <button
                        key={tipo}
                        type="button"
                        aria-pressed={tipoUsuario === tipo}
                        onClick={() => setTipoUsuario(tipo)}
                        className={`min-h-[40px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                          tipoUsuario === tipo
                            ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-[#0B0A10]'
                            : 'border-white/12 bg-[#0B0A10] text-[#C7C3D8]'
                        }`}
                      >
                        {tipo}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#C7C3D8]">
                    Status da Conta
                  </span>
                  <button
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => setAtivo((prev) => !prev)}
                    className={`mt-1.5 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      ativo
                        ? 'border-[#00E676]/50 bg-[#00E676]/15 text-[#00E676]'
                        : 'border-[#FF2A85]/50 bg-[#FF2A85]/15 text-[#FF85B8]'
                    }`}
                  >
                    {ativo ? 'Ativo' : 'Desativado'}
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-[#C7C3D8]">
                    Avatar Pop (opcional)
                  </label>
                  {avatarId && (
                    <button
                      type="button"
                      onClick={() => setAvatarId(null)}
                      className="text-[11px] text-[#A6A2B8] hover:text-white"
                    >
                      Usar iniciais
                    </button>
                  )}
                </div>
                <div className="toca-scroll mt-2 flex items-center gap-2 overflow-x-auto pb-1">
                  {POP_AVATARS.map((av) => {
                    const selected = avatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setAvatarId(selected ? null : av.id)}
                        title={`${av.nome} (${av.nucleo})`}
                        className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border transition-all ${
                          selected
                            ? 'border-[var(--accent-secondary)] ring-2 ring-[var(--accent-secondary)] scale-105'
                            : 'border-white/15 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={av.imagePath}
                          alt={av.nome}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                      </button>
                    );
                  })}
                </div>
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
                  {saving ? 'Salvando...' : editingId ? 'Salvar Alterações' : 'Cadastrar Usuário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-[#13111C]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs font-medium text-[#A6A2B8]">
              <tr>
                <th className="px-4 py-3 font-mono">ID</th>
                <th className="px-4 py-3">Usuário</th>
                <th className="px-4 py-3">Perfil</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Cadastro</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-xs text-[#A6A2B8]">
                    Carregando usuários...
                  </td>
                </tr>
              ) : (
                usuarios.map((u) => {
                  const isSelf = u.idUsuario === currentUserId;
                  return (
                    <tr key={u.idUsuario} className="transition-colors hover:bg-white/[0.03]">
                      <td className="px-4 py-3 font-mono text-xs text-[#A6A2B8]">
                        #{String(u.idUsuario).padStart(2, '0')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar nome={u.Nome} avatarId={u.AvatarId} size="sm" />
                          <div>
                            <div className="font-semibold text-white">
                              {u.Nome} {isSelf && <span className="text-xs text-[var(--accent-secondary)]">(Você)</span>}
                            </div>
                            <div className="text-xs text-[#A6A2B8]">{u.Email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D6D2E6]">
                          {u.TipoUsuario === 'Admin' ? (
                            <Shield size={13} className="text-[var(--accent-secondary)]" />
                          ) : (
                            <User size={13} className="text-[#A6A2B8]" />
                          )}
                          {u.TipoUsuario}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {u.Ativo ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00E676]">
                            <CheckCircle2 size={14} />
                            Ativo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF85B8]">
                            <XCircle size={14} />
                            Desativado
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#A6A2B8]">
                        {formatDateBR(u.DataCadastro)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(u)}
                            className="rounded-lg border border-white/12 p-1.5 text-[#C7C3D8] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]"
                            title="Editar usuário"
                            aria-label={`Editar ${u.Nome}`}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleToggleStatus(u)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40 ${
                              u.Ativo
                                ? 'border-white/12 text-[#FF85B8] hover:border-[#FF2A85]'
                                : 'border-white/12 text-[#00E676] hover:border-[#00E676]'
                            }`}
                            title={u.Ativo ? 'Desativar conta' : 'Ativar conta'}
                          >
                            <Power size={13} />
                            {u.Ativo ? 'Desativar' : 'Ativar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
