import type {
  CompanyProfileData,
  InquiryInput,
  InquiryRecord,
  InquiryStatus,
  ProductItem,
  ReactorSpec,
  ServiceItem,
} from '../types/cms';

let adminToken: string | null = null;

export interface AuthStatusResponse {
  needsSetup: boolean;
  authenticated: boolean;
}

function authHeaders(): Record<string, string> {
  return adminToken ? { Authorization: `Bearer ${adminToken}` } : {};
}

async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...(options.headers || {}),
    },
  });

  if (response.status === 401 && adminToken) {
    adminToken = null;
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errBody = (await response.json()) as { error?: string };
      if (errBody?.error) message = errBody.error;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export function hasAdminSession(): boolean {
  return Boolean(adminToken);
}

export function logoutAdmin(): void {
  adminToken = null;
}

export async function getAuthStatus(): Promise<AuthStatusResponse> {
  return apiRequest<AuthStatusResponse>('/api/auth/status');
}

export async function setupInitialAdmin(password: string): Promise<void> {
  const result = await apiRequest<{ token: string }>('/api/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  adminToken = result.token;
}

export async function loginAdmin(password: string): Promise<void> {
  const result = await apiRequest<{ token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  adminToken = result.token;
}

export async function fetchPublicContent(): Promise<{
  profile: CompanyProfileData | null;
  services: ServiceItem[];
  products: ProductItem[];
  reactors: ReactorSpec[];
  hasCloudData: boolean;
}> {
  return apiRequest<{
    profile: CompanyProfileData | null;
    services: ServiceItem[];
    products: ProductItem[];
    reactors: ReactorSpec[];
    hasCloudData: boolean;
  }>('/api/cms/public');
}

export async function saveCompanyProfile(data: CompanyProfileData): Promise<void> {
  await apiRequest<{ ok: boolean }>('/api/cms/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function saveServiceItem(item: ServiceItem): Promise<void> {
  await apiRequest<{ ok: boolean; id: string }>(
    `/api/cms/services/${encodeURIComponent(item.id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(item),
    }
  );
}

export async function deleteServiceItem(id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/cms/services/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function saveProductItem(item: ProductItem): Promise<void> {
  await apiRequest<{ ok: boolean; id: string }>(
    `/api/cms/products/${encodeURIComponent(item.id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(item),
    }
  );
}

export async function deleteProductItem(id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/cms/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function saveReactorSpec(item: ReactorSpec): Promise<void> {
  await apiRequest<{ ok: boolean; id: string }>(
    `/api/cms/reactors/${encodeURIComponent(item.id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(item),
    }
  );
}

export async function deleteReactorSpec(id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/cms/reactors/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function seedInitialCmsData(): Promise<void> {
  await apiRequest<{ ok: boolean }>('/api/cms/seed', {
    method: 'POST',
  });
}

export async function submitInquiry(input: InquiryInput): Promise<string> {
  const result = await apiRequest<{ id: string }>('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return result.id;
}

export async function fetchInquiries(): Promise<InquiryRecord[]> {
  const result = await apiRequest<{ items: InquiryRecord[] }>('/api/inquiries');
  return result.items;
}

export async function updateInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function deleteInquiry(id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
