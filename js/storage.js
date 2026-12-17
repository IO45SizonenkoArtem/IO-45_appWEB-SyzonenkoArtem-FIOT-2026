// Модуль роботи з localStorage (Web Storage API).
// Дані зберігаються як рядок JSON, тому під час читання їх треба розпарсити.

export function load(key, fallback) {
  try {
    const json = localStorage.getItem(key);
    return json === null ? fallback : JSON.parse(json);
  } catch (error) {
    console.warn(`Не вдалося прочитати "${key}" зі сховища`, error);
    return fallback;
  }
}

export function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function remove(key) {
  localStorage.removeItem(key);
}
