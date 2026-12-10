export type Language = 'id' | 'en';

export type ServiceTargetSection = 'produk' | 'teknologi' | 'kontak';
export type ProductCategory = 'fertilizer' | 'seawater';
export type InquiryStatus = 'new' | 'contacted' | 'completed';

export interface CompanyProfileData {
  companyName: string;
  tagline: string;
  heroTitleId: string;
  heroTitleEn: string;
  heroSubtitleId: string;
  heroSubtitleEn: string;
  forewordTitleId: string;
  forewordTitleEn: string;
  forewordBodyId: string;
  forewordBodyEn: string;
  aboutBody1Id: string;
  aboutBody1En: string;
  aboutBody2Id: string;
  aboutBody2En: string;
  visionId: string[];
  visionEn: string[];
  missionId: string[];
  missionEn: string[];
  philosophyId: string;
  philosophyEn: string;
  ewwtpDescId: string;
  ewwtpDescEn: string;
  ewtpDescId: string;
  ewtpDescEn: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  email: string;
  serviceCoverageId: string;
  serviceCoverageEn: string;
  safetyWarningId: string;
  safetyWarningEn: string;
  updatedBy?: string;
}

export interface ServiceItem {
  id: string;
  order: number;
  code: string;
  metaId: string;
  metaEn: string;
  titleId: string;
  titleEn: string;
  descriptionId: string;
  descriptionEn: string;
  ctaLabelId: string;
  ctaLabelEn: string;
  targetSection: ServiceTargetSection;
}

export interface ProductItem {
  id: string;
  order: number;
  category: ProductCategory;
  metaId: string;
  metaEn: string;
  nameId: string;
  nameEn: string;
  subtitleId: string;
  subtitleEn: string;
  descriptionId: string;
  descriptionEn: string;
  compositionId: string;
  compositionEn: string;
  usageId: string;
  usageEn: string;
  highlightsId: string[];
  highlightsEn: string[];
  imageUrl: string;
}

export interface ReactorSpec {
  id: string;
  order: number;
  capacityM3: number;
  wasteModel: string;
  cleanModel: string;
  powerSpec: string;
}

export interface ProcessStep {
  step: number;
  shortTitleId: string;
  shortTitleEn: string;
  titleId: string;
  titleEn: string;
  descriptionId: string;
  descriptionEn: string;
  paramId: string;
  paramEn: string;
}

export interface InquiryRecord {
  id: string;
  name: string;
  contact: string;
  sector: string;
  capacity: string;
  location: string;
  notes: string;
  language: Language;
  status: InquiryStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InquiryInput {
  name: string;
  contact: string;
  sector: string;
  capacity: string;
  location: string;
  notes: string;
  language: Language;
}
