import React, { useMemo, useState } from 'react';
import { Check, KeyRound, Mail, Save, ShieldCheck, User } from 'lucide-react';
import { api } from '../lib/api';
import { getAvatarById, POP_AVATARS } from '../lib/avatars';
import { formatDateBR } from '../lib/musicHelpers';
import type { Usuario } from '../types';
import { UserAvatar } from './UserAvatar';

interface ProfileViewProps {
  user: Usuario;
  onUserUpdated: (user: Usuario) => void;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onUserUpdated,
  onNotify,
}) => {
  const [nome, setNome] = useState(user.Nome);
  const [email, setEmail] = useState(user.Email);
  const [novaSenha, setNovaSenha] = useState('');
  const [avatarId, setAvatarId] = useState<string | null>(user.AvatarId ?? null);
  const [nucleoTab, setNucleoTab] = useState<'Todos' | 'Brasileiro' | 'Internacional'>('Todos');
  const [saving, setSaving] = useState(false);

  const visibleAvatars = useMemo(() => {
    if (nucleoTab === 'Todos') return POP_AVATARS;
    return POP_AVATARS.filter((a) => a.nucleo === nucleoTab);
  }, [nucleoTab]);

  const selectedAvatar = getAvatarById(avatarId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateProfile({
        Nome: nome,
        Email: email,
        AvatarId: avatarId,
        NovaSenha: novaSenha.trim() ? novaSenha : undefined,
      });
      onUserUpdated(res.user);
      setNovaSenha('');
      onNotify('success', res.message || 'Perfil atualizado com sucesso!');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Erro ao atualizar perfil.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
          Meu Perfil
        </h1>
        <p className="mt-1 text-sm text-[#A6A2B8]">
          Personalize seu avatar pop e atualize suas informações pessoais.
        </p>
      </div>

      {/* Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#13111C] p-5">
        <div className="flex items-center gap-4">
          <UserAvatar nome={nome || user.Nome} avatarId={avatarId} size="lg" />
          <div>
            <h2 className="font-display text-base font-bold text-white">
              {nome || user.Nome}
            </h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#A6A2B8]">
              <span>{user.TipoUsuario === 'Admin' ? 'Administrador' : 'Usuário Comum'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">ID #{user.idUsuario}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">Desde {formatDateBR(user.DataCadastro)}</span>
            </div>
            {selectedAvatar && (
              <p className="mt-1 text-xs font-medium text-[var(--accent-secondary)]">
                Avatar ativo: {selectedAvatar.nome} ({selectedAvatar.nucleo})
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#00E676]">
          <ShieldCheck size={15} />
          <span>Conta Ativa</span>
        </div>
      </div>

      {/* Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-white/10 bg-[#13111C] p-6"
      >
        {/* Pop Artist Avatar Picker */}
        <div className="space-y-4 border-b border-white/10 pb-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Escolher Avatar Pop
              </h3>
              <p className="text-xs text-[#A6A2B8]">
                Selecione ícones do pop brasileiro ou internacional para o seu perfil.
              </p>
            </div>

            <div role="tablist" aria-label="Núcleo dos artistas" className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B0A10] p-1 self-start">
              {(['Todos', 'Brasileiro', 'Internacional'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={nucleoTab === tab}
                  onClick={() => setNucleoTab(tab)}
                  className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    nucleoTab === tab
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[#A6A2B8] hover:text-white'
                  }`}
                >
                  {tab === 'Todos' ? 'Todos (8)' : tab === 'Brasileiro' ? 'Brasil (4)' : 'Internacional (4)'}
                </button>
              ))}
            </div>
          </div>

          <div role="group" aria-label="Lista de avatares pop" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {visibleAvatars.map((avatar) => {
              const isSelected = avatarId === avatar.id;
              return (
                <button
                  key={avatar.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setAvatarId(avatar.id)}
                  className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition-all duration-150 ${
                    isSelected
                      ? 'border-[var(--accent-secondary)] bg-[#1A1726] ring-1 ring-[var(--accent-secondary)]'
                      : 'border-white/10 bg-[#0B0A10] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-[#0B0A10]">
                    <img
                      src={avatar.imagePath}
                      alt={avatar.nome}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top transition-transform duration-200 group-hover:scale-105"
                    />
                    {isSelected && (
                      <div className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-secondary)] text-[#0B0A10] shadow-md">
                        <Check size={14} strokeWidth={3} />
                      </div>
                    )}
                  </div>
                  <div className="p-2.5">
                    <div className="font-display text-xs font-bold text-white truncate">
                      {avatar.nome}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#A6A2B8] truncate">
                      {avatar.nucleo} · {avatar.estilo.split(' · ')[0]}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {avatarId && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setAvatarId(null)}
                className="text-xs font-medium text-[#A6A2B8] transition-colors hover:text-white"
              >
                Remover avatar e usar apenas iniciais
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="perfil-nome" className="block text-xs font-medium text-[#C7C3D8]">
              Nome Completo
            </label>
            <div className="relative mt-1.5">
              <User
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#A6A2B8]"
              />
              <input
                id="perfil-nome"
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-[#0B0A10] py-2.5 pr-4 pl-10 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="perfil-email" className="block text-xs font-medium text-[#C7C3D8]">
              E-mail
            </label>
            <div className="relative mt-1.5">
              <Mail
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#A6A2B8]"
              />
              <input
                id="perfil-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-[#0B0A10] py-2.5 pr-4 pl-10 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="perfil-senha" className="block text-xs font-medium text-[#C7C3D8]">
            Nova Senha (opcional — deixe em branco para manter a atual)
          </label>
          <div className="relative mt-1.5">
            <KeyRound
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#A6A2B8]"
            />
            <input
              id="perfil-senha"
              type="password"
              minLength={6}
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              placeholder="Mínimo de 6 caracteres"
              className="w-full rounded-xl border border-white/12 bg-[#0B0A10] py-2.5 pr-4 pl-10 text-sm text-white placeholder-[#6D6880] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 font-display text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </form>
    </div>
  );
};

