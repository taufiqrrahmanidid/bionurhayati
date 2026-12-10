import type { Language } from '../types/cms';

export function FlagID({ className = 'w-4 h-3' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 16"
      aria-hidden="true"
      className={`${className} rounded-[2px] shrink-0 ring-1 ring-black/10`}
    >
      <rect width="24" height="8" fill="#CE1126" />
      <rect y="8" width="24" height="8" fill="#FFFFFF" />
    </svg>
  );
}

export function FlagEN({ className = 'w-4 h-3' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 16"
      aria-hidden="true"
      className={`${className} rounded-[2px] shrink-0 ring-1 ring-black/10`}
    >
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.6" />
      <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5" />
      <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
    </svg>
  );
}

interface LanguageSwitcherProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  variant?: 'light' | 'dark';
}

export function LanguageSwitcher({
  lang,
  onLangChange,
  variant = 'light',
}: LanguageSwitcherProps) {
  const containerClass =
    variant === 'dark'
      ? 'inline-flex items-center p-1 bg-white/10 rounded-lg border border-white/10'
      : 'inline-flex items-center p-1 bg-slate-200/75 rounded-lg';

  const activeClass =
    variant === 'dark'
      ? 'bg-white text-[#0A3540] shadow-xs'
      : 'bg-white text-[#0A3540] shadow-xs';

  const inactiveClass =
    variant === 'dark'
      ? 'text-slate-300 hover:text-white'
      : 'text-slate-600 hover:text-[#0A3540]';

  return (
    <div role="group" aria-label="Language switcher" className={containerClass}>
      <button
        type="button"
        onClick={() => onLangChange('id')}
        aria-pressed={lang === 'id'}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
          lang === 'id' ? activeClass : inactiveClass
        }`}
      >
        <FlagID />
        <span>ID</span>
      </button>
      <button
        type="button"
        onClick={() => onLangChange('en')}
        aria-pressed={lang === 'en'}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
          lang === 'en' ? activeClass : inactiveClass
        }`}
      >
        <FlagEN />
        <span>EN</span>
      </button>
    </div>
  );
}
