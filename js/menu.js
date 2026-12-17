// Бургер-меню для планшетів і смартфонів

export function setupMenu() {
  const burger = document.querySelector('#burger');
  const nav = document.querySelector('#site-nav');

  const setOpen = (isOpen) => {
    nav.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
  };

  burger.addEventListener('click', () => {
    setOpen(!nav.classList.contains('open'));
  });

  // після вибору пункту меню закриваємо його (делегування на <nav>)
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
}
