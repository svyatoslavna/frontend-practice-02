// Справочники (категории и приоритеты) и стартовый набор записей.

export const CATEGORIES = ['Учёба', 'Работа', 'Дом', 'Здоровье', 'Личное'];

export const PRIORITIES = [
  { value: 'low', label: 'Низкий' },
  { value: 'medium', label: 'Средний' },
  { value: 'high', label: 'Высокий' },
];

export const PRIORITY_LABELS = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const PRIORITY_WEIGHT = { low: 1, medium: 2, high: 3 };

export const initialTasks = [
  { id: 1, title: 'Дописать курсовую по тональной классификации отзывов', category: 'Учёба', priority: 'high', done: false },
  { id: 2, title: 'Подготовиться к семинару по глубинному обучению: перечитать про трансформеры', category: 'Учёба', priority: 'high', done: false },
  { id: 3, title: 'Разметить мини-корпус студенческих эссе (курс по корпусной лингвистике)', category: 'Учёба', priority: 'medium', done: true },
  { id: 4, title: 'Домашка по анализу и визуализации текстовых данных: построить графики', category: 'Учёба', priority: 'medium', done: false },
  { id: 5, title: 'Канатный цех: съездить на конференцию «Язык, текст, культура через призму цифровых технологий»', category: 'Учёба', priority: 'medium', done: true },
  { id: 6, title: 'Яндекс Практикум: подготовить апдейт к брифингу тьюторов по корпусу ошибок', category: 'Работа', priority: 'high', done: false },
  { id: 7, title: 'Заказать справку об обучении через сайт ВШЭ (для стажировки)', category: 'Работа', priority: 'low', done: true },
  { id: 8, title: 'Белые ночи: поймать развод мостов с Дворцовой набережной', category: 'Личное', priority: 'low', done: false },
  { id: 9, title: 'Воскресный маршрут: Эрарта и Книжная лавка писателей на Невском', category: 'Личное', priority: 'medium', done: false },
  { id: 10, title: 'Мариинка: балет с однокурсниками после сессии (партнёры программы!)', category: 'Личное', priority: 'low', done: true },
  { id: 11, title: 'Купить продукты на неделю: завтраки и обеды в университет', category: 'Дом', priority: 'low', done: false },
  { id: 12, title: 'Пробежка в Таврическом саду', category: 'Здоровье', priority: 'medium', done: true },
];