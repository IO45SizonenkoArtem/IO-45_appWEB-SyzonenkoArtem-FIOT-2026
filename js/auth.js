// Вікно авторизації: вхід і реєстрація з перевіркою даних.
// Сервера немає, тому користувачі зберігаються в localStorage.
// Пароль не зберігається у відкритому вигляді: лише його SHA-256 хеш.

import { load, save, remove } from './storage.js';
import { rules, showErrors } from './validation.js';

const USERS_KEY = 'mandry-users';
const SESSION_KEY = 'mandry-session';

async function hashPassword(email, password) {
  const bytes = new TextEncoder().encode(`${email}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function setupAuth({ showToast }) {
  const dialog = document.querySelector('#auth-modal');
  const form = document.querySelector('#auth-form');
  const openButton = document.querySelector('#auth-open');
  const submitButton = document.querySelector('#auth-submit');
  let mode = 'login';

  const getUser = () => load(SESSION_KEY, null);

  const updateHeader = () => {
    const user = getUser();
    openButton.textContent = user ? `Вийти (${user.name})` : 'Увійти';
  };

  const setMode = (newMode) => {
    mode = newMode;
    dialog.querySelectorAll('.tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.tab === mode);
    });
    form.querySelectorAll('[data-register]').forEach((field) => {
      field.hidden = mode === 'login';
    });
    form.password.autocomplete = mode === 'login' ? 'current-password' : 'new-password';
    submitButton.textContent = mode === 'login' ? 'Увійти' : 'Зареєструватися';
    showErrors(form, {});
  };

  const open = (message) => {
    form.reset();
    setMode('login');
    dialog.showModal();
    if (message) showToast(message);
  };

  const validate = () => {
    const values = Object.fromEntries(new FormData(form));
    const email = values.email.trim().toLowerCase();
    const errors = {
      email: rules.email(email),
      password: rules.password(values.password),
    };
    if (mode === 'register') {
      errors.name = rules.name(values.name.trim());
      if (values.confirm !== values.password) errors.confirm = 'Паролі не збігаються';
    }
    return { values: { ...values, email, name: values.name.trim() }, errors };
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const { values, errors } = validate();
    if (!showErrors(form, errors)) return;

    const users = load(USERS_KEY, []);
    const user = users.find((entry) => entry.email === values.email);
    const hash = await hashPassword(values.email, values.password);

    if (mode === 'register') {
      if (user) {
        showErrors(form, { email: 'Цю пошту вже зареєстровано' });
        return;
      }
      users.push({ name: values.name, email: values.email, hash });
      save(USERS_KEY, users);
      save(SESSION_KEY, { name: values.name, email: values.email });
      showToast(`Вітаємо, ${values.name}! Обліковий запис створено.`);
    } else {
      if (!user || user.hash !== hash) {
        showErrors(form, { password: 'Неправильна пошта або пароль' });
        return;
      }
      save(SESSION_KEY, { name: user.name, email: user.email });
      showToast(`З поверненням, ${user.name}!`);
    }

    dialog.close();
    updateHeader();
  });

  // перевірка поля одразу після виходу з нього
  form.addEventListener('focusout', (event) => {
    const field = event.target.name;
    if (!field || !event.target.value) return;
    const { errors } = validate();
    const span = form.querySelector(`[data-error="${field}"]`);
    if (span) {
      span.textContent = errors[field] || '';
      event.target.classList.toggle('invalid', Boolean(errors[field]));
    }
  });

  dialog.querySelector('.tabs').addEventListener('click', (event) => {
    const tab = event.target.closest('.tab');
    if (tab) setMode(tab.dataset.tab);
  });

  openButton.addEventListener('click', () => {
    if (getUser()) {
      remove(SESSION_KEY);
      updateHeader();
      showToast('Ви вийшли з облікового запису');
    } else {
      open();
    }
  });

  updateHeader();
  return { isLoggedIn: () => Boolean(getUser()), requestLogin: open };
}
