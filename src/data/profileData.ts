export interface ReviewItem {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  text: string;
  category: 'piano' | 'vocal' | 'both';
  source: 'profi' | 'telegram' | 'yandex' | 'google';
  sourceUrl?: string;
  sourceLabel: string;
}

export interface DirectionItem {
  id: 'piano' | 'vocal' | 'combo' | 'consultation';
  title: string;
  subtitle: string;
  description: string;
  audience: string;
  outcomes: string[];
  duration: string;
  priceFrom: number;
  priceLabel: string;
  highlight?: boolean;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  caption: string;
  alt: string;
}

export const PROFILE_INFO = {
  name: 'Маргарита Музыченко',
  stageName: 'Margarita Muzychenko',
  tagline: 'Исполнительница · Педагог по фортепиано · Вокальный коуч',
  studioName: 'Студия музыки «i Play Piano»',
  studioAddress: 'Москва, Краснопресненская наб., 2/1',
  metroStations: ['Краснопресненская', 'Баррикадная', 'Деловой Центр / Москва-Сити', 'Выставочная'],
  experienceYears: '12+',
  studentsCount: '500+',
  reviewsCount: '142',
  rating: '5.0',
  canonicalUrl: 'https://syncmusic.ru/musichenko/',

  contacts: {
    telegramPersonal: 'https://t.me/margaritamusichenko',
    telegramUsername: '@margaritamusichenko',
    telegramReviews: 'https://t.me/musichenko_otzyvy',
    website: 'http://iplaypiano.ru',
    websiteNote: 'Официальный сайт (в РФ не открывается с октября без VPN — актуальная запись здесь)',
    profiPiano: 'https://profi.ru/profile/MuzychenkoMM',
    profiVocal: 'https://profi.ru/profile/DirektorenkoYV',
    youtube: 'https://youtube.com/@iplaypianoru?si=yv7igtXItXc2TVxO',
    instagram: 'https://instagram.com/iplaypianoru',
    instagramHandle: '@iplaypianoru',
    tiktok: 'https://www.tiktok.com/@margarita.musichenko',
    tiktokHandle: '@margarita.musichenko',
    vk: 'https://vk.ru/iplaypiano',
    facebook: 'https://www.facebook.com/share/1AFQLDeHhp/?mibextid=wwXIfr',
    yandexMaps: 'https://yandex.ru/maps/org/studiya_muzyki_i_play_piano/1314095166?si=Dom.ina.nta',
    googleMaps: 'https://g.page/r/CWxFjo3mWFCIEBk/review',
  },

  images: {
    avatar: '/src/assets/images/avatar_margarita_muzychenko_1795788241263.jpg',
    heroBg: '/src/assets/images/bg_piano_studio_hero_1795788242373.jpg',
    studioInterior: '/src/assets/images/studio_interior_piano_1795788241866.jpg',
    pianoKeys: '/src/assets/images/piano_keys_editorial_1795994314266.jpg',
    vocalSession: '/src/assets/images/vocal_studio_session_1795994314758.jpg',
  },
};

export const STUDIO_GALLERY: GalleryPhoto[] = [
  {
    id: 'photo-hero',
    src: PROFILE_INFO.images.heroBg,
    caption: 'Концертный зал студии на Краснопресненской наб., 2/1',
    alt: 'Панорамная музыкальная студия i Play Piano с концертным роялем на закате',
  },
  {
    id: 'photo-margarita',
    src: PROFILE_INFO.images.avatar,
    caption: 'Маргарита Музыченко за роялем в студии',
    alt: 'Портрет Маргариты Музыченко за роялем Steinway',
  },
  {
    id: 'photo-keys',
    src: PROFILE_INFO.images.pianoKeys,
    caption: 'Постановка рук и работа над звукоизвлечением',
    alt: 'Крупный план рук пианиста на клавишах концертного рояля',
  },
  {
    id: 'photo-vocal',
    src: PROFILE_INFO.images.vocalSession,
    caption: 'Вокальная зона со студийным микрофоном и роялем',
    alt: 'Солнечная студия с конденсаторным микрофоном и роялем для уроков вокала',
  },
  {
    id: 'photo-lounge',
    src: PROFILE_INFO.images.studioInterior,
    caption: 'Атмосфера уюта и вдохновения без спешки',
    alt: 'Интерьер музыкальной студии с креслами и теплой акустикой',
  },
];

