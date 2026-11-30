// HTTP-клиент для работы с backend (FastAPI на :8000).
// Важно: используем ТОЛЬКО относительные URL /api/... — браузер не должен ходить на :8000.

const BASE = '/api/items';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers: options.body
        ? { 'Content-Type': 'application/json', ...(options.headers || {}) }
        : options.headers,
    });
  } catch {
    throw new Error('Сервер недоступен. Убедитесь, что backend запущен на порту 8000.');
  }

  if (response.status === 204) return null; // DELETE: успех без тела

  let data = null;
  try {
    data = await response.json();
  } catch {
    // тело может отсутствовать или не быть JSON
  }

  if (!response.ok) {
    const detail = data?.detail;
    // у ошибок валидации (422) detail — массив объектов
    const message = Array.isArray(detail)
      ? detail.map((item) => item.msg).join('; ')
      : detail || `Ошибка сервера (${response.status})`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  list: () => request(BASE),
  get: (id) => request(`${BASE}/${id}`),
  create: (task) => request(BASE, { method: 'POST', body: JSON.stringify(task) }),
  update: (id, patch) => request(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  remove: (id) => request(`${BASE}/${id}`, { method: 'DELETE' }),
};