// Модуль завантаження даних.
// fetch() надсилає HTTP-запит GET і повертає проміс; async/await чекає на відповідь.

const DATA_URL = 'data/guide.json';

export async function loadGuide() {
  const response = await fetch(DATA_URL);

  if (!response.ok) {
    throw new Error(`Сервер відповів зі статусом ${response.status}`);
  }

  return response.json();   // теж проміс: перетворення тексту JSON на об'єкт
}
