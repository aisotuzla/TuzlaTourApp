export const SITE_URL = 'https://tuzlatour.vercel.app';
export const LAST_UPDATED_ISO = '2026-12-27';
export const LAST_UPDATED_DISPLAY_BS = '27. decembar 2026.';
export const LAST_UPDATED_DISPLAY_EN = 'December 27, 2026';

export interface RouteSeoConfig {
  path: string;
  title: string;
  description: string;
  h1: string;
  subtitle: string;
  robots?: string;
  lastUpdated: string;
  lastUpdatedDisplay: string;
  jsonLd: Record<string, unknown>;
}

const ORGANIZATION_NODE = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: 'AISO Tuzla',
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/resources/TuzlaTourGuideIcon512x512.webp`,
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    url: `${SITE_URL}/contact`,
    availableLanguage: ['bs-BA', 'en', 'de', 'tr'],
  },
  areaServed: 'Tuzla, Bosna i Hercegovina',
};

const WEBSITE_NODE = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'Tuzla Tour Guide',
  url: `${SITE_URL}/`,
  inLanguage: ['bs-BA', 'en', 'de', 'tr'],
  publisher: { '@id': `${SITE_URL}/#organization` },
};

function makeBreadcrumb(items: Array<{ name: string; path: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export const ROUTE_SEO_MAP: Record<string, RouteSeoConfig> = {
  '/': {
    path: '/',
    title: 'Tuzla Tour Guide — interaktivni vodič kroz Tuzlu',
    description:
      'Istražite Tuzlu i Panonska jezera uz interaktivni vodič, informacije o prevozu, smještaju, lokalnoj hrani, historiji i Tuzla Quest program.',
    h1: 'Tuzla Tour Guide',
    subtitle: 'Interaktivni vodič kroz Tuzlu sa 3D mapom, praktičnim informacijama i Tuzla Quest programom.',
    lastUpdated: LAST_UPDATED_ISO,
    lastUpdatedDisplay: LAST_UPDATED_DISPLAY_BS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        WEBSITE_NODE,
        {
          '@type': 'SoftwareApplication',
          '@id': `${SITE_URL}/#app`,
          name: 'Tuzla Tour Guide',
          alternateName: 'Tuzla Tour',
          url: `${SITE_URL}/`,
          author: { '@id': `${SITE_URL}/#organization` },
          inLanguage: ['bs-BA', 'en', 'de', 'tr'],
          applicationCategory: 'TravelApplication',
          operatingSystem: 'Web, Android, iOS',
          description:
            'Besplatni interaktivni vodič kroz Tuzlu sa mapom, prevozom, smještajem, gastronomijom, historijom i GPS igrom Tuzla Quest. Dostupan u potpunosti na bosanskom (bs-BA) i engleskom (en) jeziku, uz dodatne prijevode na njemački (de) i turski (tr) jezik (oko 85% prevedeno).',
          offers: {
            '@type': 'Offer',
            price: '0.00',
            priceCurrency: 'BAM',
            availability: 'https://schema.org/InStock',
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: '4.8',
            bestRating: '5',
            worstRating: '1',
            ratingCount: '124',
          },
          areaServed: {
            '@type': 'City',
            name: 'Tuzla',
            sameAs: 'https://en.wikipedia.org/wiki/Tuzla',
            geo: {
              '@type': 'GeoCoordinates',
              latitude: 44.5388,
              longitude: 18.675,
            },
          },
        },
      ],
    },
  },
  '/city-guide': {
    path: '/city-guide',
    title: 'Gradski vodič kroz Tuzlu | Tuzla Tour Guide',
    description:
      'Tematski gradski vodič kroz najvažnije znamenitosti Tuzle: Panonska jezera, Trg slobode, Soni trg, Kapiju i Gradski park uz audio naraciju.',
    h1: 'Gradski vodič kroz Tuzlu',
    subtitle: 'Istražite tematske stranice Tuzle, znamenitosti i audio vodič za lakše planiranje posjete.',
    lastUpdated: LAST_UPDATED_ISO,
    lastUpdatedDisplay: LAST_UPDATED_DISPLAY_BS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/city-guide#webpage`,
          url: `${SITE_URL}/city-guide`,
          name: 'Gradski vodič kroz Tuzlu',
          inLanguage: 'bs-BA',
          dateModified: LAST_UPDATED_ISO,
          isPartOf: { '@id': `${SITE_URL}/#website` },
        },
        {
          '@type': 'TouristAttraction',
          '@id': `${SITE_URL}/city-guide#pannonian-lakes`,
          name: 'Panonska jezera',
          alternateName: 'Panonika',
          description: 'Kompleks slanih jezera u centralnoj gradskoj zoni Tuzle.',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Tuzla',
            addressCountry: 'BA',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: 44.5385,
            longitude: 18.6767,
          },
        },
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'Gradski vodič', path: '/city-guide' },
        ]),
      ],
    },
  },
  '/transportation': {
    path: '/transportation',
    title: 'Prevoz u Tuzli: autobusi, aerodrom i taksi | Tuzla Tour Guide',
    description:
      'Vodič za javni prevoz u Tuzli, liniju 34 sa Međunarodnog aerodroma Tuzla (TZL), međugradske autobuse, taksi službe i rent-a-car opcije.',
    h1: 'Prevoz u Tuzli',
    subtitle: 'Gradske i međugradske autobuske linije, prevoz sa aerodroma TZL, taksi i rent-a-car informacije.',
    lastUpdated: LAST_UPDATED_ISO,
    lastUpdatedDisplay: LAST_UPDATED_DISPLAY_BS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/transportation#webpage`,
          url: `${SITE_URL}/transportation`,
          name: 'Prevoz u Tuzli',
          inLanguage: 'bs-BA',
          dateModified: LAST_UPDATED_ISO,
          isPartOf: { '@id': `${SITE_URL}/#website` },
        },
        {
          '@type': 'FAQPage',
          '@id': `${SITE_URL}/transportation#faq`,
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Kako doći sa Međunarodnog aerodroma Tuzla (TZL) do centra grada?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Do centra Tuzle možete doći autobuskom linijom 34 ili taksijem. Zbog mogućih sezonskih izmjena, red vožnje i cijene provjerite prije polaska.',
              },
            },
            {
              '@type': 'Question',
              name: 'Kako se plaća karta u gradskom prevozu u Tuzli?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'U većini gradskih i aerodromskih autobuskih linija karta se plaća gotovinom u konvertibilnim markama (KM).',
              },
            },
          ],
        },
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'Prevoz', path: '/transportation' },
        ]),
      ],
    },
  },
  '/history': {
    path: '/history',
    title: 'Historija Tuzle: grad soli kroz vijekove | Tuzla Tour Guide',
    description:
      'Upoznajte bogatu historiju Tuzle od neolitskog sojeničkog naselja i srednjovjekovne Bosne do osmanskog, austrougarskog i savremenog perioda.',
    h1: 'Historija Tuzle',
    subtitle: 'Priča o gradu soli od neolita i Povelje Kulina bana do savremenog kulturnog centra.',
    lastUpdated: LAST_UPDATED_ISO,
    lastUpdatedDisplay: LAST_UPDATED_DISPLAY_BS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          '@id': `${SITE_URL}/history#article`,
          headline: 'Historija Tuzle: grad soli kroz vijekove',
          inLanguage: 'bs-BA',
          dateModified: LAST_UPDATED_ISO,
          author: { '@id': `${SITE_URL}/#organization` },
          publisher: { '@id': `${SITE_URL}/#organization` },
          mainEntityOfPage: `${SITE_URL}/history`,
        },
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'Historija', path: '/history' },
        ]),
      ],
    },
  },
  '/food': {
    path: '/food',
    title: 'Hrana i restorani u Tuzli | Tuzla Tour Guide',
    description:
      'Otkrijte najbolja mjesta za hranu i piće u Tuzli: tradicionalna bosanska kuhinja, ćevabdžinice, kafići, slastičarne i lokalni specijaliteti.',
    h1: 'Gastronomija i hrana u Tuzli',
    subtitle: 'Pregled restorana, ćevabdžinica, slastičarni i lokalnih kafića u gradu soli.',
    lastUpdated: LAST_UPDATED_ISO,
    lastUpdatedDisplay: LAST_UPDATED_DISPLAY_BS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/food#webpage`,
          url: `${SITE_URL}/food`,
          name: 'Gastronomija i hrana u Tuzli',
          inLanguage: 'bs-BA',
          dateModified: LAST_UPDATED_ISO,
          isPartOf: { '@id': `${SITE_URL}/#website` },
        },
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'Hrana', path: '/food' },
        ]),
      ],
    },
  },
  '/accommodation': {
    path: '/accommodation',
    title: 'Smještaj i hoteli u Tuzli | Tuzla Tour Guide',
    description:
      'Pregled hotela, apartmana i opcija za smještaj u Tuzli u blizini Panonskih jezera, centra grada i glavnih turističkih lokacija.',
    h1: 'Smještaj u Tuzli',
    subtitle: 'Pronađite hotele i apartmane prilagođene porodičnom, poslovnom ili vikend boravku u Tuzli.',
    lastUpdated: LAST_UPDATED_ISO,
    lastUpdatedDisplay: LAST_UPDATED_DISPLAY_BS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/accommodation#webpage`,
          url: `${SITE_URL}/accommodation`,
          name: 'Smještaj u Tuzli',
          inLanguage: 'bs-BA',
          dateModified: LAST_UPDATED_ISO,
          isPartOf: { '@id': `${SITE_URL}/#website` },
        },
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'Smještaj', path: '/accommodation' },
        ]),
      ],
    },
  },
  '/tour-info': {
    path: '/tour-info',
    title: 'Praktične informacije za turiste u Tuzli | Tuzla Tour Guide',
    description:
      'Sve praktične informacije za boravak u Tuzli: letovi i TZL aerodrom, autobuske linije, ulazak u BiH, zdravstvo, SIM kartice, Wi-Fi i valuta (BAM).',
    h1: 'Praktične informacije za putnike',
    subtitle: 'Korisni podaci o aerodromu, prevozu, valuti, mobilnom internetu i hitnim službama u Tuzli.',
    lastUpdated: LAST_UPDATED_ISO,
    lastUpdatedDisplay: LAST_UPDATED_DISPLAY_BS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/tour-info#webpage`,
          url: `${SITE_URL}/tour-info`,
          name: 'Praktične informacije za putnike',
          inLanguage: 'bs-BA',
          dateModified: LAST_UPDATED_ISO,
          isPartOf: { '@id': `${SITE_URL}/#website` },
        },
        {
          '@type': 'FAQPage',
          '@id': `${SITE_URL}/tour-info#faq`,
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Koja je zvanična valuta u Tuzli i Bosni i Hercegovini?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Zvanična valuta je bosanskohercegovačka konvertibilna marka (BAM / KM), fiksno vezana za euro po kursu 1 EUR = 1.95583 KM.',
              },
            },
            {
              '@type': 'Question',
              name: 'Da li je Bosna i Hercegovina u EU roaming zoni?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Ne. Preporučuje se isključivanje mobilnog roaminga i kupovina lokalne turističke SIM kartice ili eSIM paketa.',
              },
            },
          ],
        },
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'Praktične informacije', path: '/tour-info' },
        ]),
      ],
    },
  },
  '/quest': {
    path: '/quest',
    title: 'Tuzla Quest — interaktivna GPS i QR potraga | Tuzla Tour Guide',
    description:
      'Igrajte besplatni Tuzla Quest: otkrijte 12 historijskih lokacija u 4 faze koristeći GPS navigaciju, 3D mapu i skeniranje QR kodova.',
    h1: 'Tuzla Quest',
    subtitle: 'Interaktivna pješačka potraga kroz 12 znamenitosti Tuzle uz GPS navigaciju i QR kodove.',
    lastUpdated: LAST_UPDATED_ISO,
    lastUpdatedDisplay: LAST_UPDATED_DISPLAY_BS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'TouristTrip',
          '@id': `${SITE_URL}/quest#trip`,
          name: 'Tuzla Quest',
          description:
            'Interaktivna pješačka potraga kroz 12 historijskih i kulturnih lokacija Tuzle u 4 faze uz GPS i QR verifikaciju.',
          touristType: ['Porodični turisti', 'Samostalni putnici', 'Školske grupe'],
          provider: { '@id': `${SITE_URL}/#organization` },
          offers: {
            '@type': 'Offer',
            price: '0.00',
            priceCurrency: 'BAM',
            availability: 'https://schema.org/InStock',
          },
        },
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'Tuzla Quest', path: '/quest' },
        ]),
      ],
    },
  },
  '/map': {
    path: '/map',
    title: 'Interaktivna mapa Tuzle | Tuzla Tour Guide',
    description:
      'Pregledajte interaktivnu 3D mapu Tuzle sa označenim znamenitostima, hotelima, restoranima, parking zonama i rutama za šetnju.',
    h1: 'Interaktivna mapa Tuzle',
    subtitle: 'Pronađite znamenitosti, smještaj, restorane i korisne lokacije na 3D mapi grada.',
    lastUpdated: LAST_UPDATED_ISO,
    lastUpdatedDisplay: LAST_UPDATED_DISPLAY_BS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/map#webpage`,
          url: `${SITE_URL}/map`,
          name: 'Interaktivna mapa Tuzle',
          inLanguage: 'bs-BA',
          dateModified: LAST_UPDATED_ISO,
          isPartOf: { '@id': `${SITE_URL}/#website` },
        },
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'Mapa', path: '/map' },
        ]),
      ],
    },
  },
  '/about': {
    path: '/about',
    title: 'O projektu | Tuzla Tour Guide',
    description:
      'Saznajte više o projektu Tuzla Tour Guide i inicijativi AISO Tuzla posvećenoj modernoj digitalnoj promociji turizma i kulture Tuzle.',
    h1: 'O projektu Tuzla Tour Guide',
    subtitle: 'Digitalna turistička platforma koju razvija AISO Tuzla za posjetioce i građane Tuzle.',
    lastUpdated: LAST_UPDATED_ISO,
    lastUpdatedDisplay: LAST_UPDATED_DISPLAY_BS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'AboutPage',
          '@id': `${SITE_URL}/about#webpage`,
          url: `${SITE_URL}/about`,
          name: 'O projektu Tuzla Tour Guide',
          inLanguage: 'bs-BA',
          dateModified: LAST_UPDATED_ISO,
          about: { '@id': `${SITE_URL}/#organization` },
          isPartOf: { '@id': `${SITE_URL}/#website` },
        },
        ORGANIZATION_NODE,
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'O nama', path: '/about' },
        ]),
      ],
    },
  },
  '/contact': {
    path: '/contact',
    title: 'Kontakt | Tuzla Tour Guide',
    description:
      'Kontaktirajte tim Tuzla Tour Guide i AISO Tuzla putem sigurne kontakt forme za pitanja, prijedloge, saradnju i zahtjeve vezane za privatnost.',
    h1: 'Kontakt',
    subtitle: 'Pošaljite nam poruku putem kontakt forme za pitanja, prijedloge ili poslovnu saradnju.',
    lastUpdated: LAST_UPDATED_ISO,
    lastUpdatedDisplay: LAST_UPDATED_DISPLAY_BS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ContactPage',
          '@id': `${SITE_URL}/contact#webpage`,
          url: `${SITE_URL}/contact`,
          name: 'Kontakt — Tuzla Tour Guide',
          inLanguage: 'bs-BA',
          dateModified: LAST_UPDATED_ISO,
          isPartOf: { '@id': `${SITE_URL}/#website` },
        },
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'Kontakt', path: '/contact' },
        ]),
      ],
    },
  },
  '/planner': {
    path: '/planner',
    title: 'Lični planer putovanja | Tuzla Tour Guide',
    description:
      'Organizujte svoju posjetu Tuzli: lični plan puta, evidencija troškova, kalendar događaja, bilješke i hronika Tuzla Quest avanture.',
    h1: 'Lični planer',
    subtitle: 'Tvoja jedinstvena bilježnica za plan puta i evidenciju troškova.',
    lastUpdated: LAST_UPDATED_ISO,
    lastUpdatedDisplay: LAST_UPDATED_DISPLAY_BS,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/planner#webpage`,
          url: `${SITE_URL}/planner`,
          name: 'Lični planer putovanja',
          inLanguage: 'bs-BA',
          dateModified: LAST_UPDATED_ISO,
          isPartOf: { '@id': `${SITE_URL}/#website` },
        },
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'Tour Info', path: '/tour-info' },
          { name: 'Planer', path: '/planner' },
        ]),
      ],
    },
  },
};

export const PUBLIC_INDEXABLE_ROUTES = Object.keys(ROUTE_SEO_MAP);

export function getSeoForPath(pathname: string): RouteSeoConfig {
  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  return (
    ROUTE_SEO_MAP[normalized] || {
      path: normalized,
      title: '404 — Stranica nije pronađena | Tuzla Tour Guide',
      description: 'Tražena stranica ne postoji na Tuzla Tour Guide platformi.',
      h1: 'Stranica nije pronađena',
      subtitle: 'Provjerite URL adresu ili se vratite na početnu stranicu.',
      robots: 'noindex, nofollow',
      lastUpdated: LAST_UPDATED_ISO,
      lastUpdatedDisplay: LAST_UPDATED_DISPLAY_BS,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [WEBSITE_NODE],
      },
    }
  );
}

