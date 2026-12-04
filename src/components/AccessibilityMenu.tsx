import React, { useEffect, useState } from 'react';
import { Accessibility, Contrast, Eye, RotateCcw, Sparkles, Type, X } from 'lucide-react';
import { useLanguage } from '../lib/i18n';

export interface AccessibilityPrefs {
  highContrast: boolean;
  largeFont: boolean;
  reduceMotion: boolean;
  relaxedSpacing: boolean;
}

const STORAGE_KEY = 'mtb_a11y_prefs';

const DEFAULT_PREFS: AccessibilityPrefs = {
  highContrast: false,
  largeFont: false,
  reduceMotion: false,
  relaxedSpacing: false,
};

function loadPrefs(): AccessibilityPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<AccessibilityPrefs>;
    return {
      highContrast: Boolean(parsed.highContrast),
      largeFont: Boolean(parsed.largeFont),
      reduceMotion: Boolean(parsed.reduceMotion),
      relaxedSpacing: Boolean(parsed.relaxedSpacing),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function applyAccessibilityPrefs(prefs: AccessibilityPrefs): void {
  const root = document.documentElement;
  if (prefs.highContrast) root.setAttribute('data-a11y-contrast', 'high');
  else root.removeAttribute('data-a11y-contrast');

  if (prefs.largeFont) root.setAttribute('data-a11y-font', 'large');
  else root.removeAttribute('data-a11y-font');

  if (prefs.reduceMotion) root.setAttribute('data-a11y-motion', 'reduce');
  else root.removeAttribute('data-a11y-motion');

  if (prefs.relaxedSpacing) root.setAttribute('data-a11y-spacing', 'relaxed');
  else root.removeAttribute('data-a11y-spacing');
}

interface AccessibilityMenuProps {
  compact?: boolean;
}

export const AccessibilityMenu: React.FC<AccessibilityMenuProps> = ({ compact = false }) => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(loadPrefs);

  useEffect(() => {
    applyAccessibilityPrefs(prefs);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage errors
    }
  }, [prefs]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const activeCount = Object.values(prefs).filter(Boolean).length;

  const toggle = (key: keyof AccessibilityPrefs) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t('accessibilityTitle')}
        title={t('accessibilityTitle')}
        className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
          activeCount > 0
            ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)]/15 text-[var(--accent-secondary)]'
            : 'border-white/15 bg-[#13111C] text-[#F4F3F8] hover:border-[var(--accent-secondary)] hover:text-white'
        }`}
      >
        <Accessibility size={16} aria-hidden="true" />
        <span className={compact ? 'hidden sm:inline' : ''}>{t('accessibility')}</span>
        {activeCount > 0 && (
          <span className="font-mono text-[11px]">({activeCount})</span>
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="a11y-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/20 bg-[#13111C] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <Accessibility size={20} className="text-[var(--accent-secondary)]" aria-hidden="true" />
                <h2 id="a11y-dialog-title" className="font-display text-lg font-bold text-white">
                  {t('accessibilityTitle')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A6A2B8] hover:bg-white/10 hover:text-white"
                aria-label="Fechar painel de acessibilidade"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {[
                {
                  key: 'highContrast' as const,
                  icon: Contrast,
                  title: 'Alto Contraste',
                  desc: 'Aumenta o contraste entre textos, bordas e botões.',
                },
                {
                  key: 'largeFont' as const,
                  icon: Type,
                  title: 'Texto Ampliado',
                  desc: 'Amplia o tamanho base da tipografia e letras de músicas.',
                },
                {
                  key: 'reduceMotion' as const,
                  icon: Sparkles,
                  title: 'Reduzir Movimento',
                  desc: 'Pausa animações do vinil, equalizador e confetes.',
                },
                {
                  key: 'relaxedSpacing' as const,
                  icon: Eye,
                  title: 'Espaçamento de Leitura',
                  desc: 'Amplia espaçamento entre letras, palavras e linhas.',
                },
              ].map((item) => {
                const Icon = item.icon;
                const enabled = prefs[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => toggle(item.key)}
                    className={`flex min-h-[56px] w-full items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left transition-colors ${
                      enabled
                        ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)]/12'
                        : 'border-white/12 bg-[#0B0A10] hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Icon
                        size={18}
                        className={`mt-0.5 shrink-0 ${
                          enabled ? 'text-[var(--accent-secondary)]' : 'text-[#A6A2B8]'
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <div className="text-sm font-semibold text-white">{item.title}</div>
                        <div className="text-xs text-[#A6A2B8]">{item.desc}</div>
                      </div>
                    </div>

                    <span
                      className={`font-mono text-xs font-bold whitespace-nowrap ${
                        enabled ? 'text-[var(--accent-secondary)]' : 'text-[#A6A2B8]'
                      }`}
                    >
                      {enabled ? 'Ligado' : 'Desligado'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-xl border border-white/10 bg-[#0B0A10] p-3.5 text-xs text-[#A6A2B8]">
              <p className="font-semibold text-white">Atalhos de Teclado</p>
              <p className="mt-1">
                Use <kbd className="rounded border border-white/20 px-1.5 py-0.5 font-mono text-[11px] text-white">Tab</kbd> para navegar,{' '}
                <kbd className="rounded border border-white/20 px-1.5 py-0.5 font-mono text-[11px] text-white">Enter</kbd> para ativar e{' '}
                <kbd className="rounded border border-white/20 px-1.5 py-0.5 font-mono text-[11px] text-white">Esc</kbd> para fechar janelas.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setPrefs(DEFAULT_PREFS)}
                disabled={activeCount === 0}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/12 px-3.5 py-2 text-xs font-semibold text-[#C7C3D8] hover:bg-white/5 disabled:opacity-40"
              >
                <RotateCcw size={14} aria-hidden="true" />
                Restaurar padrão
              </button>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-[40px] rounded-xl bg-[var(--accent-primary)] px-5 py-2 font-display text-xs font-bold text-white hover:opacity-90"
              >
                Concluir
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
