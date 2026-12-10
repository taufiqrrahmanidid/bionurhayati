import { useState } from 'react';
import { ArrowRight, Dna, Droplets, Sprout, Warehouse } from 'lucide-react';
import { getUiStrings } from '../data/uiStrings';
import type { ViewportInfo } from '../hooks/useViewport';
import type { Language, ProductCategory, ServiceItem } from '../types/cms';

interface ServicesSectionProps {
  services: ServiceItem[];
  lang: Language;
  viewport: ViewportInfo;
  onSelectProductCategory: (category: ProductCategory) => void;
  onPrefillSector: (sectorIndex: number) => void;
}

function getServiceIcon(index: number) {
  switch (index % 4) {
    case 0:
      return <Sprout className="w-5 h-5" />;
    case 1:
      return <Droplets className="w-5 h-5" />;
    case 2:
      return <Warehouse className="w-5 h-5" />;
    default:
      return <Dna className="w-5 h-5" />;
  }
}

export function ServicesSection({
  services,
  lang,
  viewport,
  onSelectProductCategory,
  onPrefillSector,
}: ServicesSectionProps) {
  const t = getUiStrings(lang);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

  const handleAction = (service: ServiceItem, index: number) => {
    if (service.targetSection === 'produk') {
      onSelectProductCategory('fertilizer');
    } else if (service.targetSection === 'kontak') {
      if (index === 2) onPrefillSector(1);
      if (index === 3) onPrefillSector(3);
    }
  };

  const gridColsClass = viewport.isWideDesktop
    ? 'grid-cols-4'
    : viewport.device === 'desktop' ||
      viewport.orientation === 'landscape' ||
      viewport.width >= 640
    ? 'grid-cols-2'
    : 'grid-cols-1';

  return (
    <section
      id="layanan"
      className="py-14 sm:py-20 lg:py-24 bg-[#FAFBF9] border-b border-slate-200/80"
    >
      <div className="w-full px-[7%]">
        <div
          className={`grid gap-6 items-end mb-10 lg:mb-14 ${
            viewport.orientation === 'landscape' || viewport.width >= 1024
              ? 'grid-cols-12'
              : 'grid-cols-1'
          }`}
        >
          <div
            className={
              viewport.orientation === 'landscape' || viewport.width >= 1024
                ? 'col-span-7'
                : 'col-span-1'
            }
          >
            <p className="text-sm font-semibold text-[#1E7F4C] mb-2">{t.services.eyebrow}</p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#0A3540] tracking-tight">
              {t.services.heading}
            </h2>
          </div>
          <div
            className={
              viewport.orientation === 'landscape' || viewport.width >= 1024
                ? 'col-span-5'
                : 'col-span-1'
            }
          >
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed text-justify">
              {t.services.subtitle}
            </p>
          </div>
        </div>

        <div className={`grid gap-6 ${gridColsClass}`}>
          {services.map((service, index) => {
            const meta = lang === 'id' ? service.metaId : service.metaEn;
            const title = lang === 'id' ? service.titleId : service.titleEn;
            const desc = lang === 'id' ? service.descriptionId : service.descriptionEn;
            const ctaLabel = lang === 'id' ? service.ctaLabelId : service.ctaLabelEn;
            const isLeafTone = index % 2 === 0;
            const isHighlighted = selectedServiceId === service.id;

            return (
              <article
                key={service.id}
                onClick={() =>
                  setSelectedServiceId((prev) => (prev === service.id ? null : service.id))
                }
                className={`bg-white border rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-colors duration-150 cursor-pointer ${
                  isHighlighted
                    ? 'border-[#1E7F4C] ring-1 ring-[#1E7F4C]/20'
                    : 'border-slate-200 hover:border-[#0A3540]/40'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isLeafTone
                          ? 'bg-[#E5F4EC] text-[#1E7F4C]'
                          : 'bg-[#E6F2F4] text-[#0A3540]'
                      }`}
                    >
                      {getServiceIcon(index)}
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <span className="font-mono font-semibold text-[#1E7F4C]">
                          {service.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{meta}</span>
                      </div>
                      <h3 className="font-display font-bold text-lg sm:text-xl text-[#0A3540] leading-snug">
                        {title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed text-justify">
                    {desc}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100">
                  <a
                    href={`#${service.targetSection}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAction(service, index);
                    }}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A3540] hover:text-[#1E7F4C] transition-colors duration-150"
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
