import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '../firebase';
import {
  DEFAULT_COMPANY_PROFILE,
  DEFAULT_PRODUCTS,
  DEFAULT_REACTORS,
  DEFAULT_SERVICES,
} from '../data/defaultContent';
import type {
  CompanyProfileData,
  InquiryInput,
  InquiryRecord,
  InquiryStatus,
  ProductItem,
  ReactorSpec,
  ServiceItem,
} from '../types/cms';

function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

function sanitizeStringArray(values: string[], maxItems: number, maxLen: number): string[] {
  const cleaned = values
    .map((v) => clampString(v, maxLen))
    .filter((v) => v.length > 0)
    .slice(0, maxItems);
  return cleaned.length > 0 ? cleaned : ['-'];
}

export function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  if (cleaned.length >= 2) return cleaned;
  return `${fallbackPrefix}-${Date.now()}`;
}

const localInquiries: InquiryRecord[] = [];

export async function checkIsAdmin(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  if (!db) return false;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', uid));
    return adminSnap.exists() && adminSnap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

export async function fetchPublicContent(): Promise<{
  profile: CompanyProfileData | null;
  services: ServiceItem[];
  products: ProductItem[];
  reactors: ReactorSpec[];
  hasCloudData: boolean;
}> {
  if (!db) {
    return {
      profile: null,
      services: [],
      products: [],
      reactors: [],
      hasCloudData: false,
    };
  }

  let profile: CompanyProfileData | null = null;
  let services: ServiceItem[] = [];
  let products: ProductItem[] = [];
  let reactors: ReactorSpec[] = [];

  try {
    const profileSnap = await getDoc(doc(db, 'company_profile', 'main'));
    if (profileSnap.exists()) {
      profile = profileSnap.data() as CompanyProfileData;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'company_profile/main');
  }

  try {
    const srvSnap = await getDocs(
      query(collection(db, 'services'), where('order', '>=', 1), orderBy('order', 'asc'), limit(20))
    );
    services = srvSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'services');
  }

  try {
    const prodSnap = await getDocs(
      query(collection(db, 'products'), where('order', '>=', 1), orderBy('order', 'asc'), limit(30))
    );
    products = prodSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProductItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }

  try {
    const reactSnap = await getDocs(
      query(collection(db, 'reactors'), where('order', '>=', 1), orderBy('order', 'asc'), limit(20))
    );
    reactors = reactSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReactorSpec, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reactors');
  }

  const hasCloudData =
    profile !== null || services.length > 0 || products.length > 0 || reactors.length > 0;

  return { profile, services, products, reactors, hasCloudData };
}

function buildProfilePayload(data: CompanyProfileData, uid: string) {
  return {
    companyName: clampString(data.companyName || DEFAULT_COMPANY_PROFILE.companyName, 120),
    tagline: clampString(data.tagline || DEFAULT_COMPANY_PROFILE.tagline, 160),
    heroTitleId: clampString(data.heroTitleId, 200),
    heroTitleEn: clampString(data.heroTitleEn, 200),
    heroSubtitleId: clampString(data.heroSubtitleId, 600),
    heroSubtitleEn: clampString(data.heroSubtitleEn, 600),
    forewordTitleId: clampString(data.forewordTitleId, 160),
    forewordTitleEn: clampString(data.forewordTitleEn, 160),
    forewordBodyId: clampString(data.forewordBodyId, 2000),
    forewordBodyEn: clampString(data.forewordBodyEn, 2000),
    aboutBody1Id: clampString(data.aboutBody1Id, 1500),
    aboutBody1En: clampString(data.aboutBody1En, 1500),
    aboutBody2Id: clampString(data.aboutBody2Id, 1500),
    aboutBody2En: clampString(data.aboutBody2En, 1500),
    visionId: sanitizeStringArray(data.visionId, 8, 240),
    visionEn: sanitizeStringArray(data.visionEn, 8, 240),
    missionId: sanitizeStringArray(data.missionId, 8, 240),
    missionEn: sanitizeStringArray(data.missionEn, 8, 240),
    philosophyId: clampString(data.philosophyId, 1200),
    philosophyEn: clampString(data.philosophyEn, 1200),
    ewwtpDescId: clampString(data.ewwtpDescId, 1200),
    ewwtpDescEn: clampString(data.ewwtpDescEn, 1200),
    ewtpDescId: clampString(data.ewtpDescId, 1200),
    ewtpDescEn: clampString(data.ewtpDescEn, 1200),
    whatsappNumber: clampString(data.whatsappNumber.replace(/[^0-9+\-\s]/g, ''), 30) || '628113337383',
    whatsappDisplay: clampString(data.whatsappDisplay, 30) || '0811 333 7383',
    email: clampString(data.email, 120) || 'asktobnh@gmail.com',
    serviceCoverageId: clampString(data.serviceCoverageId, 160),
    serviceCoverageEn: clampString(data.serviceCoverageEn, 160),
    safetyWarningId: clampString(data.safetyWarningId, 400),
    safetyWarningEn: clampString(data.safetyWarningEn, 400),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };
}

