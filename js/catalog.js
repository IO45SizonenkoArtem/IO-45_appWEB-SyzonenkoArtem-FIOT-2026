// Каталог екскурсій: фільтри, рендер карток, пагінація, вибір міста на схемі

import { formatPrice, formatHours } from './ui.js';

const PER_PAGE = 6;

export function setupCatalog({ cities, tours, onOpen, onAdd }) {
  const list = document.querySelector('#tour-list');
  const empty = document.querySelector('#tours-empty');
  const pager = document.querySelector('#pagination');
  const filters = document.querySelector('#filters');
  const cityInfo = document.querySelector('#city-info');
  const map = document.querySelector('#route-map');
  const defaultInfo = cityInfo.textContent;

  const state = { query: '', city: '', theme: '', page: 1 };
  const cityName = (id) => cities.find((city) => city.id === id).name;

  // заповнюємо випадні списки фільтрів
  filters.city.insertAdjacentHTML('beforeend',
    cities.map(({ id, name }) => `<option value="${id}">${name}</option>`).join(''));

  const themes = [...new Set(tours.map((tour) => tour.theme))];
  filters.theme.insertAdjacentHTML('beforeend',
    themes.map((theme) => `<option>${theme}</option>`).join(''));

  const getFiltered = () => {
    const query = state.query.trim().toLowerCase();
    return tours.filter((tour) =>
      (!state.city || tour.city === state.city) &&
      (!state.theme || tour.theme === state.theme) &&
      (!query || `${tour.title} ${tour.short}`.toLowerCase().includes(query)));
  };

  const cardTemplate = (tour) => `
    <li class="tour-card" data-id="${tour.id}">
      <img src="images/tours/${tour.image}-small.jpg" alt="${tour.title}" width="480" height="320" loading="lazy">
      <div class="tour-body">
        <p class="tour-city">${cityName(tour.city)} · ${tour.theme}</p>
        <h3><button type="button" class="tour-title" data-action="open">${tour.title}</button></h3>
        <p>${tour.short}</p>
      </div>
      <div class="tour-ticket">
        <p class="tour-price">${formatPrice(tour.price)}<small>${formatHours(tour.hours)} · за особу</small></p>
        <button type="button" class="btn btn-primary" data-action="add">У кошик</button>
      </div>
    </li>`;

  const renderPagination = (pages) => {
    if (pages <= 1) {
      pager.innerHTML = '';
      return;
    }
    let html = `<button type="button" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''} aria-label="Попередня сторінка">‹</button>`;
    for (let page = 1; page <= pages; page += 1) {
      html += `<button type="button" data-page="${page}" ${page === state.page ? 'aria-current="page"' : ''}>${page}</button>`;
    }
    html += `<button type="button" data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''} aria-label="Наступна сторінка">›</button>`;
    pager.innerHTML = html;
  };

  const render = () => {
    const filtered = getFiltered();
    const pages = Math.ceil(filtered.length / PER_PAGE);
    state.page = Math.min(state.page, Math.max(pages, 1));

    const start = (state.page - 1) * PER_PAGE;
    list.innerHTML = filtered.slice(start, start + PER_PAGE).map(cardTemplate).join('');
    empty.hidden = filtered.length > 0;
    renderPagination(pages);

    // підсвічуємо обране місто на схемі
    map.querySelectorAll('.station').forEach((station) => {
      station.classList.toggle('active', station.dataset.city === state.city);
    });

    const city = cities.find(({ id }) => id === state.city);
    cityInfo.textContent = city ? `${city.name}. ${city.text} Радимо ${city.days} дні.` : defaultInfo;
  };

  const selectCity = (id) => {
    state.city = state.city === id ? '' : id;     // повторний клік знімає фільтр
    state.page = 1;
    filters.city.value = state.city;
    render();
    document.querySelector('#tours').scrollIntoView();
  };

  // ДЕЛЕГУВАННЯ ПОДІЙ: один обробник на весь список карток
  list.addEventListener('click', (event) => {
    const card = event.target.closest('.tour-card');
    if (!card) return;
    const id = Number(card.dataset.id);

    if (event.target.closest('[data-action="add"]')) {
      onAdd(id);
    } else {
      onOpen(id);                                 // клік будь-де по картці відкриває опис
    }
  });

  pager.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-page]');
    if (!button || button.disabled) return;
    state.page = Number(button.dataset.page);
    render();
    list.scrollIntoView({ block: 'start' });
  });

  filters.addEventListener('input', (event) => {
    state[event.target.name] = event.target.value;
    state.page = 1;
    render();
  });
  filters.addEventListener('submit', (event) => event.preventDefault());

  map.addEventListener('click', (event) => {
    const station = event.target.closest('.station');
    if (station) selectCity(station.dataset.city);
  });
  map.addEventListener('keydown', (event) => {
    const station = event.target.closest('.station');
    if (station && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      selectCity(station.dataset.city);
    }
  });

  render();
}
