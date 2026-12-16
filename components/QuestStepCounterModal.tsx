import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Footprints, Power, RotateCcw, X, CheckCircle2, Activity, Zap, SlidersHorizontal, Download, Smartphone, Share } from 'lucide-react';
import { Language } from '../types.ts';
import {
  PhaseCaloriesMap,
  PhaseDistanceMap,
  PhaseStepsMap,
  QuestPhaseNumber,
} from '../hooks/useQuestStepCounter.ts';
import { STEPS_PER_XP_MILESTONE } from '../utils/stepCounterEngine.ts';

interface QuestStepCounterModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  isEnabled: boolean;
  onToggleEnabled: () => void;
  stepsByPhase: PhaseStepsMap;
  totalSteps: number;
  distanceMetersByPhase: PhaseDistanceMap;
  totalDistanceMeters: number;
  caloriesByPhase: PhaseCaloriesMap;
  totalCalories: number;
  weightKg: number;
  onChangeWeightKg: (kg: number) => void;
  heightCm: number | null;
  onChangeHeightCm: (cm: number | null) => void;
  stepBonusXp: number;
  currentPhase: QuestPhaseNumber;
  isGrandFinaleDone: boolean;
  onReset: () => void;
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    on: string;
    off: string;
    totalSteps: string;
    distance: string;
    calories: string;
    phaseActivity: string;
    trackingNote: string;
    byPhase: string;
    active: string;
    done: string;
    reset: string;
    confirmReset: string;
    cancel: string;
    close: string;
    xpMilestoneTitle: string;
    xpMilestoneDesc: string;
    xpEarned: string;
    biometrics: string;
    weightLabel: string;
    heightLabel: string;
    autoStride: string;
    phases: Record<QuestPhaseNumber, string>;
  }