export async function saveCompanyProfile(data: CompanyProfileData): Promise<void> {
  if (!db) throw new Error('Firebase not configured');
  const uid = auth?.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const path = 'company_profile/main';
  try {
    await setDoc(doc(db, 'company_profile', 'main'), buildProfilePayload(data, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveServiceItem(item: ServiceItem): Promise<void> {
  if (!db) throw new Error('Firebase not configured');
  const docId = sanitizeId(item.id, 'srv');
  const path = `services/${docId}`;
  try {
    await setDoc(doc(db, 'services', docId), {
      order: Number.isFinite(item.order) ? Math.max(1, Math.min(99, Math.round(item.order))) : 1,
      code: clampString(item.code || '01', 20),
      metaId: clampString(item.metaId, 80),
      metaEn: clampString(item.metaEn, 80),
      titleId: clampString(item.titleId, 180),
      titleEn: clampString(item.titleEn, 180),
      descriptionId: clampString(item.descriptionId, 1200),
      descriptionEn: clampString(item.descriptionEn, 1200),
      ctaLabelId: clampString(item.ctaLabelId, 80),
      ctaLabelEn: clampString(item.ctaLabelEn, 80),
      targetSection: item.targetSection,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteServiceItem(id: string): Promise<void> {
  if (!db) throw new Error('Firebase not configured');
  const path = `services/${id}`;
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveProductItem(item: ProductItem): Promise<void> {
  if (!db) throw new Error('Firebase not configured');
  const docId = sanitizeId(item.id, 'prod');
  const path = `products/${docId}`;
  try {
    await setDoc(doc(db, 'products', docId), {
      order: Number.isFinite(item.order) ? Math.max(1, Math.min(99, Math.round(item.order))) : 1,
      category: item.category,
      metaId: clampString(item.metaId, 100),
      metaEn: clampString(item.metaEn, 100),
      nameId: clampString(item.nameId, 140),
      nameEn: clampString(item.nameEn, 140),
      subtitleId: clampString(item.subtitleId, 180),
      subtitleEn: clampString(item.subtitleEn, 180),
      descriptionId: clampString(item.descriptionId, 1400),
      descriptionEn: clampString(item.descriptionEn, 1400),
      compositionId: clampString(item.compositionId, 300),
      compositionEn: clampString(item.compositionEn, 300),
      usageId: clampString(item.usageId, 500),
      usageEn: clampString(item.usageEn, 500),
      highlightsId: sanitizeStringArray(item.highlightsId, 8, 220),
      highlightsEn: sanitizeStringArray(item.highlightsEn, 8, 220),
      imageUrl: clampString(item.imageUrl, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductItem(id: string): Promise<void> {
  if (!db) throw new Error('Firebase not configured');
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveReactorSpec(item: ReactorSpec): Promise<void> {
  if (!db) throw new Error('Firebase not configured');
  const docId = sanitizeId(item.id, 'reactor');
  const path = `reactors/${docId}`;
  try {
    await setDoc(doc(db, 'reactors', docId), {
      order: Number.isFinite(item.order) ? Math.max(1, Math.min(99, Math.round(item.order))) : 1,
      capacityM3: Number.isFinite(item.capacityM3) ? Math.max(1, Math.min(100000, Math.round(item.capacityM3))) : 50,
      wasteModel: clampString(item.wasteModel, 60),
      cleanModel: clampString(item.cleanModel, 60),
      powerSpec: clampString(item.powerSpec, 60),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteReactorSpec(id: string): Promise<void> {
  if (!db) throw new Error('Firebase not configured');
  const path = `reactors/${id}`;
  try {
    await deleteDoc(doc(db, 'reactors', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedInitialCmsData(): Promise<void> {
  if (!db) throw new Error('Firebase not configured');
  const uid = auth?.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const batch = writeBatch(db);

  batch.set(
    doc(db, 'company_profile', 'main'),
    buildProfilePayload(DEFAULT_COMPANY_PROFILE, uid)
  );

  for (const srv of DEFAULT_SERVICES) {
    const { id, ...rest } = srv;
    batch.set(doc(db, 'services', id), {
      ...rest,
      updatedAt: serverTimestamp(),
    });
  }

  for (const prod of DEFAULT_PRODUCTS) {
    const { id, ...rest } = prod;
    batch.set(doc(db, 'products', id), {
      ...rest,
      updatedAt: serverTimestamp(),
    });
  }

  for (const reactor of DEFAULT_REACTORS) {
    const { id, ...rest } = reactor;
    batch.set(doc(db, 'reactors', id), {
      ...rest,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}

export async function submitInquiry(input: InquiryInput): Promise<string> {
  const path = 'inquiries';
  if (!db) {
    const id = `local-${Date.now()}`;
    localInquiries.unshift({
      id,
      name: clampString(input.name, 120),
      contact: clampString(input.contact, 120),
      sector: clampString(input.sector, 140),
      capacity: clampString(input.capacity || '-', 120),
      location: clampString(input.location, 140),
      notes: clampString(input.notes || '-', 1500),
      language: input.language,
      status: 'new',
    });
    return id;
  }
  try {
    const ref = await addDoc(collection(db, path), {
      name: clampString(input.name, 120),
      contact: clampString(input.contact, 120),
      sector: clampString(input.sector, 140),
      capacity: clampString(input.capacity || '-', 120),
      location: clampString(input.location, 140),
      notes: clampString(input.notes || '-', 1500),
      language: input.language,
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchInquiries(): Promise<InquiryRecord[]> {
  if (!db) return [...localInquiries];
  const path = 'inquiries';
  try {
    const snap = await getDocs(
      query(collection(db, path), orderBy('createdAt', 'desc'), limit(50))
    );
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<InquiryRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
  if (!db) throw new Error('Firebase not configured');
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiry(id: string): Promise<void> {
  if (!db) throw new Error('Firebase not configured');
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
