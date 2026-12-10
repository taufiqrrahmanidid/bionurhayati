import { Settings2 } from 'lucide-react';
import { ASSET_PATHS } from '../data/defaultContent';
import { getUiStrings } from '../data/uiStrings';
import type { CompanyProfileData, Language, ProductCategory } from '../types/cms';
import { LanguageSwitcher } from './FlagIcons';

interface FooterProps {
  profile: CompanyProfileData;
  lang: Language;
  onLangChange: (lang: Language) => void;
  onSelectProductCategory: (cat: ProductCategory) => void;
  onOpenCms: () => void;
}

export function Footer({
  profile,
  lang,
  onLangChange,
  onSelectProductCategory,
  onOpenCms,
}: FooterProps) {
  const t = getUiStrings(lang);
  const cleanWa = profile.whatsappNumber.replace(/[^0-9]/g, '') || '628113337383';
  const coverage = lang === 'id' ? profile.serviceCoverageId : profile.serviceCoverageEn;

  return (
    <footer className="bg-[#062129] text-white pt-14 pb-10">
      <div className="w-full px-[7%]">
        <div className="grid md:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 p-1.5 flex items-center justify-center shrink-0">
                <img
                  src={ASSET_PATHS.logo}
                  alt={profile.companyName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="font-display font-extrabold text-base tracking-tight text-white">
                  {profile.companyName}
                </p>
                <p className="text-xs text-emerald-300 font-medium">{profile.tagline}</p>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md text-justify">
              {t.footer.description}
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="font-display font-bold text-sm text-white">
              {t.footer.colSolutions}
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <a
                  href="#produk"
                  onClick={() => onSelectProductCategory('fertilizer')}
                  className="hover:text-white transition-colors"
                >
                  {lang === 'id'
                    ? 'Pupuk Organik Padat (POP) & Cair (POC) — N ±10%'
                    : 'Solid (POP) & Liquid (POC) Organic Fertilizers — N ±10%'}
                </a>
              </li>
              <li>
                <a href="#teknologi" className="hover:text-white transition-colors">
                  {lang === 'id'
                    ? 'Sistem IPAL EWWTP & EWTP (50–520 m³/hari)'
                    : 'EWWTP & EWTP Treatment Systems (50–520 m³/day)'}
                </a>
              </li>
              <li>
                <a href="#layanan" className="hover:text-white transition-colors">
                  {lang === 'id'
                    ? 'Pengelolaan Limbah Peternakan & Protein BSF'
                    : 'Livestock Waste Treatment & BSF Protein Bioconversion'}
                </a>
              </li>
              <li>
                <a
                  href="#produk"
                  onClick={() => onSelectProductCategory('seawater')}
                  className="hover:text-white transition-colors"
                >
                  {lang === 'id'
                    ? 'Pasta Magnesium Chlorida & Sanitasi Air Laut'
                    : 'Magnesium Chloride Paste & Seawater Hygiene'}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-display font-bold text-sm text-white">
              {t.footer.colContact}
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                Email:{' '}
                <a
                  href={`mailto:${profile.email}`}
                  className="text-white underline underline-offset-4 hover:text-emerald-300"
                >
                  {profile.email}
                </a>
              </li>
              <li>
                WhatsApp:{' '}
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono tabular-nums text-white underline underline-offset-4 hover:text-emerald-300"
                >
                  {profile.whatsappDisplay}
                </a>
              </li>
              <li className="text-slate-400">{coverage}</li>
            </ul>

            <div className="pt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenCms}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-white transition-colors"
              >
                <Settings2 className="w-3.5 h-3.5" />
                <span>{t.footer.cmsLink}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {profile.companyName} — {profile.tagline}.{' '}
            {t.footer.rights}
          </p>
          <LanguageSwitcher lang={lang} onLangChange={onLangChange} variant="dark" />
        </div>
      </div>
    </footer>
  );
}
