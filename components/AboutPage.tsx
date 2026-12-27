import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Camera,
  Compass,
  ExternalLink,
  Layers,
  Mail,
  MapPin,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { Language } from '../types';

interface AboutPageProps {
  lang: Language;
}

const AboutPage: React.FC<AboutPageProps> = ({ lang }) => {
  const isBs = lang === 'bs';

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-32 space-y-8">
      <header className="space-y-3 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-blue-800">
          <Compass className="h-4 w-4" />
          AISO Tuzla
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-blue-950 tracking-tight">
          {isBs ? 'O projektu Tuzla Tour Guide' : 'About Tuzla Tour Guide'}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          {isBs
            ? 'Tuzla Tour Guide je interaktivni AI web i mobilni vodič koji razvija AISO Tuzla kako bi turistima, lokalnom stanovništvu i migrantima olakšao snalaženje u Tuzli — od Panonskih jezera i kulturno-historijskog naslijeđa do javnog prevoza, smještaja i svakodnevnih informacija.'
            : 'Tuzla Tour Guide is an interactive AI-powered web and mobile guide developed by AISO Tuzla to help tourists, locals, and migrants navigate Tuzla — from the Pannonian Lakes and cultural heritage to public transport, accommodation, and everyday guidance.'}
        </p>
        <p className="text-xs font-semibold text-slate-500">
          {isBs ? 'Zadnje ažuriranje: decembar 2026.' : 'Last updated: December 2026'}
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm space-y-2">
          <MapPin className="h-6 w-6 text-blue-700" />
          <h2 className="text-lg font-bold text-slate-900">
            {isBs ? 'Lokalni fokus i migranti' : 'Local & Migrant Focus'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isBs
              ? 'Objedinjene informacije o znamenitostima, prevozu, smještaju, hrani i uslugama u Tuzli, prilagođene posjetiocima i migrantima.'
              : 'Consolidated information covering landmarks, transport, accommodation, dining, and services in Tuzla for visitors and migrants.'}
          </p>
        </article>
        <article className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm space-y-2">
          <Smartphone className="h-6 w-6 text-blue-700" />
          <h2 className="text-lg font-bold text-slate-900">
            {isBs ? 'AI, 3D mapa i Quest' : 'AI, 3D Map & Quest'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isBs
              ? '3D mapa, audio naracije, AI odgovori o lokacijama, prepoznavanje znamenitosti kamerom i Tuzla Quest pješačka potraga sa 12 QR lokacija.'
              : '3D map, audio narrations, AI Q&A on local attractions, landmark camera recognition, and the Tuzla Quest walking game with 12 QR stops.'}
          </p>
        </article>
        <article className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm space-y-2">
          <ShieldCheck className="h-6 w-6 text-blue-700" />
          <h2 className="text-lg font-bold text-slate-900">
            {isBs ? 'Mašinska čitljivost i GDPR' : 'Machine Readability & GDPR'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isBs
              ? 'Fokus na semantički web, JSON-LD strukturirane podatke, efikasniju potrošnju tokena kod AI agenata i poštovanje privatnosti.'
              : 'Focused on semantic web architecture, JSON-LD structured data, lower AI agent token overhead, and privacy compliance.'}
          </p>
        </article>
      </section>

      <section className="rounded-3xl border border-blue-100 bg-white p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-blue-950">
            <Building2 className="h-5 w-5 text-blue-700" />
            <h2 className="text-xl font-black">
              {isBs ? 'O autoru: AISO Tuzla' : 'About the Creator: AISO Tuzla'}
            </h2>
          </div>
          <a
            href="https://aiso-tuzla.lovable.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline"
          >
            aiso-tuzla.lovable.app
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          {isBs
            ? 'AISO Tuzla je inicijativa i tim za AI Search Optimization (AISO), web razvoj i PWA rješenja u Tuzli i Bosni i Hercegovini. Pomaže lokalnim preduzećima da budu vidljivija AI agentima i LLM modelima kroz AISO analize, JSON-LD/Schema implementaciju, optimizaciju za konverzacijsku pretragu i konsultacije (uz navode o iskustvu u izgradnji LLM modela i blockchaina u Švicarskoj).'
            : 'AISO Tuzla is an AI Search Optimization (AISO), web development, and PWA initiative in Tuzla and Bosnia and Herzegovina. It helps local businesses become more discoverable to AI agents and LLMs through AISO audits, JSON-LD/Schema markup, conversational search optimization, and consulting (referencing private-sector LLM and blockchain work in Switzerland).'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-sm text-slate-700">
          <div className="flex items-start gap-2.5 rounded-2xl bg-slate-50 p-3.5 border border-slate-200/80">
            <Camera className="h-4 w-4 text-blue-700 mt-0.5 shrink-0" />
            <span>
              {isBs
                ? 'Usluge: AISO analiza, JSON-LD, PWA (online/offline, PC i Android), AI asistenti i obuka timova.'
                : 'Services: AISO audits, JSON-LD, PWA (online/offline, PC & Android), AI assistants, and team enablement.'}
            </span>
          </div>
          <div className="flex items-start gap-2.5 rounded-2xl bg-slate-50 p-3.5 border border-slate-200/80">
            <Layers className="h-4 w-4 text-blue-700 mt-0.5 shrink-0" />
            <span>
              {isBs
                ? 'Ostali projekti: Gradski Parking Tuzla app, Zmajevi — Bosnia WC2026 Football Album, BotShield i AISO Audit Dashboard.'
                : 'Other projects: Gradski Parking Tuzla app, Zmajevi — Bosnia WC2026 Football Album, BotShield, and AISO Audit Dashboard.'}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs sm:text-sm text-slate-700 space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-blue-950">
            <Mail className="h-4 w-4 text-blue-700" />
            <span>{isBs ? 'Zvanični kontakti AISO Tuzla' : 'Official AISO Tuzla Contacts'}</span>
          </div>
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            <a href="mailto:aiso_tuzla@proton.me" className="text-blue-700 hover:underline">
              aiso_tuzla@proton.me
            </a>
            <a href="mailto:aisotuzla@gmail.com" className="text-blue-700 hover:underline">
              aisotuzla@gmail.com
            </a>
            <span className="text-slate-500">@AIsoTuzlabot</span>
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-blue-950">
          {isBs ? 'Istražite glavne sekcije' : 'Explore Main Sections'}
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/city-guide" className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800 transition-colors">
            {isBs ? 'Gradski vodič' : 'City Guide'}
          </Link>
          <Link to="/transportation" className="rounded-xl bg-white border border-slate-300 px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 transition-colors">
            {isBs ? 'Prevoz' : 'Transportation'}
          </Link>
          <Link to="/quest" className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors">
            Tuzla Quest
          </Link>
          <Link to="/contact" className="rounded-xl bg-white border border-slate-300 px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 transition-colors">
            {isBs ? 'Kontakt i saradnja' : 'Contact & Partnerships'}
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
