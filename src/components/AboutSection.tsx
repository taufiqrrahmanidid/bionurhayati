import { useState } from 'react';
import { BookOpen, Building2, ChevronDown, Compass, Leaf, Target } from 'lucide-react';
import { getUiStrings } from '../data/uiStrings';
import type { ViewportInfo } from '../hooks/useViewport';
import type { CompanyProfileData, Language } from '../types/cms';

interface AboutSectionProps {
  profile: CompanyProfileData;
  lang: Language;
  viewport: ViewportInfo;
}

export function AboutSection({ profile, lang, viewport }: AboutSectionProps) {
  const t = getUiStrings(lang);
  const [activePillar, setActivePillar] = useState<'vision' | 'mission' | 'philosophy'>('vision');
  const [expandedForeword, setExpandedForeword] = useState(true);

  const forewordTitle = lang === 'id' ? profile.forewordTitleId : profile.forewordTitleEn;
  const forewordBody = lang === 'id' ? profile.forewordBodyId : profile.forewordBodyEn;
  const about1 = lang === 'id' ? profile.aboutBody1Id : profile.aboutBody1En;
  const about2 = lang === 'id' ? profile.aboutBody2Id : profile.aboutBody2En;
  const visionList = lang === 'id' ? profile.visionId : profile.visionEn;
  const missionList = lang === 'id' ? profile.missionId : profile.missionEn;
  const philosophy = lang === 'id' ? profile.philosophyId : profile.philosophyEn;
  const coverage = lang === 'id' ? profile.serviceCoverageId : profile.serviceCoverageEn;

  const isTwoColTop =
    viewport.device === 'desktop' ||
    (viewport.orientation === 'landscape' && viewport.width >= 640);

  const isThreeColBottom =
    viewport.device === 'desktop' ||
    (viewport.orientation === 'landscape' && viewport.width >= 768);

  const isMobilePortrait =
    viewport.device === 'mobile' && viewport.orientation === 'portrait';

  return (
    <section
      id="tentang"
      className="py-14 sm:py-20 lg:py-24 bg-white border-b border-slate-200/80"
    >
      <div className="w-full px-[7%]">
        <div className="max-w-2xl mb-10 lg:mb-14">
          <p className="text-sm font-semibold text-[#1E7F4C] mb-2">{t.about.eyebrow}</p>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#0A3540] tracking-tight">
            {t.about.heading}
          </h2>
        </div>

        {/* Foreword & Company Profile Grid (Adapts to Orientation) */}
        <div
          className={`grid gap-6 lg:gap-8 mb-10 ${
            isTwoColTop ? 'grid-cols-2' : 'grid-cols-1'
          }`}
        >
          <article className="bg-[#F3FAF6] border border-[#1E7F4C]/15 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-white border border-[#1E7F4C]/20 text-[#1E7F4C] flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#0A3540] leading-snug">
                    {forewordTitle}
                  </h3>
                </div>
                {isMobilePortrait && (
                  <button
                    type="button"
                    onClick={() => setExpandedForeword((v) => !v)}
                    aria-expanded={expandedForeword}
                    aria-label={expandedForeword ? 'Collapse foreword' : 'Expand foreword'}
                    className="w-9 h-9 rounded-lg bg-white/80 border border-[#1E7F4C]/20 flex items-center justify-center text-[#0A3540] shrink-0"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-150 ${
                        expandedForeword ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                )}
              </div>
              {(!isMobilePortrait || expandedForeword) && (
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed text-justify">
                  {forewordBody}
                </p>
              )}
            </div>
            <div className="mt-7 pt-5 border-t border-[#1E7F4C]/15 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-semibold text-[#0A3540]">{t.about.signature}</span>
              <span className="text-[#166039] font-medium">{profile.tagline}</span>
            </div>
          </article>

          <article className="bg-[#FAFBF9] border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#E6F2F4] text-[#0A3540] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#0A3540] leading-snug">
                  {t.about.companyTitle}
                </h3>
              </div>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed text-justify">
                {about1}
              </p>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed text-justify">
                {about2}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-7 pt-5 border-t border-slate-200">
              <div>
                <p className="text-xs font-medium text-slate-500">{t.about.focusLabel}</p>
                <p className="text-sm font-semibold text-[#0A3540] mt-0.5 text-justify">
                  {t.about.focusValue}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{t.about.coverageLabel}</p>
                <p className="text-sm font-semibold text-[#0A3540] mt-0.5 text-justify">
                  {coverage}
                </p>
              </div>
            </div>
          </article>
        </div>

        {/* Mobile Portrait Quick Selector for Vision / Mission / Philosophy */}
        {isMobilePortrait && (
          <div
            role="tablist"
            aria-label="Vision Mission Philosophy switcher"
            className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl mb-4"
          >
            {(
              [
                ['vision', lang === 'id' ? 'Visi' : 'Vision'],
                ['mission', lang === 'id' ? 'Misi' : 'Mission'],
                ['philosophy', lang === 'id' ? 'Filosofi' : 'Philosophy'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activePillar === key}
                onClick={() => setActivePillar(key)}
                className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors ${
                  activePillar === key
                    ? 'bg-white text-[#0A3540] shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Vision, Mission, Philosophy — Icons strictly aligned horizontally with Card Titles & Justified Body Text */}
        <div
          className={`grid gap-6 ${
            isThreeColBottom ? 'grid-cols-3' : isTwoColTop ? 'grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {(!isMobilePortrait || activePillar === 'vision') && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#E6F2F4] text-[#0A3540] flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-lg text-[#0A3540] leading-tight">
                  {t.about.visionTitle}
                </h3>
              </div>
              <ol className="space-y-3 text-sm text-slate-700">
                {visionList.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#1E7F4C] mt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="leading-relaxed text-justify flex-1">{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {(!isMobilePortrait || activePillar === 'mission') && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#E5F4EC] text-[#1E7F4C] flex items-center justify-center shrink-0">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-lg text-[#0A3540] leading-tight">
                  {t.about.missionTitle}
                </h3>
              </div>
              <ol className="space-y-3 text-sm text-slate-700">
                {missionList.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#0F4C5C] mt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="leading-relaxed text-justify flex-1">{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {(!isMobilePortrait || activePillar === 'philosophy') && (
            <div
              className={`bg-[#0A3540] text-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between ${
                !isThreeColBottom && isTwoColTop ? 'col-span-2' : ''
              }`}
            >
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-white/12 text-emerald-300 flex items-center justify-center shrink-0">
                    <Leaf className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-white leading-tight">
                    {t.about.philosophyTitle}
                  </h3>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed tracking-[0.01em] text-justify">
                  {philosophy}
                </p>
              </div>
              <p className="mt-6 pt-4 border-t border-white/15 text-xs font-medium text-emerald-300">
                {t.about.philosophyFooter}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
