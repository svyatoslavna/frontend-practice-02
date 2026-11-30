import { useEffect, useState } from 'react';
import { CATEGORIES, PRIORITIES } from '../data/tasks.js';

// Форма добавления и редактирования задачи.
// Через props приходят:
//   onSubmit(taskData)  — вызывается при отправке формы
//   editingTask         — задача, которую сейчас редактируем (null, если добавляем новую)
//   onCancelEdit()      — отмена редактирования
export default function TaskForm({ onSubmit, editingTask, onCancelEdit }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState('medium');
  const [error, setError] = useState('');

  // Когда пользователь нажимает «Редактировать», подставляем данные задачи в поля формы.
  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setError('');
    }
  }, [editingTask]);

  function handleSubmit(event) {
    event.preventDefault(); // не перезагружаем страницу
    const trimmed = title.trim();
    if (trimmed === '') {
      // Пустое название добавлять нельзя — показываем понятное сообщение.
      setError('Введите название задачи — пустое поле недопустимо.');
      return;
    }
    onSubmit({ title: trimmed, category, priority });
    // Очищаем форму после успешного добавления/сохранения.
    setTitle('');
    setCategory(CATEGORIES[0]);
    setPriority('medium');
    setError('');
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} aria-label="Форма задачи">
      <h2 className="section-title">{editingTask ? 'Редактирование задачи' : 'Новая задача'}</h2>

      <label className="field-label" htmlFor="task-title">
        Название *
      </label>
      <input
        id="task-title"
        type="text"
        value={title}
        onChange={(event) => {
          setTitle(event.target.value);
          if (error) setError('');
        }}
        placeholder="Например: прочитать статью"
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? 'task-title-error' : undefined}
      />
      {error && (
        <p className="form-error" id="task-title-error" role="alert">
          {error}
        </p>
      )}

      <div className="form-row">
        <div>
          <label className="field-label" htmlFor="task-category">
            Категория
          </label>
          <select id="task-category" value={category} onChange={(event) => setCategory(event.target.value)}>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label" htmlFor="task-priority">
            Приоритет
          </label>
          <select id="task-priority" value={priority} onChange={(event) => setPriority(event.target.value)}>
            {PRIORITIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {editingTask ? 'Сохранить изменения' : 'Добавить задачу'}
        </button>
        {editingTask && (
          <button type="button" className="btn btn-ghost" onClick={onCancelEdit}>
            Отменить
          </button>
        )}
      </div>
    </form>
  );
}