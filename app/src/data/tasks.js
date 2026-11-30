// Справочники категорий и приоритетов. Сами задачи живут в backend (SQLite).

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