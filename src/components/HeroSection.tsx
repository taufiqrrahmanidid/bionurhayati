import React, { useState } from 'react';
import { ArrowRight, Droplets, ShieldCheck, Sprout } from 'lucide-react';
import { ASSET_PATHS } from '../data/defaultContent';
import { getUiStrings } from '../data/uiStrings';
import type { ViewportInfo } from '../hooks/useViewport';
import type { CompanyProfileData, Language, ProductCategory } from '../types/cms';
import { LanguageSwitcher } from './FlagIcons';

interface HeroSectionProps {
  profile: CompanyProfileData;
  lang: Language;
  viewport: ViewportInfo;
  onLangChange: (lang: Language) => void;
  onSelectProductCategory: (category: ProductCategory) => void;
}

interface HeroItem {
  id: 'waste' | 'agro' | 'seawater';
  href: string;
  src: string;
  alt: string;
  eyebrow: string;
  shortTab: string;
  title: string;
  detail: string;
  icon: React.ReactNode;
  onClick?: () => void;
}

function HeroVisualCard({
  item,
  aspectClass,
}: {
  item: HeroItem;
  aspectClass: string;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <a
      href={item.href}
      onClick={item.onClick}
      className={`group relative block w-full ${aspectClass} rounded-2xl overflow-hidden border border-slate-200 bg-[#0A3540] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E7F4C]`}
    >
      {!imgError ? (
        <img
          src={item.src}
          alt={item.alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#0A3540] to-[#1E7F4C]" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#062129]/92 via-[#062129]/45 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white">
        <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold mb-1">
          {item.icon}
          <span>{item.eyebrow}</span>
        </div>
        <h2 className="font-display font-bold text-sm sm:text-base leading-snug text-white">
          {item.title}
        </h2>
        <p className="text-xs text-slate-200/95 mt-1 leading-relaxed text-justify">
          {item.detail}
        </p>
      </div>
    </a>
  );
}

export function HeroSection({
  profile,
  lang,
  viewport,
  onLangChange,
  onSelectProductCategory,
}: HeroSectionProps) {
  const t = getUiStrings(lang);
  const [activePortraitCard, setActivePortraitCard] = useState<number>(0);

  const heroTitle = lang === 'id' ? profile.heroTitleId : profile.heroTitleEn;
  const heroSubtitle = lang === 'id' ? profile.heroSubtitleId : profile.heroSubtitleEn;

  const showcaseItems: HeroItem[] = [
    {
      id: 'waste',
      href: '#teknologi',
      src: ASSET_PATHS.techReactor,
      alt:
        lang === 'id'
          ? 'Teknologi Waste Treatment EWWTP dan EWTP PT. BIO NUR HAYATI'
          : 'PT. BIO NUR HAYATI EWWTP and EWTP Waste Treatment System',
      eyebrow: 'Waste Treatment · EWWTP & EWTP',
      shortTab: 'Waste Treatment',
      title:
        lang === 'id'
          ? 'Sistem Pengolahan Air Limbah & Purifikasi Air (50–520 m³/hari)'
          : 'Industrial Wastewater Treatment & Water Re-Use (50–520 m³/day)',
      detail:
        lang === 'id'
          ? 'Teknologi elektro-koagulasi cepat untuk mengolah air limbah industri dan purifikasi air bersih tanpa ketergantungan bahan kimia berbahaya.'
          : 'Rapid electro-coagulation reactors engineered for industrial wastewater treatment and clean water re-use without harsh chemical reliance.',
      icon: <Droplets className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'agro',
      href: '#produk',
      onClick: () => onSelectProductCategory('fertilizer'),
      src: ASSET_PATHS.organicAgro,
      alt:
        lang === 'id'
          ? 'Pupuk Organik Cair POC dan Pupuk Organik Padat POP Nitrogen 10%'
          : 'Liquid Organic Fertilizer POC and Solid Organic Fertilizer POP 10% Nitrogen',
      eyebrow: 'Agro · Nitrogen (N) ±10%',
      shortTab: lang === 'id' ? 'POC & POP' : 'Organic Fertilizer',
      title:
        lang === 'id'
          ? 'Pupuk Organik Cair (POC) & Padat (POP)'
          : 'Liquid (POC) & Solid (POP) Organic Fertilizers',
      detail:
        lang === 'id'
          ? 'Nutrisi organik lengkap berkadar Nitrogen ±10% untuk memulihkan kesuburan tanah dan meningkatkan produktivitas tanaman secara alami.'
          : 'Complete organic soil nutrients with ±10% Nitrogen restoring natural fertility and vigorous crop yield sustainably.',
      icon: <Sprout className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'seawater',
      href: '#produk',
      onClick: () => onSelectProductCategory('seawater'),
      src: ASSET_PATHS.seawaterMineral,
      alt:
        lang === 'id'
          ? 'Produk Ekstrak Air Laut: Pasta Magnesium Chloride, Hand Sanitizer dan Disinfectant Alami'
          : 'Pure Seawater Extracts: Magnesium Chloride Paste, Natural Hand Sanitizer and Disinfectant',
      eyebrow:
        lang === 'id'
          ? 'Ekstrak Murni Air Laut · Non-Alkohol'
          : 'Pure Seawater Extract · Alcohol-Free',
      shortTab: lang === 'id' ? 'Ekstrak Air Laut' : 'Seawater Extract',
      title:
        lang === 'id'
          ? 'Pasta Magnesium Chloride, Hand Sanitizer & Disinfectant Alami'
          : 'Magnesium Chloride Paste, Natural Hand Sanitizer & Disinfectant',
      detail:
        lang === 'id'
          ? 'Inovasi ekstrak murni air laut bebas alkohol untuk terapi transdermal magnesium dan sanitasi higienis yang lembut di kulit.'
          : 'Pure alcohol-free seawater mineral formulations for transdermal magnesium body care and gentle daily hygiene.',
      icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
    },
  ];

  const isLandscapeSplit =
    viewport.device === 'desktop' ||
    (viewport.orientation === 'landscape' && viewport.width >= 640);

  const isMobilePortrait =
    viewport.device === 'mobile' && viewport.orientation === 'portrait';

  return (
    <section
      id="beranda"
      className={`bg-[#FAFBF9] border-b border-slate-200/80 ${
        viewport.isCompactLandscape
          ? 'pt-4 pb-10'
          : 'pt-6 pb-14 sm:pt-8 sm:pb-20 lg:pt-10 lg:pb-24'
      }`}
    >
      <div className="w-full px-[7%]">
        {/* Hero Utility Bar: Quiet Kicker + Compact ID/EN Flag Switcher */}
        <div
          className={`flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 ${
            viewport.isCompactLandscape ? 'pb-4 mb-5' : 'pb-6 mb-8'
          }`}
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 font-medium">
            <span className="font-semibold text-[#0A3540]">{profile.companyName}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.tagline}</span>
          </div>

          <LanguageSwitcher lang={lang} onLangChange={onLangChange} />
        </div>

        {/* Adaptive Orientation-Aware Main Hero Split */}
        <div
          className={`grid gap-8 lg:gap-10 items-stretch ${
            isLandscapeSplit ? 'grid-cols-12' : 'grid-cols-1'
          }`}
        >
          <div
            className={`${
              isLandscapeSplit ? 'col-span-5' : 'col-span-1'
            } flex flex-col justify-center space-y-5`}
          >
            <p className="text-sm font-medium text-[#1E7F4C]">{t.hero.kicker}</p>

            <h1
              className={`font-display font-extrabold tracking-tight text-[#0A3540] leading-[1.1] ${
                viewport.isCompactLandscape
                  ? 'text-2xl sm:text-3xl'
                  : 'text-[clamp(1.9rem,3.3vw,3.2rem)]'
              }`}
            >
              {heroTitle}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed text-justify">
              {heroSubtitle}
            </p>

            <div
              className={`flex gap-3 pt-1 ${
                viewport.orientation === 'portrait' && viewport.device === 'mobile'
                  ? 'flex-col'
                  : 'flex-row flex-wrap'
              }`}
            >
              <a
                href="#teknologi"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#1E7F4C] hover:bg-[#166039] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1E7F4C]"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#produk"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-slate-300 bg-white hover:border-[#0A3540] text-[#0A3540] text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>{t.hero.ctaSecondary}</span>
              </a>
            </div>
          </div>

          {/* Right / Bottom Showcase: Interactive Tab Spotlight on Mobile Portrait, Full 3-Card Mosaic on Tablet/Landscape/Desktop */}
          <div className={isLandscapeSplit ? 'col-span-7 flex flex-col gap-4' : 'col-span-1 space-y-4'}>
            {isMobilePortrait ? (
              <div className="space-y-3">
                <div
                  role="tablist"
                  aria-label="Hero showcase switcher"
                  className="grid grid-cols-3 gap-1.5 p-1 bg-slate-200/75 rounded-xl"
                >
                  {showcaseItems.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={activePortraitCard === idx}
                      onClick={() => setActivePortraitCard(idx)}
                      className={`px-2 py-2 rounded-lg text-[11px] font-semibold transition-colors truncate ${
                        activePortraitCard === idx
                          ? 'bg-white text-[#0A3540] shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      {item.shortTab}
                    </button>
                  ))}
                </div>
                <HeroVisualCard
                  item={showcaseItems[activePortraitCard]}
                  aspectClass="aspect-[4/3]"
                />
                <div className="grid grid-cols-2 gap-3">
                  {showcaseItems
                    .filter((_, idx) => idx !== activePortraitCard)
                    .map((item) => (
                      <HeroVisualCard
                        key={item.id}
                        item={item}
                        aspectClass="aspect-[4/3]"
                      />
                    ))}
                </div>
              </div>
            ) : (
              <>
                <HeroVisualCard
                  item={showcaseItems[0]}
                  aspectClass={
                    viewport.isCompactLandscape
                      ? 'aspect-[21/8]'
                      : 'aspect-[16/9] sm:aspect-[21/10]'
                  }
                />
                <div className="grid grid-cols-2 gap-4 flex-1">
                  <HeroVisualCard
                    item={showcaseItems[1]}
                    aspectClass={
                      viewport.isCompactLandscape
                        ? 'min-h-[155px]'
                        : 'aspect-[4/3] sm:aspect-auto sm:min-h-[210px]'
                    }
                  />
                  <HeroVisualCard
                    item={showcaseItems[2]}
                    aspectClass={
                      viewport.isCompactLandscape
                        ? 'min-h-[155px]'
                        : 'aspect-[4/3] sm:aspect-auto sm:min-h-[210px]'
                    }
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Full-Width 3-Column Quantitative Proof Strip Below Hero Split */}
        <div
          className={`grid gap-6 mt-10 pt-8 border-t border-slate-200/80 ${
            viewport.orientation === 'landscape' || viewport.width >= 768
              ? 'grid-cols-3'
              : 'grid-cols-1'
          }`}
        >
          <div className="space-y-1.5">
            <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#0A3540]">
              {t.hero.metric1Value}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed text-justify">
              {t.hero.metric1Label}
            </p>
          </div>
          <div
            className={`space-y-1.5 ${
              viewport.orientation === 'landscape' || viewport.width >= 768
                ? 'border-l border-slate-200 pl-6'
                : 'pt-4 border-t border-slate-200'
            }`}
          >
            <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#0A3540]">
              {t.hero.metric2Value}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed text-justify">
              {t.hero.metric2Label}
            </p>
          </div>
          <div
            className={`space-y-1.5 ${
              viewport.orientation === 'landscape' || viewport.width >= 768
                ? 'border-l border-slate-200 pl-6'
                : 'pt-4 border-t border-slate-200'
            }`}
          >
            <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#0A3540]">
              {t.hero.metric3Value}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed text-justify">
              {t.hero.metric3Label}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
