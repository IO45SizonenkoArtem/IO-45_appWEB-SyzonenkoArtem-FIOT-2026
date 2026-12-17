// Перевірка даних форм. Кожна функція повертає текст помилки або порожній рядок.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_PATTERN = /^[A-Za-zА-Яа-яІіЇїЄєҐґ' -]{2,40}$/;

export const rules = {
  name: (value) => {
    if (!value) return "Вкажіть ім'я";
    if (!NAME_PATTERN.test(value)) return "Від 2 до 40 літер, без цифр";
    return '';
  },
  email: (value) => {
    if (!value) return 'Вкажіть електронну пошту';
    if (!EMAIL_PATTERN.test(value)) return 'Формат: name@example.com';
    return '';
  },
  password: (value) => {
    if (!value) return 'Вкажіть пароль';
    if (value.length < 8) return 'Щонайменше 8 символів';
    if (!/\d/.test(value) || !/[A-Za-zА-Яа-яІіЇїЄєҐґ]/.test(value)) return 'Потрібні і літери, і цифри';
    return '';
  },
};

// Показує помилки під полями форми; повертає true, якщо помилок немає
export function showErrors(form, errors) {
  let isValid = true;
  form.querySelectorAll('[data-error]').forEach((span) => {
    const message = errors[span.dataset.error] || '';
    const input = form.elements[span.dataset.error];
    span.textContent = message;
    input.classList.toggle('invalid', Boolean(message));
    input.setAttribute('aria-invalid', String(Boolean(message)));
    if (message && isValid) {
      input.focus();
      isValid = false;
    }
  });
  return isValid;
}
