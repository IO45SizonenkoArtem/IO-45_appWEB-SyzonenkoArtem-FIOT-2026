// Точка входу: підключає модулі та запускає застосунок

import { loadGuide } from './api.js';
import { Cart, setupCartView } from './cart.js';
import { setupCatalog } from './catalog.js';
import { openTourModal } from './modal.js';
import { setupAuth } from './auth.js';
import { setupMenu } from './menu.js';
import { setupRequestForm } from './request-form.js';
import { showToast, setupDialogClosing } from './ui.js';

setupMenu();
setupDialogClosing();
setupRequestForm({ showToast });
const auth = setupAuth({ showToast });

try {
  const { cities, tours } = await loadGuide();
  const cart = new Cart(tours);
  const cityName = (id) => cities.find((city) => city.id === id).name;

  const addToCart = (id) => {
    cart.add(id);
    const tour = tours.find((item) => item.id === id);
    showToast(`«${tour.title}» у кошику`);
  };

  setupCartView(cart, { ...auth, showToast });
  setupCatalog({
    cities,
    tours,
    onAdd: addToCart,
    onOpen: (id) => {
      const tour = tours.find((item) => item.id === id);
      openTourModal(tour, cityName(tour.city), addToCart);
    },
  });
} catch (error) {
  console.error(error);
  document.querySelector('#tours-empty').hidden = false;
  document.querySelector('#tours-empty').textContent =
    'Не вдалося завантажити каталог. Відкрийте сайт через Live Server або GitHub Pages.';
}
