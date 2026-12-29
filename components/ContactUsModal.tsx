import React, { useState } from 'react';
import {
  CheckCircle2,
  Compass,
  ExternalLink,
  Mail,
  Send,
  X,
} from 'lucide-react';
import type { Language } from '../types';

interface ContactUsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

type InquiryTopic = 'partnership' | 'general' | 'correction' | 'privacy';

export const ContactUsModal: React.FC<ContactUsModalProps> = ({ isOpen, onClose, lang }) => {
  const isBs = lang === 'bs';
  const isTr = lang === 'tr';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<InquiryTopic>('partnership');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subjectMap: Record<InquiryTopic, string> = {
      partnership: isBs
        ? 'Saradnja i sponzorstvo — Tuzla Tour Guide'
        : 'Partnership & Sponsorship — Tuzla Tour Guide',
      general: isBs ? 'Opći upit — Tuzla Tour Guide' : 'General Inquiry — Tuzla Tour Guide',
      correction: isBs
        ? 'Ispravka podataka — Tuzla Tour Guide'
        : 'Data Correction — Tuzla Tour Guide',
      privacy: isBs
        ? 'GDPR i privatnost — Tuzla Tour Guide'
        : 'GDPR & Privacy — Tuzla Tour Guide',
    };

    const body = [
      `Name: ${name || '-'}`,
      `Reply-To: ${email || '-'}`,
      `Topic: ${subjectMap[topic]}`,
      '',
      message,
    ].join('\n');

    const mailtoUrl = `mailto:aiso_tuzla@proton.me?cc=aisotuzla@gmail.com&subject=${encodeURIComponent(
      subjectMap[topic]
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailtoUrl;
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-[7000] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-us-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-blue-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-amber-300" />
            <h2 id="contact-us-modal-title" className="text-sm sm:text-base font-black uppercase tracking-wider">
              {isBs ? 'O nama i kontakt' : isTr ? 'Hakkımızda ve İletişim' : 'Contact Us & About'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isBs ? 'Zatvori' : 'Close'}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* Unified About Section (no overlap between project & organization) */}
          <section className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4 sm:p-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-blue-900">
                <Compass className="w-4 h-4 text-blue-700" />
                AISO Tuzla — Tuzla Tour Guide
              </span>
              <a
                href="https://aiso-tuzla.lovable.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
              >
                aiso-tuzla.lovable.app
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {isBs
                ? 'AISO Tuzla je inicijativa za AI Search Optimization (AISO), semantički web i PWA rješenja u Bosni i Hercegovini. Tuzla Tour Guide je naš besplatni interaktivni vodič sa 3D mapom, javnim prevozom, smještajem, gastronomijom i GPS/QR igrom Tuzla Quest za turiste, lokalno stanovništvo i migrante.'
                : isTr
                  ? 'AISO Tuzla; Bosna-Hersek’te Yapay Zeka Arama Optimizasyonu (AISO), semantik web ve PWA çözümleri geliştiren bir girişimdir. Tuzla Tour Guide; turistler, yerel halk ve göçmenler için 3D harita, toplu taşıma, konaklama, gastronomi ve GPS/QR tabanlı Tuzla Quest oyununu sunan ücretsiz etkileşimli rehberimizdir.'
                  : 'AISO Tuzla is an AI Search Optimization (AISO), semantic web, and PWA initiative in Bosnia and Herzegovina. Tuzla Tour Guide is our free interactive guide featuring a 3D map, public transport, accommodation, dining, and the GPS/QR Tuzla Quest game for tourists, locals, and migrants.'}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-600 pt-1">
              <a href="mailto:aiso_tuzla@proton.me" className="text-blue-700 hover:underline">
                aiso_tuzla@proton.me
              </a>
              <a href="mailto:aisotuzla@gmail.com" className="text-blue-700 hover:underline">
                aisotuzla@gmail.com
              </a>
              <span>@AIsoTuzlabot</span>
            </div>
          </section>

          {/* Contact Form */}
          <section className="space-y-4">
            <h3 className="text-base font-black text-blue-950">
              {isBs ? 'Pošaljite upit' : isTr ? 'Mesaj Gönderin' : 'Send an Inquiry'}
            </h3>

            {submitted && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs sm:text-sm text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  {isBs
                    ? 'Otvoren je vaš e-mail klijent sa pripremljenom porukom za aiso_tuzla@proton.me (CC: aisotuzla@gmail.com).'
                    : 'Your email client was opened with a pre-filled draft to aiso_tuzla@proton.me (CC: aisotuzla@gmail.com).'}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-bold text-slate-700">
                  <span>{isBs ? 'Ime / Organizacija' : isTr ? 'Ad / Kurum' : 'Name / Organization'}</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isBs ? 'npr. Hotel / Partner u Tuzli' : 'e.g. Hotel / Tuzla Partner'}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1 text-xs font-bold text-slate-700">
                  <span>{isBs ? 'Vaš e-mail' : isTr ? 'E-posta Adresiniz' : 'Your Email'}</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-bold text-slate-700">
                <span>{isBs ? 'Tema upita' : isTr ? 'Konu' : 'Topic'}</span>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as InquiryTopic)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="partnership">
                    {isBs ? 'Saradnja, sponzorstvo ili AISO usluge' : isTr ? 'İş Birliği, Sponsorluk veya AISO Hizmetleri' : 'Partnership, Sponsorship, or AISO Services'}
                  </option>
                  <option value="general">
                    {isBs ? 'Opći upit o vodiču' : isTr ? 'Rehber Hakkında Genel Soru' : 'General Guide Inquiry'}
                  </option>
                  <option value="correction">
                    {isBs ? 'Prijava greške ili ažuriranje lokacije' : isTr ? 'Hata Bildirimi veya Konum Güncelleme' : 'Report an Error or Update a Location'}
                  </option>
                  <option value="privacy">
                    {isBs ? 'Privatnost i GDPR zahtjev' : isTr ? 'Gizlilik ve GDPR Talebi' : 'Privacy & GDPR Request'}
                  </option>
                </select>
              </label>

              <label className="block space-y-1 text-xs font-bold text-slate-700">
                <span>{isBs ? 'Poruka' : isTr ? 'Mesajınız' : 'Message'}</span>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={isBs ? 'Napišite kratak opis vašeg upita...' : 'Write a short summary of your inquiry...'}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </label>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800 transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" />
                {isBs ? 'Pripremi e-mail poruku' : isTr ? 'E-posta Taslağı Hazırla' : 'Prepare Email Draft'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
};

