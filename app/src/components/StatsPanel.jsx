import { CATEGORIES } from '../data/tasks.js';

// Вкладка «Статистика»: всего, выполнено, процент выполнения и количество по категориям.
// Считается из общего списка задач (props.items), без отдельного хранения.
export default function StatsPanel({ items }) {
  const total = items.length;
  const done = items.filter((task) => task.done).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  const byCategory = CATEGORIES.map((category) => ({
    category,
    count: items.filter((task) => task.category === category).length,
    done: items.filter((task) => task.category === category && task.done).length,
  }));

  if (total === 0) {
    return (
      <div className="empty-state" role="status">
        <p className="empty-title">Пока пусто</p>
        <p>Добавьте первую задачу на вкладке «Список» — и статистика появится здесь.</p>
      </div>
    );
  }

  return (
    <section aria-label="Статистика задач">
      <div className="stats-cards">
        <div className="stat-card">
          <p className="stat-value">{total}</p>
          <p className="stat-label">Всего задач</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{done}</p>
          <p className="stat-label">Выполнено</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{percent}%</p>
          <p className="stat-label">Процент выполнения</p>
        </div>
      </div>

      <div className="progress" role="img" aria-label={`Выполнено ${percent} процентов задач`}>
        <div className="progress-bar" style={{ width: `${percent}%` }} />
      </div>

      <h3 className="section-title">По категориям</h3>
      <ul className="category-stats">
        {byCategory.map(({ category, count, done: categoryDone }) => (
          <li key={category} className="category-stat-row">
            <span className="category-stat-name">{category}</span>
            <span className="category-stat-count">
              {count} задач · выполнено {categoryDone}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}