> = {
  bs: {
    title: 'Šetnjom do zdravlja',
    subtitle: 'Tuzla Quest praćenje aktivnosti',
    on: 'UKLJUČENO',
    off: 'ISKLJUČENO',
    totalSteps: 'Ukupno koraka',
    distance: 'Udaljenost',
    calories: 'Kalorije',
    phaseActivity: 'AKTIVNOST OVE FAZE',
    trackingNote: 'GPS kretanje se provjerava prema tačnosti, udaljenosti i brzini kako bi se spriječilo lažno brojanje.',
    byPhase: 'Koraci po fazama',
    active: 'Aktivna',
    done: 'Završeno',
    reset: 'Resetuj',
    confirmReset: 'Potvrdi reset?',
    cancel: 'Otkaži',
    close: 'Zatvori',
    xpMilestoneTitle: 'Cilj: 10.000 koraka po fazi',
    xpMilestoneDesc: 'Pratite svoj napredak u hodanju za svaku fazu. Evidencija nagrada dolazi kasnije.',
    xpEarned: 'Napredak',
    biometrics: 'Biometrija (korak i MET)',
    weightLabel: 'Težina (kg)',
    heightLabel: 'Visina (cm)',
    autoStride: 'Auto (0.76m)',
    phases: {
      1: 'Faza 1 • Stari Grad',
      2: 'Faza 2 • Srednjovjekovna Bosanska Kraljevina',
      3: 'Faza 3 • Panonski Mornar',
      4: 'Faza 4 • Bingo Finale',
    },
  },
  en: {
    title: 'Walking to Health',
    subtitle: 'Tuzla Quest activity tracker',
    on: 'ON',
    off: 'OFF',
    totalSteps: 'Total steps',
    distance: 'Distance',
    calories: 'Calories',
    phaseActivity: 'THIS PHASE ACTIVITY',
    trackingNote: 'GPS movement is checked against accuracy, distance and walking speed to reduce false steps.',
    byPhase: 'Steps by phase',
    active: 'Active',
    done: 'Done',
    reset: 'Reset',
    confirmReset: 'Confirm reset?',
    cancel: 'Cancel',
    close: 'Close',
    xpMilestoneTitle: 'Goal: 10,000 steps per phase',
    xpMilestoneDesc: 'Track your walking progress in each phase. Rewards will be added later.',
    xpEarned: 'Progress',
    biometrics: 'Biometrics (Stride & MET)',
    weightLabel: 'Weight (kg)',
    heightLabel: 'Height (cm)',
    autoStride: 'Default (0.76m)',
    phases: {
      1: 'Phase 1 • Old Town',
      2: 'Phase 2 • Medieval Bosnian Kingdom',
      3: 'Phase 3 • Pannonian Sailor',
      4: 'Phase 4 • Bingo Final',
    },
  },
  de: {
    title: 'Zu Fuß zur Gesundheit',
    subtitle: 'Tuzla Quest Aktivitätstracker',
    on: 'EIN',
    off: 'AUS',
    totalSteps: 'Schritte gesamt',
    distance: 'Distanz',
    calories: 'Kalorien',
    phaseActivity: 'AKTIVITÄT DIESER PHASE',
    trackingNote: 'GPS-Bewegung wird anhand von Genauigkeit, Distanz und Gehgeschwindigkeit geprüft.',
    byPhase: 'Schritte pro Phase',
    active: 'Aktiv',
    done: 'Fertig',
    reset: 'Zurücksetzen',
    confirmReset: 'Zurücksetzen bestätigen?',
    cancel: 'Abbrechen',
    close: 'Schließen',
    xpMilestoneTitle: 'Ziel: 10.000 Schritte pro Phase',
    xpMilestoneDesc: 'Jede Quest-Phase mit 10.000 Schritten gibt +100 XP im Player Dashboard.',
    xpEarned: 'Verdient',
    biometrics: 'Biometrie (Schritt & MET)',
    weightLabel: 'Gewicht (kg)',
    heightLabel: 'Größe (cm)',
    autoStride: 'Standard (0.76m)',
    phases: {
      1: 'Phase 1 • Altstadt',
      2: 'Phase 2 • Mittelalterliches Bosnisches Königreich',
      3: 'Phase 3 • Pannonischer Seemann',
      4: 'Phase 4 • Bingo Finale',
    },
  },
  tr: {
    title: 'Sağlık İçin Yürüyüş',
    subtitle: 'Tuzla Quest aktivite takibi',
    on: 'AÇIK',
    off: 'KAPALI',
    totalSteps: 'Toplam adım',
    distance: 'Mesafe',
    calories: 'Kalori',
    phaseActivity: 'BU AŞAMANIN AKTİVİTESİ',
    trackingNote: 'GPS hareketi; doğruluk, mesafe ve yürüme hızına göre kontrol edilir.',
    byPhase: 'Aşamalara göre adımlar',
    active: 'Aktif',
    done: 'Tamam',
    reset: 'Sıfırla',
    confirmReset: 'Sıfırlamayı onayla?',
    cancel: 'İptal',
    close: 'Kapat',
    xpMilestoneTitle: 'Hedef: Her aşamada 10.000 adım',
    xpMilestoneDesc: 'Her aşamadaki yürüyüş ilerlemeni takip et. Ödüller daha sonra eklenecek.',
    xpEarned: 'Kazanılan',
    biometrics: 'Biyometri (Adım & MET)',
    weightLabel: 'Kilo (kg)',
    heightLabel: 'Boy (cm)',
    autoStride: 'Varsayılan (0.76m)',
    phases: {
      1: 'Aşama 1 • Eski Şehir',
      2: 'Aşama 2 • Orta Çağ Bosna Krallığı',
      3: 'Aşama 3 • Panonyalı Denizci',
      4: 'Aşama 4 • Bingo Finali',
    },
  },
};

const formatMeters = (meters: number): string => {
  const safe = Math.max(0, meters || 0);
  if (safe >= 1000) {
    return `${(safe / 1000).toFixed(2)} km`;
  }
  return `${Math.round(safe)} m`;
};

