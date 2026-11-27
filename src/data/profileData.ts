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
  id: string;
  title: string;
  subtitle: string;
  description: string;
  audience: string;
  outcomes: string[];
  duration: string;
  highlight?: boolean;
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
  rating: '5.0',
  canonicalUrl: 'https://syncmusic.ru/musichenko/',
  
  // Direct Contacts & Links
  contacts: {
    telegramPersonal: 'https://t.me/margaritamusichenko',
    telegramUsername: '@margaritamusichenko',
    telegramReviews: 'https://t.me/musichenko_otzyvy',
    website: 'http://iplaypiano.ru',
    websiteNote: 'Официальный сайт (в РФ может требовать VPN, актуальная запись здесь)',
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
  },
};

export const DIRECTIONS_LIST: DirectionItem[] = [
  {
    id: 'piano',
    title: 'Уроки фортепиано',
    subtitle: 'Классика, джаз, неоклассика, поп & импровизация',
    description: 'Индивидуальная методика без скучной зубрежки. С первого занятия ставим правильную руку, играем красивую музыку и учимся слышать гармонию.',
    audience: 'Взрослые любого возраста (с нуля и с опытом) и дети от 6 лет',
    outcomes: [
      'Постановка свободных рук без мышечных зажимов',
      'Разбор ваших любимых композиций уже через 3–4 недели',
      'Чтение нот с листа и основы гармонического слуха',
      'Освоение педализации, динамики и выразительности',
    ],
    duration: '60 минут',
    highlight: true,
  },
  {
    id: 'vocal',
    title: 'Постановка голоса & вокал',
    subtitle: 'Эстрадный, джазовый вокал и раскрепощение голоса',
    description: 'Работа с диафрагмальным дыханием, резонаторами, дикцией и уверенной подачей. Находим ваш естественный, глубокий тембр.',
    audience: 'Начинающие, выступающие музыканты, спикеры и блогеры',
    outcomes: [
      'Правильное певческое дыхание и опора звука',
      'Снятие челюстных и шейных зажимов',
      'Расширение диапазона вверх и вниз без срыва голоса',
      'Работа с микрофоном и студийной акустикой',
    ],
    duration: '60 минут',
  },
  {
    id: 'combo',
    title: 'Комплекс: Вокал + Рояль',
    subtitle: 'Искусство самоаккомпанемента',
    description: 'Уникальное авторское направление: учимся одновременно свободно петь и аккомпанировать себе на фортепиано.',
    audience: 'Для тех, кто мечтает петь под собственный аккомпанемент',
    outcomes: [
      'Координация голоса и обеих рук за инструментом',
      'Свободный подбор аккордов к любимым песням',
      'Готовый концертный или камерный номер для близких',
      'Подготовка к студийной записи живого трека',
    ],
    duration: '75 минут',
    highlight: true,
  },
  {
    id: 'performance',
    title: 'Концерты & Выступления',
    subtitle: 'Живая музыка на мероприятия и частные вечера',
    description: 'Сольные фортепианные программы, фоновое оформление изысканных событий, вокально-инструментальные сеты на высшем уровне.',
    audience: 'Частные мероприятия, арт-пространства, закрытые приемы',
    outcomes: [
      'Живой акустический рояль премиум-класса',
      'Репертуар: от Шопена и Эйнауди до джаза и кинохитов',
      'Индивидуальный подбор атмосферы под событие',
    ],
    duration: 'По согласованию',
  },
];

export const REVIEWS_LIST: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Анна Воронцова',
    role: 'Занимается фортепиано 8 месяцев',
    rating: 5,
    date: 'Октябрь 2024',
    text: 'Пришла к Маргарите в 32 года без единой ноты за плечами. За полгода я выучила любимый вальс Шопена и саундтрек из «Интерстеллара»! Потрясающая энергетика, в студии на Краснопресненской время летит незаметно. Маргарита умеет объяснить сложнейшие вещи простыми пальцами и образами.',
    category: 'piano',
    source: 'profi',
    sourceUrl: 'https://profi.ru/profile/MuzychenkoMM',
    sourceLabel: 'Отзыв с Профи.ру (Фортепиано)',
  },
  {
    id: 'rev-2',
    author: 'Михаил Смирнов',
    role: 'Вокал и самоаккомпанемент',
    rating: 5,
    date: 'Сентябрь 2024',
    text: 'Брал уроки по вокалу перед свадьбой, чтобы спеть песню для невесты за фортепиано. Маргарита сотворила чудо: убрала зажим в горле, поставила дыхание и научила синхронизировать руки с голосом. Гости плакали от восторга. Рекомендую от всей души!',
    category: 'both',
    source: 'profi',
    sourceUrl: 'https://profi.ru/profile/DirektorenkoYV',
    sourceLabel: 'Отзыв с Профи.ру (Вокал)',
  },
  {
    id: 'rev-3',
    author: 'Елена К.',
    role: 'Студия i Play Piano',
    rating: 5,
    date: 'Ноябрь 2024',
    text: 'Невероятно красивая студия прямо на набережной с видом на реку и Сити! Настоящий концертный рояль, идеальная акустика, тепло и уютно. Маргарита — педагог от бога, очень тактичная, вдохновляющая и профессиональная.',
    category: 'piano',
    source: 'yandex',
    sourceUrl: 'https://yandex.ru/maps/org/studiya_muzyki_i_play_piano/1314095166?si=Dom.ina.nta',
    sourceLabel: 'Яндекс.Карты (Студия)',
  },
  {
    id: 'rev-4',
    author: 'Артем Д.',
    role: 'Онлайн-ученик (Берлин)',
    rating: 5,
    date: 'Август 2024',
    text: 'Занимаюсь с Маргаритой онлайн из Германии. Думал, что онлайн фортепиано невозможно, но у нее отличный сетап с камерами на руки и профессиональным звуком. Каждое замечание в точку. За 4 месяца продвинулся сильнее, чем за 2 года самостоятельных попыток.',
    category: 'piano',
    source: 'telegram',
    sourceUrl: 'https://t.me/musichenko_otzyvy',
    sourceLabel: 'Канал отзывов Telegram',
  },
  {
    id: 'rev-5',
    author: 'Ольга & София (9 лет)',
    role: 'Мама ученицы',
    rating: 5,
    date: 'Октябрь 2024',
    text: 'Дочка бежит на занятия с горящими глазами! Никакого давления и слез, как бывало в обычной музыкалке. У Маргариты есть редкий дар вовлекать детей в музыку через игру и интерес. Огромное спасибо!',
    category: 'piano',
    source: 'google',
    sourceUrl: 'https://g.page/r/CWxFjo3mWFCIEBk/review',
    sourceLabel: 'Google Maps Reviews',
  },
];

export const STUDIO_BENEFITS = [
  {
    title: 'Рояль премиум-класса',
    desc: 'Акустический инструмент с глубоким бархатным тембром и выверенной механикой',
  },
  {
    title: 'Локация в центре Москвы',
    desc: 'Краснопресненская наб. 2/1, 5 минут от метро, панорамные виды на набережную',
  },
  {
    title: 'Профессиональная акустика',
    desc: 'Специальные звуковые ловушки и студийный конденсаторный микрофон для записи',
  },
  {
    title: 'Атмосфера вдохновения',
    desc: 'Теплый свет, чай/кофе, отсутствие спешки и полная концентрация на вашем звуке',
  },
];
