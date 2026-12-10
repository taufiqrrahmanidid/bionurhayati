import React, { useEffect, useState } from 'react';
import {
  Database,
  KeyRound,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { ASSET_PATHS } from '../data/defaultContent';
import { getUiStrings } from '../data/uiStrings';
import {
  deleteInquiry,
  deleteProductItem,
  deleteReactorSpec,
  deleteServiceItem,
  fetchInquiries,
  loginAdmin,
  saveCompanyProfile,
  saveProductItem,
  saveReactorSpec,
  saveServiceItem,
  seedInitialCmsData,
  setupInitialAdmin,
  updateInquiryStatus,
} from '../services/cmsService';
import type {
  CompanyProfileData,
  InquiryRecord,
  InquiryStatus,
  Language,
  ProductCategory,
  ProductItem,
  ReactorSpec,
  ServiceItem,
  ServiceTargetSection,
} from '../types/cms';

type CmsTab = 'profile' | 'services' | 'products' | 'reactors' | 'inquiries';

interface CmsModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  authReady: boolean;
  needsSetup: boolean;
  isAdmin: boolean;
  hasCloudData: boolean;
  profile: CompanyProfileData;
  services: ServiceItem[];
  products: ProductItem[];
  reactors: ReactorSpec[];
  onAuthSuccess: () => void;
  onSignOut: () => void;
  onRefreshAuth: () => Promise<void>;
  onRefreshContent: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function CmsModal({
  open,
  onClose,
  lang,
  authReady,
  needsSetup,
  isAdmin,
  hasCloudData,
  profile,
  services,
  products,
  reactors,
  onAuthSuccess,
  onSignOut,
  onRefreshAuth,
  onRefreshContent,
  onNotify,
}: CmsModalProps) {
  const t = getUiStrings(lang);
  const [activeTab, setActiveTab] = useState<CmsTab>('profile');
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');

  // Profile form state
  const [draftProfile, setDraftProfile] = useState<CompanyProfileData>(profile);

  // Service editing state
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);

  // Product editing state
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);

  // Reactor editing state
  const [editingReactor, setEditingReactor] = useState<ReactorSpec | null>(null);

  // Inquiries inbox state
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  useEffect(() => {
    setDraftProfile(profile);
  }, [profile]);

  useEffect(() => {
    if (open) {
      void onRefreshAuth();
    }
  }, [open, onRefreshAuth]);

  useEffect(() => {
    if (open && isAdmin && activeTab === 'inquiries') {
      void loadInquiries();
    }
  }, [open, isAdmin, activeTab]);

  if (!open) return null;

  const loadInquiries = async () => {
    setLoadingInquiries(true);
    try {
      const list = await fetchInquiries();
      setInquiries(list);
    } catch {
      onNotify(
        lang === 'id'
          ? 'Gagal memuat daftar pesan konsultasi.'
          : 'Failed to load inquiries.'
      );
    } finally {
      setLoadingInquiries(false);
    }
  };

  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.length < 8) {
      setAuthError(
        lang === 'id'
          ? 'Kata sandi minimal 8 karakter.'
          : 'Password must be at least 8 characters.'
      );
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError(
        lang === 'id'
          ? 'Konfirmasi kata sandi tidak cocok.'
          : 'Password confirmation does not match.'
      );
      return;
    }
    setBusy(true);
    try {
      await setupInitialAdmin(passwordInput);
      setPasswordInput('');
      setConfirmPasswordInput('');
      onAuthSuccess();
      onNotify(
        lang === 'id'
          ? 'Kata sandi administrator disimpan dan CMS aktif.'
          : 'Administrator password saved and CMS activated.'
      );
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : lang === 'id'
          ? 'Gagal mengaktifkan kata sandi administrator.'
          : 'Failed to set administrator password.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!passwordInput) {
      setAuthError(
        lang === 'id' ? 'Masukkan kata sandi administrator.' : 'Enter the administrator password.'
      );
      return;
    }
    setBusy(true);
    try {
      await loginAdmin(passwordInput);
      setPasswordInput('');
      onAuthSuccess();
    } catch {
      setAuthError(
        lang === 'id'
          ? 'Kata sandi administrator salah.'
          : 'Invalid administrator password.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = () => {
    setPasswordInput('');
    setConfirmPasswordInput('');
    onSignOut();
  };

  const handleSeedCloud = async () => {
    setBusy(true);
    try {
      await seedInitialCmsData();
      await onRefreshContent();
      onNotify(
        lang === 'id'
          ? 'Seluruh data profil PT. Bio Nur Hayati berhasil disinkronkan ke server.'
          : 'All initial PT. Bio Nur Hayati profile data synced to server.'
      );
    } catch {
      onNotify(
        lang === 'id'
          ? 'Gagal menyinkronkan data ke server.'
          : 'Failed to sync initial data to server.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveCompanyProfile(draftProfile);
      await onRefreshContent();
      onNotify(t.cms.savedNotice);
    } catch {
      onNotify(
        lang === 'id'
          ? 'Gagal menyimpan profil perusahaan.'
          : 'Failed to save company profile.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    setBusy(true);
    try {
      await saveServiceItem(editingService);
      await onRefreshContent();
      setEditingService(null);
      onNotify(t.cms.savedNotice);
    } catch {
      onNotify(lang === 'id' ? 'Gagal menyimpan layanan.' : 'Failed to save service.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    setBusy(true);
    try {
      await deleteServiceItem(id);
      await onRefreshContent();
      onNotify(lang === 'id' ? 'Layanan dihapus.' : 'Service deleted.');
    } catch {
      onNotify(lang === 'id' ? 'Gagal menghapus layanan.' : 'Failed to delete service.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setBusy(true);
    try {
      await saveProductItem(editingProduct);
      await onRefreshContent();
      setEditingProduct(null);
      onNotify(t.cms.savedNotice);
    } catch {
      onNotify(lang === 'id' ? 'Gagal menyimpan produk.' : 'Failed to save product.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setBusy(true);
    try {
      await deleteProductItem(id);
      await onRefreshContent();
      onNotify(lang === 'id' ? 'Produk dihapus.' : 'Product deleted.');
    } catch {
      onNotify(lang === 'id' ? 'Gagal menghapus produk.' : 'Failed to delete product.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveReactor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReactor) return;
    setBusy(true);
    try {
      await saveReactorSpec(editingReactor);
      await onRefreshContent();
      setEditingReactor(null);
      onNotify(t.cms.savedNotice);
    } catch {
      onNotify(lang === 'id' ? 'Gagal menyimpan reaktor.' : 'Failed to save reactor.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteReactor = async (id: string) => {
    setBusy(true);
    try {
      await deleteReactorSpec(id);
      await onRefreshContent();
      onNotify(lang === 'id' ? 'Spesifikasi reaktor dihapus.' : 'Reactor deleted.');
    } catch {
      onNotify(lang === 'id' ? 'Gagal menghapus reaktor.' : 'Failed to delete reactor.');
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (id: string, status: InquiryStatus) => {
    try {
      await updateInquiryStatus(id, status);
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
      onNotify(lang === 'id' ? 'Status pesan diperbarui.' : 'Inquiry status updated.');
    } catch {
      onNotify(lang === 'id' ? 'Gagal memperbarui status.' : 'Failed to update status.');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await deleteInquiry(id);
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      onNotify(lang === 'id' ? 'Pesan dihapus.' : 'Inquiry deleted.');
    } catch {
      onNotify(lang === 'id' ? 'Gagal menghapus pesan.' : 'Failed to delete inquiry.');
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-sm text-[#0A3540] focus:outline-none focus:border-[#0A3540]';
  const labelClass = 'block text-xs font-semibold text-slate-700 mb-1';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.cms.title}
      className="fixed inset-0 z-50 bg-[#062129]/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 lg:p-6"
    >
      <div className="bg-[#FAFBF9] w-full max-w-5xl max-h-[92vh] rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="bg-[#0A3540] text-white px-5 py-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base sm:text-lg truncate">
              {t.cms.title}
            </h2>
            <p className="text-xs text-slate-300 truncate mt-0.5">{t.cms.subtitle}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.cms.signOutBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.cms.closeBtn}
              className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Auth Gate or Admin Workspace */}
        {!authReady ? (
          <div className="p-12 text-center text-sm text-slate-600">
            {lang === 'id' ? 'Memeriksa sesi autentikasi...' : 'Checking authentication...'}
          </div>
        ) : !isAdmin && needsSetup ? (
          <form
            onSubmit={handleSetupAdmin}
            className="p-8 sm:p-12 max-w-md w-full mx-auto space-y-5"
          >
            <div className="text-center space-y-2">
              <img
                src={ASSET_PATHS.logo}
                alt="PT. BIO NUR HAYATI"
                className="w-14 h-14 object-contain mx-auto mb-2"
              />
              <h3 className="font-display font-bold text-xl text-[#0A3540]">
                {t.cms.setupTitle}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{t.cms.setupDesc}</p>
            </div>
            {authError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                {authError}
              </p>
            )}
            <div className="space-y-3 text-left">
              <div>
                <label htmlFor="cms-setup-pw" className={labelClass}>
                  {t.cms.passwordLabel}
                </label>
                <input
                  id="cms-setup-pw"
                  type="password"
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="cms-setup-confirm" className={labelClass}>
                  {t.cms.confirmPasswordLabel}
                </label>
                <input
                  id="cms-setup-confirm"
                  type="password"
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1E7F4C] hover:bg-[#166039] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              <KeyRound className="w-4 h-4" />
              <span>{t.cms.setupBtn}</span>
            </button>
          </form>
        ) : !isAdmin ? (
          <form
            onSubmit={handleSignIn}
            className="p-8 sm:p-12 max-w-md w-full mx-auto space-y-5"
          >
            <div className="text-center space-y-2">
              <img
                src={ASSET_PATHS.logo}
                alt="PT. BIO NUR HAYATI"
                className="w-14 h-14 object-contain mx-auto mb-2"
              />
              <h3 className="font-display font-bold text-xl text-[#0A3540]">
                {t.cms.signInTitle}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{t.cms.signInDesc}</p>
            </div>
            {authError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                {authError}
              </p>
            )}
            <div className="text-left">
              <label htmlFor="cms-login-pw" className={labelClass}>
                {t.cms.passwordLabel}
              </label>
              <input
                id="cms-login-pw"
                type="password"
                required
                maxLength={128}
                autoComplete="current-password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1E7F4C] hover:bg-[#166039] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.cms.signInBtn}</span>
            </button>
          </form>
        ) : (
          <>
            {/* Admin Toolbar & Tabs */}
            <div className="bg-white border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
                {(
                  [
                    ['profile', t.cms.tabProfile],
                    ['services', t.cms.tabServices],
                    ['products', t.cms.tabProducts],
                    ['reactors', t.cms.tabReactors],
                    ['inquiries', t.cms.tabInquiries],
                  ] as [CmsTab, string][]
                ).map(([tabKey, label]) => (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => {
                      setActiveTab(tabKey);
                      setEditingService(null);
                      setEditingProduct(null);
                      setEditingReactor(null);
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      activeTab === tabKey
                        ? 'bg-white text-[#0A3540] shadow-xs'
                        : 'text-slate-600 hover:text-[#0A3540]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleSeedCloud}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#1E7F4C]/30 bg-[#F3FAF6] hover:bg-[#E5F4EC] text-xs font-semibold text-[#166039] transition-colors whitespace-nowrap disabled:opacity-60"
              >
                <Database className="w-3.5 h-3.5" />
                <span>
                  {busy
                    ? t.cms.seedingBtn
                    : hasCloudData
                    ? lang === 'id'
                      ? 'Reset Data Default ke Server'
                      : 'Reset Default Data to Server'
                    : t.cms.seedBtn}
                </span>
              </button>
            </div>

            {/* Scrollable Tab Body */}
            <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
              {/* TAB 1: PROFILE & CONTACT */}
              {activeTab === 'profile' && (
                <form onSubmit={handleSaveProfile} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Nama Perusahaan</label>
                      <input
                        type="text"
                        className={inputClass}
                        maxLength={120}
                        value={draftProfile.companyName}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, companyName: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Tagline</label>
                      <input
                        type="text"
                        className={inputClass}
                        maxLength={160}
                        value={draftProfile.tagline}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, tagline: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                    <div>
                      <label className={labelClass}>Hero Title (ID)</label>
                      <input
                        type="text"
                        className={inputClass}
                        maxLength={200}
                        value={draftProfile.heroTitleId}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, heroTitleId: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Hero Title (EN)</label>
                      <input
                        type="text"
                        className={inputClass}
                        maxLength={200}
                        value={draftProfile.heroTitleEn}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, heroTitleEn: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Hero Subtitle (ID)</label>
                      <textarea
                        rows={3}
                        className={inputClass}
                        maxLength={600}
                        value={draftProfile.heroSubtitleId}
                        onChange={(e) =>
                          setDraftProfile({
                            ...draftProfile,
                            heroSubtitleId: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Hero Subtitle (EN)</label>
                      <textarea
                        rows={3}
                        className={inputClass}
                        maxLength={600}
                        value={draftProfile.heroSubtitleEn}
                        onChange={(e) =>
                          setDraftProfile({
                            ...draftProfile,
                            heroSubtitleEn: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                    <div>
                      <label className={labelClass}>Kata Pengantar (ID)</label>
                      <textarea
                        rows={4}
                        className={inputClass}
                        maxLength={2000}
                        value={draftProfile.forewordBodyId}
                        onChange={(e) =>
                          setDraftProfile({
                            ...draftProfile,
                            forewordBodyId: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Management Foreword (EN)</label>
                      <textarea
                        rows={4}
                        className={inputClass}
                        maxLength={2000}
                        value={draftProfile.forewordBodyEn}
                        onChange={(e) =>
                          setDraftProfile({
                            ...draftProfile,
                            forewordBodyEn: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Tentang Perusahaan — Paragraf 1 (ID)</label>
                      <textarea
                        rows={3}
                        className={inputClass}
                        maxLength={1500}
                        value={draftProfile.aboutBody1Id}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, aboutBody1Id: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>About Company — Paragraph 1 (EN)</label>
                      <textarea
                        rows={3}
                        className={inputClass}
                        maxLength={1500}
                        value={draftProfile.aboutBody1En}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, aboutBody1En: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Visi (ID — 1 baris per poin)</label>
                      <textarea
                        rows={3}
                        className={inputClass}
                        value={draftProfile.visionId.join('\n')}
                        onChange={(e) =>
                          setDraftProfile({
                            ...draftProfile,
                            visionId: e.target.value.split('\n'),
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Vision (EN — 1 line per item)</label>
                      <textarea
                        rows={3}
                        className={inputClass}
                        value={draftProfile.visionEn.join('\n')}
                        onChange={(e) =>
                          setDraftProfile({
                            ...draftProfile,
                            visionEn: e.target.value.split('\n'),
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Misi (ID — 1 baris per poin)</label>
                      <textarea
                        rows={4}
                        className={inputClass}
                        value={draftProfile.missionId.join('\n')}
                        onChange={(e) =>
                          setDraftProfile({
                            ...draftProfile,
                            missionId: e.target.value.split('\n'),
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Mission (EN — 1 line per item)</label>
                      <textarea
                        rows={4}
                        className={inputClass}
                        value={draftProfile.missionEn.join('\n')}
                        onChange={(e) =>
                          setDraftProfile({
                            ...draftProfile,
                            missionEn: e.target.value.split('\n'),
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200">
                    <div>
                      <label className={labelClass}>WhatsApp (Format 628...)</label>
                      <input
                        type="text"
                        className={inputClass}
                        maxLength={30}
                        value={draftProfile.whatsappNumber}
                        onChange={(e) =>
                          setDraftProfile({
                            ...draftProfile,
                            whatsappNumber: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Tampilan Nomor WA</label>
                      <input
                        type="text"
                        className={inputClass}
                        maxLength={30}
                        value={draftProfile.whatsappDisplay}
                        onChange={(e) =>
                          setDraftProfile({
                            ...draftProfile,
                            whatsappDisplay: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Email Korporasi</label>
                      <input
                        type="email"
                        className={inputClass}
                        maxLength={120}
                        value={draftProfile.email}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, email: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-slate-200">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#1E7F4C] hover:bg-[#166039] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      <span>{busy ? t.cms.savingBtn : t.cms.saveBtn}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 2: SERVICES */}
              {activeTab === 'services' && (
                <div className="space-y-4">
                  {editingService ? (
                    <form
                      onSubmit={handleSaveService}
                      className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                    >
                      <div className="grid sm:grid-cols-3 gap-4">
                        <div>
                          <label className={labelClass}>Urutan</label>
                          <input
                            type="number"
                            min={1}
                            max={99}
                            className={inputClass}
                            value={editingService.order}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                order: Number(e.target.value) || 1,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Kode (mis. 01)</label>
                          <input
                            type="text"
                            maxLength={20}
                            className={inputClass}
                            value={editingService.code}
                            onChange={(e) =>
                              setEditingService({ ...editingService, code: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Target Seksi</label>
                          <select
                            className={inputClass}
                            value={editingService.targetSection}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                targetSection: e.target.value as ServiceTargetSection,
                              })
                            }
                          >
                            <option value="produk">Produk (#produk)</option>
                            <option value="teknologi">Teknologi (#teknologi)</option>
                            <option value="kontak">Kontak (#kontak)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>Metadata (ID)</label>
                          <input
                            type="text"
                            required
                            maxLength={80}
                            className={inputClass}
                            value={editingService.metaId}
                            onChange={(e) =>
                              setEditingService({ ...editingService, metaId: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Metadata (EN)</label>
                          <input
                            type="text"
                            required
                            maxLength={80}
                            className={inputClass}
                            value={editingService.metaEn}
                            onChange={(e) =>
                              setEditingService({ ...editingService, metaEn: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Judul Layanan (ID)</label>
                          <input
                            type="text"
                            required
                            maxLength={180}
                            className={inputClass}
                            value={editingService.titleId}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                titleId: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Service Title (EN)</label>
                          <input
                            type="text"
                            required
                            maxLength={180}
                            className={inputClass}
                            value={editingService.titleEn}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                titleEn: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Deskripsi (ID)</label>
                          <textarea
                            rows={3}
                            required
                            maxLength={1200}
                            className={inputClass}
                            value={editingService.descriptionId}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                descriptionId: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Description (EN)</label>
                          <textarea
                            rows={3}
                            required
                            maxLength={1200}
                            className={inputClass}
                            value={editingService.descriptionEn}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                descriptionEn: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Label Tautan (ID)</label>
                          <input
                            type="text"
                            required
                            maxLength={80}
                            className={inputClass}
                            value={editingService.ctaLabelId}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                ctaLabelId: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Action Label (EN)</label>
                          <input
                            type="text"
                            required
                            maxLength={80}
                            className={inputClass}
                            value={editingService.ctaLabelEn}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                ctaLabelEn: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingService(null)}
                          className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
                        >
                          {t.cms.cancelBtn}
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#1E7F4C] text-white text-xs font-semibold"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{t.cms.saveBtn}</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingService({
                              id: `srv-${Date.now()}`,
                              order: services.length + 1,
                              code: String(services.length + 1).padStart(2, '0'),
                              metaId: 'Layanan Baru',
                              metaEn: 'New Service',
                              titleId: '',
                              titleEn: '',
                              descriptionId: '',
                              descriptionEn: '',
                              ctaLabelId: 'Konsultasi Sekarang',
                              ctaLabelEn: 'Consult Now',
                              targetSection: 'kontak',
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0A3540] text-white text-xs font-semibold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t.cms.addBtn}</span>
                        </button>
                      </div>

                      <div className="space-y-3">
                        {services.map((srv) => (
                          <div
                            key={srv.id}
                            className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div>
                              <p className="text-xs font-mono text-[#1E7F4C]">
                                {srv.code} · {lang === 'id' ? srv.metaId : srv.metaEn}
                              </p>
                              <p className="font-display font-bold text-sm text-[#0A3540] mt-0.5">
                                {lang === 'id' ? srv.titleId : srv.titleEn}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setEditingService(srv)}
                                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-[#0A3540] hover:bg-slate-50"
                              >
                                {t.cms.editBtn}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteService(srv.id)}
                                className="p-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                                aria-label={t.cms.deleteBtn}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* TAB 3: PRODUCTS */}
              {activeTab === 'products' && (
                <div className="space-y-4">
                  {editingProduct ? (
                    <form
                      onSubmit={handleSaveProduct}
                      className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                    >
                      <div className="grid sm:grid-cols-3 gap-4">
                        <div>
                          <label className={labelClass}>Urutan</label>
                          <input
                            type="number"
                            min={1}
                            max={99}
                            className={inputClass}
                            value={editingProduct.order}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                order: Number(e.target.value) || 1,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Kategori</label>
                          <select
                            className={inputClass}
                            value={editingProduct.category}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                category: e.target.value as ProductCategory,
                              })
                            }
                          >
                            <option value="fertilizer">Pupuk Organik (POP & POC)</option>
                            <option value="seawater">Ekstrak Murni Air Laut</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelClass}>Foto Produk (Preset / URL)</label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              maxLength={400}
                              className={inputClass}
                              value={editingProduct.imageUrl}
                              onChange={(e) =>
                                setEditingProduct({
                                  ...editingProduct,
                                  imageUrl: e.target.value,
                                })
                              }
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setEditingProduct({
                                  ...editingProduct,
                                  imageUrl:
                                    editingProduct.category === 'fertilizer'
                                      ? ASSET_PATHS.organicAgro
                                      : ASSET_PATHS.seawaterMineral,
                                })
                              }
                              className="px-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-[#0A3540] shrink-0"
                            >
                              Auto
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>Nama Produk (ID)</label>
                          <input
                            type="text"
                            required
                            maxLength={140}
                            className={inputClass}
                            value={editingProduct.nameId}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, nameId: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Product Name (EN)</label>
                          <input
                            type="text"
                            required
                            maxLength={140}
                            className={inputClass}
                            value={editingProduct.nameEn}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, nameEn: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Subjudul (ID)</label>
                          <input
                            type="text"
                            required
                            maxLength={180}
                            className={inputClass}
                            value={editingProduct.subtitleId}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                subtitleId: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Subtitle (EN)</label>
                          <input
                            type="text"
                            required
                            maxLength={180}
                            className={inputClass}
                            value={editingProduct.subtitleEn}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                subtitleEn: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Metadata (ID)</label>
                          <input
                            type="text"
                            required
                            maxLength={100}
                            className={inputClass}
                            value={editingProduct.metaId}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, metaId: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Metadata (EN)</label>
                          <input
                            type="text"
                            required
                            maxLength={100}
                            className={inputClass}
                            value={editingProduct.metaEn}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, metaEn: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Deskripsi (ID)</label>
                          <textarea
                            rows={3}
                            required
                            maxLength={1400}
                            className={inputClass}
                            value={editingProduct.descriptionId}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                descriptionId: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Description (EN)</label>
                          <textarea
                            rows={3}
                            required
                            maxLength={1400}
                            className={inputClass}
                            value={editingProduct.descriptionEn}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                descriptionEn: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Komposisi (ID)</label>
                          <input
                            type="text"
                            maxLength={300}
                            className={inputClass}
                            value={editingProduct.compositionId}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                compositionId: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Composition (EN)</label>
                          <input
                            type="text"
                            maxLength={300}
                            className={inputClass}
                            value={editingProduct.compositionEn}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                compositionEn: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Aturan Pakai (ID)</label>
                          <input
                            type="text"
                            maxLength={500}
                            className={inputClass}
                            value={editingProduct.usageId}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, usageId: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Usage Guide (EN)</label>
                          <input
                            type="text"
                            maxLength={500}
                            className={inputClass}
                            value={editingProduct.usageEn}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, usageEn: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Keunggulan (ID — 1 baris per poin)</label>
                          <textarea
                            rows={4}
                            className={inputClass}
                            value={editingProduct.highlightsId.join('\n')}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                highlightsId: e.target.value.split('\n'),
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Highlights (EN — 1 line per item)</label>
                          <textarea
                            rows={4}
                            className={inputClass}
                            value={editingProduct.highlightsEn.join('\n')}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                highlightsEn: e.target.value.split('\n'),
                              })
                            }
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(null)}
                          className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
                        >
                          {t.cms.cancelBtn}
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#1E7F4C] text-white text-xs font-semibold"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{t.cms.saveBtn}</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProduct({
                              id: `prod-${Date.now()}`,
                              order: products.length + 1,
                              category: 'fertilizer',
                              metaId: 'Produk Unggulan',
                              metaEn: 'Featured Product',
                              nameId: '',
                              nameEn: '',
                              subtitleId: '',
                              subtitleEn: '',
                              descriptionId: '',
                              descriptionEn: '',
                              compositionId: '-',
                              compositionEn: '-',
                              usageId: '-',
                              usageEn: '-',
                              highlightsId: ['100% alami'],
                              highlightsEn: ['100% natural'],
                              imageUrl: ASSET_PATHS.organicAgro,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0A3540] text-white text-xs font-semibold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t.cms.addBtn}</span>
                        </button>
                      </div>

                      <div className="space-y-3">
                        {products.map((prod) => (
                          <div
                            key={prod.id}
                            className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div>
                              <p className="text-xs text-[#1E7F4C] font-medium">
                                {prod.category === 'fertilizer'
                                  ? 'Pupuk Organik'
                                  : 'Ekstrak Air Laut'}{' '}
                                · {lang === 'id' ? prod.metaId : prod.metaEn}
                              </p>
                              <p className="font-display font-bold text-sm text-[#0A3540] mt-0.5">
                                {lang === 'id' ? prod.nameId : prod.nameEn}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setEditingProduct(prod)}
                                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-[#0A3540] hover:bg-slate-50"
                              >
                                {t.cms.editBtn}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(prod.id)}
                                className="p-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                                aria-label={t.cms.deleteBtn}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* TAB 4: REACTORS */}
              {activeTab === 'reactors' && (
                <div className="space-y-4">
                  {editingReactor ? (
                    <form
                      onSubmit={handleSaveReactor}
                      className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                    >
                      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                          <label className={labelClass}>Kapasitas (m³/hari)</label>
                          <input
                            type="number"
                            required
                            min={1}
                            max={100000}
                            className={inputClass}
                            value={editingReactor.capacityM3}
                            onChange={(e) =>
                              setEditingReactor({
                                ...editingReactor,
                                capacityM3: Number(e.target.value) || 50,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Model EWWTP (Tipe D)</label>
                          <input
                            type="text"
                            required
                            maxLength={60}
                            className={inputClass}
                            value={editingReactor.wasteModel}
                            onChange={(e) =>
                              setEditingReactor({
                                ...editingReactor,
                                wasteModel: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Model EWTP (Tipe W)</label>
                          <input
                            type="text"
                            required
                            maxLength={60}
                            className={inputClass}
                            value={editingReactor.cleanModel}
                            onChange={(e) =>
                              setEditingReactor({
                                ...editingReactor,
                                cleanModel: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Daya Listrik</label>
                          <input
                            type="text"
                            required
                            maxLength={60}
                            className={inputClass}
                            value={editingReactor.powerSpec}
                            onChange={(e) =>
                              setEditingReactor({
                                ...editingReactor,
                                powerSpec: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingReactor(null)}
                          className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
                        >
                          {t.cms.cancelBtn}
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#1E7F4C] text-white text-xs font-semibold"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{t.cms.saveBtn}</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingReactor({
                              id: `reactor-${Date.now()}`,
                              order: reactors.length + 1,
                              capacityM3: 1000,
                              wasteModel: 'D 500 S / F',
                              cleanModel: 'W 500 S / F',
                              powerSpec: '2 x 5000 W',
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0A3540] text-white text-xs font-semibold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t.cms.addBtn}</span>
                        </button>
                      </div>

                      <div className="space-y-3">
                        {[...reactors]
                          .sort((a, b) => a.capacityM3 - b.capacityM3)
                          .map((r) => (
                            <div
                              key={r.id}
                              className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="font-mono text-sm text-[#0A3540] flex flex-wrap items-center gap-2">
                                <span className="font-bold">{r.capacityM3} m³/hari</span>
                                <span className="text-slate-300">·</span>
                                <span>{r.wasteModel}</span>
                                <span className="text-slate-300">/</span>
                                <span className="text-[#166039]">{r.cleanModel}</span>
                                <span className="text-slate-300">·</span>
                                <span className="text-slate-600">{r.powerSpec}</span>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setEditingReactor(r)}
                                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-[#0A3540] hover:bg-slate-50"
                                >
                                  {t.cms.editBtn}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReactor(r.id)}
                                  className="p-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                                  aria-label={t.cms.deleteBtn}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* TAB 5: INQUIRIES INBOX */}
              {activeTab === 'inquiries' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-600">
                      {inquiries.length}{' '}
                      {lang === 'id' ? 'permintaan tercatat' : 'recorded inquiries'}
                    </p>
                    <button
                      type="button"
                      onClick={() => void loadInquiries()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#0A3540]"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{lang === 'id' ? 'Muat Ulang' : 'Refresh'}</span>
                    </button>
                  </div>

                  {loadingInquiries ? (
                    <p className="text-sm text-slate-500 py-8 text-center">
                      {lang === 'id' ? 'Memuat pesan...' : 'Loading inquiries...'}
                    </p>
                  ) : inquiries.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                      {t.cms.noInquiries}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {inquiries.map((inq) => (
                        <div
                          key={inq.id}
                          className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="font-display font-bold text-base text-[#0A3540]">
                                {inq.name}
                              </p>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {inq.contact} · {inq.location} · {inq.sector}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <select
                                value={inq.status}
                                onChange={(e) =>
                                  handleStatusChange(inq.id, e.target.value as InquiryStatus)
                                }
                                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-[#0A3540] bg-white"
                              >
                                <option value="new">
                                  {lang === 'id' ? 'Baru' : 'New'}
                                </option>
                                <option value="contacted">
                                  {lang === 'id' ? 'Dihubungi' : 'Contacted'}
                                </option>
                                <option value="completed">
                                  {lang === 'id' ? 'Selesai' : 'Completed'}
                                </option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleDeleteInquiry(inq.id)}
                                className="p-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                                aria-label={t.cms.deleteBtn}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="text-xs sm:text-sm text-slate-700 bg-[#FAFBF9] border border-slate-200/70 rounded-lg p-3 space-y-1">
                            <p>
                              <span className="font-semibold">
                                {lang === 'id' ? 'Kapasitas/Volume:' : 'Capacity/Volume:'}
                              </span>{' '}
                              {inq.capacity}
                            </p>
                            <p>
                              <span className="font-semibold">
                                {lang === 'id' ? 'Catatan:' : 'Notes:'}
                              </span>{' '}
                              {inq.notes}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