export const QuestStepCounterModal: React.FC<QuestStepCounterModalProps> = ({
  isOpen,
  onClose,
  lang,
  isEnabled,
  onToggleEnabled,
  stepsByPhase,
  totalSteps,
  distanceMetersByPhase,
  totalDistanceMeters,
  caloriesByPhase,
  totalCalories,
  weightKg,
  onChangeWeightKg,
  heightCm,
  onChangeHeightCm,
  stepBonusXp,
  currentPhase,
  isGrandFinaleDone,
  onReset,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [showBiometrics, setShowBiometrics] = useState(false);
  const [weightDraft, setWeightDraft] = useState(String(weightKg));
  const [heightDraft, setHeightDraft] = useState(heightCm !== null ? String(heightCm) : '');
  type InstallPromptEvent = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  };
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [isAppInstalled, setIsAppInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(window.matchMedia?.('(display-mode: standalone)').matches || (navigator as any).standalone);
  });
  const isIOSDevice = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);


  useEffect(() => {
    setWeightDraft(String(weightKg));
  }, [weightKg]);

  useEffect(() => {
    setHeightDraft(heightCm !== null ? String(heightCm) : '');
  }, [heightCm]);

  // Detect an installed PWA and capture the browser's native install prompt.
  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setIsAppInstalled(true);
      setInstallPrompt(null);
      setShowInstallPrompt(false);
    };
    const media = window.matchMedia?.('(display-mode: standalone)');
    const onDisplayModeChange = () => setIsAppInstalled(Boolean(media?.matches) || Boolean((navigator as any).standalone));
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    media?.addEventListener?.('change', onDisplayModeChange);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      media?.removeEventListener?.('change', onDisplayModeChange);
    };
  }, []);

  const handleCounterToggle = () => {
    if (isEnabled) {
      onToggleEnabled();
      return;
    }
    // Start tracking immediately; installation is a recommendation, never a requirement.
    onToggleEnabled();
    if (!isAppInstalled) setShowInstallPrompt(true);
  };

  const continueInBrowser = () => {
    // Tracking has already started. Closing this prompt must not toggle it off.
    setShowInstallPrompt(false);
  };

  const installApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallPrompt(null);
    if (choice.outcome === 'accepted') {
      // The counter is already running; accepting installation must not toggle it off.
      setShowInstallPrompt(false);
    }
  };

  // Escape key dismissal
  useEffect(() => {
    if (!isOpen) {
      setConfirmingReset(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const t = COPY[lang] || COPY.en;
  const maxPhaseSteps = Math.max(1, ...Object.values(stepsByPhase));
  const phaseSteps = stepsByPhase[currentPhase] || 0;
  const phaseDistanceMeters = distanceMetersByPhase[currentPhase] || 0;
  const phaseCalories = Math.round(caloriesByPhase[currentPhase] || 0);
  const phaseNumbers: QuestPhaseNumber[] = [1, 2, 3, 4];

  const stepsIntoCurrentMilestone = Math.min(phaseSteps, STEPS_PER_XP_MILESTONE);
  const milestonePct = Math.min(100, Math.round((stepsIntoCurrentMilestone / STEPS_PER_XP_MILESTONE) * 100));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[6500] flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4 font-quicksand"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="step-counter-modal-title"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm max-h-[90vh] overflow-y-auto rounded-3xl border border-amber-400/25 bg-slate-900/95 p-4 text-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-2xl border ${
                    isEnabled
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/15 bg-white/5 text-slate-400'
                  }`}
                >
                  <Footprints size={18} />
                </div>
                <div>
                  <h3 id="step-counter-modal-title" className="text-sm font-black tracking-tight text-white leading-tight">
                    {t.title}
                  </h3>
                  <p className="text-[11px] font-medium text-slate-400">{t.subtitle}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowBiometrics((prev) => !prev)}
                  className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                    showBiometrics ? 'bg-amber-400/20 text-amber-300' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                  aria-label={t.biometrics}
                  title={t.biometrics}
                >
                  <SlidersHorizontal size={15} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
                  aria-label={t.close}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Optional Biometrics Panel */}
            {showBiometrics && (
              <div className="mt-3 rounded-2xl border border-white/10 bg-slate-950/60 p-3 space-y-2">
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                  {t.biometrics}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-[10px] font-bold text-slate-400">{t.weightLabel}</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={weightDraft}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^0-9]/g, '');
                        setWeightDraft(raw);
                        const num = Number(raw);
                        if (raw && num >= 20 && num <= 300) {
                          onChangeWeightKg(num);
                        }
                      }}
                      onBlur={() => {
                        const num = Number(weightDraft);
                        if (num >= 20 && num <= 300) {
                          onChangeWeightKg(num);
                        } else {
                          setWeightDraft(String(weightKg));
                        }
                      }}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white focus:border-amber-400 focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] font-bold text-slate-400">{t.heightLabel}</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      placeholder={t.autoStride}
                      value={heightDraft}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^0-9]/g, '');
                        setHeightDraft(raw);
                        if (!raw) {
                          onChangeHeightCm(null);
                          return;
                        }
                        const num = Number(raw);
                        if (num >= 100 && num <= 250) {
                          onChangeHeightCm(num);
                        }
                      }}
                      onBlur={() => {
                        if (!heightDraft.trim()) {
                          onChangeHeightCm(null);
                          return;
                        }
                        const num = Number(heightDraft);
                        if (num >= 100 && num <= 250) {
                          onChangeHeightCm(num);
                        } else {
                          setHeightDraft(heightCm !== null ? String(heightCm) : '');
                        }
                      }}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* On / Off + Total Summary Card (unified first-class metrics) */}
            <div className="mt-3 rounded-2xl border border-white/10 bg-slate-950/70 p-3.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {t.totalSteps}
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5 flex-wrap">
                    <span className="text-3xl font-black tabular-nums text-amber-300">
                      {totalSteps.toLocaleString()}
                    </span>
                    <span className="text-xs font-bold text-slate-300">
                      • {formatMeters(totalDistanceMeters)}
                    </span>
                    <span className="text-xs font-bold text-amber-200/80">
                      • {Math.round(totalCalories)} kcal
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCounterToggle}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-black uppercase tracking-wider border transition-all active:scale-95 shrink-0 ${
                    isEnabled
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300 shadow-lg shadow-emerald-500/15'
                      : 'border-slate-600/60 bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
                  }`}
                  aria-pressed={isEnabled}
                >
                  <Power size={13} />
                  <span>{isEnabled ? t.on : t.off}</span>
                </button>
              </div>
            </div>

            {/* Walking target progress only; rewards are intentionally deferred. */}
            <div className="mt-3 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-3">
              <div className="flex items-center gap-1.5 text-xs font-black text-amber-300">
                <Footprints size={14} className="shrink-0" />
                <span>{t.xpMilestoneTitle}</span>
              </div>
              <p className="mt-1 text-[10px] text-amber-100/80 leading-snug">{t.xpMilestoneDesc}</p>
              <div className="mt-2 flex items-center justify-between text-[10px] font-bold text-amber-200/90 tabular-nums">
                <span>{stepsIntoCurrentMilestone.toLocaleString()} / {STEPS_PER_XP_MILESTONE.toLocaleString()}</span>
                <span>{milestonePct}%</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/80">
                <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-300" style={{ width: `${milestonePct}%` }} />
              </div>
            </div>

            {/* Current quest phase activity */}
            <div className="mt-3 rounded-2xl border border-blue-400/25 bg-gradient-to-br from-[#102D55] to-[#1C416D] p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-300">{t.phaseActivity}</span>
                <span className={`rounded-full px-2 py-1 text-[9px] font-black uppercase tracking-wide ${isEnabled ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/10 text-slate-300'}`}>
                  {isEnabled ? t.on : t.off}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-slate-950/25 px-2 py-2">
                  <Footprints size={15} className="mb-1 text-amber-300" />
                  <div className="text-lg font-black tabular-nums text-white">{phaseSteps.toLocaleString()}</div>
                  <div className="text-[9px] font-bold text-blue-100/75">{t.totalSteps}</div>
                </div>
                <div className="rounded-xl bg-slate-950/25 px-2 py-2">
                  <Activity size={15} className="mb-1 text-amber-300" />
                  <div className="text-lg font-black tabular-nums text-white">{formatMeters(phaseDistanceMeters)}</div>
                  <div className="text-[9px] font-bold text-blue-100/75">{t.distance}</div>
                </div>
                <div className="rounded-xl bg-slate-950/25 px-2 py-2">
                  <span className="mb-1 block text-base leading-[15px]">🔥</span>
                  <div className="text-lg font-black tabular-nums text-white">{phaseCalories}</div>
                  <div className="text-[9px] font-bold text-blue-100/75">{t.calories} · kcal</div>
                </div>
              </div>
              <p className="mt-2 text-[9px] leading-snug text-blue-100/70">{t.trackingNote}</p>
            </div>

            {/* Steps by Phase (reading directly from distanceMetersByPhase) */}
            <div className="mt-3.5">
              <div className="flex items-center justify-between px-1 mb-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  {t.byPhase}
                </span>
                <span className="text-[10px] font-semibold text-slate-500">{t.distance}</span>
              </div>

              <div className="space-y-2">
                {phaseNumbers.map((phase) => {
                  const steps = stepsByPhase[phase] || 0;
                  const distMeters = distanceMetersByPhase[phase] || 0;
                  const isDone = isGrandFinaleDone || phase < currentPhase;
                  const isActive = !isGrandFinaleDone && phase === currentPhase;
                  const pct = steps > 0 ? Math.max(6, Math.round((steps / maxPhaseSteps) * 100)) : 0;

                  return (
                    <div
                      key={phase}
                      className={`rounded-2xl border px-3 py-2.5 transition-colors ${
                        isActive
                          ? 'border-amber-400/40 bg-amber-400/10'
                          : isDone
                          ? 'border-emerald-400/25 bg-emerald-500/5'
                          : 'border-white/5 bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {isDone ? (
                            <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                          ) : isActive ? (
                            <Activity size={13} className="shrink-0 text-amber-300" />
                          ) : (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-slate-600 ml-0.5 mr-0.5" />
                          )}
                          <span className="truncate font-bold text-slate-100">
                            {t.phases[phase]}
                          </span>
                          {isActive && (
                            <span className="shrink-0 rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-black uppercase text-amber-300">
                              {t.active}
                            </span>
                          )}
                          {isDone && (
                            <span className="shrink-0 rounded-full bg-emerald-400/15 px-1.5 py-0.5 text-[9px] font-black uppercase text-emerald-300">
                              {t.done}
                            </span>
                          )}
                        </div>

                        <div className="shrink-0 text-right tabular-nums">
                          <span className="font-black text-white">{steps.toLocaleString()}</span>
                          <span className="ml-1.5 text-[10px] font-semibold text-slate-400">
                            ({formatMeters(distMeters)})
                          </span>
                        </div>
                      </div>

                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isDone
                              ? 'bg-emerald-400'
                              : isActive
                              ? 'bg-amber-400'
                              : 'bg-sky-400/70'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer with two-step confirmation guard on Reset */}
            <div className="mt-4 flex items-center justify-between gap-2 pt-2 border-t border-white/10">
              {!confirmingReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
                >
                  <RotateCcw size={13} />
                  <span>{t.reset}</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      setConfirmingReset(false);
                    }}
                    className="rounded-xl bg-red-500/20 border border-red-400/50 px-2.5 py-1.5 text-xs font-black text-red-200 hover:bg-red-500/30 transition-colors"
                  >
                    {t.confirmReset}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="rounded-xl px-2 py-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors"
                  >
                    {t.cancel}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-950 hover:bg-amber-300 active:scale-95 transition-all"
              >
                {t.close}
              </button>
            </div>
          </motion.div>
        </motion.div>
        )}

        {showInstallPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[6600] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
            onClick={() => setShowInstallPrompt(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="quest-install-title"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-sm rounded-3xl border border-sky-300/30 bg-gradient-to-br from-[#102D55] via-[#123A68] to-slate-950 p-5 text-white shadow-[0_24px_80px_rgba(2,12,35,0.65)]"
            >
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/40 bg-sky-300/10 text-amber-300 shadow-lg shadow-sky-500/20">
                <Download size={27} />
              </div>
              <h3 id="quest-install-title" className="text-center text-lg font-black text-white">
                {lang === 'bs' ? 'Instaliraj Tuzla Tour Guide' : 'Install Tuzla Tour Guide'}
              </h3>
              <p className="mt-2 text-center text-xs leading-relaxed text-sky-100/85">
                {lang === 'bs'
                  ? 'Preporučujemo instalaciju za iskustvo poput aplikacije. Praćenje koraka možeš koristiti i odmah u pregledniku.'
                  : 'We recommend installing for an app-like experience. You can also start step tracking right now in your browser.'}
              </p>
              {isIOSDevice ? (
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.07] p-3">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-amber-300">
                    <Share size={17} />
                    {lang === 'bs' ? 'Dodaj na početni ekran' : 'Add to Home Screen'}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-sky-100/85">
                    {lang === 'bs'
                      ? 'U Safariju dodirni Dijeli, zatim „Add to Home Screen“ / „Dodaj na početni ekran“.'
                      : 'In Safari, tap Share, then choose “Add to Home Screen”.'}
                  </p>
                </div>
              ) : installPrompt ? (
                <button
                  type="button"
                  onClick={() => void installApp()}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 px-4 py-3 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/20 transition active:scale-[0.98]"
                >
                  <Download size={17} />
                  {lang === 'bs' ? 'Instaliraj aplikaciju' : 'Install app'}
                </button>
              ) : (
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.07] p-3">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-amber-300">
                    <Smartphone size={17} />
                    {lang === 'bs' ? 'Ručno instaliranje' : 'Manual installation'}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-sky-100/85">
                    {lang === 'bs'
                      ? 'U Chrome meniju (⋮) izaberi „Install app“ ili „Add to Home screen“. Ako opcija nije dostupna, nastavi koristiti preglednik.'
                      : 'Open the Chrome menu (⋮) and choose “Install app” or “Add to Home screen”. If that option is unavailable, continue in your browser.'}
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={continueInBrowser}
                className="mt-3 w-full rounded-2xl border border-sky-200/30 bg-sky-400/15 px-4 py-3 text-sm font-black text-white transition hover:bg-sky-400/25 active:scale-[0.98]"
              >
                {lang === 'bs' ? 'Nastavi u pregledniku' : 'Continue in browser'}
              </button>
              <button
                type="button"
                onClick={() => setShowInstallPrompt(false)}
                className="mt-2 w-full rounded-xl px-3 py-2 text-xs font-bold text-sky-100/65 transition hover:text-white"
              >
                {lang === 'bs' ? 'Kasnije' : 'Maybe later'}
              </button>
            </motion.div>
          </motion.div>
        )}
    </AnimatePresence>
  );
};

export default QuestStepCounterModal;
