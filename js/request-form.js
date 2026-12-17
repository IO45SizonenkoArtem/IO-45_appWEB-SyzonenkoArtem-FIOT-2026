// Форма заявки на індивідуальний маршрут.
// Чернетка зберігається в localStorage під час введення і відновлюється після перезавантаження.

import { load, save, remove } from './storage.js';
import { rules, showErrors } from './validation.js';

const DRAFT_KEY = 'mandry-request-draft';
const REQUESTS_KEY = 'mandry-requests';

export function setupRequestForm({ showToast }) {
  const form = document.querySelector('#request-form');
  const today = new Date().toISOString().slice(0, 10);
  form.date.min = today;

  // відновлюємо чернетку (крім чекбоксів і радіокнопок)
  const draft = load(DRAFT_KEY, {});
  Object.entries(draft).forEach(([name, value]) => {
    const field = form.elements[name];
    if (field && field.type !== 'checkbox' && !(field instanceof RadioNodeList)) field.value = value;
  });

  form.addEventListener('input', () => {
    const { name, email, city, date, people, comment } = Object.fromEntries(new FormData(form));
    save(DRAFT_KEY, { name, email, city, date, people, comment });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const request = {
      ...Object.fromEntries(data),
      interests: data.getAll('interests'),
      name: data.get('name').trim(),
      email: data.get('email').trim(),
      status: 'Нова',
      createdAt: new Date().toISOString(),
    };

    const people = Number(request.people);
    const errors = {
      name: rules.name(request.name),
      email: rules.email(request.email),
      date: !request.date ? 'Оберіть дату' : request.date < today ? 'Дата вже минула' : '',
      people: Number.isInteger(people) && people >= 1 && people <= 20 ? '' : 'Від 1 до 20 осіб',
    };
    if (!showErrors(form, errors)) return;

    const requests = load(REQUESTS_KEY, []);
    requests.push(request);
    save(REQUESTS_KEY, requests);
    remove(DRAFT_KEY);
    form.reset();
    showToast(`Дякуємо, ${request.name}! Заявку №${requests.length} збережено.`);
  });

  form.addEventListener('reset', () => {
    remove(DRAFT_KEY);
    showErrors(form, {});
  });
}
