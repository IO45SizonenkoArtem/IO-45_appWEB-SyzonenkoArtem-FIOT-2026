// Дрібні допоміжні функції інтерфейсу

const toast = document.querySelector('#toast');
let toastTimer;

// Коротке сповіщення внизу екрана
export function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
}

export function formatPrice(value) {
  return `${value.toLocaleString('uk-UA')} грн`;
}

export function formatHours(hours) {
  return `${String(hours).replace('.', ',')} год`;
}

// Закриття будь-якого <dialog> кнопкою з атрибутом data-close
// або кліком по затемненому фону (подія приходить на сам dialog)
export function setupDialogClosing() {
  document.addEventListener('click', (event) => {
    if (event.target.closest('[data-close]')) {
      event.target.closest('dialog').close();
    } else if (event.target.tagName === 'DIALOG') {
      event.target.close();
    }
  });
}
