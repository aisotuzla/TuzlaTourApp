import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

export const resources = {
  en: {
    translation: {
      chronicle: {
        title: "Explorer's Chronicle",
        locked: 'Secret awaits discovery',
        memories: 'My Memories',
        reLive: 'Re-live Moment',
        view3D: 'View 3D Model',
        noMemories: 'No memories for this phase yet.',
        phaseLabel: 'Phase {{id}}',
        add: 'Add',
        addMemoryTitle: 'Add a Memory',
        addMemoryPlaceholder: 'What did you like most here?',
        skip: 'Skip',
        save: 'Save',
      },
      offline: {
        banner: 'You are currently offline',
      },
    },
  },
  bs: {
    translation: {
      chronicle: {
        title: 'Dnevnik Istraživača',
        locked: 'Tajna čeka otkriće',
        memories: 'Moje Bilješke',
        reLive: 'Ponovo doživi',
        view3D: 'Pogledaj 3D',
        noMemories: 'Još nema bilješki za ovu fazu.',
        phaseLabel: 'Faza {{id}}',
        add: 'Dodaj',
        addMemoryTitle: 'Dodaj uspomenu',
        addMemoryPlaceholder: 'Šta vam se najviše svidjelo ovdje?',
        skip: 'Preskoči',
        save: 'Sačuvaj',
      },
      offline: {
        banner: 'Trenutno ste offline',
      },
    },
  },
  de: {
    translation: {
      chronicle: {
        title: 'Entdecker-Chronik',
        locked: 'Geheimnis wartet auf Entdeckung',
        memories: 'Meine Erinnerungen',
        reLive: 'Moment neu erleben',
        view3D: '3D-Modell ansehen',
        noMemories: 'Für diese Phase gibt es noch keine Erinnerungen.',
        phaseLabel: 'Phase {{id}}',
        add: 'Hinzufügen',
        addMemoryTitle: 'Erinnerung hinzufügen',
        addMemoryPlaceholder: 'Was hat Ihnen hier am besten gefallen?',
        skip: 'Überspringen',
        save: 'Speichern',
      },
      offline: {
        banner: 'Sie sind derzeit offline',
      },
    },
  },
  tr: {
    translation: {
      chronicle: {
        title: 'Kaşifin Günlüğü',
        locked: 'Sır keşfedilmeyi bekliyor',
        memories: 'Anılarım',
        reLive: 'Anı Yeniden Yaşa',
        view3D: '3D Modeli Gör',
        noMemories: 'Bu aşama için henüz anı yok.',
        phaseLabel: 'Aşama {{id}}',
        add: 'Ekle',
        addMemoryTitle: 'Anı Ekle',
        addMemoryPlaceholder: 'Burada en çok neyi beğendiniz?',
        skip: 'Atla',
        save: 'Kaydet',
      },
      offline: {
        banner: 'Şu anda çevrimdışısınız',
      },
    },
  },
} as const;

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;

