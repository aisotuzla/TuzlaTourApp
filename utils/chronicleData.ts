import { Language } from '../types';

// ── Interfaces ──
export interface MemoryNote {
  id: string;
  targetId: string; // e.g., 'tvrtko_park'
  locationName: string;
  date: string; // ISO string or formatted date
  text: string;
  emoji: string;
}

export interface PhaseData {
  id: number;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  mapImage: string;
  rewardImage: string;
  isCompleted: boolean;
  memories: MemoryNote[];
}

// ── Configuration: Map your existing QUEST_TARGETS to Phases ──
// Adjust these target IDs to perfectly match your `QUEST_TARGETS` array
const PHASE_CONFIG = [
  {
    id: 1,
    targets: ['tvrtko_park', 'salt_square', 'trg_slobode', 'stara_cesma'],
    title: {
      bs: 'Stara Čaršija i Srce Grada',
      en: 'Old Town & Heart of the City',
      de: 'Altstadt & Herz der Stadt',
      tr: 'Eski Şehir ve Şehrin Kalbi',
    },
    subtitle: {
      bs: 'Otkrijte 2.500 godina staru historiju soli i srednjovjekovne tajne.',
      en: 'Discover 2,500 years of salt history and medieval secrets.',
      de: 'Entdecken Sie 2.500 Jahre Salzgeschichte und mittelalterliche Geheimnisse.',
      tr: '2.500 yıllık tuz tarihini ve orta çağ sırlarını keşfedin.',
    },
    mapImage: '/assets/QuestMap_Phase1.webp', // Replace with your actual map slice/image
    rewardImage: '/assets/Gallery/QuestQRLocations/TuzlaBanKulinStone.webp',
  },
  {
    id: 2,
    targets: ['slana_banja', 'panonika', 'slapovi', 'mesa_selimovic'],
    title: {
      bs: 'Panonski Mornar i Slapovi',
      en: 'Pannonian Sailor & Waterfalls',
      de: 'Pannonischer Seemann & Wasserfälle',
      tr: 'Pannonian Denizci ve Şelaleler',
    },
    subtitle: {
      bs: 'Zaronite u jedinstveni urbanu oazu slane vode i književnu baštinu.',
      en: 'Dive into the unique urban saltwater oasis and literary heritage.',
      de: 'Tauchen Sie ein in die einzigartige städtische Salzwasseroase.',
      tr: 'Eşsiz kentsel tuzlu su vahasına ve edebi mirasa dalın.',
    },
    mapImage: '/assets/QuestMap_Phase2.webp',
    rewardImage: '/assets/DISCOUNT_PANNONIAN_SAILOR.webp',
  },
  {
    id: 3,
    targets: ['bingo_city_centar', 'kapija', 'atelje_ismet', 'palacinkara'],
    title: {
      bs: 'Moderna Tuzla i Trg Slobode',
      en: 'Modern Tuzla & Freedom Square',
      de: 'Modernes Tuzla & Freiheitsplatz',
      tr: 'Modern Tuzla ve Özgürlük Meydanı',
    },
    subtitle: {
      bs: 'Završite potragu u modernom srcu grada i ostvarite svoju nagradu.',
      en: 'Complete the quest in the modern heart of the city and claim your reward.',
      de: 'Beenden Sie die Quest im modernen Herzen der Stadt.',
      tr: 'Şehrin modern kalbinde görevi tamamlayın ve ödülünüzü alın.',
    },
    mapImage: '/assets/QuestMap_Phase3.webp',
    rewardImage: '/assets/Gallery/BCCelebration.webp',
  },
];

const STORAGE_KEY_MEMORIES = 'tuzla_quest_memories_v1';

// ── Helper Functions ──

/**
 * Safely retrieves memories from localStorage
 */
export const getMemories = (): MemoryNote[] => {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY_MEMORIES);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.warn('Failed to parse quest memories from localStorage:', error);
    return [];
  }
};

/**
 * Saves a new memory to localStorage
 */
export const saveMemory = (note: Omit<MemoryNote, 'id' | 'date'> & { targetId: string }) => {
  if (typeof window === 'undefined') return false;
  try {
    const memories = getMemories();
    const newMemory: MemoryNote = {
      ...note,
      id: crypto.randomUUID(), // Modern, safe ID generation
      date: new Date().toLocaleDateString(note.locationName.includes('bs') ? 'bs-BA' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    
    memories.push(newMemory);
    localStorage.setItem(STORAGE_KEY_MEMORIES, JSON.stringify(memories));
    return true;
  } catch (error) {
    console.error('Failed to save memory to localStorage:', error);
    return false;
  }
};

/**
 * Deletes a specific memory (useful for a "clear notes" feature)
 */
export const deleteMemory = (id: string) => {
  if (typeof window === 'undefined') return;
  try {
    const memories = getMemories().filter((m) => m.id !== id);
    localStorage.setItem(STORAGE_KEY_MEMORIES, JSON.stringify(memories));
  } catch (error) {
    console.error('Failed to delete memory:', error);
  }
};

/**
 * Generates the fully formatted PhaseData array for the QuestChronicle component
 */
export const generateChronicleData = (lang: Language, unlockedRewards: string[]): PhaseData[] => {
  const allMemories = getMemories();

  return PHASE_CONFIG.map((phase) => {
    // A phase is "completed" if ALL of its target IDs are in the unlockedRewards array
    // (You can adjust this logic to "if AT LEAST ONE is unlocked" depending on your game design)
    const isCompleted = phase.targets.every((targetId) => unlockedRewards.includes(targetId));

    // Filter memories that belong to this specific phase
    const phaseMemories = allMemories.filter((memory) => 
      phase.targets.includes(memory.targetId)
    );

    // Sort memories by date (newest first)
    phaseMemories.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return {
      id: phase.id,
      title: phase.title,
      subtitle: phase.subtitle,
      mapImage: phase.mapImage,
      rewardImage: phase.rewardImage,
      isCompleted,
      memories: phaseMemories,
    };
  });
};