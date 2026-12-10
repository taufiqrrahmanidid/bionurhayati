import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ASSET_PATHS } from '../data/defaultContent';
import { getUiStrings } from '../data/uiStrings';
import type { ViewportInfo } from '../hooks/useViewport';
import type { Language } from '../types/cms';
import { LanguageSwitcher } from './FlagIcons';

interface NavbarProps {
  companyName: string;
  lang: Language;
  viewport: ViewportInfo;
  onLangChange: (lang: Language) => void;
}

export function Navbar({ companyName, lang, viewport, onLangChange }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = getUiStrings(lang);

  useEffect(() => {
    if (viewport.device === 'desktop' && mobileOpen) {
      setMobileOpen(false);
    }
  }, [viewport.device, mobileOpen]);

  const navLinks = [
    { href: '#tentang', label: t.nav.about },
    { href: '#layanan', label: t.nav.services },
    { href: '#teknologi', label: t.nav.technology },
    { href: '#produk', label: t.nav.products },
    { href: '#kontak', label: t.nav.contact },
  ];

  const headerHeightClass = viewport.isCompactLandscape
    ? 'h-12'
    : 'h-16 sm:h-[72px]';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="w-full px-[7%]">
        <div className={`${headerHeightClass} flex items-center justify-between gap-6 lg:gap-8`}>
          {/* Zone 1: Single-line brand mark */}
          <a
            href="#beranda"
            className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E7F4C] rounded-lg"
          >
            <img
              src={ASSET_PATHS.logo}
              alt={companyName}
              referrerPolicy="no-referrer"
              className={`${
                viewport.isCompactLandscape ? 'w-7 h-7' : 'w-8 h-8 sm:w-9 sm:h-9'
              } object-contain shrink-0`}
            />
            <span className="font-display font-extrabold text-sm sm:text-base tracking-tight text-[#0A3540] whitespace-nowrap shrink-0">
              {companyName}
            </span>
          </a>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="py-1 hover:text-[#0A3540] transition-colors duration-150 whitespace-nowrap shrink-0 relative after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#1E7F4C] hover:after:w-full after:transition-all after:duration-200"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single primary CTA on desktop, menu toggle on mobile/tablet */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#kontak"
              className="hidden lg:inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#0A3540] hover:bg-[#156275] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1E7F4C]"
            >
              {t.nav.cta}
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#0A3540] hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E7F4C]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile/Tablet Navigation Drawer (adapts 2-col in landscape) */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-[7%] pt-3 pb-4 space-y-3 max-h-[82vh] overflow-y-auto">
          <nav
            className={
              viewport.orientation === 'landscape'
                ? 'grid grid-cols-2 sm:grid-cols-3 gap-1.5'
                : 'flex flex-col space-y-1'
            }
          >
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-[#F2F8F9] hover:text-[#0A3540] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
            <LanguageSwitcher lang={lang} onLangChange={onLangChange} />

            <a
              href="#kontak"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#1E7F4C] hover:bg-[#166039] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {t.nav.cta}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
