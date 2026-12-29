export interface OneDayTourStop {
  id: string;
  order: number;
  period: { en: string; bs: string };
  estimated_time: string;
  duration_minutes: number;
  name: { en: string; bs: string };
  category: { en: string; bs: string };
  coordinates: { lat: number; lng: number };
  location_note: { en: string; bs: string };
  activity: { en: string; bs: string };
  highlights: { en: string[]; bs: string[] };
}

export const ONE_DAY_TOUR_DATA = {
  title: {
    en: 'One-Day Itinerary: Tuzla, Bosnia and Herzegovina',
    bs: 'Jednodnevni itinerar: Tuzla, Bosna i Hercegovina',
  },
  description: {
    en: 'A curated, walkable one-day guide to Tuzla covering arrival, salt heritage, Pannonian Lakes, local dining, parks, religious monuments, and nightlife.',
    bs: 'Odabrani pješački jednodnevni vodič kroz Tuzlu koji obuhvata dolazak, naslijeđe soli, Panonska jezera, lokalnu gastronomiju, parkove, vjerske spomenike i noćni život.',
  },
  duration_hours: 14,
  arrival: [
    {
      type: 'airport',
      name: {
        en: 'Tuzla International Airport (TZL)',
        bs: 'Međunarodni aerodrom Tuzla (TZL)',
      },
      notes: {
        en: 'Take a taxi or airport shuttle directly to the city center (Freedom Square area).',
        bs: 'Uzmite taksi ili aerodromski prevoz direktno do centra grada (područje Trga slobode).',
      },
    },
    {
      type: 'bus_station',
      name: {
        en: 'Tuzla Main Bus Station (Autobuska stanica)',
        bs: 'Glavna autobuska stanica Tuzla',
      },
      notes: {
        en: 'Located a short walk or quick taxi ride from the historic center.',
        bs: 'Nalazi se na kratkoj pješačkoj udaljenosti ili kratkoj vožnji taksijem od historijskog centra.',
      },
    },
  ],
  itinerary: [
    {
      id: 'stop_01',
      order: 1,
      period: { en: 'Morning', bs: 'Jutro' },
      estimated_time: '08:30 - 09:00',
      duration_minutes: 30,
      name: { en: 'Pekara Hukić', bs: 'Pekara Hukić' },
      category: { en: 'Breakfast & Bakery', bs: 'Doručak i pekara' },
      coordinates: { lat: 44.5388, lng: 18.6752 },
      location_note: { en: '2 minutes from Freedom Square (Trg Slobode)', bs: '2 minute od Trga slobode' },
      activity: {
        en: 'Pick up freshly baked traditional pastries for breakfast.',
        bs: 'Uzmite svježe pečena tradicionalna peciva za doručak.',
      },
      highlights: {
        en: ['Fresh pastries', 'Burek & pita', 'Quick local breakfast'],
        bs: ['Svježa peciva', 'Burek i pita', 'Brzi lokalni doručak'],
      },
    },
    {
      id: 'stop_02',
      order: 2,
      period: { en: 'Morning', bs: 'Jutro' },
      estimated_time: '09:00 - 09:45',
      duration_minutes: 45,
      name: { en: 'Freedom Square (Trg Slobode) Cafés', bs: 'Kafići na Trgu slobode' },
      category: { en: 'Café', bs: 'Kafić' },
      coordinates: { lat: 44.5384, lng: 18.6761 },
      location_note: { en: 'Central historic square', bs: 'Centralni historijski trg' },
      activity: {
        en: 'Enjoy a morning cup of coffee at one of the cafés lining Freedom Square while taking in the central fountain and Austro-Hungarian architecture.',
        bs: 'Uživajte u jutarnjoj kafi u jednom od kafića na Trgu slobode uz pogled na centralnu fontanu i austrougarsku arhitekturu.',
      },
      highlights: {
        en: ['Morning coffee', 'City center atmosphere', 'Austro-Hungarian architecture'],
        bs: ['Jutarnja kafa', 'Atmosfera centra grada', 'Austrougarska arhitektura'],
      },
    },
    {
      id: 'stop_03',
      order: 3,
      period: { en: 'Morning', bs: 'Jutro' },
      estimated_time: '10:00 - 11:30',
      duration_minutes: 90,
      name: { en: 'Pannonian Lakes (Panonska Jezera)', bs: 'Panonska jezera' },
      category: { en: 'Nature & Attraction', bs: 'Priroda i atrakcija' },
      coordinates: { lat: 44.5404, lng: 18.6805 },
      location_note: { en: 'Short walk from the city center', bs: 'Kratka šetnja od centra grada' },
      activity: {
        en: 'Visit in the morning when the saltwater is calm and sparkling.',
        bs: 'Posjetite jezera ujutro dok je slana voda mirna i kristalno čista.',
      },
      highlights: {
        en: ["Europe's only urban salt lakes", 'Clear morning water', 'Relaxing lakeside views'],
        bs: ['Jedina urbana slana jezera u Evropi', 'Bistra jutarnja voda', 'Opuštajući pogled na jezera'],
      },
    },
    {
      id: 'stop_04',
      order: 4,
      period: { en: 'Morning', bs: 'Jutro' },
      estimated_time: '11:30 - 12:15',
      duration_minutes: 45,
      name: { en: 'Neolithic Pile-Dwelling Settlement (Archaeological Park)', bs: 'Neolitsko sojeničko naselje (Arheološki park)' },
      category: { en: 'History & Culture', bs: 'Historija i kultura' },
      coordinates: { lat: 44.5408, lng: 18.6812 },
      location_note: { en: 'Inside the Pannonian Lakes complex', bs: 'Unutar kompleksa Panonskih jezera' },
      activity: {
        en: 'Explore the reconstructed Neolithic settlement showcasing over 6,500 years of continuous life and salt heritage in Tuzla.',
        bs: 'Istražite rekonstruisano neolitsko naselje koje prikazuje više od 6.500 godina kontinuiranog života i tradicije soli u Tuzli.',
      },
      highlights: {
        en: ['Neolithic history', 'Traditional pile dwellings', 'Cultural heritage'],
        bs: ['Historija neolita', 'Tradicionalne sojenice', 'Kulturno naslijeđe'],
      },
    },
    {
      id: 'stop_05',
      order: 5,
      period: { en: 'Midday', bs: 'Podne' },
      estimated_time: '12:15 - 13:30',
      duration_minutes: 75,
      name: { en: 'Panonski Lovac', bs: 'Panonski Lovac' },
      category: { en: 'Lunch', bs: 'Ručak' },
      coordinates: { lat: 44.5402, lng: 18.6798 },
      location_note: { en: 'At the Pannonian Lakes complex', bs: 'U kompleksu Panonskih jezera' },
      activity: {
        en: 'Have a relaxing lunch by the lakes.',
        bs: 'Uživajte u opuštenom ručku pored jezera.',
      },
      highlights: {
        en: ['Lakeside dining', 'Local specialties'],
        bs: ['Ručak pored jezera', 'Lokalni specijaliteti'],
      },
    },
    {
      id: 'stop_06',
      order: 6,
      period: { en: 'Midday', bs: 'Podne' },
      estimated_time: '13:30 - 14:15',
      duration_minutes: 45,
      name: { en: 'Salt Waterfalls (Slani Slapovi)', bs: 'Slani slapovi' },
      category: { en: 'Nature & Relaxation', bs: 'Priroda i opuštanje' },
      coordinates: { lat: 44.5411, lng: 18.6809 },
      location_note: { en: 'At the Pannonian Lakes complex', bs: 'U kompleksu Panonskih jezera' },
      activity: {
        en: 'Enjoy the refreshing saltwater waterfalls after lunch.',
        bs: 'Uživajte u osvježavajućim slanim slapovima nakon ručka.',
      },
      highlights: {
        en: ['Saltwater cascade', 'Photo spot', 'Refreshing atmosphere'],
        bs: ['Slani vodopadi', 'Mjesto za fotografisanje', 'Osvježavajuća atmosfera'],
      },
    },
    {
      id: 'stop_07',
      order: 7,
      period: { en: 'Afternoon', bs: 'Poslijepodne' },
      estimated_time: '14:30 - 16:30',
      duration_minutes: 120,
      name: { en: 'Slana Banja Park', bs: 'Park Slana Banja' },
      category: { en: 'Park & Memorial', bs: 'Park i memorijal' },
      coordinates: { lat: 44.5425, lng: 18.682 },
      location_note: { en: 'Forested hill above the lakes and city center', bs: 'Šumovito brdo iznad jezera i centra grada' },
      activity: {
        en: 'Take a peaceful afternoon walk through the shaded pathways, memorials, and scenic viewpoints of Slana Banja Park.',
        bs: 'Krenite u mirnu poslijepodnevnu šetnju kroz hladovite staze, spomenike i vidikovce parka Slana Banja.',
      },
      highlights: {
        en: ['Walking trails', 'Memorial complex', 'Panoramic greenery'],
        bs: ['Šetačke staze', 'Memorijalni kompleks', 'Panoramsko zelenilo'],
      },
    },
    {
      id: 'stop_08',
      order: 8,
      period: { en: 'Evening', bs: 'Veče' },
      estimated_time: '17:00 - 18:15',
      duration_minutes: 75,
      name: { en: 'Stara Česma', bs: 'Stara Česma' },
      category: { en: 'Dinner', bs: 'Večera' },
      coordinates: { lat: 44.5378, lng: 18.6775 },
      location_note: { en: 'City center', bs: 'Centar grada' },
      activity: {
        en: 'Walk back down to the city center for a traditional dinner at Stara Česma.',
        bs: 'Spustite se nazad u centar grada na tradicionalnu večeru u restoranu Stara Česma.',
      },
      highlights: {
        en: ['Traditional Bosnian cuisine', 'Hearty dinner', 'Central location'],
        bs: ['Tradicionalna bosanska kuhinja', 'Bogata večera', 'Centralna lokacija'],
      },
    },
    {
      id: 'stop_09',
      order: 9,
      period: { en: 'Evening', bs: 'Veče' },
      estimated_time: '18:15 - 19:15',
      duration_minutes: 60,
      name: { en: 'Religious Monuments & City Park (Gradski Park)', bs: 'Vjerski spomenici i Gradski park' },
      category: { en: 'Sightseeing & Culture', bs: 'Razgledanje i kultura' },
      coordinates: { lat: 44.5389, lng: 18.6788 },
      location_note: { en: 'Historic core & Gradski Park', bs: 'Historijsko jezgro i Gradski park' },
      activity: {
        en: "Stroll through the center to admire Tuzla's historic religious monuments and take a relaxing walk through City Park.",
        bs: 'Prošetajte centrom grada kako biste razgledali historijske vjerske spomenike Tuzle i opustite se u Gradskom parku.',
      },
      highlights: {
        en: ['Multicultural religious heritage', 'Gradski Park', 'Evening ambiance'],
        bs: ['Multikulturalno vjersko naslijeđe', 'Gradski park', 'Večernji ambijent'],
      },
    },
    {
      id: 'stop_10',
      order: 10,
      period: { en: 'Evening', bs: 'Veče' },
      estimated_time: '19:15 - 20:00',
      duration_minutes: 45,
      name: { en: 'Bagi Pancake House', bs: 'Bagi Pancake House' },
      category: { en: 'Dessert', bs: 'Desert' },
      coordinates: { lat: 44.538, lng: 18.6745 },
      location_note: { en: 'City center', bs: 'Centar grada' },
      activity: {
        en: 'Stop by for a sweet dessert and pancakes.',
        bs: 'Svratite na slatki desert i palačinke.',
      },
      highlights: {
        en: ['Sweet & specialty pancakes', 'Dessert stop'],
        bs: ['Slatke i specijalne palačinke', 'Pauza za desert'],
      },
    },
    {
      id: 'stop_11',
      order: 11,
      period: { en: 'Evening', bs: 'Veče' },
      estimated_time: '20:00 - 20:45',
      duration_minutes: 45,
      name: { en: 'Salt Square (Soni Trg) & Salt Museum', bs: 'Soni trg i Muzej soli' },
      category: { en: 'History & Museum', bs: 'Historija i muzej' },
      coordinates: { lat: 44.5393, lng: 18.6749 },
      location_note: { en: 'Historic Salt Square', bs: 'Historijski Soni trg' },
      activity: {
        en: 'Visit Salt Square and discover the Museum of 5,000 Years of Salt Exploration (Muzej solane / Soni Trg heritage site).',
        bs: 'Posjetite Soni trg i otkrijte Muzej 5.000 godina istraživanja soli.',
      },
      highlights: {
        en: ['Salt Square', '5,000 years of salt history', "Tuzla's origins"],
        bs: ['Soni trg', '5.000 godina historije soli', 'Porijeklo Tuzle'],
      },
    },
    {
      id: 'stop_12',
      order: 12,
      period: { en: 'Night', bs: 'Noć' },
      estimated_time: '20:45 - 23:00',
      duration_minutes: 135,
      name: { en: 'Cafe Bar Sloboda', bs: 'Cafe Bar Sloboda' },
      category: { en: 'Nightlife & Live Music', bs: 'Noćni život i muzika uživo' },
      coordinates: { lat: 44.5394, lng: 18.6747 },
      location_note: { en: 'Right next to Salt Square (Soni Trg)', bs: 'Odmah pored Sonog trga' },
      activity: {
        en: 'Wind down for the rest of the evening with live music and refreshing drinks.',
        bs: 'Opustite se do kraja večeri uz muziku uživo i osvježavajuća pića.',
      },
      highlights: {
        en: ['Live music', 'Refreshing drinks', 'Local nightlife'],
        bs: ['Muzika uživo', 'Osvježavajuća pića', 'Lokalni noćni život'],
      },
    },
  ] as OneDayTourStop[],
};

