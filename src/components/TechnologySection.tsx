import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Database,
  Droplets,
  Filter,
  Layers,
  Recycle,
  Zap,
} from 'lucide-react';
import { ASSET_PATHS, PROCESS_STEPS } from '../data/defaultContent';
import { getUiStrings } from '../data/uiStrings';
import type { ViewportInfo } from '../hooks/useViewport';
import type { CompanyProfileData, Language, ReactorSpec } from '../types/cms';

interface TechnologySectionProps {
  profile: CompanyProfileData;
  reactors: ReactorSpec[];
  lang: Language;
  viewport: ViewportInfo;
  onRequestReactorQuote: (summary: string, capacityText: string) => void;
}

function getProcessIcon(step: number) {
  switch (step) {
    case 1:
      return <Database className="w-4 h-4 shrink-0" />;
    case 2:
      return <Filter className="w-4 h-4 shrink-0" />;
    case 3:
      return <Zap className="w-4 h-4 shrink-0" />;
    case 4:
      return <Layers className="w-4 h-4 shrink-0" />;
    default:
      return <Recycle className="w-4 h-4 shrink-0" />;
  }
}

export function TechnologySection({
  profile,
  reactors,
  lang,
  viewport,
  onRequestReactorQuote,
}: TechnologySectionProps) {
  const t = getUiStrings(lang);
  const [activeStep, setActiveStep] = useState<number>(1);
  const [flowInput, setFlowInput] = useState<string>('100');
  const [systemType, setSystemType] = useState<'D' | 'W'>('D');
  const [imgError, setImgError] = useState(false);

  const sortedReactors = useMemo(
    () => [...reactors].sort((a, b) => a.capacityM3 - b.capacityM3),
    [reactors]
  );

  const recommendation = useMemo(() => {
    const flow = Math.max(1, Number(flowInput) || 0);
    const match = sortedReactors.find((r) => flow <= r.capacityM3);
    const unitLabel = lang === 'id' ? 'm³/hari' : 'm³/day';

    if (match) {
      const model = systemType === 'D' ? match.wasteModel : match.cleanModel;
      return {
        model,
        capacityLabel: `${match.capacityM3} ${unitLabel}`,
        powerSpec: match.powerSpec,
        summary: `${systemType === 'D' ? 'EWWTP' : 'EWTP'} ${model} (${match.capacityM3} ${unitLabel}, ${match.powerSpec})`,
        isCustom: false,
      };
    }

    const largest = sortedReactors[sortedReactors.length - 1];
    const baseModel = largest
      ? systemType === 'D'
        ? largest.wasteModel
        : largest.cleanModel
      : `${systemType} 240 S / F`;

    return {
      model: `Modular Parallel (${baseModel})`,
      capacityLabel: `${flow} ${unitLabel}`,
      powerSpec: t.technology.calcCustomPower,
      summary: `${systemType === 'D' ? 'EWWTP' : 'EWTP'} Modular Parallel (${flow} ${unitLabel})`,
      isCustom: true,
    };
  }, [flowInput, systemType, sortedReactors, lang, t.technology.calcCustomPower]);

  const currentStepData =
    PROCESS_STEPS.find((s) => s.step === activeStep) ?? PROCESS_STEPS[0];

  const ewwtpDesc = lang === 'id' ? profile.ewwtpDescId : profile.ewwtpDescEn;
  const ewtpDesc = lang === 'id' ? profile.ewtpDescId : profile.ewtpDescEn;
  const unitSuffix = lang === 'id' ? 'm³/hari' : 'm³/day';

  const isLandscapeOrWide =
    viewport.device === 'desktop' ||
    (viewport.orientation === 'landscape' && viewport.width >= 640);

  const isMobilePortrait =
    viewport.device === 'mobile' && viewport.orientation === 'portrait';

  return (
    <section
      id="teknologi"
      className="py-14 sm:py-20 lg:py-24 bg-white border-b border-slate-200/80"
    >
      <div className="w-full px-[7%] space-y-12 lg:space-y-14">
        {/* Section Header + Facility Image */}
        <div
          className={`grid gap-8 lg:gap-12 items-stretch ${
            isLandscapeOrWide ? 'grid-cols-12' : 'grid-cols-1'
          }`}
        >
          <div
            className={`${
              isLandscapeOrWide ? 'col-span-6' : 'col-span-1'
            } flex flex-col justify-center space-y-4`}
          >
            <p className="text-sm font-semibold text-[#1E7F4C]">{t.technology.eyebrow}</p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#0A3540] tracking-tight">
              {t.technology.heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed text-justify">
              {t.technology.subtitle}
            </p>
          </div>

          <div className={isLandscapeOrWide ? 'col-span-6' : 'col-span-1'}>
            <div className="relative h-56 sm:h-72 lg:h-full min-h-[220px] rounded-2xl overflow-hidden border border-slate-200 bg-[#0A3540]">
              {!imgError ? (
                <img
                  src={ASSET_PATHS.techReactor}
                  alt={
                    lang === 'id'
                      ? 'Unit Reaktor Elektro-Koagulasi EWWTP dan Bak Klarifikasi PT. BIO NUR HAYATI'
                      : 'PT. BIO NUR HAYATI Electro-Coagulation EWWTP Reactor and Clarification Tank'
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 text-white text-center bg-gradient-to-br from-[#0A3540] to-[#156275]">
                  <div>
                    <p className="font-display font-bold text-lg">EWWTP & EWTP</p>
                    <p className="text-xs text-white/80 mt-1">
                      Electro-Coagulation & Water Re-Use Engineering
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* EWWTP vs EWTP Comparison (2-col in landscape/desktop, 1-col in portrait) */}
        <div className={`grid gap-6 ${isLandscapeOrWide ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <div className="bg-[#F2F8F9] border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-[#0A3540] flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#0F4C5C]">{t.technology.ewwtpMeta}</p>
                  <h3 className="font-display font-extrabold text-2xl text-[#0A3540] leading-tight">
                    EWWTP
                  </h3>
                </div>
              </div>
              <p className="text-sm font-medium text-slate-500">{t.technology.ewwtpFull}</p>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed text-justify">
                {ewwtpDesc}
              </p>
            </div>

            <ul className="grid sm:grid-cols-2 gap-3 pt-5 border-t border-slate-200/80 text-sm text-slate-700">
              {t.technology.ewwtpBullets.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#1E7F4C] shrink-0 mt-0.5" />
                  <span className="text-justify flex-1">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#F3FAF6] border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-white border border-[#1E7F4C]/20 text-[#1E7F4C] flex items-center justify-center shrink-0">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#166039]">{t.technology.ewtpMeta}</p>
                  <h3 className="font-display font-extrabold text-2xl text-[#0A3540] leading-tight">
                    EWTP
                  </h3>
                </div>
              </div>
              <p className="text-sm font-medium text-slate-500">{t.technology.ewtpFull}</p>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed text-justify">
                {ewtpDesc}
              </p>
            </div>

            <ul className="grid sm:grid-cols-2 gap-3 pt-5 border-t border-slate-200/80 text-sm text-slate-700">
              {t.technology.ewtpBullets.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#1E7F4C] shrink-0 mt-0.5" />
                  <span className="text-justify flex-1">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Interactive 5-Stage Process Flow (Inline Accordion on Mobile Portrait, Horizontal Stepper on Tablet/Landscape/Desktop) */}
        <div className="bg-[#FAFBF9] border border-slate-200 rounded-2xl p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[#0A3540]">
                {t.technology.flowHeading}
              </h3>
              <p className="text-sm text-slate-600 mt-1 text-justify">
                {t.technology.flowSubtitle}
              </p>
            </div>
            <p className="font-mono text-xs text-slate-500 shrink-0">01 — 05</p>
          </div>

          {isMobilePortrait ? (
            <div className="space-y-3">
              {PROCESS_STEPS.map((step) => {
                const isSelected = activeStep === step.step;
                return (
                  <div
                    key={step.step}
                    className={`rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-white border-[#0A3540]'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isSelected}
                      onClick={() => setActiveStep(step.step)}
                      className="w-full p-4 flex items-center justify-between gap-3 text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#0A3540] text-emerald-300'
                              : 'bg-[#E5F4EC] text-[#1E7F4C]'
                          }`}
                        >
                          {getProcessIcon(step.step)}
                        </div>
                        <div className="min-w-0">
                          <span className="block font-mono text-[11px] font-semibold text-[#1E7F4C]">
                            {t.technology.flowStepPrefix} {String(step.step).padStart(2, '0')}
                          </span>
                          <span className="block text-sm font-bold text-[#0A3540] leading-snug">
                            {lang === 'id' ? step.shortTitleId : step.shortTitleEn}
                          </span>
                        </div>
                      </div>
                    </button>
                    {isSelected && (
                      <div className="px-4 pb-4 pt-1 border-t border-slate-100 space-y-2">
                        <p className="text-sm text-slate-600 leading-relaxed text-justify">
                          {lang === 'id' ? step.descriptionId : step.descriptionEn}
                        </p>
                        <p className="text-xs font-semibold text-[#0A3540]">
                          {t.technology.flowParamLabel}:{' '}
                          <span className="text-[#1E7F4C]">
                            {lang === 'id' ? step.paramId : step.paramEn}
                          </span>
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <>
              <div
                role="tablist"
                aria-label={t.technology.flowHeading}
                className={`grid gap-3 ${
                  viewport.width >= 900 ? 'grid-cols-5' : 'grid-cols-2 sm:grid-cols-3'
                }`}
              >
                {PROCESS_STEPS.map((step) => {
                  const isSelected = activeStep === step.step;
                  return (
                    <button
                      key={step.step}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveStep(step.step)}
                      className={`text-left p-4 rounded-xl border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E7F4C] ${
                        isSelected
                          ? 'bg-[#0A3540] border-[#0A3540] text-white'
                          : 'bg-white border-slate-200 text-slate-800 hover:border-[#0A3540]/50'
                      }`}
                    >
                      <div
                        className={`flex items-center gap-2 mb-2 ${
                          isSelected ? 'text-emerald-300' : 'text-[#1E7F4C]'
                        }`}
                      >
                        {getProcessIcon(step.step)}
                        <span className="font-mono tabular-nums text-xs font-semibold">
                          {String(step.step).padStart(2, '0')}
                        </span>
                      </div>
                      <span className="block text-sm font-semibold leading-snug">
                        {lang === 'id' ? step.shortTitleId : step.shortTitleEn}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                role="tabpanel"
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-3xl">
                  <p className="text-xs font-mono font-semibold text-[#1E7F4C]">
                    {t.technology.flowStepPrefix} {String(currentStepData.step).padStart(2, '0')}
                  </p>
                  <h4 className="font-display font-bold text-lg sm:text-xl text-[#0A3540]">
                    {lang === 'id' ? currentStepData.titleId : currentStepData.titleEn}
                  </h4>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed text-justify">
                    {lang === 'id'
                      ? currentStepData.descriptionId
                      : currentStepData.descriptionEn}
                  </p>
                </div>
                <div className="lg:text-right lg:pl-6 lg:border-l lg:border-slate-200 shrink-0">
                  <p className="text-xs font-medium text-slate-500">
                    {t.technology.flowParamLabel}
                  </p>
                  <p className="font-display font-bold text-base text-[#0A3540] mt-1">
                    {lang === 'id' ? currentStepData.paramId : currentStepData.paramEn}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Interactive Reactor Calculator + Adaptive Specification View */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
          <div className="bg-[#0A3540] text-white p-6 sm:p-8 lg:p-10 space-y-6">
            <div
              className={`grid gap-6 items-end ${
                isLandscapeOrWide ? 'grid-cols-12' : 'grid-cols-1'
              }`}
            >
              <div className={`${isLandscapeOrWide ? 'col-span-7' : 'col-span-1'} space-y-2`}>
                <p className="text-xs font-medium text-emerald-300">{t.technology.calcEyebrow}</p>
                <h3 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight">
                  {t.technology.calcHeading}
                </h3>
                <p className="text-sm text-slate-200 leading-relaxed text-justify">
                  {t.technology.calcSubtitle}
                </p>
              </div>

              <div
                className={`${
                  isLandscapeOrWide ? 'col-span-5' : 'col-span-1'
                } grid grid-cols-1 sm:grid-cols-2 gap-3`}
              >
                <div>
                  <label
                    htmlFor="reactor-flow-input"
                    className="block text-xs font-medium text-slate-200 mb-1.5"
                  >
                    {t.technology.calcFlowLabel}
                  </label>
                  <input
                    id="reactor-flow-input"
                    type="number"
                    min={1}
                    max={10000}
                    value={flowInput}
                    onChange={(e) => setFlowInput(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white text-[#0A3540] font-mono tabular-nums font-semibold text-base focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reactor-type-select"
                    className="block text-xs font-medium text-slate-200 mb-1.5"
                  >
                    {t.technology.calcTypeLabel}
                  </label>
                  <select
                    id="reactor-type-select"
                    value={systemType}
                    onChange={(e) => setSystemType(e.target.value as 'D' | 'W')}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white text-[#0A3540] font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  >
                    <option value="D">{t.technology.calcTypeWaste}</option>
                    <option value="W">{t.technology.calcTypeClean}</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-emerald-300">
                  {t.technology.calcRecLabel}
                </p>
                <p className="font-display font-bold text-lg sm:text-xl mt-1">
                  <span className="font-mono">{recommendation.model}</span>
                  <span className="text-white/50 mx-2">·</span>
                  <span>
                    {t.technology.calcCapPrefix}{' '}
                    <span className="font-mono tabular-nums">
                      {recommendation.capacityLabel}
                    </span>
                  </span>
                  <span className="text-white/50 mx-2">·</span>
                  <span className="text-slate-200 text-sm sm:text-base font-normal">
                    {t.technology.calcPowerPrefix}:{' '}
                    <span className="font-mono tabular-nums">{recommendation.powerSpec}</span>
                  </span>
                </p>
              </div>

              <a
                href="#kontak"
                onClick={() =>
                  onRequestReactorQuote(recommendation.summary, recommendation.capacityLabel)
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#25955a] hover:bg-[#1E7F4C] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>{t.technology.calcCta}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Specification Cards on Mobile Portrait, Tabular Matrix on Landscape/Tablet/Desktop */}
          <div className="p-6 sm:p-8">
            {isMobilePortrait ? (
              <div className="space-y-3">
                {sortedReactors.map((reactor) => {
                  const capText = `${reactor.capacityM3} ${unitSuffix}`;
                  return (
                    <div
                      key={reactor.id}
                      className="rounded-xl border border-slate-200 bg-[#FAFBF9] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-[#E6F2F4] text-[#0A3540] flex items-center justify-center shrink-0">
                            <Zap className="w-4 h-4" />
                          </div>
                          <span className="font-mono tabular-nums font-bold text-base text-[#0A3540]">
                            {capText}
                          </span>
                        </div>
                        <span className="font-mono tabular-nums text-xs font-semibold text-slate-600">
                          {reactor.powerSpec}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-200">
                        <div>
                          <p className="text-slate-500">EWWTP (D)</p>
                          <p className="font-mono font-semibold text-[#0A3540] mt-0.5">
                            {reactor.wasteModel}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">EWTP (W)</p>
                          <p className="font-mono font-semibold text-[#166039] mt-0.5">
                            {reactor.cleanModel}
                          </p>
                        </div>
                      </div>

                      <a
                        href="#kontak"
                        onClick={() =>
                          onRequestReactorQuote(
                            `${reactor.wasteModel} / ${reactor.cleanModel} (${capText}, ${reactor.powerSpec})`,
                            capText
                          )
                        }
                        className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#0A3540] text-white text-xs font-semibold"
                      >
                        {t.technology.tableQuotationBtn}
                      </a>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                      <th className="py-3 pr-4">{t.technology.tableColCap}</th>
                      <th className="py-3 px-4">{t.technology.tableColWaste}</th>
                      <th className="py-3 px-4">{t.technology.tableColClean}</th>
                      <th className="py-3 px-4">{t.technology.tableColPower}</th>
                      <th className="py-3 pl-4 text-right">{t.technology.tableColAction}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {sortedReactors.map((reactor) => {
                      const capText = `${reactor.capacityM3} ${unitSuffix}`;
                      return (
                        <tr
                          key={reactor.id}
                          className="hover:bg-[#FAFBF9] transition-colors duration-150"
                        >
                          <td className="py-4 pr-4 font-mono tabular-nums font-semibold text-[#0A3540]">
                            {capText}
                          </td>
                          <td className="py-4 px-4 font-mono font-medium text-slate-800">
                            {reactor.wasteModel}
                          </td>
                          <td className="py-4 px-4 font-mono font-medium text-[#166039]">
                            {reactor.cleanModel}
                          </td>
                          <td className="py-4 px-4 font-mono tabular-nums text-slate-600">
                            {reactor.powerSpec}
                          </td>
                          <td className="py-4 pl-4 text-right">
                            <a
                              href="#kontak"
                              onClick={() =>
                                onRequestReactorQuote(
                                  `${reactor.wasteModel} / ${reactor.cleanModel} (${capText}, ${reactor.powerSpec})`,
                                  capText
                                )
                              }
                              className="inline-flex items-center justify-center px-4 py-2 rounded-lg border border-slate-300 hover:border-[#0A3540] hover:bg-[#0A3540] hover:text-white text-xs font-semibold text-[#0A3540] transition-colors duration-150 whitespace-nowrap"
                            >
                              {t.technology.tableQuotationBtn}
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <p className="text-xs text-slate-500 mt-5 leading-relaxed text-justify">
              {t.technology.tableNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
