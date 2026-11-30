import { PRIORITY_LABELS } from '../data/tasks.js';

// Карточка одной задачи. Ничего не хранит сама — только показывает данные
// и сообщает наверх, что нажали (через callbacks из props).
export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  return (
    <li className={`task-item ${task.done ? 'task-item--done' : ''}`}>
      <label className="task-check">
        <input
          type="checkbox"
          checked={task.done}
          onChange={() => onToggle(task.id)}
          aria-label={task.done ? `Отметить «${task.title}» как невыполненную` : `Отметить «${task.title}» как выполненную`}
        />
        <span className="task-title">{task.title}</span>
      </label>

      <div className="task-meta">
        <span className="badge badge-category">{task.category}</span>
        <span className={`badge badge-priority badge-priority--${task.priority}`}>
          {PRIORITY_LABELS[task.priority]}
        </span>
        <span className={`badge badge-status ${task.done ? 'badge-status--done' : ''}`}>
          {task.done ? 'Выполнено' : 'Не выполнено'}
        </span>
      </div>

      <div className="task-actions">
        <button type="button" className="btn btn-small btn-ghost" onClick={() => onEdit(task)}>
          Редактировать
        </button>
        <button type="button" className="btn btn-small btn-danger" onClick={() => onDelete(task)}>
          Удалить
        </button>
      </div>
    </li>
  );
}