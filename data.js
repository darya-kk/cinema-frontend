const DEFAULT_GENRES = [
  { id: 1, name: "Драма" },
  { id: 2, name: "Комедія" },
  { id: 3, name: "Трилер" },
  { id: 4, name: "Жахи" },
  { id: 5, name: "Фантастика" },
  { id: 6, name: "Пригоди" },
  { id: 7, name: "Детектив" },
  { id: 8, name: "Мелодрама" },
  { id: 9, name: "Бойовик" },
  { id: 10, name: "Анімація" },
  { id: 11, name: "Документальний" }
];

const DEFAULT_DIRECTORS = {
  1: "Кріс Коламбус",
  2: "Гері Росс",
  3: "Валентин Шпаков",
  4: "Олександр Тименко",
  5: "Артем Литвиненко",
  6: "Олег Маламуж",
  7: "Антоніо Лукіч",
  8: "Дмитро Сухолиткий-Собчук",
  9: "Олесь Санін",
  10: "Крістофер Нолан",
  11: "Ахтем Сеітаблаєв",
  12: "Сергій Параджанов",
  13: "Фелікс Герчиков"
};

const FALLBACK_CATALOG = [
  {
    id: 1,
    title: "Сам удома",
    description: "Святкова сімейна комедія про кмітливого хлопчика, який сам захищає дім від двох незграбних грабіжників.",
    release_year: 1990,
    duration_minutes: 103,
    rating: "8.2",
    director: 1,
    genre: 2
  },
  {
    id: 2,
    title: "Голодні ігри",
    description: "Напружена антиутопічна історія виживання на арені, де кожен крок вирішує долю учасників.",
    release_year: 2012,
    duration_minutes: 142,
    rating: "8.0",
    director: 2,
    genre: 5
  },
  {
    id: 3,
    title: "Перші ластівки",
    description: "Український молодіжний трилер-серіал про таємниці школярів, дорослішання та пошук правди.",
    release_year: 2019,
    duration_minutes: 48,
    rating: "8.5",
    director: 3,
    genre: 3
  },
  {
    id: 4,
    title: "Спіймати Кайдаша",
    description: "Сучасна українська драма-серіал за мотивами повісті про непрості стосунки у родині Кайдашів.",
    release_year: 2020,
    duration_minutes: 55,
    rating: "8.9",
    director: 4,
    genre: 1
  },
  {
    id: 5,
    title: "Нюхач",
    description: "Український детективний серіал про фахівця з надчутливим нюхом, який допомагає розслідувати складні справи.",
    release_year: 2013,
    duration_minutes: 52,
    rating: "7.8",
    director: 5,
    genre: 7
  },
  {
    id: 6,
    title: "Мавка. Лісова пісня",
    description: "Українська анімаційна стрічка про берегиню лісу Мавку, яка стоїть перед вибором між любов'ю та обов'язком.",
    release_year: 2023,
    duration_minutes: 99,
    rating: "8.3",
    director: 6,
    genre: 10
  },
  {
    id: 7,
    title: "Люксембург, Люксембург",
    description: "Українська трагікомедія про братів-близнюків, які вирушають у дорогу, щоб побачити батька.",
    release_year: 2022,
    duration_minutes: 106,
    rating: "8.4",
    director: 7,
    genre: 2
  },
  {
    id: 8,
    title: "Памфір",
    description: "Драматичний фільм про колишнього контрабандиста, який заради родини готовий піти на ризикований крок.",
    release_year: 2022,
    duration_minutes: 106,
    rating: "8.1",
    director: 8,
    genre: 1
  },
  {
    id: 9,
    title: "Довбуш",
    description: "Історичний пригодницький бойовик про опришків Карпат та боротьбу за свободу.",
    release_year: 2023,
    duration_minutes: 120,
    rating: "8.0",
    director: 9,
    genre: 6
  },
  {
    id: 10,
    title: "Інтерстеллар",
    description: "Науково-фантастична драма про космічну експедицію крізь кротову нору у пошуках нового дому для людства.",
    release_year: 2014,
    duration_minutes: 169,
    rating: "8.7",
    director: 10,
    genre: 5
  },
  {
    id: 11,
    title: "Поводир",
    description: "Історична драма про американського хлопчика та сліпого кобзаря в Україні 1930-х років.",
    release_year: 2014,
    duration_minutes: 122,
    rating: "8.2",
    director: 9,
    genre: 1
  },
  {
    id: 12,
    title: "Кіборги",
    description: "Військова драма про оборону Донецького аеропорту та людяність посеред війни.",
    release_year: 2017,
    duration_minutes: 112,
    rating: "8.3",
    director: 11,
    genre: 1
  },
  {
    id: 13,
    title: "Мої думки тихі",
    description: "Легка українська трагікомедія про звукорежисера, який вирушає на Закарпаття записувати голоси тварин.",
    release_year: 2019,
    duration_minutes: 104,
    rating: "8.5",
    director: 7,
    genre: 2
  },
  {
    id: 14,
    title: "Тіні забутих предків",
    description: "Поетична драма про трагічне кохання Івана та Марічки на тлі гуцульських традицій.",
    release_year: 1965,
    duration_minutes: 97,
    rating: "8.6",
    director: 12,
    genre: 8
  },
  {
    id: 15,
    title: "Кріпосна",
    description: "Український костюмований мелодраматичний серіал про долю дівчини в XIX столітті.",
    release_year: 2019,
    duration_minutes: 48,
    rating: "7.9",
    director: 13,
    genre: 8
  }
];