export const RATING_CATEGORIES = [
  { label: 'Методика и ясность', score: '5.0', width: '100%' },
  { label: 'Атмосфера студии', score: '5.0', width: '100%' },
  { label: 'Инструмент и акустика', score: '5.0', width: '100%' },
  { label: 'Прогресс учеников', score: '5.0', width: '100%' },
  { label: 'Онлайн-формат', score: '4.9', width: '98%' },
];

export const DIRECTIONS_LIST: DirectionItem[] = [
  {
    id: 'piano',
    title: 'Уроки фортепиано',
    subtitle: 'Классика, джаз, неоклассика, поп & импровизация',
    description:
      'Индивидуальная методика без скучной зубрежки. С первого занятия ставим свободную руку, играем живую музыку и учимся слышать гармонию.',
    audience: 'Взрослые с нуля или с опытом и дети от 6 лет',
    outcomes: [
      'Постановка свободных рук без мышечных зажимов',
      'Разбор любимых композиций уже через 3–4 недели',
      'Чтение нот с листа и гармонический слух',
      'Педализация, динамика и сценическая подача',
    ],
    duration: '60 минут',
    priceFrom: 4500,
    priceLabel: '4 500 ₽',
    highlight: true,
  },
  {
    id: 'vocal',
    title: 'Постановка голоса & вокал',
    subtitle: 'Эстрадный, джазовый вокал и свободный тембр',
    description:
      'Работа с диафрагмальным дыханием, резонаторами, дикцией и уверенным звучанием. Раскрываем естественный, глубокий голос.',
    audience: 'Начинающие, выступающие вокалисты и спикеры',
    outcomes: [
      'Правильное певческое дыхание и опора звука',
      'Снятие челюстных и гортанных зажимов',
      'Расширение диапазона без напряжения',
      'Работа с конденсаторным микрофоном',
    ],
    duration: '60 минут',
    priceFrom: 5000,
    priceLabel: '5 000 ₽',
  },
  {
    id: 'combo',
    title: 'Комплекс: Вокал + Рояль',
    subtitle: 'Искусство самоаккомпанемента',
    description:
      'Авторская программа: учимся одновременно свободно петь и аккомпанировать себе на акустическом рояле или цифровом пианино.',
    audience: 'Для тех, кто хочет исполнять песни под собственный аккомпанемент',
    outcomes: [
      'Координация голоса и обеих рук за инструментом',
      'Подбор аккордов и фактуры к любимым песням',
      'Подготовка концертного или камерного номера',
      'Запись живого студийного выступления',
    ],
    duration: '75 минут',
    priceFrom: 5500,
    priceLabel: '5 500 ₽',
    highlight: true,
  },
  {
    id: 'consultation',
    title: 'Пробное занятие & Концерты',
    subtitle: 'Диагностика слуха/голоса или живая музыка на событие',
    description:
      'Первая встреча-знакомство в студии или онлайн: проверим слух, чувство ритма, разберем первый фрагмент и составим ваш личный план.',
    audience: 'Новые ученики и организаторы частных мероприятий',
    outcomes: [
      'Мягкое погружение без стресса и экзаменов',
      'Индивидуальная дорожная карта на 3 месяца',
      'Сыграете или споете первую мелодию сразу на уроке',
    ],
    duration: '50 минут',
    priceFrom: 3500,
    priceLabel: '3 500 ₽',
  },
];

