// Модальне вікно з описом екскурсії

import { formatPrice, formatHours } from './ui.js';

const dialog = document.querySelector('#tour-modal');

export function openTourModal(tour, cityName, onAdd) {
  dialog.innerHTML = `
    <button type="button" class="modal-close" data-close aria-label="Закрити">&times;</button>
    <img src="images/tours/${tour.image}.jpg" alt="${tour.title}" width="960" height="640">
    <div class="tour-modal-body">
      <p class="tour-city">${cityName} · ${tour.theme}</p>
      <h2>${tour.title}</h2>
      <p>${tour.text}</p>
      <dl>
        <div><dt>Тривалість</dt><dd>${formatHours(tour.hours)}</dd></div>
        <div><dt>Ціна за особу</dt><dd>${formatPrice(tour.price)}</dd></div>
      </dl>
      <button type="button" class="btn btn-primary" data-add>Додати до кошика</button>
    </div>`;

  dialog.querySelector('[data-add]').addEventListener('click', () => {
    onAdd(tour.id);
    dialog.close();
  });

  dialog.showModal();
}
