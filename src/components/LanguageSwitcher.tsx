import React, { useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { LOCALE_OPTIONS, useLanguage, type AppLocale } from '../lib/i18n';

interface LanguageSwitcherProps {
  variant?: 'sidebar' | 'compact';
  onChanged?: (locale: AppLocale) => void;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'sidebar',
  onChanged,
}) => {
  const { locale, setLocale, currentOption, t } = useLanguage();
  const [open, setOpen] = useState(false);

  const handleSelect = (code: AppLocale) => {
    setLocale(code);
    setOpen(false);
    onChanged?.(code);
  };

  if (variant === 'compact') {
    return (
      <div
        role="group"
        aria-label={t('language')}
        className="inline-flex items-center rounded-xl border border-white/15 bg-[#13111C] p-1"
      >
        <Globe size={14} className="mx-1.5 text-[#A6A2B8]" aria-hidden="true" />
        {LOCALE_OPTIONS.map((opt) => {
          const active = locale === opt.code;
          return (
            <button
              key={opt.code}
              type="button"
              onClick={() => handleSelect(opt.code)}
              aria-pressed={active}
              title={opt.label}
              className={`min-h-[32px] rounded-lg px-2 py-1 font-mono text-[11px] font-bold transition-colors ${
                active
                  ? 'bg-[var(--accent-secondary)] text-[#0B0A10]'
                  : 'text-[#C7C3D8] hover:text-white'
              }`}
            >
              {opt.short}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="sidebar-language-options"
        className="flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-[#C7C3D8] transition-colors hover:bg-white/5 hover:text-white"
      >
        <span className="flex min-w-0 items-center gap-3">
          <Globe size={17} className="shrink-0" aria-hidden="true" />
          <span className="truncate">{t('language')}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent-secondary)]">
          <span>{currentOption.short}</span>
          <ChevronDown
            size={14}
            className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {open && (
        <div
          id="sidebar-language-options"
          role="radiogroup"
          aria-label={t('language')}
          className="space-y-1 rounded-xl border border-white/10 bg-[#0B0A10] p-1.5"
        >
          {LOCALE_OPTIONS.map((opt) => {
            const active = locale === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleSelect(opt.code)}
                className={`flex min-h-[38px] w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-xs transition-colors ${
                  active
                    ? 'bg-[var(--accent-secondary)]/15 font-semibold text-[var(--accent-secondary)]'
                    : 'text-[#C7C3D8] hover:bg-white/5 hover:text-white'
                }`}
              >
                <span>{opt.label}</span>
                {active && <Check size={14} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
