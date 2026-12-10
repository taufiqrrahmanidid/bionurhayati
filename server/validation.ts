import type {
  CompanyProfileData,
  InquiryInput,
  InquiryStatus,
  Language,
  ProductCategory,
  ProductItem,
  ReactorSpec,
  ServiceItem,
  ServiceTargetSection,
} from '../src/types/cms.ts';

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

export function clampString(value: unknown, maxLength: number, fallback = ''): string {
  return asString(value, fallback).trim().slice(0, maxLength);
}

export function sanitizeStringArray(
  values: unknown,
  maxItems: number,
  maxLen: number
): string[] {
  if (!Array.isArray(values)) return ['-'];
  const cleaned = values
    .map((v) => clampString(v, maxLen))
    .filter((v) => v.length > 0)
    .slice(0, maxItems);
  return cleaned.length > 0 ? cleaned : ['-'];
}

export function sanitizeId(raw: unknown, fallbackPrefix: string): string {
  const cleaned = asString(raw)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  if (cleaned.length >= 2) return cleaned;
  return `${fallbackPrefix}-${Date.now()}`;
}

export function isValidId(id: string): boolean {
  return id.length >= 1 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

export function sanitizeAssetOrHttpUrl(raw: unknown, maxLen = 400): string {
  const trimmed = clampString(raw, maxLen);
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    // reject invalid URLs
  }
  return '';
}

export function validateCompanyProfileInput(
  raw: unknown,
  defaults: CompanyProfileData
): CompanyProfileData | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const data = raw as Record<string, unknown>;

  const whatsappRaw = clampString(data.whatsappNumber, 30)
    .replace(/[^0-9+\-\s]/g, '')
    .trim();

  return {
    companyName: clampString(data.companyName, 120) || defaults.companyName,
    tagline: clampString(data.tagline, 160) || defaults.tagline,
    heroTitleId: clampString(data.heroTitleId, 200) || defaults.heroTitleId,
    heroTitleEn: clampString(data.heroTitleEn, 200) || defaults.heroTitleEn,
    heroSubtitleId: clampString(data.heroSubtitleId, 600) || defaults.heroSubtitleId,
    heroSubtitleEn: clampString(data.heroSubtitleEn, 600) || defaults.heroSubtitleEn,
    forewordTitleId: clampString(data.forewordTitleId, 160) || defaults.forewordTitleId,
    forewordTitleEn: clampString(data.forewordTitleEn, 160) || defaults.forewordTitleEn,
    forewordBodyId: clampString(data.forewordBodyId, 2000) || defaults.forewordBodyId,
    forewordBodyEn: clampString(data.forewordBodyEn, 2000) || defaults.forewordBodyEn,
    aboutBody1Id: clampString(data.aboutBody1Id, 1500) || defaults.aboutBody1Id,
    aboutBody1En: clampString(data.aboutBody1En, 1500) || defaults.aboutBody1En,
    aboutBody2Id: clampString(data.aboutBody2Id, 1500) || defaults.aboutBody2Id,
    aboutBody2En: clampString(data.aboutBody2En, 1500) || defaults.aboutBody2En,
    visionId: sanitizeStringArray(data.visionId, 8, 240),
    visionEn: sanitizeStringArray(data.visionEn, 8, 240),
    missionId: sanitizeStringArray(data.missionId, 8, 240),
    missionEn: sanitizeStringArray(data.missionEn, 8, 240),
    philosophyId: clampString(data.philosophyId, 1200) || defaults.philosophyId,
    philosophyEn: clampString(data.philosophyEn, 1200) || defaults.philosophyEn,
    ewwtpDescId: clampString(data.ewwtpDescId, 1200) || defaults.ewwtpDescId,
    ewwtpDescEn: clampString(data.ewwtpDescEn, 1200) || defaults.ewwtpDescEn,
    ewtpDescId: clampString(data.ewtpDescId, 1200) || defaults.ewtpDescId,
    ewtpDescEn: clampString(data.ewtpDescEn, 1200) || defaults.ewtpDescEn,
    whatsappNumber: whatsappRaw.length >= 6 ? whatsappRaw : defaults.whatsappNumber,
    whatsappDisplay: clampString(data.whatsappDisplay, 30) || defaults.whatsappDisplay,
    email: clampString(data.email, 120) || defaults.email,
    serviceCoverageId: clampString(data.serviceCoverageId, 160) || defaults.serviceCoverageId,
    serviceCoverageEn: clampString(data.serviceCoverageEn, 160) || defaults.serviceCoverageEn,
    safetyWarningId: clampString(data.safetyWarningId, 400) || defaults.safetyWarningId,
    safetyWarningEn: clampString(data.safetyWarningEn, 400) || defaults.safetyWarningEn,
  };
}

const VALID_TARGET_SECTIONS: ServiceTargetSection[] = ['produk', 'teknologi', 'kontak'];

