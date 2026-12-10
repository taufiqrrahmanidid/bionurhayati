import React, { useEffect, useState } from 'react';
import { Check, ClipboardList, Copy, Mail, MessageCircle, Send } from 'lucide-react';
import { getUiStrings } from '../data/uiStrings';
import type { ViewportInfo } from '../hooks/useViewport';
import { submitInquiry } from '../services/cmsService';
import type { CompanyProfileData, Language } from '../types/cms';

export interface PrefillInquiry {
  sectorIndex?: number;
  capacity?: string;
  notes?: string;
  nonce: number;
}

interface ContactSectionProps {
  profile: CompanyProfileData;
  lang: Language;
  viewport: ViewportInfo;
  prefill: PrefillInquiry | null;
  onNotify: (msg: string) => void;
}

export function ContactSection({
  profile,
  lang,
  viewport,
  prefill,
  onNotify,
}: ContactSectionProps) {
  const t = getUiStrings(lang);

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [sector, setSector] = useState<string>(t.contact.sectors[0]);
  const [capacity, setCapacity] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    setSector((prev) => {
      const idxId = getUiStrings('id').contact.sectors.indexOf(prev as never);
      const idxEn = getUiStrings('en').contact.sectors.indexOf(prev as never);
      const foundIdx = idxId >= 0 ? idxId : idxEn >= 0 ? idxEn : 0;
      return t.contact.sectors[foundIdx] ?? t.contact.sectors[0];
    });
  }, [lang, t.contact.sectors]);

  useEffect(() => {
    if (!prefill) return;
    if (typeof prefill.sectorIndex === 'number' && t.contact.sectors[prefill.sectorIndex]) {
      setSector(t.contact.sectors[prefill.sectorIndex]);
    }
    if (prefill.capacity) setCapacity(prefill.capacity);
    if (prefill.notes) setNotes(prefill.notes);
    setSubmitted(false);
  }, [prefill, t.contact.sectors]);

  const cleanWa = profile.whatsappNumber.replace(/[^0-9]/g, '') || '628113337383';

  const formattedMessage =
    lang === 'id'
      ? `Halo ${profile.companyName},\n\nSaya ingin mengajukan konsultasi / permintaan penawaran:\n• Nama / Perusahaan: ${name || '-'}\n• Kontak: ${contact || '-'}\n• Sektor / Kebutuhan: ${sector}\n• Estimasi Kapasitas/Volume: ${capacity || '-'}\n• Lokasi: ${location || '-'}\n• Catatan: ${notes || '-'}\n\nTerima kasih.`
      : `Hello ${profile.companyName},\n\nI would like to request a consultation / quotation:\n• Name / Company: ${name || '-'}\n• Contact: ${contact || '-'}\n• Sector / Need: ${sector}\n• Estimated Capacity/Volume: ${capacity || '-'}\n• Location: ${location || '-'}\n• Notes: ${notes || '-'}\n\nThank you.`;

  const waHref = `https://wa.me/${cleanWa}?text=${encodeURIComponent(formattedMessage)}`;
  const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    `${lang === 'id' ? 'Permintaan Penawaran & Konsultasi' : 'Quotation & Consultation Request'} — ${name || profile.companyName}`
  )}&body=${encodeURIComponent(formattedMessage)}`;

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(profile.email);
      } else {
        const input = document.createElement('input');
        input.value = profile.email;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      onNotify(
        lang === 'id'
          ? `Email ${profile.email} disalin.`
          : `Email ${profile.email} copied.`
      );
      setTimeout(() => setCopied(false), 2500);
    } catch {
      onNotify(profile.email);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    if (name.trim().length < 2 || location.trim().length < 2) {
      setErrorText(
        lang === 'id'
          ? 'Mohon lengkapi nama dan lokasi proyek Anda.'
          : 'Please enter your name and project location.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await submitInquiry({
        name: name.trim(),
        contact: contact.trim() || '-',
        sector,
        capacity: capacity.trim() || '-',
        location: location.trim(),
        notes: notes.trim() || '-',
        language: lang,
      });
      setSubmitted(true);
      onNotify(t.contact.successTitle);
    } catch {
      setErrorText(
        lang === 'id'
          ? 'Gagal menyimpan ke server saat ini. Anda tetap dapat menghubungi kami langsung melalui WhatsApp atau Email di bawah.'
          : 'Unable to save to the server right now. You can still reach us directly via WhatsApp or Email below.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isLandscapeSplit =
    viewport.device === 'desktop' ||
    (viewport.orientation === 'landscape' && viewport.width >= 768);

  return (
    <section id="kontak" className="py-14 sm:py-20 lg:py-24 bg-white">
      <div className="w-full px-[7%]">
        <div
          className={`grid gap-8 lg:gap-12 items-start ${
            isLandscapeSplit ? 'grid-cols-12' : 'grid-cols-1'
          }`}
        >
          {/* Left Column: Direct Channels */}
          <div className={`${isLandscapeSplit ? 'col-span-5' : 'col-span-1'} space-y-8`}>
            <div className="space-y-3">
              <p className="text-sm font-semibold text-[#1E7F4C]">{t.contact.eyebrow}</p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#0A3540] tracking-tight">
                {t.contact.heading}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed text-justify">
                {t.contact.subtitle}
              </p>
            </div>

            <div className="space-y-4">
              <a
                href={`https://wa.me/${cleanWa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-5 rounded-2xl bg-[#F3FAF6] border border-[#1E7F4C]/20 hover:border-[#1E7F4C] transition-colors duration-150"
              >
                <div className="w-11 h-11 rounded-xl bg-[#1E7F4C] text-white flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#166039]">{t.contact.waLabel}</p>
                  <p className="font-mono tabular-nums font-semibold text-lg text-[#0A3540] mt-0.5">
                    {profile.whatsappDisplay}
                  </p>
                </div>
              </a>

              <div className="flex items-center justify-between gap-4 p-5 rounded-2xl bg-[#F2F8F9] border border-slate-200">
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-4 min-w-0"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#0A3540] text-white flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">
                      {t.contact.emailLabel}
                    </p>
                    <p className="font-display font-bold text-base text-[#0A3540] truncate mt-0.5">
                      {profile.email}
                    </p>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:border-[#0A3540] text-xs font-semibold text-[#0A3540] transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[#1E7F4C]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? t.contact.copiedEmail : t.contact.copyEmail}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive RFQ Form */}
          <div
            className={`${
              isLandscapeSplit ? 'col-span-7' : 'col-span-1'
            } bg-[#FAFBF9] border border-slate-200 rounded-2xl p-6 sm:p-8 lg:p-9`}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-[#E6F2F4] text-[#0A3540] flex items-center justify-center shrink-0">
                <ClipboardList className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[#0A3540] leading-tight">
                {t.contact.formHeading}
              </h3>
            </div>
            <p className="text-sm text-slate-600 mt-1.5 mb-6 leading-relaxed text-justify">
              {t.contact.formSubtitle}
            </p>

            {submitted ? (
              <div className="bg-white border border-[#1E7F4C]/30 rounded-xl p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#E5F4EC] text-[#1E7F4C] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-lg text-[#0A3540]">
                      {t.contact.successTitle}
                    </h4>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed text-justify">
                      {t.contact.successBody}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1E7F4C] hover:bg-[#166039] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{t.contact.waDirectBtn}</span>
                  </a>
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white hover:border-[#0A3540] text-[#0A3540] text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{t.contact.emailDirectBtn}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setContact('');
                      setCapacity('');
                      setLocation('');
                      setNotes('');
                    }}
                    className="px-4 py-3 text-sm font-medium text-slate-600 hover:text-[#0A3540]"
                  >
                    {lang === 'id' ? 'Kirim Pesan Baru' : 'Send Another Inquiry'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorText && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800">
                    {errorText}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="rfq-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.contact.fieldName} *
                    </label>
                    <input
                      id="rfq-name"
                      type="text"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.contact.fieldNamePlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm text-[#0A3540] focus:outline-none focus:border-[#0A3540]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rfq-contact"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.contact.fieldContact} *
                    </label>
                    <input
                      id="rfq-contact"
                      type="text"
                      required
                      maxLength={120}
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder={t.contact.fieldContactPlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm text-[#0A3540] focus:outline-none focus:border-[#0A3540]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="rfq-sector"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.contact.fieldSector} *
                    </label>
                    <select
                      id="rfq-sector"
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm text-[#0A3540] font-medium focus:outline-none focus:border-[#0A3540]"
                    >
                      {t.contact.sectors.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="rfq-capacity"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.contact.fieldCapacity}
                    </label>
                    <input
                      id="rfq-capacity"
                      type="text"
                      maxLength={120}
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                      placeholder={t.contact.fieldCapacityPlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm text-[#0A3540] focus:outline-none focus:border-[#0A3540]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rfq-location"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.contact.fieldLocation} *
                  </label>
                  <input
                    id="rfq-location"
                    type="text"
                    required
                    maxLength={140}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder={t.contact.fieldLocationPlaceholder}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm text-[#0A3540] focus:outline-none focus:border-[#0A3540]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rfq-notes"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.contact.fieldNotes}
                  </label>
                  <textarea
                    id="rfq-notes"
                    rows={3}
                    maxLength={1500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.contact.fieldNotesPlaceholder}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm text-[#0A3540] focus:outline-none focus:border-[#0A3540]"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#1E7F4C] hover:bg-[#166039] disabled:opacity-60 text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? t.contact.submittingBtn : t.contact.submitBtn}</span>
                  </button>

                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-slate-300 bg-white hover:border-[#0A3540] text-[#0A3540] text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-[#1E7F4C]" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={mailtoHref}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-slate-300 bg-white hover:border-[#0A3540] text-[#0A3540] text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Email</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
