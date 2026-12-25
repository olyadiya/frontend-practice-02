async function request(path = '', method = 'GET', data) {
  const response = await fetch('/api/items' + path, {
    method,
    headers: data ? { 'Content-Type': 'application/json' } : {},
    body: data ? JSON.stringify(data) : undefined,
  })
  if (!response.ok) {
    if (response.status === 404) throw new Error('Фильм не найден. Обновите список.')
    if (response.status === 422) throw new Error('Проверьте поля и длину названия (1–150 символов).')
    throw new Error('Ошибка ' + response.status + '. Проверьте запуск FastAPI.')
  }
  if (response.status !== 204) return response.json()
}

export const api = {
  list: () => request(),
  create: movie => request('', 'POST', movie),
  update: (id, changes) => request('/' + id, 'PATCH', changes),
  remove: id => request('/' + id, 'DELETE'),
}
