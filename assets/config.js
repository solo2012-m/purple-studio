/* Solo.Pov — konfiguracija / конфигурация
   Prazno polje = element se NE prikaže. Nikoli ne vpisujemo izmišljenih kontaktov. */

window.SOLO_CONFIG = {
  langs: {
    default: 'sl',
    available: ['sl', 'ru', 'en', 'de'],
    planned: ['hr']
  },
  contact: {
    telegram: 'https://t.me/solo_pov',
    email: 'info@solopov.si',
    facebook: 'https://www.facebook.com/people/SoloPov/61595780889754/',
    phone: '',
    /* WhatsApp: celotna povezava, npr. 'https://wa.me/386XXXXXXXX'. Prazno = ni prikazano. */
    whatsapp: ''
  },
  legal: {
    companyName: 'ZEPO, Mykhailo Solopov s.p.',
    address: 'Vodovodna ulica 16, 2312 Orehova vas, Slovenija',
    taxId: '16357728',
    privacyUrl: '/pages/zasebnost.html'
  },
  analytics: {
    ga4: 'G-1CY1DLCCV9',
    /* Google Ads tag (gtag.js). Naloži se po soglasju v assets/consent.js. */
    googleAds: 'AW-18616168440',
    /* Meta Pixel ID (Events Manager), nabor podatkov »Solopov.si pixel«. Prazen niz = pixel se ne nalaga. */
    metaPixel: '2502882293571816'
  },
  routes: {
    create:  'pages/izdelava-spletnih-strani.html',
    improve: 'pages/izboljsanje-spletnih-strani.html',
    ai:      'pages/ai-avtomatizacija.html',
    telefon: 'pages/ai-telefonski-asistent.html',
    ads:     'pages/reklama-in-promocija.html',
    analiza: 'pages/brezplacna-analiza.html'
  },
  /* Resnični projekti. Prazen seznam = prikaže se pošteno obvestilo "v pripravi".
     Primer vnosa:
     { title: {sl:'', ru:''}, sector: {sl:'', ru:''}, task: {sl:'', ru:''},
       img: 'assets/img/projects/ime.jpg', url: 'https://...' }
     Objavljamo samo projekte, za katere imamo dovoljenje. */
  projects: [
    {
      title: { sl: 'Zeleni pomočnik', ru: 'Zeleni pomočnik' },
      sector: { sl: 'Čiščenje in barvanje streh ter fasad', ru: 'Очистка и покраска крыш и фасадов' },
      task: {
        sl: 'Spletna stran storitev čiščenja in barvanja streh ter fasad. Strani storitev, obrazci za povpraševanje, večjezičnost, posodabljanje vsebine in razvoj s pomočjo AI.',
        ru: 'Сайт услуг по очистке и покраске крыш и фасадов. Страницы услуг, формы заявок, мультиязычность, обновление содержимого и развитие через AI.'
      },
      img: 'assets/img/works/zeleni-pomocnik-full.jpg',
      url: 'https://zelenipomocnik.si/',
      host: 'zelenipomocnik.si',
      tags: ['SL · DE · EN']
    },
    {
      title: { sl: 'Solopova Makeup', ru: 'Solopova Makeup' },
      sector: { sl: 'Vizažistka · Maribor', ru: 'Визажист · Марибор' },
      task: {
        sl: 'Spletna stran vizažistke. Predstavitev storitev, nastavitev trajanja storitev, spletne rezervacije in upravljanje vsebine.',
        ru: 'Сайт визажиста. Презентация услуг, настройка продолжительности процедур, онлайн-запись и управление содержимым.'
      },
      img: 'assets/img/works/solopova-makeup-full.jpg',
      url: 'https://solopovamakeup.si/index.html',
      host: 'solopovamakeup.si',
      tags: ['SL · EN · RU']
    },
    {
      title: { sl: 'Avtoservis (demo)', ru: 'Автосервис (демо)' },
      sector: { sl: 'Demo projekt · avtoservis', ru: 'Демо-проект · автосервис' },
      task: {
        sl: 'Koncept spletne strani avtoservisa: storitve, galerija del in štiristopenjska rezervacija. Demo prikaz brez resničnih rezervacij in brez zbiranja podatkov.',
        ru: 'Концепт сайта автосервиса: услуги, галерея работ и запись в четыре шага. Демо без реальных записей и без сбора данных.'
      },
      img: 'assets/img/works/avtoservis-demo-full.jpg',
      imgW: 800,
      imgH: 2000,
      url: 'demo/garaza7/index.html',
      host: 'demo · garaza7',
      tags: ['Demo', 'SL'],
      demo: true
    }
  ],
  submit: {
    enabled: false,
    endpoint: 'https://script.google.com/macros/s/AKfycbwHLxBkbmfv8vw9XelsQdwY2Lkzm9cOUlm-c7wTqhR7dO12eMoEZjU-xiGonSz64vsr/exec'
  },
  /* Prihodnja hitra diagnoza in obdelava zahtev za izboljšave. Trenutno izklopljeno. */
  express: {
    enabled: false,
    endpoint: 'https://script.google.com/macros/s/AKfycbwHLxBkbmfv8vw9XelsQdwY2Lkzm9cOUlm-c7wTqhR7dO12eMoEZjU-xiGonSz64vsr/exec'
  },
  improve: {
    enabled: false,
    endpoint: 'https://script.google.com/macros/s/AKfycbwHLxBkbmfv8vw9XelsQdwY2Lkzm9cOUlm-c7wTqhR7dO12eMoEZjU-xiGonSz64vsr/exec'
  },
  ai: {
    enabled: false,
    endpoint: 'https://script.google.com/macros/s/AKfycbwHLxBkbmfv8vw9XelsQdwY2Lkzm9cOUlm-c7wTqhR7dO12eMoEZjU-xiGonSz64vsr/exec'
  },
  /* Prihodnja CRM / zbirka potencialnih strank. Trenutno izklopljeno. */
  crm: {
    enabled: true,
    endpoint: 'https://script.google.com/macros/s/AKfycbwHLxBkbmfv8vw9XelsQdwY2Lkzm9cOUlm-c7wTqhR7dO12eMoEZjU-xiGonSz64vsr/exec'
  }
};

/* Združljivost: nekateri moduli berejo window.CONFIG. */
window.CONFIG = window.SOLO_CONFIG;
