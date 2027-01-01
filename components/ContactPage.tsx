import React, { useState } from 'react';
import {
  CheckCircle2,
  Compass,
  ExternalLink,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react';
import type { Language } from '../types';

interface ContactPageProps {
  lang: Language;
}

type InquiryTopic = 'partnership' | 'general' | 'correction' | 'privacy';

const copy: Record<
  Language,
  {
    badge: string;
    title: string;
    subtitle: string;
    aboutText: string;
    formTitle: string;
    submittedText: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    topicLabel: string;
    topics: Record<InquiryTopic, string>;
    subjects: Record<InquiryTopic, string>;
    messageLabel: string;
    messagePlaceholder: string;
    submitBtn: string;
    privacyNote: string;
    privacyLink: string;
    cookieLink: string;
    hoursLabel: string;
  }
> = {
  bs: {
    badge: 'AISO Tuzla — Tuzla Tour Guide',
    title: 'O nama i kontakt',
    subtitle: 'Pošaljite upit, prijavite grešku ili zatražite brisanje podataka.',
    aboutText:
      'AISO Tuzla je digitalna agencija koja se bavi AI Search Optimization (AISO), izradom AI i Aplikacijskih rješenja za lokalne firme u Bosni i Hercegovini. Tuzla Tour Guide je naša besplatna, sveobuhvatna pametna turistička platforma koja posjetiocima pruža interaktivnog vodiča kroz grad. Ključne funkcije uključuju 3D GPS mape i personaliziranu navigaciju koja vas prati u korak , gamificiranu QR potragu u 4 faze (Tuzla Quest), audio gradske vodiče na bosanskom, engleskom, njemačkom i turskom jeziku, te offline itinerary i praćenje troškova. javnim prevozom, smještajem, gastronomijom i GPS/QR igrom Tuzla Quest ',
    formTitle: 'Pošaljite upit',
    submittedText:
      'Otvoren je vaš e-mail klijent sa pripremljenom porukom za aiso_tuzla@proton.me (CC: aisotuzla@gmail.com).',
    nameLabel: 'Ime / Organizacija',
    namePlaceholder: 'npr. Hotel / Partner u Tuzli',
    emailLabel: 'Vaš e-mail',
    topicLabel: 'Tema upita',
    topics: {
      partnership: 'Saradnja, sponzorstvo ili AISO usluge',
      general: 'Opći upit o vodiču',
      correction: 'Prijava greške ili ažuriranje lokacije',
      privacy: 'Privatnost i brisanje podataka (ZZLP / GDPR)',
    },
    subjects: {
      partnership: 'Saradnja i sponzorstvo — Tuzla Tour Guide',
      general: 'Opći upit — Tuzla Tour Guide',
      correction: 'Ispravka podataka — Tuzla Tour Guide',
      privacy: 'Zahtjev za privatnost — Tuzla Tour Guide',
    },
    messageLabel: 'Poruka',
    messagePlaceholder: 'Napišite kratak opis vašeg upita...',
    submitBtn: 'Pripremi e-mail poruku',
    privacyNote: 'Nemojte slati lozinke, tajne ključeve ni nepotrebne identifikacione dokumente.',
    privacyLink: 'Politika privatnosti',
    cookieLink: 'Politika kolačića',
    hoursLabel: 'Radno vrijeme: 10:00 – 22:00 (svaki dan)',
  },
  en: {
    badge: 'AISO Tuzla — Tuzla Tour Guide',
    title: 'Contact Us & About',
    subtitle: 'Send an inquiry, report a correction, or submit a privacy/data request.',
    aboutText:
      'AISO Tuzla is an AI Search Optimization (AISO), semantic web, and PWA initiative in Bosnia and Herzegovina. Tuzla Tour Guide is our free interactive guide featuring a 3D map, public transport, accommodation, dining, and the GPS/QR Tuzla Quest game for tourists, locals, and explorers.',
    formTitle: 'Send an Inquiry',
    submittedText:
      'Your email client was opened with a pre-filled draft to aiso_tuzla@proton.me (CC: aisotuzla@gmail.com).',
    nameLabel: 'Name / Organization',
    namePlaceholder: 'e.g. Hotel / Tuzla Partner',
    emailLabel: 'Your Email',
    topicLabel: 'Topic',
    topics: {
      partnership: 'Partnership, Sponsorship, or AISO Services',
      general: 'General Guide Inquiry',
      correction: 'Report an Error or Update a Location',
      privacy: 'Privacy & Data Deletion Request (ZZLP / GDPR)',
    },
    subjects: {
      partnership: 'Partnership & Sponsorship — Tuzla Tour Guide',
      general: 'General Inquiry — Tuzla Tour Guide',
      correction: 'Data Correction — Tuzla Tour Guide',
      privacy: 'Privacy Request — Tuzla Tour Guide',
    },
    messageLabel: 'Message',
    messagePlaceholder: 'Write a short summary of your inquiry...',
    submitBtn: 'Prepare Email Draft',
    privacyNote: 'Please do not send passwords, secret keys, or unnecessary ID documents.',
    privacyLink: 'Privacy Policy',
    cookieLink: 'Cookie Policy',
    hoursLabel: 'Support hours: 10:00 AM – 10:00 PM (daily)',
  },
  de: {
    badge: 'AISO Tuzla — Tuzla Tour Guide',
    title: 'Kontakt & Über uns',
    subtitle: 'Senden Sie eine Anfrage, melden Sie Korrekturen oder stellen Sie eine Datenschutzanfrage.',
    aboutText:
      'AISO Tuzla ist eine Initiative für AI Search Optimization (AISO), semantisches Web und PWA-Lösungen in Bosnien und Herzegowina. Der Tuzla Tour Guide ist unser kostenloser interaktiver Stadtführer mit 3D-Karte, Nahverkehr, Unterkünften, Gastronomie und dem GPS/QR-Spiel Tuzla Quest.',
    formTitle: 'Anfrage senden',
    submittedText:
      'Ihr E-Mail-Programm wurde mit einem Entwurf an aiso_tuzla@proton.me (CC: aisotuzla@gmail.com) geöffnet.',
    nameLabel: 'Name / Organisation',
    namePlaceholder: 'z. B. Hotel / Partner in Tuzla',
    emailLabel: 'Ihre E-Mail',
    topicLabel: 'Thema',
    topics: {
      partnership: 'Kooperation, Sponsoring oder AISO-Dienste',
      general: 'Allgemeine Anfrage zum Stadtführer',
      correction: 'Fehler melden oder Standort aktualisieren',
      privacy: 'Datenschutz- und Löschanfrage (ZZLP / DSGVO)',
    },
    subjects: {
      partnership: 'Kooperation & Sponsoring — Tuzla Tour Guide',
      general: 'Allgemeine Anfrage — Tuzla Tour Guide',
      correction: 'Datenkorrektur — Tuzla Tour Guide',
      privacy: 'Datenschutzanfrage — Tuzla Tour Guide',
    },
    messageLabel: 'Nachricht',
    messagePlaceholder: 'Beschreiben Sie kurz Ihr Anliegen...',
    submitBtn: 'E-Mail-Entwurf erstellen',
    privacyNote: 'Bitte senden Sie keine Passwörter, geheimen Schlüssel oder unnötigen Ausweisdokumente.',
    privacyLink: 'Datenschutzerklärung',
    cookieLink: 'Cookie-Richtlinie',
    hoursLabel: 'Erreichbarkeit: 10:00 – 22:00 Uhr (täglich)',
  },
  tr: {
    badge: 'AISO Tuzla — Tuzla Tour Guide',
    title: 'Hakkımızda ve İletişim',
    subtitle: 'Soru gönderin, düzeltme bildirin veya gizlilik/veri silme talebinde bulunun.',
    aboutText:
      'AISO Tuzla; Bosna-Hersek’te Yapay Zeka Arama Optimizasyonu (AISO), semantik web ve PWA çözümleri geliştiren bir girişimdir. Tuzla Tour Guide; turistler, yerel halk ve kaşifler için 3B harita, toplu taşıma, konaklama, gastronomi ve GPS/QR tabanlı Tuzla Quest oyununu sunan ücretsiz etkileşimli rehberimizdir.',
    formTitle: 'Mesaj Gönderin',
    submittedText:
      'E-posta uygulamanız aiso_tuzla@proton.me (CC: aisotuzla@gmail.com) için hazırlanmış taslakla açıldı.',
    nameLabel: 'Ad / Kurum',
    namePlaceholder: 'ör. Otel / Tuzla İş Ortağı',
    emailLabel: 'E-posta Adresiniz',
    topicLabel: 'Konu',
    topics: {
      partnership: 'İş Birliği, Sponsorluk veya AISO Hizmetleri',
      general: 'Rehber Hakkında Genel Soru',
      correction: 'Hata Bildirimi veya Konum Güncelleme',
      privacy: 'Gizlilik ve Veri Silme Talebi (ZZLP / GDPR)',
    },
    subjects: {
      partnership: 'İş Birliği ve Sponsorluk — Tuzla Tour Guide',
      general: 'Genel Soru — Tuzla Tour Guide',
      correction: 'Veri Düzeltme — Tuzla Tour Guide',
      privacy: 'Gizlilik Talebi — Tuzla Tour Guide',
    },
    messageLabel: 'Mesajınız',
    messagePlaceholder: 'Talebinizin kısa bir özetini yazın...',
    submitBtn: 'E-posta Taslağı Hazırla',
    privacyNote: 'Lütfen şifre, gizli anahtar veya gereksiz kimlik belgeleri göndermeyin.',
    privacyLink: 'Gizlilik Politikası',
    cookieLink: 'Çerez Politikası',
    hoursLabel: 'Çalışma saatleri: 10:00 – 22:00 (her gün)',
  },
};

const ContactPage: React.FC<ContactPageProps> = ({ lang }) => {
  const t = copy[lang] || copy.en;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<InquiryTopic>('partnership');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = [
      `Name: ${name || '-'}`,
      `Reply-To: ${email || '-'}`,
      `Topic: ${t.subjects[topic]}`,
      '',
      message,
    ].join('\n');

    const mailtoUrl = `mailto:aiso_tuzla@proton.me?cc=aisotuzla@gmail.com&subject=${encodeURIComponent(
      t.subjects[topic]
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailtoUrl;
    setSubmitted(true);
  };

  return (
    <div className="min-h-full w-full bg-slate-50/80 px-3 pt-4 pb-28 sm:px-6 sm:pt-6 sm:pb-32">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Header Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 p-5 sm:p-7 text-white shadow-xl border border-blue-600/30">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-[10px] font-black uppercase tracking-widest text-amber-200">
              <Mail className="w-3.5 h-3.5 text-amber-300" />
              {t.badge}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {t.title}
            </h1>
            <p className="text-xs sm:text-sm font-medium text-blue-100">
              {t.subtitle}
            </p>
          </div>
        </section>

        {/* About Card */}
        <section className="rounded-3xl border border-blue-100 bg-white p-5 sm:p-6 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-blue-900">
              <Compass className="w-4 h-4 text-blue-700" />
              {t.badge}
            </span>
            <a
              href="https://aiso-tuzla.lovable.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
            >
              AISO Website
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {t.aboutText}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-600 pt-1">
            <a href="mailto:aiso_tuzla@proton.me" className="text-blue-700 hover:underline">
              aiso_tuzla@proton.me
            </a>
            <a href="mailto:aisotuzla@gmail.com" className="text-blue-700 hover:underline">
              aisotuzla@gmail.com
            </a>
            <span>@AIsoTuzlabot</span>
            <span className="text-slate-500">• {t.hoursLabel}</span>
          </div>
        </section>

        {/* Contact Form */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-black text-blue-950">{t.formTitle}</h2>

          {submitted && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs sm:text-sm text-emerald-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>{t.submittedText}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="block space-y-1 text-xs font-bold text-slate-700">
                <span>{t.nameLabel}</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </label>

              <label className="block space-y-1 text-xs font-bold text-slate-700">
                <span>{t.emailLabel}</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs font-bold text-slate-700">
              <span>{t.topicLabel}</span>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as InquiryTopic)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="partnership">{t.topics.partnership}</option>
                <option value="general">{t.topics.general}</option>
                <option value="correction">{t.topics.correction}</option>
                <option value="privacy">{t.topics.privacy}</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs font-bold text-slate-700">
              <span>{t.messageLabel}</span>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t.messagePlaceholder}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800 transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" />
                {t.submitBtn}
              </button>
            </div>
          </form>

          <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px] text-slate-500">
            <p className="inline-flex items-start gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{t.privacyNote}</span>
            </p>
            <div className="flex items-center gap-3 font-semibold shrink-0">
              <a href="/PRIVACY_POLICY.md" className="text-blue-700 hover:underline">
                {t.privacyLink}
              </a>
              <a href="/COOKIE_POLICY.md" className="text-blue-700 hover:underline">
                {t.cookieLink}
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ContactPage;

