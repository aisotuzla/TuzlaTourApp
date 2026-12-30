import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE_URL = 'https://tuzlatour.vercel.app';
const LAST_UPDATED_ISO = '2026-12-27';
const LAST_UPDATED_BS = '27. decembar 2026.';

const ORGANIZATION_NODE = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: 'AISO Tuzla',
  url: `${SITE_URL}/`,
  sameAs: ['https://aiso-tuzla.lovable.app/'],
  email: ['aiso_tuzla@proton.me', 'aisotuzla@gmail.com'],
  logo: `${SITE_URL}/resources/TuzlaTourGuideIcon512x512.webp`,
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    url: `${SITE_URL}/contact`,
    email: 'aiso_tuzla@proton.me',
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

function makeBreadcrumb(items) {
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

const NAV_LINKS_HTML = `
  <nav aria-label="Glavna navigacija">
    <ul>
      <li><a href="/">Početna</a></li>
      <li><a href="/city-guide">Gradski vodič</a></li>
      <li><a href="/quest">Tuzla Quest</a></li>
      <li><a href="/map">Mapa</a></li>
      <li><a href="/transportation">Prevoz</a></li>
      <li><a href="/tour-info">Praktične informacije</a></li>
      <li><a href="/planner">Planer</a></li>
      <li><a href="/accommodation">Smještaj</a></li>
      <li><a href="/food">Hrana</a></li>
      <li><a href="/history">Historija</a></li>
      <li><a href="/about">O projektu</a></li>
      <li><a href="/contact">Kontakt</a></li>
    </ul>
  </nav>`;

const ROUTES = [
  {
    path: '/en',
    lang: 'en',
    ogLocale: 'en_US',
    ogLocaleAlternate: 'bs_BA',
    title: 'Tuzla Tour Guide — Interactive Travel Guide to Tuzla',
    description:
      'Explore City Of Tuzla with our All-In-One, PWA app in your hand. Discover the entire city through 3D maps and navigation, hunt hidden QR codes for real rewards. Our tour agent will guide you to discover every corner of Tuzla on 4 languages, on web or mobile platforms, even if you are offline',
    h1: 'Tuzla Tour Guide (English)',
    bodyHtml: `
      <p>Interactive PWA travel guide for Tuzla, Bosnia and Herzegovina, featuring a 3D map, practical travel info, curated tours, and the Tuzla Quest QRcode based game with rewards.</p>
      <section>
        <h2>Discover Tuzla &amp; the Pannonian Lakes</h2>
        <p>Tuzla is a historic city in Bosnia and Herzegovina famous for its salt heritage and the Panonika salt lakes complex in the city center.</p>
      </section>
      <section>
        <h2>Supported Languages</h2>
        <p>Tuzla Tour Guide is fully available in <strong>English (en)</strong> and <strong>Bosnian (bs-BA)</strong>, with additional support for <strong>German (de)</strong> and <strong>Turkish (tr)</strong>.</p>
      </section>
      <section>
        <h2>Main Guide Sections</h2>
        <p>Explore the <a href="/city-guide">city guide</a>, <a href="/transportation">transportation</a>, <a href="/accommodation">accommodation</a>, <a href="/food">local food</a>, <a href="/history">history of Tuzla</a>, and <a href="/quest">Tuzla Quest</a>.</p>
      </section>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        {
          ...WEBSITE_NODE,
          inLanguage: ['en', 'bs-BA', 'de', 'tr'],
        },
        {
          '@type': 'SoftwareApplication',
          '@id': `${SITE_URL}/en#app`,
          name: 'Tuzla Tour Guide',
          alternateName: 'Tuzla Tour',
          url: `${SITE_URL}/en`,
          author: { '@id': `${SITE_URL}/#organization` },
          inLanguage: ['en', 'bs-BA', 'de', 'tr'],
          applicationCategory: 'TravelApplication',
          operatingSystem: 'Web, Android, iOS',
          description:
            'Free interactive web and PWA guide to Tuzla with 3D map, transportation, accommodation, gastronomy, history, and the Tuzla Quest GPS game. Available in English (en) and Bosnian (bs-BA).',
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
        },
        makeBreadcrumb([{ name: 'Home (English)', path: '/en' }]),
      ],
    },
  },
  {
    path: '/',
    title: 'Tuzla Tour Guide — interaktivni vodič kroz Tuzlu',
    description:
      'Istražite Tuzlu i Panonska jezera uz interaktivni web i PWA vodič, informacije o prevozu, smještaju, lokalnoj hrani, historiji i Tuzla Quest program.',
    h1: 'Tuzla Tour Guide',
    bodyHtml: `
      <p>Interaktivni web i PWA vodič kroz Tuzlu sa 3D mapom, praktičnim informacijama, preporučenim turama i besplatnim Tuzla Quest programom.</p>
      <section>
        <h2>Otkrijte Tuzlu i Panonska jezera</h2>
        <p>Tuzla je grad u Bosni i Hercegovini poznat po bogatom naslijeđu soli i kompleksu slanih jezera Panonika u centralnoj gradskoj zoni.</p>
      </section>
      <section>
        <h2>Jezici aplikacije / Supported Languages</h2>
        <p>Tuzla Tour Guide je dostupan u potpunosti na <strong>bosanskom (bs-BA)</strong> i <strong>engleskom (en)</strong> jeziku, a nudi i dodatnu jezičku podršku na <strong>njemačkom (de)</strong> i <strong>turskom (tr)</strong> jeziku (približno 85% prevedeno).</p>
      </section>
      <section>
        <h2>Glavne sekcije vodiča</h2>
        <p>Istražite <a href="/city-guide">gradski vodič</a>, <a href="/transportation">prevoz</a>, <a href="/accommodation">smještaj</a>, <a href="/food">lokalnu gastronomiju</a>, <a href="/history">historiju Tuzle</a> i <a href="/quest">Tuzla Quest</a>.</p>
      </section>`,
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
            'Besplatni interaktivni web i PWA vodič kroz Tuzlu sa mapom, prevozom, smještajem, gastronomijom, historijom i GPS igrom Tuzla Quest. Dostupan u potpunosti na bosanskom (bs-BA) i engleskom (en) jeziku, uz dodatne prijevode na njemački (de) i turski (tr) jezik (oko 85% prevedeno).',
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
  {
    path: '/city-guide',
    title: 'Gradski vodič kroz Tuzlu | Tuzla Tour Guide',
    description:
      'Tematski gradski vodič kroz najvažnije znamenitosti Tuzle: Panonska jezera, Trg slobode, Soni trg, Kapiju i Gradski park uz audio naraciju.',
    h1: 'Gradski vodič kroz Tuzlu',
    bodyHtml: `
      <p>Pregled najvažnijih gradskih znamenitosti, tematskih stranica i audio vodiča za samostalno istraživanje Tuzle.</p>
      <section>
        <h2>Ključne lokacije u centru Tuzle</h2>
        <ul>
          <li><strong>Panonska jezera (Panonika):</strong> kompleks slanih jezera u centru grada (44.5385° S, 18.6767° I).</li>
          <li><strong>Trg slobode:</strong> centralni gradski trg i mjesto glavnih manifestacija.</li>
          <li><strong>Soni trg:</strong> historijski lokalitet posvećen vjekovnoj proizvodnji soli.</li>
          <li><strong>Gradski park i spomenik kralju Tvrtku I:</strong> zelena oaza sa replikom Povelje Kulina bana.</li>
          <li><strong>Kapija:</strong> memorijalni spomenik u historijskom jezgru Tuzle.</li>
        </ul>
      </section>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/city-guide#webpage`,
          url: `${SITE_URL}/city-guide`,
          name: 'Gradski vodič kroz Tuzlu',
          description:
            'Tematski gradski vodič kroz najvažnije znamenitosti Tuzle: Panonska jezera, Trg slobode, Soni trg, Kapiju i Gradski park uz audio naraciju.',
          inLanguage: 'bs-BA',
          dateModified: LAST_UPDATED_ISO,
          isPartOf: { '@id': `${SITE_URL}/#website` },
        },
        {
          '@type': 'TouristAttraction',
          '@id': `${SITE_URL}/city-guide#pannonian-lakes`,
          url: `${SITE_URL}/city-guide`,
          name: 'Panonska jezera',
          alternateName: 'Panonika',
          description: 'Kompleks slanih jezera u centralnoj gradskoj zoni Tuzle.',
          isPartOf: { '@id': `${SITE_URL}/#website` },
          address: { '@type': 'PostalAddress', addressLocality: 'Tuzla', addressCountry: 'BA' },
          geo: { '@type': 'GeoCoordinates', latitude: 44.5385, longitude: 18.6767 },
        },
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'Gradski vodič', path: '/city-guide' },
        ]),
      ],
    },
  },
  {
    path: '/transportation',
    title: 'Prevoz u Tuzli: autobusi, aerodrom i taksi | Tuzla Tour Guide',
    description:
      'Vodič za javni prevoz u Tuzli, liniju 34 sa Međunarodnog aerodroma Tuzla (TZL), međugradske autobuse, taksi službe i rent-a-car opcije.',
    h1: 'Prevoz u Tuzli',
    bodyHtml: `
      <p>Praktičan vodič kroz gradski i međugradski prevoz, linije sa aerodroma TZL, taksi službe i iznajmljivanje vozila u Tuzli.</p>
      <section>
        <h2>Međunarodni aerodrom Tuzla (TZL) i gradske linije</h2>
        <p>Aerodrom Tuzla nalazi se u Dubravama, približno 15 km od centra grada. Gradski prevoz uključuje liniju 34, dok međugradske linije povezuju Tuzlu sa većim gradovima u BiH i regionu.</p>
      </section>
      <section>
        <h2>Često postavljana pitanja o prevozu</h2>
        <h3>Kako doći sa Međunarodnog aerodroma Tuzla (TZL) do centra grada?</h3>
        <p>Do centra Tuzle možete doći autobuskom linijom 34 ili taksijem. Zbog mogućih sezonskih izmjena, red vožnje i cijene provjerite prije polaska.</p>
        <h3>Kako se plaća karta u gradskom prevozu u Tuzli?</h3>
        <p>U većini gradskih i aerodromskih autobuskih linija karta se plaća gotovinom u konvertibilnim markama (KM).</p>
      </section>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/transportation#webpage`,
          url: `${SITE_URL}/transportation`,
          name: 'Prevoz u Tuzli',
          description:
            'Vodič za javni prevoz u Tuzli, liniju 34 sa Međunarodnog aerodroma Tuzla (TZL), međugradske autobuse, taksi službe i rent-a-car opcije.',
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
  {
    path: '/history',
    title: 'Historija Tuzle: grad soli kroz vijekove | Tuzla Tour Guide',
    description:
      'Upoznajte bogatu historiju Tuzle od neolitskog sojeničkog naselja i srednjovjekovne Bosne do osmanskog, austrougarskog i savremenog perioda.',
    h1: 'Historija Tuzle',
    bodyHtml: `
      <p>Tuzla je jedan od najstarijih kontinuirano naseljenih gradova u Evropi, oblikovan višehiljadugodišnjom tradicijom eksploatacije soli.</p>
      <section>
        <h2>Od neolita do savremenog grada</h2>
        <p>Kroz historiju se grad razvijao od neolitskog sojeničkog naselja, srednjovjekovne oblasti Soli i osmanske kasabe do austrougarskog industrijskog centra i savremenog univerzitetskog i kulturnog središta.</p>
      </section>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          '@id': `${SITE_URL}/history#article`,
          url: `${SITE_URL}/history`,
          headline: 'Historija Tuzle: grad soli kroz vijekove',
          description:
            'Upoznajte bogatu historiju Tuzle od neolitskog sojeničkog naselja i srednjovjekovne Bosne do osmanskog, austrougarskog i savremenog perioda.',
          inLanguage: 'bs-BA',
          dateModified: LAST_UPDATED_ISO,
          author: { '@id': `${SITE_URL}/#organization` },
          publisher: { '@id': `${SITE_URL}/#organization` },
          mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/history` },
        },
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'Historija', path: '/history' },
        ]),
      ],
    },
  },
  {
    path: '/food',
    title: 'Hrana i restorani u Tuzli | Tuzla Tour Guide',
    description:
      'Otkrijte najbolja mjesta za hranu i piće u Tuzli: tradicionalna bosanska kuhinja, ćevabdžinice, kafići, slastičarne i lokalni specijaliteti.',
    h1: 'Gastronomija i hrana u Tuzli',
    bodyHtml: `
      <p>Pregled restorana, ćevabdžinica, pekara, slastičarni i lokalnih kafića u centru Tuzle i okolnim naseljima.</p>
      <section>
        <h2>Lokalni okusi grada soli</h2>
        <p>Posjetioci mogu probati tradicionalne bosanske specijalitete, ćevape, pite, domaću kafu i savremenu internacionalnu kuhinju.</p>
      </section>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/food#webpage`,
          url: `${SITE_URL}/food`,
          name: 'Gastronomija i hrana u Tuzli',
          description:
            'Otkrijte najbolja mjesta za hranu i piće u Tuzli: tradicionalna bosanska kuhinja, ćevabdžinice, kafići, slastičarne i lokalni specijaliteti.',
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
  {
    path: '/accommodation',
    title: 'Smještaj i hoteli u Tuzli | Tuzla Tour Guide',
    description:
      'Pregled hotela, apartmana i opcija za smještaj u Tuzli u blizini Panonskih jezera, centra grada i glavnih turističkih lokacija.',
    h1: 'Smještaj u Tuzli',
    bodyHtml: `
      <p>Odaberite hotele, butik smještaj i apartmane u Tuzli prilagođene porodičnom, poslovnom ili vikend boravku.</p>
      <section>
        <h2>Smještaj blizu centra i Panonskih jezera</h2>
        <p>U aplikaciji možete pregledati najpoznatije hotele i apartmane sa osnovnim informacijama o lokaciji i sadržajima.</p>
      </section>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/accommodation#webpage`,
          url: `${SITE_URL}/accommodation`,
          name: 'Smještaj u Tuzli',
          description:
            'Pregled hotela, apartmana i opcija za smještaj u Tuzli u blizini Panonskih jezera, centra grada i glavnih turističkih lokacija.',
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
  {
    path: '/tour-info',
    title: 'Praktične informacije za turiste u Tuzli | Tuzla Tour Guide',
    description:
      'Sve praktične informacije za boravak u Tuzli: letovi i TZL aerodrom, autobuske linije, ulazak u BiH, zdravstvo, SIM kartice, Wi-Fi i valuta (BAM).',
    h1: 'Praktične informacije za putnike',
    bodyHtml: `
      <p>Sve važne informacije o dolasku, valuti, mobilnom internetu, hitnim brojevima i svakodnevnoj logistici tokom posjete Tuzli.</p>
      <section>
        <h2>Često postavljana pitanja</h2>
        <h3>Koja je zvanična valuta u Tuzli i Bosni i Hercegovini?</h3>
        <p>Zvanična valuta je bosanskohercegovačka konvertibilna marka (BAM / KM), fiksno vezana za euro po kursu 1 EUR = 1.95583 KM.</p>
        <h3>Da li je Bosna i Hercegovina u EU roaming zoni?</h3>
        <p>Ne. Preporučuje se isključivanje mobilnog roaminga i kupovina lokalne turističke SIM kartice ili eSIM paketa.</p>
      </section>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/tour-info#webpage`,
          url: `${SITE_URL}/tour-info`,
          name: 'Praktične informacije za putnike',
          description:
            'Sve praktične informacije za boravak u Tuzli: letovi i TZL aerodrom, autobuske linije, ulazak u BiH, zdravstvo, SIM kartice, Wi-Fi i valuta (BAM).',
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
  {
    path: '/quest',
    title: 'Tuzla Quest — interaktivna GPS i QR potraga | Tuzla Tour Guide',
    description:
      'Igrajte besplatni Tuzla Quest: otkrijte 12 historijskih lokacija u 4 faze koristeći GPS navigaciju, 3D mapu i skeniranje QR kodova.',
    h1: 'Tuzla Quest',
    bodyHtml: `
      <p>Besplatna interaktivna pješačka potraga kroz 12 historijskih i kulturnih lokacija Tuzle raspoređenih u 4 faze.</p>
      <section>
        <h2>Faze igre</h2>
        <ol>
          <li>Stara čaršija (4 lokacije)</li>
          <li>Bosansko kraljevstvo (3 lokacije)</li>
          <li>Panonski mornar (4 lokacije)</li>
          <li>Veliko finale — Pobjednik Grada soli (1 lokacija)</li>
        </ol>
      </section>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'TouristTrip',
          '@id': `${SITE_URL}/quest#trip`,
          url: `${SITE_URL}/quest`,
          name: 'Tuzla Quest',
          inLanguage: 'bs-BA',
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
  {
    path: '/map',
    title: 'Interaktivna mapa Tuzle | Tuzla Tour Guide',
    description:
      'Pregledajte interaktivnu 3D mapu Tuzle sa označenim znamenitostima, hotelima, restoranima, parking zonama i rutama za šetnju.',
    h1: 'Interaktivna mapa Tuzle',
    bodyHtml: `
      <p>3D mapa Tuzle sa GPS navigacijom, označenim znamenitostima, restoranima, hotelima i rutama za šetnju.</p>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/map#webpage`,
          url: `${SITE_URL}/map`,
          name: 'Interaktivna mapa Tuzle',
          description:
            'Pregledajte interaktivnu 3D mapu Tuzle sa označenim znamenitostima, hotelima, restoranima, parking zonama i rutama za šetnju.',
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
  {
    path: '/about',
    title: 'O projektu | Tuzla Tour Guide',
    description:
      'Saznajte više o projektu Tuzla Tour Guide i timu AISO Tuzla posvećenom AI optimizaciji, digitalnom turizmu i kulturi Tuzle.',
    h1: 'O projektu Tuzla Tour Guide',
    bodyHtml: `
      <p>Tuzla Tour Guide je interaktivni AI web i PWA vodič koji razvija AISO Tuzla za turiste, lokalno stanovništvo i istraživače.</p>
      <section>
        <h2>Autor i kontakti: AISO Tuzla</h2>
        <p>Više o uslugama i projektima dostupno je na <a href="https://aiso-tuzla.lovable.app/">aiso-tuzla.lovable.app</a>. Kontakt adrese: aiso_tuzla@proton.me i aisotuzla@gmail.com.</p>
      </section>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'AboutPage',
          '@id': `${SITE_URL}/about#webpage`,
          url: `${SITE_URL}/about`,
          name: 'O projektu Tuzla Tour Guide',
          description:
            'Saznajte više o projektu Tuzla Tour Guide i timu AISO Tuzla posvećenom AI optimizaciji, digitalnom turizmu i kulturi Tuzle.',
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
  {
    path: '/contact',
    title: 'Kontakt | Tuzla Tour Guide',
    description:
      'Kontaktirajte tim Tuzla Tour Guide i AISO Tuzla putem kontakt forme ili zvaničnih adresa (aiso_tuzla@proton.me, aisotuzla@gmail.com).',
    h1: 'Kontakt',
    bodyHtml: `
      <p>Pošaljite poruku timu Tuzla Tour Guide i AISO Tuzla putem kontakt forme ili direktno na aiso_tuzla@proton.me i aisotuzla@gmail.com.</p>
      <section>
        <h2>Saradnja i privatnost</h2>
        <p>Otvoreni smo za upite posjetilaca, partnerstva i zahtjeve vezane za GDPR i zaštitu podataka.</p>
      </section>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ContactPage',
          '@id': `${SITE_URL}/contact#webpage`,
          url: `${SITE_URL}/contact`,
          name: 'Kontakt — Tuzla Tour Guide',
          description:
            'Kontaktirajte tim Tuzla Tour Guide i AISO Tuzla putem kontakt forme ili zvaničnih adresa (aiso_tuzla@proton.me, aisotuzla@gmail.com).',
          inLanguage: 'bs-BA',
          dateModified: LAST_UPDATED_ISO,
          isPartOf: { '@id': `${SITE_URL}/#website` },
        },
        ORGANIZATION_NODE,
        makeBreadcrumb([
          { name: 'Početna', path: '/' },
          { name: 'Kontakt', path: '/contact' },
        ]),
      ],
    },
  },
  {
    path: '/planner',
    title: 'Lični planer putovanja | Tuzla Tour Guide',
    description:
      'Organizujte svoju posjetu Tuzli: lični plan puta, evidencija troškova, kalendar događaja, bilješke i hronika Tuzla Quest avanture.',
    h1: 'Lični planer',
    bodyHtml: `
      <p>Organizujte svoj boravak u Tuzli uz lični plan puta, evidenciju troškova, kalendar događaja i bilješke sa obilaska.</p>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/planner#webpage`,
          url: `${SITE_URL}/planner`,
          name: 'Lični planer putovanja',
          description:
            'Organizujte svoju posjetu Tuzli: lični plan puta, evidencija troškova, kalendar događaja, bilješke i hronika Tuzla Quest avanture.',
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
];

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function buildHtml(template, route, robots = 'index, follow') {
  const canonicalUrl = `${SITE_URL}${route.path}`;
  const lang = route.lang || 'bs-BA';
  const ogLocale = route.ogLocale || (lang === 'en' ? 'en_US' : 'bs_BA');
  const ogLocaleAlt = route.ogLocaleAlternate || (lang === 'en' ? 'bs_BA' : 'en_US');
  const bsUrl = lang === 'en' ? `${SITE_URL}/` : canonicalUrl;
  const enUrl = `${SITE_URL}/en`;
  let html = template;

  html = html.replace(/<html\s+lang=["'][^"']*["']/i, `<html lang="${escapeHtml(lang)}"`);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[^>]*>/i,
    `<meta name="description" content="${escapeHtml(route.description)}">`
  );

  if (/<meta\s+name="robots"[^>]*>/i.test(html)) {
    html = html.replace(
      /<meta\s+name="robots"[^>]*>/i,
      `<meta name="robots" content="${escapeHtml(robots)}">`
    );
  } else {
    html = html.replace('</head>', `  <meta name="robots" content="${escapeHtml(robots)}">\n</head>`);
  }

  html = html.replace(
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}">`
  );
  html = html.replace(/<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>\s*/gi, '');
  html = html.replace(
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}">\n  <link rel="alternate" hreflang="bs-BA" href="${escapeHtml(bsUrl)}">\n  <link rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}">\n  <link rel="alternate" hreflang="x-default" href="${escapeHtml(bsUrl)}">`
  );
  html = html.replace(
    /<meta\s+property="og:locale"[^>]*>/i,
    `<meta property="og:locale" content="${escapeHtml(ogLocale)}">`
  );
  html = html.replace(
    /<meta\s+property="og:locale:alternate"[^>]*>/i,
    `<meta property="og:locale:alternate" content="${escapeHtml(ogLocaleAlt)}">`
  );
  html = html.replace(
    /<meta\s+property="og:url"[^>]*>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}">`
  );
  html = html.replace(
    /<meta\s+property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${escapeHtml(route.title)}">`
  );
  html = html.replace(
    /<meta\s+property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${escapeHtml(route.description)}">`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}">`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}">`
  );

  html = html.replace(/<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, '');
  const jsonLdScript = `<script id="page-jsonld" type="application/ld+json">${JSON.stringify(route.jsonLd)}</script>`;
  html = html.replace('</head>', `  ${jsonLdScript}\n</head>`);

  const prerenderBody = `<div id="root"><article style="max-width:900px;margin:0 auto;padding:32px 20px;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#0f172a;"><header><h1>${escapeHtml(route.h1)}</h1><p><time datetime="${LAST_UPDATED_ISO}">Posljednja izmjena: ${LAST_UPDATED_BS}</time></p></header><main>${route.bodyHtml}</main><footer>${NAV_LINKS_HTML}</footer></article></div>`;
  html = html.replace('<div id="root"></div>', prerenderBody);

  return html;
}

const templatePath = path.join(DIST, 'index.html');
if (!fs.existsSync(templatePath)) {
  console.error('[prerender-seo] Missing dist/index.html. Run vite build first.');
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');

for (const route of ROUTES) {
  const html = buildHtml(template, route, 'index, follow');
  if (route.path === '/') {
    fs.writeFileSync(path.join(DIST, 'index.html'), html, 'utf8');
  } else {
    const outDir = path.join(DIST, route.path.slice(1));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }
}

const notFoundRoute = {
  path: '/404',
  title: '404 — Stranica nije pronađena | Tuzla Tour Guide',
  description: 'Tražena stranica ne postoji na Tuzla Tour Guide platformi.',
  h1: '404 — Stranica nije pronađena',
  bodyHtml: '<p>Tražena adresa ne postoji ili je premještena. Vratite se na <a href="/">početnu stranicu</a> ili pogledajte dostupne sekcije ispod.</p>',
  jsonLd: {
    '@context': 'https://schema.org',
    '@graph': [WEBSITE_NODE],
  },
};
fs.writeFileSync(path.join(DIST, '404.html'), buildHtml(template, notFoundRoute, 'noindex, nofollow'), 'utf8');

console.log(`[prerender-seo] Generated ${ROUTES.length} pre-rendered routes + dist/404.html`);