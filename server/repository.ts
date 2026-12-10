import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import {
  DEFAULT_COMPANY_PROFILE,
  DEFAULT_PRODUCTS,
  DEFAULT_REACTORS,
  DEFAULT_SERVICES,
} from '../src/data/defaultContent.ts';
import type {
  CompanyProfileData,
  InquiryInput,
  InquiryRecord,
  InquiryStatus,
  ProductItem,
  ReactorSpec,
  ServiceItem,
} from '../src/types/cms.ts';

export interface PublicCmsSnapshot {
  profile: CompanyProfileData | null;
  services: ServiceItem[];
  products: ProductItem[];
  reactors: ReactorSpec[];
  hasCloudData: boolean;
}

/**
 * Repository contract isolating CMS & inquiry persistence.
 * Replace JsonFileCmsRepository with a SQL/PostgreSQL/MySQL implementation
 * when connecting an external VPS database via DATABASE_URL.
 */
export interface CmsRepository {
  getPublicContent(): Promise<PublicCmsSnapshot>;
  saveCompanyProfile(profile: CompanyProfileData): Promise<void>;
  saveServiceItem(item: ServiceItem): Promise<void>;
  deleteServiceItem(id: string): Promise<void>;
  saveProductItem(item: ProductItem): Promise<void>;
  deleteProductItem(id: string): Promise<void>;
  saveReactorSpec(item: ReactorSpec): Promise<void>;
  deleteReactorSpec(id: string): Promise<void>;
  seedDefaultContent(): Promise<void>;
  createInquiry(input: InquiryInput): Promise<string>;
  listInquiries(): Promise<InquiryRecord[]>;
  updateInquiryStatus(id: string, status: InquiryStatus): Promise<boolean>;
  deleteInquiry(id: string): Promise<boolean>;
  getAdminPasswordHash(): Promise<string | null>;
  setAdminPasswordHash(hash: string): Promise<void>;
}

interface StoreSchema {
  profile: CompanyProfileData | null;
  services: ServiceItem[];
  products: ProductItem[];
  reactors: ReactorSpec[];
  inquiries: InquiryRecord[];
  adminPasswordHash: string | null;
}

const EMPTY_STORE: StoreSchema = {
  profile: null,
  services: [],
  products: [],
  reactors: [],
  inquiries: [],
  adminPasswordHash: null,
};

export class JsonFileCmsRepository implements CmsRepository {
  private readonly dataDir: string;
  private readonly filePath: string;
  private writeLock: Promise<void> = Promise.resolve();

  constructor(baseDir = process.cwd()) {
    this.dataDir = path.resolve(baseDir, 'data');
    this.filePath = path.resolve(this.dataDir, 'cms-store.json');
    if (!this.filePath.startsWith(this.dataDir + path.sep)) {
      throw new Error('Invalid store path');
    }
  }

