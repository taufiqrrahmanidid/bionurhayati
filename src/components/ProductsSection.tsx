import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Droplets,
  FlaskConical,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Sprout,
} from 'lucide-react';
import { getUiStrings } from '../data/uiStrings';
import type { ViewportInfo } from '../hooks/useViewport';
import type {
  CompanyProfileData,
  Language,
  ProductCategory,
  ProductItem,
} from '../types/cms';

interface ProductsSectionProps {
  profile: CompanyProfileData;
  products: ProductItem[];
  lang: Language;
  viewport: ViewportInfo;
  activeCategory: ProductCategory;
  onCategoryChange: (cat: ProductCategory) => void;
  onInquireProduct: (productName: string, category: ProductCategory) => void;
}

function getProductIcon(product: ProductItem) {
  const idLower = product.id.toLowerCase();
  if (product.category === 'fertilizer') {
    return idLower.includes('poc') ? (
      <FlaskConical className="w-5 h-5" />
    ) : (
      <Sprout className="w-5 h-5" />
    );
  }
  if (idLower.includes('magnesium')) return <Sparkles className="w-5 h-5" />;
  if (idLower.includes('disinfectant')) return <ShieldCheck className="w-5 h-5" />;
  return <Droplets className="w-5 h-5" />;
}

function isSafeImageSrc(src: string): boolean {
  if (!src) return false;
  if (src.startsWith('/') && !src.startsWith('//')) return true;
  try {
    const parsed = new URL(src);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function ProductImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!isSafeImageSrc(src) || failed) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0A3540] to-[#1E7F4C] p-6 text-center text-white">
        <span className="font-display font-bold text-base">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover"
    />
  );
}

