// Данные каталога: массив залов фотостудии «Ракурс» (КР №4).
// Все товары имеют одинаковую структуру: id, title, category, price, isAvailable.
// Цены — числа (руб./час), id уникальны, категории совпадают со значениями фильтра.

const CATEGORIES = [
  { id: 'baumanskaya', title: 'Бауманская' },
  { id: 'dmitrovskaya', title: 'Дмитровская' },
  { id: 'preobrazhenskaya', title: 'Преображенская площадь' }
];

const products = [
  {
    id: 1,
    title: 'Зал «Атом»',
    category: 'baumanskaya',
    price: 2200,
    isAvailable: true,
    area: '45 м²',
    description: 'Бетонные стены, металлические конструкции, индустриальная атмосфера.',
    image: 'images/zal-atom-640.jpg'
  },
  {
    id: 2,
    title: 'Зал «Бетон»',
    category: 'baumanskaya',
    price: 2200,
    isAvailable: true,
    area: '50 м²',
    description: 'Лофт с фактурной кирпичной кладкой и панорамным окном.',
    image: 'images/zal-beton-640.jpg'
  },
  {
    id: 3,
    title: 'Зал «Венера»',
    category: 'baumanskaya',
    price: 2000,
    isAvailable: false,
    area: '40 м²',
    description: 'Нежный интерьер в пастельных тонах, реквизит и мягкий свет.',
    image: 'images/zal-venera-640.jpg'
  },
  {
    id: 4,
    title: 'Зал «Альбинос»',
    category: 'baumanskaya',
    price: 2200,
    isAvailable: true,
    area: '55 м²',
    description: 'Белая коробка с циклорамой для предметной и каталожной съёмки.',
    image: 'images/zal-albinos-640.jpg'
  },
  {
    id: 5,
    title: 'Зал «Урбан»',
    category: 'dmitrovskaya',
    price: 2200,
    isAvailable: true,
    area: '60 м²',
    description: 'Городской стиль: неон, граффити, стеклянные перегородки.',
    image: 'images/zal-urban-640.jpg'
  },
  {
    id: 6,
    title: 'Зал «Форма»',
    category: 'dmitrovskaya',
    price: 2000,
    isAvailable: true,
    area: '48 м²',
    description: 'Минимализм, геометричные линии и белый циклорамный фон.',
    image: 'images/zal-forma-640.jpg'
  },
  {
    id: 7,
    title: 'Зал «Мини»',
    category: 'dmitrovskaya',
    price: 1000,
    isAvailable: true,
    area: '20 м²',
    description: 'Компактный зал для предметки и портретов, свой реквизит.',
    image: 'images/zal-mini-640.jpg'
  },
  {
    id: 8,
    title: 'Зал «Дюна»',
    category: 'dmitrovskaya',
    price: 2200,
    isAvailable: false,
    area: '52 м²',
    description: 'Песочные тона, арки и рассеянный свет для lookbook-съёмок.',
    image: 'images/zal-duna-640.jpg'
  },
  {
    id: 9,
    title: 'Зал «Муза»',
    category: 'dmitrovskaya',
    price: 2400,
    isAvailable: true,
    area: '70 м²',
    description: 'Циклорама и полный блэкаут — новый зал 2026 года.',
    image: 'images/zal-muza-640.jpg'
  },
  {
    id: 10,
    title: 'Зал «Париж»',
    category: 'preobrazhenskaya',
    price: 2200,
    isAvailable: true,
    area: '44 м²',
    description: 'Французское окно, кованая мебель и тёплая стилизация.',
    image: 'images/zal-parizh-640.jpg'
  },
  {
    id: 11,
    title: 'Зал «Балдеж»',
    category: 'preobrazhenskaya',
    price: 2800,
    isAvailable: true,
    area: '100 м²',
    description: 'Самый большой зал: циклорама 8 м и блэкаут 60%.',
    image: 'images/zal-baldezh-640.jpg'
  }
];
