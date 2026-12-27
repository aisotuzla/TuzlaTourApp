import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
} from 'lucide-react';
import type { Language } from '../types';

interface ContactPageProps {
  lang: Language;
}

type InquiryTopic = 'general' | 'partnership' | 'correction' | 'privacy';

const ContactPage: React.FC<ContactPageProps> = ({ lang }) => {
  const isBs = lang === 'bs';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<InquiryTopic>('partnership');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subjectMap: Record<InquiryTopic, string> = {
      general: isBs ? 'Opći upit — Tuzla Tour Guide' : 'General Inquiry — Tuzla Tour Guide',
      partnership: isBs
        ? 'Saradnja i sponzorstvo — Tuzla Tour Guide'
        : 'Partnership & Sponsorship — Tuzla Tour Guide',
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
    <div className="max-w-4xl mx-auto px-4 py-8 pb-32 space-y-8">
      <header className="space-y-3 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-blue-800">
          <MessageSquare className="h-4 w-4" />
          AISO Tuzla
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-blue-950 tracking-tight">
          {isBs ? 'Kontakt i saradnja' : 'Contact & Partnerships'}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          {isBs
            ? 'Javite se timu AISO Tuzla za pitanja o vodiču Tuzla Tour Guide, privatna partnerstva, lokalne integracije, ispravke podataka ili GDPR zahtjeve.'
            : 'Reach out to AISO Tuzla regarding Tuzla Tour Guide, private-sector partnerships, local integrations, data corrections, or GDPR requests.'}
        </p>
        <p className="text-xs font-semibold text-slate-500">
          {isBs ? 'Zadnje ažuriranje: 27. decembar 2026.' : 'Last updated: December 27, 2026'}
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm space-y-2">
          <Mail className="h-5 w-5 text-blue-700" />
          <h2 className="text-base font-bold text-slate-900">
            {isBs ? 'Zvanični e-mailovi' : 'Official Emails'}
          </h2>
          <div className="space-y-1 text-sm">
            <div>
              <a
                href="mailto:aiso_tuzla@proton.me"
                className="font-medium text-blue-700 hover:underline break-all"
              >
                aiso_tuzla@proton.me
              </a>
            </div>
            <div>
              <a
                href="mailto:aisotuzla@gmail.com"
                className="font-medium text-blue-700 hover:underline break-all"
              >
                aisotuzla@gmail.com
              </a>
            </div>
          </div>
        </article>

        <article className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm space-y-2">
          <Globe className="h-5 w-5 text-blue-700" />
          <h2 className="text-base font-bold text-slate-900">
            {isBs ? 'Agencija i kanali' : 'Agency & Channels'}
          </h2>
          <p className="text-sm text-slate-600">
            <a
              href="https://aiso-tuzla.lovable.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
            >
              aiso-tuzla.lovable.app
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </p>
          <p className="text-xs text-slate-500">@AIsoTuzlabot</p>
        </article>

        <article className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm space-y-2">
          <ShieldCheck className="h-5 w-5 text-blue-700" />
          <h2 className="text-base font-bold text-slate-900">
            {isBs ? 'Privatnost i tačnost' : 'Privacy & Accuracy'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isBs
              ? 'Za lokalne cijene, radno vrijeme i red vožnje uvijek preporučujemo provjeru neposredno prije polaska.'
              : 'For local ticket prices, hours, and timetables, always verify directly before traveling.'}
          </p>
        </article>
      </section>

      <section className="rounded-3xl border border-blue-100 bg-white p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl font-black text-blue-950 mb-4">
          {isBs ? 'Pošaljite upit' : 'Send an Inquiry'}
        </h2>

        {submitted && (
          <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              {isBs
                ? 'Otvoren je vaš e-mail klijent sa pripremljenom porukom za aiso_tuzla@proton.me (CC: aisotuzla@gmail.com). Ako se nije otvorio, pošaljite poruku direktno.'
                : 'Your email client was opened with a pre-filled draft to aiso_tuzla@proton.me (CC: aisotuzla@gmail.com). If nothing opened, send directly.'}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5 text-sm font-semibold text-slate-800">
              <span>{isBs ? 'Ime i prezime / Organizacija' : 'Name / Organization'}</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isBs ? 'npr. Hotel / Partner u Tuzli' : 'e.g. Hotel / Tuzla Partner'}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-sm font-semibold text-slate-800">
              <span>{isBs ? 'Vaš e-mail' : 'Your Email'}</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1.5 text-sm font-semibold text-slate-800">
            <span>{isBs ? 'Tema upita' : 'Topic'}</span>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value as InquiryTopic)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="partnership">
                {isBs ? 'Saradnja, sponzorstvo ili AISO usluge' : 'Partnership, Sponsorship, or AISO Services'}
              </option>
              <option value="general">
                {isBs ? 'Opći upit o vodiču i migrantima' : 'General Guide & Migrant Support Inquiry'}
              </option>
              <option value="correction">
                {isBs ? 'Prijava greške ili ažuriranje lokacije' : 'Report an Error or Update a Location'}
              </option>
              <option value="privacy">
                {isBs ? 'Privatnost i GDPR zahtjev' : 'Privacy & GDPR Request'}
              </option>
            </select>
          </label>

          <label className="block space-y-1.5 text-sm font-semibold text-slate-800">
            <span>{isBs ? 'Poruka' : 'Message'}</span>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                isBs
                  ? 'Napišite kratak opis vašeg upita ili prijedloga...'
                  : 'Write a short summary of your inquiry or proposal...'
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800 transition-colors"
            >
              <Send className="h-4 w-4" />
              {isBs ? 'Pripremi e-mail poruku' : 'Prepare Email Draft'}
            </button>
            <Link
              to="/about"
              className="text-sm font-semibold text-blue-700 hover:underline"
            >
              {isBs ? 'Nazad na O projektu' : 'Back to About'}
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
};

export default ContactPage;