import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import '../src/i18n';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, MapPin, StickyNote, Lock, Box, Plus, Ticket, Play } from 'lucide-react';
import { Language } from '../types';
import { saveMemory, getMemories } from '../utils/chronicleData';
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
  const { t, i18n } = useTranslation();

  useEffect(() => {
    if (i18n.language !== lang) {
      i18n.changeLanguage(lang);
    }
  }, [lang, i18n]);
  // Track which heavy modal is currently open (ensures only ONE heavy component mounts at a time)
  const [activeModal, setActiveModal] = useState<'scratch' | '3d' | 'mesaVideo' | 'cesma3d' | 'povelja3d' | 'sailor' | null>(null);
  const [memoryVersion, setMemoryVersion] = useState(0);
  const [addMemoryTarget, setAddMemoryTarget] = useState<{ targetId: string; locationName: string } | null>(null);
  const [memoryText, setMemoryText] = useState('');
  const [memoryEmoji, setMemoryEmoji] = useState('📸');

  const phaseTargetMap: Record<number, string> = {
    1: 'trg_slobode',
    2: 'stara_cesma',
    3: 'kapija',
    4: 'mesa_selimovic',
  };

  const hydratedPhases = useMemo(() => {
    const allMemories = getMemories();
    const phaseTargets: Record<number, string[]> = {
      1: ['trg_slobode', 'stara_cesma', 'kapija', 'mesa_selimovic'],
      2: ['tvrtko_park', 'palacinkara', 'salt_square'],
      3: ['panonika', 'slapovi', 'slana_banja', 'atelje_ismet'],
    };
    return phases.map((phase) => {
      const targets = phaseTargets[phase.id] || [];
      const freshMemories = allMemories
        .filter((m) => targets.includes(m.targetId))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      return {
        ...phase,
        memories: freshMemories.length > 0 ? freshMemories : phase.memories,
      };
    });
  }, [phases, memoryVersion]);

  const handleSaveMemory = () => {
    if (!addMemoryTarget || !memoryText.trim()) return;
    const success = saveMemory({
      targetId: addMemoryTarget.targetId,
      locationName: addMemoryTarget.locationName,
      text: memoryText.trim(),
      emoji: memoryEmoji,
    });
    if (success) {
      setMemoryText('');
      setMemoryEmoji('📸');
      setAddMemoryTarget(null);
      setMemoryVersion((v) => v + 1);
    }
  };

  return (
    <div className="fixed inset-0 z-[9000] bg-slate-950 text-white flex flex-col">
      {/* 1. Album Header */}
      <header className="shrink-0 flex items-center justify-between px-4 py-3 bg-slate-900/80 backdrop-blur-md border-b border-amber-400/20">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-black uppercase tracking-tight">{t('chronicle.title')}</h2>
        </div>
        <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
          <span className="sr-only">Close</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </header>

      {/* 2. All 3 Phases Stacked Container */}
      <main className="flex-1 overflow-y-auto p-4 space-y-6">
        {hydratedPhases.map((phase) => (
          <motion.section
            key={phase.id}
            className={`w-full relative flex flex-col rounded-3xl border p-4 sm:p-5 ${
              phase.isCompleted
                ? 'border-amber-400/30 bg-slate-900/60'
                : 'border-slate-800 bg-slate-950/80'
            }`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.4 }}
          >
            {/* Phase Header */}
            <div className="mb-4">
              <span className="text-xs font-black text-amber-400 uppercase tracking-widest">
                {t('chronicle.phaseLabel', { id: phase.id })}
              </span>
              <h3 className="text-2xl font-black text-white leading-tight mt-1">
                {phase.title[lang]}
              </h3>
              <p className="text-sm text-slate-400 mt-1">{phase.subtitle[lang]}</p>
            </div>

            {!phase.isCompleted ? (
              // ── LOCKED STATE (Map visible at 20% opacity with lock overlay) ──
              <div className="space-y-4">
                <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-900 shadow-lg">
                  <img
                    src={phase.mapImage}
                    alt="Locked route map"
                    className="w-full h-auto max-h-[55vh] object-contain opacity-20 mx-auto block"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/30">
                    <div className="w-14 h-14 rounded-2xl bg-slate-900/90 border border-slate-600/60 flex items-center justify-center mb-3 shadow-xl">
                      <Lock className="w-7 h-7 text-amber-400" />
                    </div>
                    <p className="text-slate-200 font-black text-sm uppercase tracking-wider">{t('chronicle.locked')}</p>
                  </div>
                </div>

                {phase.id === 3 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      disabled
                      className="relative flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-amber-500/10 border border-amber-400/20 text-amber-200/50 text-xs font-black uppercase tracking-wider cursor-not-allowed"
                    >
                      <Box className="w-4 h-4 text-amber-400/50 shrink-0" />
                      <span>Povelja Kulina Bana 3D</span>
                      <Lock className="w-3.5 h-3.5 text-amber-400 ml-1 shrink-0" />
                    </button>
                    <button
                      disabled
                      className="relative flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-amber-500/10 border border-amber-400/20 text-amber-200/50 text-xs font-black uppercase tracking-wider cursor-not-allowed"
                    >
                      <Box className="w-4 h-4 text-amber-400/50 shrink-0" />
                      <span>Stara Česma 3D</span>
                      <Lock className="w-3.5 h-3.5 text-amber-400 ml-1 shrink-0" />
                    </button>
                    <button
                      disabled
                      className="relative flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-sky-500/10 border border-sky-400/20 text-sky-200/50 text-xs font-black uppercase tracking-wider cursor-not-allowed"
                    >
                      <Ticket className="w-4 h-4 text-sky-400/50 shrink-0" />
                      <span>Panonski mornar</span>
                      <Lock className="w-3.5 h-3.5 text-sky-400 ml-1 shrink-0" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // ── COMPLETED STATE (The "Spread") ──
              <div className="space-y-6 pb-8">
                
                {/* A. The Trail Map (Full image visible when phase is completed) */}
                <div className="relative rounded-2xl overflow-hidden border border-amber-400/30 shadow-lg bg-slate-900">
                  <img
                    src={phase.mapImage}
                    alt="Route map"
                    className="w-full h-auto max-h-[60vh] object-contain mx-auto block"
                    loading="lazy"
                  />
                  <div className="absolute bottom-2 left-2 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-lg">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Trail Completed</span>
                  </div>
                </div>

                {/* Phase 3 Extra Buttons: 3D Models & Panonski Mornar */}
                {phase.id === 3 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      onClick={() => setActiveModal('povelja3d')}
                      className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-black uppercase tracking-wider transition-all active:scale-95"
                    >
                      <Box className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>Povelja Kulina Bana 3D</span>
                    </button>
                    <button
                      onClick={() => setActiveModal('cesma3d')}
                      className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-black uppercase tracking-wider transition-all active:scale-95"
                    >
                      <Box className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>Stara Česma 3D</span>
                    </button>
                    <button
                      onClick={() => setActiveModal('sailor')}
                      className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-200 text-xs font-black uppercase tracking-wider transition-all active:scale-95"
                    >
                      <Ticket className="w-4 h-4 text-sky-400 shrink-0" />
                      <span>Panonski mornar</span>
                    </button>
                  </div>
                )}

                {/* B. The Trophies (Lazy-Loaded Interactivity) */}
                <div className="grid grid-cols-2 gap-3">
                  {phase.id === 1 && (
                    <button
                      onClick={() => setActiveModal('mesaVideo')}
                      className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-slate-300/40 bg-slate-900 active:scale-95 transition-transform col-span-2 sm:col-span-1"
                    >
                      <img src="/assets/Gallery/mesaselimovic.webp" alt="Meša Selimović video reward" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" loading="lazy" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent flex flex-col justify-end p-3">
                        <Play className="w-5 h-5 text-slate-200 mb-1" />
                        <span className="text-[10px] font-black uppercase text-white">Meša Selimović Video</span>
                      </div>
                    </button>
                  )}

                  {phase.id === 2 && (
                    <button
                      onClick={() => setActiveModal('sailor')}
                      className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-sky-400/40 bg-slate-900 active:scale-95 transition-transform col-span-2 sm:col-span-1"
                    >
                      <img src="/assets/DISCOUNT_PANNONIAN_SAILOR.webp" alt="Pannonian Sailor voucher" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" loading="lazy" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent flex flex-col justify-end p-3">
                        <Ticket className="w-5 h-5 text-sky-400 mb-1" />
                        <span className="text-[10px] font-black uppercase text-white">Panonski mornar · Voucher</span>
                      </div>
                    </button>
                  )}

                  {phase.id === 3 && (
                    <>
                      <button
                        onClick={() => setActiveModal('povelja3d')}
                        className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-amber-400/40 bg-slate-900 active:scale-95 transition-transform"
                      >
                        <img src="/assets/TuzlaBanKulinStone.webp" alt="Povelja Kulina Bana 3D" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" loading="lazy" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent flex flex-col justify-end p-3">
                          <Box className="w-5 h-5 text-amber-400 mb-1" />
                          <span className="text-[10px] font-black uppercase text-white">Povelja Kulina Bana 3D</span>
                        </div>
                      </button>
                      <button
                        onClick={() => setActiveModal('cesma3d')}
                        className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-amber-400/40 bg-slate-900 active:scale-95 transition-transform"
                      >
                        <img src="/assets/stara_cesma_front.webp" alt="Stara Česma 3D" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" loading="lazy" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent flex flex-col justify-end p-3">
                          <Box className="w-5 h-5 text-amber-400 mb-1" />
                          <span className="text-[10px] font-black uppercase text-white">Stara Česma 3D</span>
                        </div>
                      </button>
                    </>
                  )}
                </div>

                {/* C. Memories / Sticky Notes */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-2">
                      <StickyNote className="w-4 h-4" /> {t('chronicle.memories')}
                    </h4>
                    <button
                      onClick={() =>
                        setAddMemoryTarget({
                          targetId: phaseTargetMap[phase.id] || 'tvrtko_park',
                          locationName: phase.title[lang],
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-300 text-[11px] font-black uppercase tracking-wider transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {t('chronicle.add')}
                    </button>
                  </div>
                  
                  {phase.memories.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">{t('chronicle.noMemories')}</p>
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
        {activeModal === 'mesaVideo' && (
          <div className="fixed inset-0 z-[9500] bg-slate-950/95 backdrop-blur-md flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-slate-900/80">
              <div className="flex items-center gap-2">
                <Play className="w-5 h-5 text-slate-200" />
                <span className="text-sm font-black uppercase tracking-wider text-white">Meša Selimović</span>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 min-h-0 flex items-center justify-center p-3 bg-black">
              <video
                src="/assets/Gallery/QuestQRLocations/MesaSelimovic.mp4"
                controls
                autoPlay
                playsInline
                className="w-full max-w-5xl max-h-full rounded-xl"
              />
            </div>
          </div>
        )}
        {activeModal === 'cesma3d' && (
          <div className="fixed inset-0 z-[9500] bg-slate-950/95 backdrop-blur-md flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-slate-900/80">
              <div className="flex items-center gap-2">
                <Box className="w-5 h-5 text-amber-400" />
                <span className="text-sm font-black uppercase tracking-wider text-white">Stara Česma 3D</span>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
              >
                ✕
              </button>
            </div>
            <iframe
              src="/assets/stara_cesma_3d.html"
              title="Stara Česma 3D Model"
              className="w-full flex-1 border-0"
              allow="fullscreen"
            />
          </div>
        )}
        {activeModal === 'povelja3d' && (
          <div className="fixed inset-0 z-[9500] bg-slate-950/95 backdrop-blur-md flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-slate-900/80">
              <div className="flex items-center gap-2">
                <Box className="w-5 h-5 text-amber-400" />
                <span className="text-sm font-black uppercase tracking-wider text-white">Povelja Kulina Bana 3D</span>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
              >
                ✕
              </button>
            </div>
            <iframe
              src="/assets/povelja_kulina_bana_3d.html"
              title="Povelja Kulina Bana 3D Model"
              className="w-full flex-1 border-0"
              allow="fullscreen"
            />
          </div>
        )}
        {activeModal === 'sailor' && (
          <div className="fixed inset-0 z-[9500] bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-2xl flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-sky-400" />
                <span className="text-sm font-black uppercase tracking-wider text-white">Panonski mornar</span>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
              >
                ✕
              </button>
            </div>
            <img
              src="/assets/DISCOUNT_PANNONIAN_SAILOR.webp"
              alt="Panonski mornar"
              className="w-full max-w-2xl max-h-[80vh] object-contain rounded-2xl border border-sky-400/40 shadow-2xl"
            />
          </div>
        )}
        {addMemoryTarget && (
          <div className="fixed inset-0 z-[9500] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
            <div className="bg-slate-900 border border-amber-400/30 rounded-2xl w-full max-w-sm p-5 shadow-2xl">
              <h3 className="text-lg font-black text-amber-400 mb-1">
                {lang === 'bs' ? 'Dodaj uspomenu' : 'Add a Memory'}
              </h3>
              <p className="text-xs text-slate-400 mb-4">{addMemoryTarget.locationName}</p>

              <div className="flex gap-2 mb-4">
                {['📸', '😍', '🧂', '☕', '🚶', '🏰'].map((e) => (
                  <button
                    key={e}
                    onClick={() => setMemoryEmoji(e)}
                    className={`text-2xl p-2 rounded-lg transition-all ${
                      memoryEmoji === e ? 'bg-amber-400/20 scale-110' : 'bg-slate-800 hover:bg-slate-700'
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>

              <textarea
                value={memoryText}
                onChange={(e) => setMemoryText(e.target.value)}
                placeholder={lang === 'bs' ? 'Šta vam se najviše svidjelo ovdje?' : 'What did you like most here?'}
                className="w-full h-24 bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 resize-none mb-4"
              />

              <div className="flex gap-3">
                <button
                  onClick={() => setAddMemoryTarget(null)}
                  className="flex-1 py-3 rounded-xl bg-slate-800 text-white font-bold text-sm"
                >
                  {lang === 'bs' ? 'Preskoči' : 'Skip'}
                </button>
                <button
                  onClick={handleSaveMemory}
                  disabled={!memoryText.trim()}
                  className="flex-1 py-3 rounded-xl bg-amber-500 text-slate-950 font-black text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {lang === 'bs' ? 'Sačuvaj' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
    
  );
};