export function validateServiceInput(rawId: unknown, raw: unknown): ServiceItem | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const data = raw as Record<string, unknown>;
  const id = sanitizeId(rawId || data.id, 'srv');
  const orderNum = Number(data.order);
  const order = Number.isFinite(orderNum) ? Math.max(1, Math.min(99, Math.round(orderNum))) : 1;
  const targetSection = VALID_TARGET_SECTIONS.includes(data.targetSection as ServiceTargetSection)
    ? (data.targetSection as ServiceTargetSection)
    : 'kontak';

  const titleId = clampString(data.titleId, 180);
  const titleEn = clampString(data.titleEn, 180);
  const descriptionId = clampString(data.descriptionId, 1200);
  const descriptionEn = clampString(data.descriptionEn, 1200);
  if (!titleId || !titleEn || !descriptionId || !descriptionEn) return null;

  return {
    id,
    order,
    code: clampString(data.code, 20) || String(order).padStart(2, '0'),
    metaId: clampString(data.metaId, 80) || '-',
    metaEn: clampString(data.metaEn, 80) || '-',
    titleId,
    titleEn,
    descriptionId,
    descriptionEn,
    ctaLabelId: clampString(data.ctaLabelId, 80) || 'Konsultasi',
    ctaLabelEn: clampString(data.ctaLabelEn, 80) || 'Consult',
    targetSection,
  };
}

const VALID_PRODUCT_CATEGORIES: ProductCategory[] = ['fertilizer', 'seawater'];

export function validateProductInput(rawId: unknown, raw: unknown): ProductItem | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const data = raw as Record<string, unknown>;
  const id = sanitizeId(rawId || data.id, 'prod');
  const orderNum = Number(data.order);
  const order = Number.isFinite(orderNum) ? Math.max(1, Math.min(99, Math.round(orderNum))) : 1;
  const category = VALID_PRODUCT_CATEGORIES.includes(data.category as ProductCategory)
    ? (data.category as ProductCategory)
    : 'fertilizer';

  const nameId = clampString(data.nameId, 140);
  const nameEn = clampString(data.nameEn, 140);
  const descriptionId = clampString(data.descriptionId, 1400);
  const descriptionEn = clampString(data.descriptionEn, 1400);
  if (!nameId || !nameEn || !descriptionId || !descriptionEn) return null;

  return {
    id,
    order,
    category,
    metaId: clampString(data.metaId, 100) || '-',
    metaEn: clampString(data.metaEn, 100) || '-',
    nameId,
    nameEn,
    subtitleId: clampString(data.subtitleId, 180) || '-',
    subtitleEn: clampString(data.subtitleEn, 180) || '-',
    descriptionId,
    descriptionEn,
    compositionId: clampString(data.compositionId, 300) || '-',
    compositionEn: clampString(data.compositionEn, 300) || '-',
    usageId: clampString(data.usageId, 500) || '-',
    usageEn: clampString(data.usageEn, 500) || '-',
    highlightsId: sanitizeStringArray(data.highlightsId, 8, 220),
    highlightsEn: sanitizeStringArray(data.highlightsEn, 8, 220),
    imageUrl: sanitizeAssetOrHttpUrl(data.imageUrl, 400),
  };
}

export function validateReactorInput(rawId: unknown, raw: unknown): ReactorSpec | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const data = raw as Record<string, unknown>;
  const id = sanitizeId(rawId || data.id, 'reactor');
  const orderNum = Number(data.order);
  const order = Number.isFinite(orderNum) ? Math.max(1, Math.min(99, Math.round(orderNum))) : 1;
  const capNum = Number(data.capacityM3);
  const capacityM3 = Number.isFinite(capNum)
    ? Math.max(1, Math.min(100000, Math.round(capNum)))
    : 50;

  const wasteModel = clampString(data.wasteModel, 60);
  const cleanModel = clampString(data.cleanModel, 60);
  const powerSpec = clampString(data.powerSpec, 60);
  if (!wasteModel || !cleanModel || !powerSpec) return null;

  return {
    id,
    order,
    capacityM3,
    wasteModel,
    cleanModel,
    powerSpec,
  };
}

export function validateInquiryInput(raw: unknown): InquiryInput | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const data = raw as Record<string, unknown>;

  const name = clampString(data.name, 120);
  const location = clampString(data.location, 140);
  if (name.length < 2 || location.length < 2) return null;

  const language: Language = data.language === 'en' ? 'en' : 'id';

  return {
    name,
    contact: clampString(data.contact, 120) || '-',
    sector: clampString(data.sector, 140) || '-',
    capacity: clampString(data.capacity, 120) || '-',
    location,
    notes: clampString(data.notes, 1500) || '-',
    language,
  };
}

const VALID_INQUIRY_STATUSES: InquiryStatus[] = ['new', 'contacted', 'completed'];

export function validateInquiryStatus(raw: unknown): InquiryStatus | null {
  return VALID_INQUIRY_STATUSES.includes(raw as InquiryStatus)
    ? (raw as InquiryStatus)
    : null;
}