  private async readStore(): Promise<StoreSchema> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StoreSchema>;
      return {
        profile: parsed.profile ?? null,
        services: Array.isArray(parsed.services) ? parsed.services : [],
        products: Array.isArray(parsed.products) ? parsed.products : [],
        reactors: Array.isArray(parsed.reactors) ? parsed.reactors : [],
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        adminPasswordHash:
          typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
      };
    } catch (err) {
      if ((err as NodeJS.ErrnoException)?.code === 'ENOENT') {
        return structuredClone(EMPTY_STORE);
      }
      throw err;
    }
  }

  private async mutateStore<T>(fn: (store: StoreSchema) => T | Promise<T>): Promise<T> {
    const run = this.writeLock.then(async () => {
      await fs.mkdir(this.dataDir, { recursive: true });
      const store = await this.readStore();
      const result = await fn(store);
      const tmpPath = `${this.filePath}.${randomUUID()}.tmp`;
      await fs.writeFile(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
      await fs.rename(tmpPath, this.filePath);
      return result;
    });
    this.writeLock = run.then(
      () => undefined,
      () => undefined
    );
    return run;
  }

  async getPublicContent(): Promise<PublicCmsSnapshot> {
    const store = await this.readStore();
    const services = [...store.services].sort((a, b) => a.order - b.order);
    const products = [...store.products].sort((a, b) => a.order - b.order);
    const reactors = [...store.reactors].sort((a, b) => a.order - b.order);
    const hasCloudData =
      store.profile !== null ||
      services.length > 0 ||
      products.length > 0 ||
      reactors.length > 0;
    return {
      profile: store.profile,
      services,
      products,
      reactors,
      hasCloudData,
    };
  }

  async saveCompanyProfile(profile: CompanyProfileData): Promise<void> {
    await this.mutateStore((store) => {
      store.profile = { ...profile };
    });
  }

  async saveServiceItem(item: ServiceItem): Promise<void> {
    await this.mutateStore((store) => {
      if (store.services.length === 0) {
        store.services = structuredClone(DEFAULT_SERVICES);
      }
      const idx = store.services.findIndex((s) => s.id === item.id);
      if (idx >= 0) {
        store.services[idx] = item;
      } else {
        store.services.push(item);
      }
    });
  }

  async deleteServiceItem(id: string): Promise<void> {
    await this.mutateStore((store) => {
      store.services = store.services.filter((s) => s.id !== id);
    });
  }

  async saveProductItem(item: ProductItem): Promise<void> {
    await this.mutateStore((store) => {
      if (store.products.length === 0) {
        store.products = structuredClone(DEFAULT_PRODUCTS);
      }
      const idx = store.products.findIndex((p) => p.id === item.id);
      if (idx >= 0) {
        store.products[idx] = item;
      } else {
        store.products.push(item);
      }
    });
  }

  async deleteProductItem(id: string): Promise<void> {
    await this.mutateStore((store) => {
      store.products = store.products.filter((p) => p.id !== id);
    });
  }

  async saveReactorSpec(item: ReactorSpec): Promise<void> {
    await this.mutateStore((store) => {
      if (store.reactors.length === 0) {
        store.reactors = structuredClone(DEFAULT_REACTORS);
      }
      const idx = store.reactors.findIndex((r) => r.id === item.id);
      if (idx >= 0) {
        store.reactors[idx] = item;
      } else {
        store.reactors.push(item);
      }
    });
  }

  async deleteReactorSpec(id: string): Promise<void> {
    await this.mutateStore((store) => {
      store.reactors = store.reactors.filter((r) => r.id !== id);
    });
  }

  async seedDefaultContent(): Promise<void> {
    await this.mutateStore((store) => {
      store.profile = structuredClone(DEFAULT_COMPANY_PROFILE);
      store.services = structuredClone(DEFAULT_SERVICES);
      store.products = structuredClone(DEFAULT_PRODUCTS);
      store.reactors = structuredClone(DEFAULT_REACTORS);
    });
  }

  async createInquiry(input: InquiryInput): Promise<string> {
    const id = `inq-${randomUUID()}`;
    const now = new Date().toISOString();
    await this.mutateStore((store) => {
      store.inquiries.unshift({
        id,
        ...input,
        status: 'new',
        createdAt: now,
        updatedAt: now,
      });
    });
    return id;
  }

  async listInquiries(): Promise<InquiryRecord[]> {
    const store = await this.readStore();
    return store.inquiries.slice(0, 100);
  }

  async updateInquiryStatus(id: string, status: InquiryStatus): Promise<boolean> {
    return this.mutateStore((store) => {
      const target = store.inquiries.find((i) => i.id === id);
      if (!target) return false;
      target.status = status;
      target.updatedAt = new Date().toISOString();
      return true;
    });
  }

  async deleteInquiry(id: string): Promise<boolean> {
    return this.mutateStore((store) => {
      const prevLen = store.inquiries.length;
      store.inquiries = store.inquiries.filter((i) => i.id !== id);
      return store.inquiries.length < prevLen;
    });
  }

  async getAdminPasswordHash(): Promise<string | null> {
    const store = await this.readStore();
    return store.adminPasswordHash;
  }

  async setAdminPasswordHash(hash: string): Promise<void> {
    await this.mutateStore((store) => {
      if (store.adminPasswordHash) {
        throw new Error('Admin password already initialized');
      }
      store.adminPasswordHash = hash;
    });
  }
}

export function createCmsRepository(): CmsRepository {
  // When deploying on a VPS with PostgreSQL/MySQL, check process.env.DATABASE_URL
  // here and return your SQL repository implementation conforming to CmsRepository.
  return new JsonFileCmsRepository();
}
