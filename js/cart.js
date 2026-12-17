// Кошик екскурсій.
// Клас Cart зберігає позиції у localStorage і виконує CRUD-операції:
// Create (add), Read (items, total), Update (setQuantity), Delete (remove, clear).

import { load, save } from './storage.js';
import { formatPrice } from './ui.js';

const STORAGE_KEY = 'mandry-cart';
const MAX_PEOPLE = 20;

export class Cart {
  #items;                                   // приватне поле: [{ id, quantity }]

  constructor(tours) {
    this.tours = tours;
    this.#items = load(STORAGE_KEY, []).filter((item) => this.#findTour(item.id));
  }

  #findTour(id) {
    return this.tours.find((tour) => tour.id === id);
  }

  #commit() {
    save(STORAGE_KEY, this.#items);
    document.dispatchEvent(new CustomEvent('cart:change'));
  }

  get items() {
    return this.#items.map(({ id, quantity }) => ({ tour: this.#findTour(id), quantity }));
  }

  get count() {
    return this.#items.reduce((sum, item) => sum + item.quantity, 0);
  }

  get total() {
    return this.items.reduce((sum, { tour, quantity }) => sum + tour.price * quantity, 0);
  }

  add(id) {
    const item = this.#items.find((entry) => entry.id === id);
    if (item) {
      item.quantity = Math.min(item.quantity + 1, MAX_PEOPLE);
    } else {
      this.#items.push({ id, quantity: 1 });
    }
    this.#commit();
  }

  setQuantity(id, quantity) {
    if (quantity < 1) return this.remove(id);
    const item = this.#items.find((entry) => entry.id === id);
    item.quantity = Math.min(quantity, MAX_PEOPLE);
    this.#commit();
  }

  remove(id) {
    this.#items = this.#items.filter((entry) => entry.id !== id);
    this.#commit();
  }

  clear() {
    this.#items = [];
    this.#commit();
  }
}

// ---------- Вікно кошика ----------

export function setupCartView(cart, { isLoggedIn, requestLogin, showToast }) {
  const dialog = document.querySelector('#cart-modal');
  const list = document.querySelector('#cart-list');
  const empty = document.querySelector('#cart-empty');
  const footer = document.querySelector('#cart-footer');
  const total = document.querySelector('#cart-total');
  const counter = document.querySelector('#cart-count');

  const render = () => {
    counter.textContent = cart.count;

    list.innerHTML = cart.items
      .map(({ tour, quantity }) => `
        <li class="cart-item" data-id="${tour.id}">
          <img src="images/tours/${tour.image}-small.jpg" alt="" width="72" height="72">
          <div class="cart-info">
            <h3>${tour.title}</h3>
            <p>${formatPrice(tour.price)} × ${quantity} = ${formatPrice(tour.price * quantity)}</p>
          </div>
          <div class="quantity">
            <button type="button" data-action="minus" aria-label="Менше учасників">−</button>
            <output aria-label="Кількість учасників">${quantity}</output>
            <button type="button" data-action="plus" aria-label="Більше учасників">+</button>
          </div>
          <button type="button" class="cart-remove" data-action="remove">Видалити</button>
        </li>`)
      .join('');

    const isEmpty = cart.count === 0;
    empty.hidden = !isEmpty;
    footer.hidden = isEmpty;
    total.textContent = formatPrice(cart.total);
  };

  // делегування: один обробник на весь список позицій
  list.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const id = Number(button.closest('.cart-item').dataset.id);
    const item = cart.items.find((entry) => entry.tour.id === id);

    if (button.dataset.action === 'plus') cart.setQuantity(id, item.quantity + 1);
    if (button.dataset.action === 'minus') cart.setQuantity(id, item.quantity - 1);
    if (button.dataset.action === 'remove') cart.remove(id);
  });

  document.querySelector('#cart-open').addEventListener('click', () => dialog.showModal());

  document.querySelector('#cart-clear').addEventListener('click', () => cart.clear());

  document.querySelector('#cart-checkout').addEventListener('click', () => {
    if (!isLoggedIn()) {
      dialog.close();
      requestLogin('Увійдіть, щоб оформити замовлення');
      return;
    }
    const sum = formatPrice(cart.total);
    cart.clear();
    dialog.close();
    showToast(`Замовлення на ${sum} прийнято. Деталі надішлемо на пошту.`);
  });

  document.addEventListener('cart:change', render);
  render();
}