export const REVIEWS_LIST: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Анна Воронцова',
    role: 'Фортепиано с нуля · 8 месяцев',
    rating: 5,
    date: 'Октябрь 2024',
    text: 'Пришла к Маргарите в 32 года без единой ноты за плечами. За полгода выучила любимый вальс Шопена и тему из «Интерстеллара»! В студии на Краснопресненской время летит незаметно — Маргарита объясняет сложнейшие вещи ясными образами.',
    category: 'piano',
    source: 'profi',
    sourceUrl: 'https://profi.ru/profile/MuzychenkoMM',
    sourceLabel: 'Профи.ру (Фортепиано)',
  },
  {
    id: 'rev-2',
    author: 'Михаил Смирнов',
    role: 'Вокал и самоаккомпанемент',
    rating: 5,
    date: 'Сентябрь 2024',
    text: 'Готовил песню для невесты под собственный аккомпанемент. Маргарита убрала зажим в горле, поставила дыхание и научила синхронизировать руки с голосом. Гости аплодировали стоя. Рекомендую от всей души!',
    category: 'both',
    source: 'profi',
    sourceUrl: 'https://profi.ru/profile/DirektorenkoYV',
    sourceLabel: 'Профи.ру (Вокал)',
  },
  {
    id: 'rev-3',
    author: 'Елена К.',
    role: 'Ученица студии i Play Piano',
    rating: 5,
    date: 'Ноябрь 2024',
    text: 'Невероятно красивая студия прямо на набережной с видом на реку и Сити! Настоящий концертный рояль, идеальная акустика, тепло и уютно. Маргарита — очень тактичный и вдохновляющий педагог.',
    category: 'piano',
    source: 'yandex',
    sourceUrl: 'https://yandex.ru/maps/org/studiya_muzyki_i_play_piano/1314095166?si=Dom.ina.nta',
    sourceLabel: 'Яндекс.Карты',
  },
  {
    id: 'rev-4',
    author: 'Артем Д.',
    role: 'Онлайн-занятия (Берлин)',
    rating: 5,
    date: 'Август 2024',
    text: 'Занимаюсь с Маргаритой онлайн из Германии. Думал, что дистанционное фортепиано невозможно, но у нее отличный сетап с камерами на руки и чистым звуком. За 4 месяца продвинулся сильнее, чем за 2 года самостоятельных попыток.',
    category: 'piano',
    source: 'telegram',
    sourceUrl: 'https://t.me/musichenko_otzyvy',
    sourceLabel: 'Telegram-отзывы',
  },
  {
    id: 'rev-5',
    author: 'Ольга & София (9 лет)',
    role: 'Мама ученицы',
    rating: 5,
    date: 'Октябрь 2024',
    text: 'Дочка бежит на занятия с горящими глазами! Никакого давления и слез, как бывало в обычной музыкалке. У Маргариты редкий дар вовлекать детей в музыку через живой интерес.',
    category: 'piano',
    source: 'google',
    sourceUrl: 'https://g.page/r/CWxFjo3mWFCIEBk/review',
    sourceLabel: 'Google Maps',
  },
];

export const STUDIO_BENEFITS = [
  {
    title: 'Концертный рояль премиум-класса',
    desc: 'Акустический инструмент с глубоким бархатным тембром и регулярно обслуживаемой механикой.',
  },
  {
    title: 'Центр Москвы · Краснопресненская, 2/1',
    desc: 'Камерная студия в 5 минутах от метро с панорамными окнами на Москва-реку и Сити.',
  },
  {
    title: 'Студийный микрофон и акустика',
    desc: 'Подготовленное звукопоглощение, запись прогресса и профессиональная онлайн-трансляция.',
  },
  {
    title: 'Атмосфера без спешки',
    desc: 'Тёплый свет, свежесваренный кофе/чай, перерыв между учениками и фокус только на вашем звуке.',
  },
];
