// Личный кабинет магазина DECOTA (КР №4).
// «Вход» — имитация: имя и e-mail в localStorage; там же история заказов
// и избранное. На чистом JS, без библиотек.

window.DecotaUser = (function () {
  const USER_KEY = 'decota-user';
  const ORDERS_KEY = 'decota-orders';
  const FAVORITES_KEY = 'decota-favorites';

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed || fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getUser() {
    return readJson(USER_KEY, null);
  }

  function login(name, email) {
    writeJson(USER_KEY, { name: name, email: email });
    renderHeaderUser();
  }

  function logout() {
    localStorage.removeItem(USER_KEY);
    renderHeaderUser();
  }

  function getOrders() {
    const list = readJson(ORDERS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  // Заказ: номер, дата, состав, сумма. Возвращает созданный заказ.
  function addOrder(items, total) {
    const order = {
      id: Date.now(),
      number: 'D-' + String(Date.now()).slice(-6),
      date: new Date().toLocaleDateString('ru-RU'),
      total: total,
      items: items
    };
    writeJson(ORDERS_KEY, [order].concat(getOrders()));
    return order;
  }

  function getFavorites() {
    const list = readJson(FAVORITES_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function isFavorite(id) {
    return getFavorites().includes(id);
  }

  function toggleFavorite(id) {
    const list = getFavorites();
    const next = list.includes(id) ? list.filter((x) => x !== id) : list.concat(id);
    writeJson(FAVORITES_KEY, next);
    updateFavoritesBadge();
  }

  // Бейдж ★ в шапке: количество товаров в избранном.
  function updateFavoritesBadge() {
    document.querySelectorAll('.fav-count').forEach((badge) => {
      const count = getFavorites().length;
      badge.textContent = count > 0 ? String(count) : '';
      badge.hidden = count === 0;
    });
  }

  // Ссылка «Войти / Имя» в шапке на всех страницах.
  function renderHeaderUser() {
    const link = document.querySelector('.header-user');
    if (!link) {
      return;
    }
    const user = getUser();
    link.textContent = user ? user.name.split(' ')[0] : 'Войти';
    updateFavoritesBadge();
  }

  document.addEventListener('DOMContentLoaded', renderHeaderUser);

  return {
    getUser: getUser,
    login: login,
    logout: logout,
    getOrders: getOrders,
    addOrder: addOrder,
    getFavorites: getFavorites,
    isFavorite: isFavorite,
    toggleFavorite: toggleFavorite
  };
})();

// Страница личного кабинета: profile.html.
(function () {
  const root = document.getElementById('profile-root');
  if (!root) {
    return; // мы не на странице кабинета
  }

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function render() {
    root.textContent = '';
    const user = window.DecotaUser.getUser();

    if (!user) {
      renderLogin();
      return;
    }
    renderProfile(user);
  }

  function renderLogin() {
    const form = document.createElement('form');
    form.className = 'order-form profile-form';
    form.noValidate = true;

    const hint = document.createElement('p');
    hint.className = 'order-form__hint';
    hint.textContent = 'Войдите, чтобы видеть историю заказов и избранное.';
    form.append(hint);

    const nameField = field('Имя и фамилия *', 'profile-name', 'text', 'Мария Иванова');
    const emailField = field('E-mail *', 'profile-email', 'email', 'example@mail.ru');
    form.append(nameField.wrapper, emailField.wrapper);

    const error = document.createElement('small');
    error.className = 'order-form__error';
    error.hidden = true;
    form.append(error);

    const actions = document.createElement('div');
    actions.className = 'order-form__actions';
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'button';
    submit.textContent = 'Войти';
    actions.append(submit);
    form.append(actions);

    const note = document.createElement('p');
    note.className = 'field__hint';
    note.textContent = 'Учебный проект: данные хранятся только в вашем браузере.';
    form.append(note);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = nameField.input.value.trim();
      const email = emailField.input.value.trim();

      if (name.length < 2) {
        error.textContent = 'Укажите имя (минимум 2 символа).';
        error.hidden = false;
        return;
      }
      if (!EMAIL_RE.test(email)) {
        error.textContent = 'Укажите корректный e-mail.';
        error.hidden = false;
        return;
      }
      error.hidden = true;
      window.DecotaUser.login(name, email);
      render();
    });

    root.append(form);
  }

  function renderProfile(user) {
    const head = document.createElement('div');
    head.className = 'profile-head';

    const intro = document.createElement('div');
    const h1 = document.createElement('h2');
    h1.textContent = 'Привет, ' + user.name.split(' ')[0] + '!';
    const emailLine = document.createElement('p');
    emailLine.className = 'page-lead';
    emailLine.textContent = user.email;
    intro.append(h1, emailLine);

    const logoutButton = document.createElement('button');
    logoutButton.type = 'button';
    logoutButton.className = 'button button--secondary';
    logoutButton.textContent = 'Выйти';
    logoutButton.setAttribute('aria-label', 'Выйти из личного кабинета');
    logoutButton.addEventListener('click', () => {
      window.DecotaUser.logout();
      render();
    });

    head.append(intro, logoutButton);
    root.append(head);

    // Заказы
    const ordersSection = document.createElement('section');
    ordersSection.className = 'section';
    const ordersTitle = document.createElement('h2');
    ordersTitle.className = 'section__title';
    ordersTitle.textContent = 'Мои заказы';
    ordersSection.append(ordersTitle);

    const orders = window.DecotaUser.getOrders();
    if (orders.length === 0) {
      ordersSection.append(emptyState('Заказов пока нет', 'Оформите первый заказ — он появится здесь.', 'catalog.html', 'В каталог'));
    } else {
      orders.forEach((order) => {
        const card = document.createElement('div');
        card.className = 'order-card';

        const head2 = document.createElement('div');
        head2.className = 'order-card__head';
        const number = document.createElement('b');
        number.textContent = 'Заказ ' + order.number;
        const date = document.createElement('span');
        date.textContent = order.date;
        head2.append(number, date);

        const list = document.createElement('ul');
        list.className = 'order-card__items';
        order.items.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = item.title + (item.size ? ' (размер ' + item.size + ')' : '') +
            ' — ' + item.quantity + ' × ' + item.price.toLocaleString('ru-RU') + ' ₽';
          list.append(li);
        });

        const total = document.createElement('p');
        total.className = 'order-card__total';
        total.textContent = 'Итого: ' + order.total.toLocaleString('ru-RU') + ' ₽';

        card.append(head2, list, total);
        ordersSection.append(card);
      });
    }
    root.append(ordersSection);

    // Избранное
    const favSection = document.createElement('section');
    favSection.className = 'section';
    const favTitle = document.createElement('h2');
    favTitle.className = 'section__title';
    favTitle.textContent = 'Избранное';
    favSection.append(favTitle);

    const favorites = window.DecotaUser.getFavorites();
    if (favorites.length === 0) {
      favSection.append(emptyState('Пусто', 'Жмите ★ на карточках в каталоге — модели сохранятся здесь.', 'catalog.html', 'В каталог'));
    } else {
      const grid = document.createElement('div');
      grid.className = 'product-grid';
      favorites.forEach((id) => {
        const product = window.RakursCart ? window.RakursCart.find(id) : null;
        if (!product) {
          return;
        }
        const card = document.createElement('article');
        card.className = 'product-card';

        const image = document.createElement('img');
        image.className = 'product-card__image';
        image.src = product.image;
        image.alt = product.title;
        image.width = 516;
        image.height = 688;
        image.loading = 'lazy';
        card.append(image);

        const title = document.createElement('h3');
        title.className = 'product-card__title';
        title.textContent = product.title;
        card.append(title);

        const price = document.createElement('p');
        price.className = 'product-card__price';
        price.textContent = product.price.toLocaleString('ru-RU') + ' ₽';
        card.append(price);

        grid.append(card);
      });
      favSection.append(grid);
    }
    root.append(favSection);
  }

  function field(labelText, id, type, placeholder) {
    const wrapper = document.createElement('div');
    wrapper.className = 'order-form__field';

    const label = document.createElement('label');
    label.className = 'order-form__label';
    label.htmlFor = id;
    label.textContent = labelText;
    wrapper.append(label);

    const input = document.createElement('input');
    input.className = 'order-form__input';
    input.id = id;
    input.type = type;
    input.placeholder = placeholder;
    wrapper.append(input);

    return { wrapper, input };
  }

  function emptyState(title, text, href, button) {
    const box = document.createElement('div');
    box.className = 'catalog-empty';
    const h3 = document.createElement('h3');
    h3.textContent = title;
    const p = document.createElement('p');
    p.textContent = text;
    const link = document.createElement('a');
    link.className = 'button';
    link.href = href;
    link.textContent = button;
    box.append(h3, p, link);
    return box;
  }

  render();
})();
