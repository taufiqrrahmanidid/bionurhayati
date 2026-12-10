import { useCallback, useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import {
  DEFAULT_COMPANY_PROFILE,
  DEFAULT_PRODUCTS,
  DEFAULT_REACTORS,
  DEFAULT_SERVICES,
} from './data/defaultContent';
import {
  fetchPublicContent,
  getAuthStatus,
  hasAdminSession,
  logoutAdmin,
} from './services/cmsService';
import type {
  CompanyProfileData,
  Language,
  ProductCategory,
  ProductItem,
  ReactorSpec,
  ServiceItem,
} from './types/cms';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { TechnologySection } from './components/TechnologySection';
import { ProductsSection } from './components/ProductsSection';
import { ContactSection, type PrefillInquiry } from './components/ContactSection';
import { Footer } from './components/Footer';
import { CmsModal } from './components/CmsModal';
import { useViewport } from './hooks/useViewport';

export default function App() {
  const viewport = useViewport();
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('bnh_lang');
      return saved === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });

  const [profile, setProfile] = useState<CompanyProfileData>(DEFAULT_COMPANY_PROFILE);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [products, setProducts] = useState<ProductItem[]>(DEFAULT_PRODUCTS);
  const [reactors, setReactors] = useState<ReactorSpec[]>(DEFAULT_REACTORS);
  const [hasCloudData, setHasCloudData] = useState(false);

  const [activeProductCategory, setActiveProductCategory] =
    useState<ProductCategory>('fertilizer');
  const [prefillInquiry, setPrefillInquiry] = useState<PrefillInquiry | null>(null);

  const [cmsOpen, setCmsOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem('bnh_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    document.title = profile.companyName || 'PT. BIO NUR HAYATI';
  }, [profile.companyName]);

  const loadCloudContent = useCallback(async () => {
    try {
      const result = await fetchPublicContent();
      setHasCloudData(result.hasCloudData);
      if (result.profile) {
        setProfile({ ...DEFAULT_COMPANY_PROFILE, ...result.profile });
      }
      if (result.services.length > 0) {
        setServices(result.services);
      }
      if (result.products.length > 0) {
        setProducts(result.products);
      }
      if (result.reactors.length > 0) {
        setReactors(result.reactors);
      }
    } catch (err) {
      console.warn('Using bundled default profile content:', err);
    }
  }, []);

  useEffect(() => {
    void loadCloudContent();
  }, [loadCloudContent]);

  const refreshAuthStatus = useCallback(async () => {
    try {
      const status = await getAuthStatus();
      setNeedsSetup(status.needsSetup);
      setIsAdmin(status.authenticated && hasAdminSession());
    } catch {
      setIsAdmin(false);
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    void refreshAuthStatus();
  }, [refreshAuthStatus]);

  const handleLogout = useCallback(() => {
    logoutAdmin();
    setIsAdmin(false);
  }, []);

  const handleLangChange = (nextLang: Language) => {
    setLang(nextLang);
    notify(
      nextLang === 'id'
        ? 'Bahasa diubah ke Bahasa Indonesia'
        : 'Language switched to English'
    );
  };

  const handleRequestReactorQuote = (summary: string, capacityText: string) => {
    setPrefillInquiry({
      sectorIndex: 0,
      capacity: capacityText,
      notes:
        lang === 'id'
          ? `Permintaan penawaran unit reaktor: ${summary}`
          : `Quotation request for reactor unit: ${summary}`,
      nonce: Date.now(),
    });
  };

  const handleInquireProduct = (productName: string, category: ProductCategory) => {
    setPrefillInquiry({
      sectorIndex: category === 'fertilizer' ? 2 : 4,
      notes:
        lang === 'id'
          ? `Permintaan informasi spesifikasi kemasan dan harga produk: ${productName}`
          : `Request for packaging specification and pricing for: ${productName}`,
      nonce: Date.now(),
    });
  };

  const handlePrefillSector = (sectorIndex: number) => {
    setPrefillInquiry({
      sectorIndex,
      nonce: Date.now(),
    });
  };

  return (
    <div className="min-h-screen bg-[#FAFBF9] text-[#0F2429] flex flex-col">
      <Navbar
        companyName={profile.companyName}
        lang={lang}
        viewport={viewport}
        onLangChange={handleLangChange}
      />

      <main className="flex-1">
        <HeroSection
          profile={profile}
          lang={lang}
          viewport={viewport}
          onLangChange={handleLangChange}
          onSelectProductCategory={setActiveProductCategory}
        />

        <AboutSection profile={profile} lang={lang} viewport={viewport} />

        <ServicesSection
          services={services}
          lang={lang}
          viewport={viewport}
          onSelectProductCategory={setActiveProductCategory}
          onPrefillSector={handlePrefillSector}
        />

        <TechnologySection
          profile={profile}
          reactors={reactors}
          lang={lang}
          viewport={viewport}
          onRequestReactorQuote={handleRequestReactorQuote}
        />

        <ProductsSection
          profile={profile}
          products={products}
          lang={lang}
          viewport={viewport}
          activeCategory={activeProductCategory}
          onCategoryChange={setActiveProductCategory}
          onInquireProduct={handleInquireProduct}
        />

        <ContactSection
          profile={profile}
          lang={lang}
          viewport={viewport}
          prefill={prefillInquiry}
          onNotify={notify}
        />
      </main>

      <Footer
        profile={profile}
        lang={lang}
        onLangChange={handleLangChange}
        onSelectProductCategory={setActiveProductCategory}
        onOpenCms={() => setCmsOpen(true)}
      />

      <CmsModal
        open={cmsOpen}
        onClose={() => setCmsOpen(false)}
        lang={lang}
        authReady={authReady}
        needsSetup={needsSetup}
        isAdmin={isAdmin}
        hasCloudData={hasCloudData}
        profile={profile}
        services={services}
        products={products}
        reactors={reactors}
        onAuthSuccess={() => {
          setNeedsSetup(false);
          setIsAdmin(true);
        }}
        onSignOut={handleLogout}
        onRefreshAuth={refreshAuthStatus}
        onRefreshContent={loadCloudContent}
        onNotify={notify}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#0A3540] text-white px-4 py-3 rounded-xl border border-white/15 shadow-lg flex items-center gap-2.5 text-sm font-medium"
        >
          <Check className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
