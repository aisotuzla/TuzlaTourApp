import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, MapPin, StickyNote, Sparkles, RotateCcw, Box } from 'lucide-react';
import { Language } from '../types';
// Import your existing modals
import { TvrtkoScratchCardModal } from './TvrtkoScratchCardModal';
import { KulinCharterModal } from './KulinCharterModal';

interface MemoryNote {
  id: string;
  locationName: string;
  date: string;
  text: string;
  emoji: string;
}

interface PhaseData {
  id: number;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  mapImage: string; // Static WebP of the map route
  rewardImage: string; // Static WebP of the revealed reward
  isCompleted: boolean;
  memories: MemoryNote[];
}

interface QuestChronicleProps {
  lang: Language;
  onClose: () => void;
  phases: PhaseData[];
}

export const QuestChronicle: React.FC<QuestChronicleProps> = ({ lang, onClose, phases }) => {
  // Track which heavy modal is currently open (ensures only ONE heavy component mounts at a time)
  const [activeModal, setActiveModal] = useState<'scratch' | '3d' | null>(null);

  const copy = {
    bs: {
  title: 'Dnevnik Istraživača',
  locked: 'Tajna čeka otkriće',
  memories: 'Moje Bilješke',
  reLive: 'Ponovo doživi',
  view3D: 'Pogledaj 3D',
  noMemories: 'Još nema bilješki za ovu fazu.'
},
en: {
  title: "Explorer's Chronicle",
  locked: 'Secret awaits discovery',
  memories: 'My Memories',
  reLive: 'Re-live Moment',
  view3D: 'View 3D Model',
  noMemories: 'No memories for this phase yet.'
},
tr: {
  title: 'Kaşifin Günlüğü',
  locked: 'Sır keşfedilmeyi bekliyor',
  memories: 'Anılarım',
  reLive: 'Anı Yeniden Yaşa',
  view3D: '3D Modeli Gör',
  noMemories: 'Bu aşama için henüz anı yok.'
},
de: {
  title: 'Entdecker-Chronik',
  locked: 'Geheimnis wartet auf Entdeckung',
  memories: 'Meine Erinnerungen',
  reLive: 'Moment neu erleben',
  view3D: '3D-Modell ansehen',
  noMemories: 'Für diese Phase gibt es noch keine Erinnerungen.'
}  };
  const t = copy[lang] || copy.en;

  return (
    <div className="fixed inset-0 z-[9000] bg-slate-950 text-white flex flex-col">
      {/* 1. Album Header */}
      <header className="shrink-0 flex items-center justify-between px-4 py-3 bg-slate-900/80 backdrop-blur-md border-b border-amber-400/20">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-black uppercase tracking-tight">{t.title}</h2>
        </div>
        <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
          <span className="sr-only">Close</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </header>

      {/* 2. Vertical Scroll-Snap Container */}
      <main className="flex-1 overflow-y-scroll snap-y snap-mandatory scroll-smooth">
        {phases.map((phase) => (
          <motion.section
            key={phase.id}
            className="h-full w-full snap-start relative flex flex-col p-4 overflow-y-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }} // Triggers animation when 20% visible (saves GPU)
            transition={{ duration: 0.5 }}
          >
            {/* Phase Header */}
            <div className="mb-4">
              <span className="text-xs font-black text-amber-400 uppercase tracking-widest">
                {lang === 'bs' ? `Faza ${phase.id}` : `Phase ${phase.id}`}
              </span>
              <h3 className="text-2xl font-black text-white leading-tight mt-1">
                {phase.title[lang]}
              </h3>
              <p className="text-sm text-slate-400 mt-1">{phase.subtitle[lang]}</p>
            </div>

            {!phase.isCompleted ? (
              // ── LOCKED STATE (Lightweight CSS only, no heavy assets) ──
              <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-700 rounded-3xl bg-slate-900/30 p-8 text-center">
                <Sparkles className="w-12 h-12 text-slate-600 mb-4 animate-pulse" />
                <p className="text-slate-500 font-bold">{t.locked}</p>
              </div>
            ) : (
              // ── COMPLETED STATE (The "Spread") ──
              <div className="space-y-6 pb-8">
                
                {/* A. The Trail Map (Static, lightweight) */}
                <div className="relative rounded-2xl overflow-hidden border border-amber-400/30 shadow-lg">
                  <img src={phase.mapImage} alt="Route map" className="w-full h-48 object-cover opacity-80" loading="lazy" />
                  <div className="absolute bottom-2 left-2 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-lg">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Trail Completed</span>
                  </div>
                </div>

                {/* B. The Trophies (Lazy-Loaded Interactivity) */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Scratch Card Thumbnail */}
                  <button 
                    onClick={() => setActiveModal('scratch')}
                    className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-amber-400/40 bg-slate-900 active:scale-95 transition-transform"
                  >
                    <img src={phase.rewardImage} alt="Revealed reward" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-3">
                      <RotateCcw className="w-4 h-4 text-amber-400 mb-1" />
                      <span className="text-[10px] font-black uppercase text-white">{t.reLive}</span>
                    </div>
                  </button>

                  {/* 3D Model Thumbnail */}
                  <button 
                    onClick={() => setActiveModal('3d')}
                    className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-amber-400/40 bg-slate-900 active:scale-95 transition-transform"
                  >
                    <img src="/BanKulin.webp" alt="3D Model Preview" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-3">
                      <Box className="w-4 h-4 text-amber-400 mb-1" />
                      <span className="text-[10px] font-black uppercase text-white">{t.view3D}</span>
                    </div>
                  </button>
                </div>

                {/* C. Memories / Sticky Notes */}
                <div>
                  <h4 className="text-sm font-black text-amber-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <StickyNote className="w-4 h-4" /> {t.memories}
                  </h4>
                  
                  {phase.memories.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">{t.noMemories}</p>
                  ) : (
                    <div className="space-y-3">
                      {phase.memories.map((note) => (
                        <div key={note.id} className="relative bg-[#fef3c7] text-slate-900 p-4 rounded-lg shadow-md transform rotate-1 hover:rotate-0 transition-transform duration-300">
                          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-3 bg-amber-200/50 rounded-full blur-[1px]" /> {/* Tape effect */}
                          <div className="flex items-start justify-between mb-2">
                            <span className="text-lg">{note.emoji}</span>
                            <span className="text-[10px] font-bold text-slate-500 uppercase">{note.date}</span>
                          </div>
                          <p className="text-xs font-bold text-slate-700 mb-1">{note.locationName}</p>
                          <p className="text-sm font-medium leading-snug">{note.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}
          </motion.section>
        ))}
      </main>

      {/* 3. Heavy Modals (ONLY mount when explicitly requested) */}
      <AnimatePresence>
        {activeModal === 'scratch' && (
          <TvrtkoScratchCardModal 
            isOpen={true} 
            onClose={() => setActiveModal(null)} 
            lang={lang} 
          />
        )}
        {activeModal === '3d' && (
          <KulinCharterModal 
            isOpen={true} 
            onClose={() => setActiveModal(null)} 
            lang={lang} 
          />
        )}
      </AnimatePresence>
    </div>
    
  );
};