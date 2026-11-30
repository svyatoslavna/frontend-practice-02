import { useEffect, useMemo, useState } from 'react';
import TaskForm from './components/TaskForm.jsx';
import FilterBar from './components/FilterBar.jsx';
import TaskItem from './components/TaskItem.jsx';
import StatsPanel from './components/StatsPanel.jsx';
import { PRIORITY_WEIGHT } from './data/tasks.js';
import { api } from './api.js';
import './App.css';

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'stats'
  const [editingId, setEditingId] = useState(null);
  const editingTask = items.find((task) => task.id === editingId) ?? null;

  // Состояние фильтров
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('default');

  async function loadItems() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.list();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Загрузка при старте приложения
  useEffect(() => {
    loadItems();
  }, []);

  // ------- CRUD через API -------

  async function handleFormSubmit({ title, category: taskCategory, priority }) {
    try {
      if (editingTask) {
        const updated = await api.update(editingTask.id, { title, category: taskCategory, priority });
        setItems((prev) => prev.map((task) => (task.id === updated.id ? updated : task)));
        setEditingId(null);
      } else {
        const created = await api.create({ title, category: taskCategory, priority });
        setItems((prev) => [...prev, created]);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(id) {
    const task = items.find((item) => item.id === id);
    if (!task) return;
    try {
      const updated = await api.update(id, { done: !task.done });
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(task) {
    const confirmed = window.confirm(`Удалить задачу «${task.title}»?`);
    if (!confirmed) return;
    try {
      await api.remove(task.id); // ответ 204, тела нет
      setItems((prev) => prev.filter((item) => item.id !== task.id));
      if (editingId === task.id) setEditingId(null);
    } catch (err) {
      setError(err.message);
    }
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

  // ------- Видимый список (вычисление из items) -------

  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    let result = items.filter((task) => {
      const matchesQuery = normalizedQuery === '' || task.title.toLowerCase().includes(normalizedQuery);
      const matchesCategory = category === 'all' || task.category === category;
      const matchesStatus =
        status === 'all' || (status === 'done' ? task.done : !task.done);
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

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-small btn-ghost" onClick={loadItems}>
            Повторить
          </button>
        </div>
      )}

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

            {loading ? (
              <div className="empty-state" role="status">
                <p className="empty-title">Загрузка…</p>
                <p>Получаем задачи с сервера.</p>
              </div>
            ) : visibleItems.length === 0 ? (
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
        Данные хранятся на сервере (FastAPI + SQLite). Фронтенд обращается к API по /api/
      </footer>
    </div>
  );
}