export function ProductsSection({
  profile,
  products,
  lang,
  viewport,
  activeCategory,
  onCategoryChange,
  onInquireProduct,
}: ProductsSectionProps) {
  const t = getUiStrings(lang);
  const [expandedDetails, setExpandedDetails] = useState<Record<string, boolean>>({});

  const visibleProducts = products.filter((p) => p.category === activeCategory);
  const cleanWa = profile.whatsappNumber.replace(/[^0-9]/g, '') || '628113337383';

  const isMobilePortrait =
    viewport.device === 'mobile' && viewport.orientation === 'portrait';

  const gridClass =
    activeCategory === 'fertilizer'
      ? viewport.orientation === 'landscape' || viewport.width >= 768
        ? 'grid-cols-2'
        : 'grid-cols-1'
      : viewport.device === 'desktop'
      ? 'grid-cols-3'
      : viewport.orientation === 'landscape' || viewport.width >= 640
      ? 'grid-cols-2'
      : 'grid-cols-1';

  const toggleDetails = (id: string) => {
    setExpandedDetails((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="produk"
      className="py-14 sm:py-20 lg:py-24 bg-[#FAFBF9] border-b border-slate-200/80"
    >
      <div className="w-full px-[7%]">
        {/* Header + Category Segmented Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 lg:mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#1E7F4C] mb-2">{t.products.eyebrow}</p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#0A3540] tracking-tight">
              {t.products.heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed text-justify">
              {t.products.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={t.products.heading}
            className="inline-flex flex-wrap sm:flex-nowrap items-center p-1 bg-slate-200/75 rounded-xl shrink-0 self-start lg:self-end"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'fertilizer'}
              onClick={() => onCategoryChange('fertilizer')}
              className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                activeCategory === 'fertilizer'
                  ? 'bg-white text-[#0A3540] shadow-xs'
                  : 'text-slate-600 hover:text-[#0A3540]'
              }`}
            >
              {t.products.tabFertilizer}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'seawater'}
              onClick={() => onCategoryChange('seawater')}
              className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                activeCategory === 'seawater'
                  ? 'bg-white text-[#0A3540] shadow-xs'
                  : 'text-slate-600 hover:text-[#0A3540]'
              }`}
            >
              {t.products.tabSeawater}
            </button>
          </div>
        </div>

        {/* Adaptive Orientation-Aware Product Cards Grid */}
        <div className={`grid gap-6 lg:gap-8 ${gridClass}`}>
          {visibleProducts.map((product) => {
            const meta = lang === 'id' ? product.metaId : product.metaEn;
            const name = lang === 'id' ? product.nameId : product.nameEn;
            const subtitle = lang === 'id' ? product.subtitleId : product.subtitleEn;
            const desc = lang === 'id' ? product.descriptionId : product.descriptionEn;
            const comp = lang === 'id' ? product.compositionId : product.compositionEn;
            const usage = lang === 'id' ? product.usageId : product.usageEn;
            const highlights =
              lang === 'id' ? product.highlightsId : product.highlightsEn;

            const showFullSpecs = !isMobilePortrait || !!expandedDetails[product.id];

            const waMessage =
              lang === 'id'
                ? `Halo ${profile.companyName}, saya ingin berkonsultasi dan memesan produk unggulan: ${name}. Mohon informasi spesifikasi kemasan dan harganya.`
                : `Hello ${profile.companyName}, I would like to inquire about and order: ${name}. Please share packaging specifications and pricing.`;

            return (
              <article
                key={product.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 border-b border-slate-200">
                    <ProductImage src={product.imageUrl} alt={name} />
                  </div>

                  <div className="p-6 sm:p-7 space-y-4">
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                          product.category === 'fertilizer'
                            ? 'bg-[#E5F4EC] text-[#1E7F4C]'
                            : 'bg-[#E6F2F4] text-[#0A3540]'
                        }`}
                      >
                        {getProductIcon(product)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#1E7F4C]">{meta}</p>
                        <h3 className="font-display font-bold text-xl text-[#0A3540] mt-0.5 leading-snug">
                          {name}
                        </h3>
                        <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
                      </div>
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed text-justify">
                      {desc}
                    </p>

                    {isMobilePortrait && (
                      <button
                        type="button"
                        onClick={() => toggleDetails(product.id)}
                        aria-expanded={showFullSpecs}
                        className="w-full py-2 px-3 rounded-lg bg-[#FAFBF9] border border-slate-200 flex items-center justify-between text-xs font-semibold text-[#0A3540]"
                      >
                        <span>
                          {showFullSpecs
                            ? lang === 'id'
                              ? 'Sembunyikan Spesifikasi & Keunggulan'
                              : 'Hide Specs & Advantages'
                            : lang === 'id'
                            ? 'Lihat Komposisi, Aturan Pakai & Keunggulan'
                            : 'View Composition, Usage & Advantages'}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-150 ${
                            showFullSpecs ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}

                    {showFullSpecs && (
                      <>
                        <div className="pt-4 border-t border-slate-100 space-y-3 text-xs sm:text-sm">
                          {comp && (
                            <div>
                              <p className="font-semibold text-[#0A3540]">
                                {t.products.compositionLabel}
                              </p>
                              <p className="text-slate-600 mt-0.5 leading-relaxed text-justify">
                                {comp}
                              </p>
                            </div>
                          )}
                          {usage && (
                            <div>
                              <p className="font-semibold text-[#0A3540]">
                                {t.products.usageLabel}
                              </p>
                              <p className="text-slate-600 mt-0.5 leading-relaxed text-justify">
                                {usage}
                              </p>
                            </div>
                          )}
                        </div>

                        {highlights.length > 0 && (
                          <div className="pt-4 border-t border-slate-100">
                            <p className="text-xs font-semibold text-[#0A3540] mb-2.5">
                              {t.products.highlightsLabel}
                            </p>
                            <ul className="space-y-2 text-sm text-slate-700">
                              {highlights.map((hl, idx) => (
                                <li key={idx} className="flex items-start gap-2.5">
                                  <Check className="w-4 h-4 text-[#1E7F4C] shrink-0 mt-0.5" />
                                  <span className="leading-relaxed text-justify flex-1">
                                    {hl}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="px-6 pb-6 sm:px-7 sm:pb-7 pt-2 flex flex-col sm:flex-row gap-2.5">
                  <a
                    href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(waMessage)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1E7F4C] hover:bg-[#166039] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{t.products.orderWaBtn}</span>
                  </a>
                  <a
                    href="#kontak"
                    onClick={() => onInquireProduct(name, product.category)}
                    className="inline-flex items-center justify-center px-4 py-3 rounded-xl border border-slate-300 hover:border-[#0A3540] text-[#0A3540] text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
                  >
                    {t.products.requestQuoteBtn}
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Category Guarantee / Safety Strip */}
        <div className="mt-8">
          {activeCategory === 'fertilizer' ? (
            <div className="bg-[#F3FAF6] border border-[#1E7F4C]/20 rounded-xl px-5 py-4 text-center text-xs sm:text-sm font-medium text-[#0A3540]">
              {t.products.agroGuarantee}
            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-300/80 rounded-xl px-5 py-4 flex items-center justify-center gap-3 text-xs sm:text-sm font-semibold text-amber-950">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                {lang === 'id' ? profile.safetyWarningId : profile.safetyWarningEn}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
