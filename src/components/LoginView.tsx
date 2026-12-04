import React, { useState } from 'react';
import { AlertCircle, Disc3, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { api } from '../lib/api';
import { useLanguage } from '../lib/i18n';
import { ASSETS } from '../lib/musicHelpers';
import type { Usuario } from '../types';
import { AccessibilityMenu } from './AccessibilityMenu';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MtbLogo } from './MtbLogo';

interface LoginViewProps {
  onLoginSuccess: (token: string, user: Usuario) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await api.login(email, senha);
      onLoginSuccess(res.token, res.user);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao autenticar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0A10] text-[#F4F3F8] lg:grid lg:grid-cols-2 lg:items-stretch">
      <a
        href="#login-form-panel"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#CCFF00] focus:px-4 focus:py-2.5 focus:font-display focus:text-xs focus:font-bold focus:text-[#0B0A10]"
      >
        {t('skipToLogin')}
      </a>

      {/* Left Column: Visual Collage */}
      <div className="relative hidden overflow-hidden border-r border-white/10 lg:block">
        <img
          src={ASSETS.loginCollage}
          alt="Discos de vinil, fitas cassete e fones de estúdio em iluminação neon"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A10] via-[#0B0A10]/55 to-[#0B0A10]/20" />
        <div className="absolute inset-x-0 bottom-0 p-10">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#CCFF00]">
            <Disc3 size={18} aria-hidden="true" />
            <span>{t('loginHeroTag')}</span>
          </div>
          <h1 className="mt-3 max-w-lg font-display text-4xl font-extrabold leading-tight tracking-tight text-white">
            {t('loginHeroTitle')}
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#C7C3D8]">
            {t('loginHeroDesc')}
          </p>
        </div>
      </div>

      {/* Right Column: Auth Form */}
      <main
        id="login-form-panel"
        tabIndex={-1}
        className="relative flex min-h-screen flex-col justify-center px-6 py-12 focus:outline-none sm:px-12 lg:px-16"
      >
        <div className="mx-auto w-full max-w-md">
          {/* Brand Logo, Language & Accessibility trigger */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <MtbLogo size="lg" />
            <div className="flex items-center gap-2">
              <LanguageSwitcher variant="compact" />
              <AccessibilityMenu compact />
            </div>
          </div>

          <div className="mt-8">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white">
              {t('loginTitle')}
            </h2>
            <p className="mt-2 text-sm text-[#A6A2B8]">
              {t('loginSubtitle')}
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-3 rounded-xl border border-[#FF2A85]/60 bg-[#FF2A85]/10 px-4 py-3 text-sm text-[#FFD6E7]"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-[#FF2A85]" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-[#C7C3D8]">
                {t('emailLabel')}
              </label>
              <div className="relative mt-1.5">
                <Mail
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#A6A2B8]"
                />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@email.com"
                  className="w-full rounded-xl border border-white/12 bg-[#13111C] py-2.5 pr-4 pl-10 text-sm text-white placeholder-[#6D6880] transition-colors focus:border-[#FF2A85] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-senha" className="block text-xs font-medium text-[#C7C3D8]">
                {t('passwordLabel')}
              </label>
              <div className="relative mt-1.5">
                <Lock
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#A6A2B8]"
                />
                <input
                  id="login-senha"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/12 bg-[#13111C] py-2.5 pr-11 pl-10 text-sm text-white placeholder-[#6D6880] transition-colors focus:border-[#FF2A85] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? t('hidePassword') : t('showPassword')}
                  className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#A6A2B8] transition-colors hover:bg-white/10 hover:text-white"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center rounded-xl bg-[#FF2A85] px-5 py-3 font-display text-sm font-bold text-white transition-all duration-150 hover:bg-[#ff4293] active:scale-[0.99] disabled:opacity-60"
            >
              {loading ? t('loginSubmitting') : t('loginSubmit')}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};
