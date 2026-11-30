import { useEffect, useMemo, useState } from 'react';
import TaskForm from './components/TaskForm.jsx';
import FilterBar from './components/FilterBar.jsx';
import TaskItem from './components/TaskItem.jsx';
import StatsPanel from './components/StatsPanel.jsx';
import { initialTasks, PRIORITY_WEIGHT } from './data/tasks.js';
import './App.css';

const STORAGE_KEY = 'tracker-items';

// Читаем сохранённые записи один раз при запуске (ленивая инициализация useState).
// Если сохранённых данных нет или они повреждены — берём стартовые записи.
function loadInitialItems() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (error) {
    console.warn('Не удалось прочитать tracker-items из localStorage:', error);
  }
  return initialTasks;
}

export default function App() {
  const [items, setItems] = useState(loadInitialItems);
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'stats'
  const [editingId, setEditingId] = useState(null);
  // Редактируемая задача вычисляется из items — единственный источник правды о задачах.
  const editingTask = items.find((task) => task.id === editingId) ?? null;

  // Состояние фильтров
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('default');

  // Каждый раз, когда список задач меняется, сохраняем его в localStorage.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // ------- Операции над задачами (CRUD) -------

  function handleFormSubmit({ title, category: taskCategory, priority }) {
    if (editingTask) {
      // Редактирование существующей задачи
      setItems((prev) =>
        prev.map((task) =>
          task.id === editingTask.id ? { ...task, title, category: taskCategory, priority } : task,
        ),
      );
      setEditingId(null);
    } else {
      // Добавление новой задачи
      const newTask = {
        id: Date.now(), // уникальный id из текущего времени
        title,
        category: taskCategory,
        priority,
        done: false,
      };
      setItems((prev) => [newTask, ...prev]);
    }
  }

  function handleToggle(id) {
    setItems((prev) => prev.map((task) => (task.id === id ? { ...task, done: !task.done } : task)));
  }

  function handleDelete(task) {
    // Перед удалением всегда просим подтверждение.
    const confirmed = window.confirm(`Удалить задачу «${task.title}»?`);
    if (!confirmed) return;
    setItems((prev) => prev.filter((item) => item.id !== task.id));
    if (editingId === task.id) setEditingId(null);
  }

  function handleEdit(task) {
    setEditingId(task.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetFilters() {
    setQuery('');
    setCategory('all');
    setStatus('all');
    setSort('default');
  }

  // ------- Видимый список: поиск + фильтры + сортировка -------

  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    let result = items.filter((task) => {
      const matchesQuery = normalizedQuery === '' || task.title.toLowerCase().includes(normalizedQuery);
      const matchesCategory = category === 'all' || task.category === category;
      const matchesStatus =
        status === 'all' || (status === 'done' ? task.done : !task.done);
      // Фильтры работают совместно: задача должна подойти под все условия.
      return matchesQuery && matchesCategory && matchesStatus;
    });

    if (sort === 'title') {
      result = [...result].sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    } else if (sort === 'priority') {
      result = [...result].sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]);
    }

    return result;
  }, [items, query, category, status, sort]);

  const remainingCount = items.filter((task) => !task.done).length;

  return (
    <div className="page">
      <header className="app-header">
        <div className="app-header__content">
          <p className="app-eyebrow">НИУ ВШЭ — Санкт-Петербург · Языковые технологии</p>
          <h1 className="app-title">Трекер задач</h1>
          <p className="app-subtitle">
            Осталось выполнить: {remainingCount} из {items.length}
          </p>
        </div>
      </header>

      {/* Вкладки «Список» и «Статистика» — без перезагрузки страницы */}
      <div className="tabs" role="tablist" aria-label="Разделы приложения">
        <button
          type="button"
          role="tab"
          id="tab-list"
          aria-selected={activeTab === 'list'}
          aria-controls="panel-list"
          className={`tab ${activeTab === 'list' ? 'tab--active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          Список
        </button>
        <button
          type="button"
          role="tab"
          id="tab-stats"
          aria-selected={activeTab === 'stats'}
          aria-controls="panel-stats"
          className={`tab ${activeTab === 'stats' ? 'tab--active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          Статистика
        </button>
      </div>

      {activeTab === 'list' ? (
        <main id="panel-list" role="tabpanel" aria-labelledby="tab-list" className="layout">
          <TaskForm
            onSubmit={handleFormSubmit}
            editingTask={editingTask}
            onCancelEdit={() => setEditingId(null)}
          />

          <section aria-label="Список задач">
            <FilterBar
              query={query}
              onQueryChange={setQuery}
              category={category}
              onCategoryChange={setCategory}
              status={status}
              onStatusChange={setStatus}
              sort={sort}
              onSortChange={setSort}
              onReset={resetFilters}
            />

            {visibleItems.length === 0 ? (
              <div className="empty-state" role="status">
                <p className="empty-title">Ничего не найдено</p>
                <p>Попробуйте изменить поисковый запрос или нажмите «Сбросить фильтры».</p>
                <button type="button" className="btn btn-primary" onClick={resetFilters}>
                  Сбросить фильтры
                </button>
              </div>
            ) : (
              <ul className="task-list">
                {visibleItems.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={handleToggle}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </ul>
            )}
          </section>
        </main>
      ) : (
        <main id="panel-stats" role="tabpanel" aria-labelledby="tab-stats">
          <StatsPanel items={items} />
        </main>
      )}

      <footer className="app-footer">
        Данные сохраняются в браузере (localStorage, ключ «tracker-items»).
      </footer>
    </div>
  );
}