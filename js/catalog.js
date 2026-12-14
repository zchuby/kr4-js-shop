// Каталог магазина DECOTA (КР №4): генерация карточек, поиск, фильтрация, сортировка.

(function () {
  const grid = document.querySelector('.product-grid[data-catalog]');
  const searchInput = document.getElementById('catalog-search');
  const categorySelect = document.getElementById('catalog-category');
  const sortSelect = document.getElementById('catalog-sort');
  const countElement = document.getElementById('catalog-count');
  const emptyElement = document.getElementById('catalog-empty');

  if (!grid) {
    return; // на этой странице каталога нет
  }

  const state = {
    query: '',
    category: 'all',
    sort: 'default',
    favoritesOnly: new URLSearchParams(window.location.search).get('favorites') === '1'
  };

  function getVisibleProducts() {
    const query = state.query.trim().toLowerCase();

    let visible = products.filter((product) => {
      const haystack = (product.title + ' ' + product.vendor + ' ' + product.description).toLowerCase();
      const matchesQuery = haystack.includes(query);
      const matchesCategory = state.category === 'all' || product.category === state.category;
      const matchesFavorites = !state.favoritesOnly ||
        (typeof window.DecotaUser !== 'undefined' && window.DecotaUser.isFavorite(product.id));
      return matchesQuery && matchesCategory && matchesFavorites;
    });

    if (state.sort === 'price-asc') {
      visible = [...visible].sort((a, b) => a.price - b.price);
    } else if (state.sort === 'price-desc') {
      visible = [...visible].sort((a, b) => b.price - a.price);
    } else if (state.sort === 'title') {
      visible = [...visible].sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    }

    return visible;
  }

  function createCard(product) {
    const card = document.createElement('article');
    card.classList.add('product-card');

    // Избранное: ★ в углу карточки.
    const favorite = document.createElement('button');
    favorite.type = 'button';
    const isFav = window.DecotaUser && window.DecotaUser.isFavorite(product.id);
    favorite.className = isFav ? 'product-card__favorite product-card__favorite--active' : 'product-card__favorite';
    favorite.setAttribute('aria-pressed', String(Boolean(isFav)));
    favorite.setAttribute('aria-label', isFav ? 'Убрать из избранного' : 'Добавить в избранное');
    favorite.dataset.favoriteId = String(product.id);
    favorite.textContent = isFav ? '★' : '☆';
    card.append(favorite);

    const category = CATEGORIES.find((item) => item.id === product.category);

    const image = document.createElement('img');
    image.classList.add('product-card__image');
    // Карточка грузит лёгкое 360px-превью; полный размер — в модалке товара.
    image.src = product.thumb || product.image;
    image.alt = product.title + ' — фото товара DECOTA, категория «' +
      (category ? category.title : product.category) + '», артикул ' + product.vendor;
    image.width = 360;
    image.height = 480;
    image.loading = 'lazy';
    image.decoding = 'async';
    card.append(image);

    if (product.oldPrice > product.price) {
      const badge = document.createElement('span');
      badge.classList.add('product-card__badge');
      badge.textContent = '−' + Math.round((1 - product.price / product.oldPrice) * 100) + '%';
      card.append(badge);
    }

    const categoryLine = document.createElement('p');
    categoryLine.classList.add('product-card__category');
    categoryLine.textContent = category ? category.title : product.category;
    card.append(categoryLine);

    const title = document.createElement('h3');
    title.classList.add('product-card__title');
    // Заголовок ведёт на страницу товара.
    const titleLink = document.createElement('a');
    titleLink.href = 'product.html?id=' + product.id;
    titleLink.textContent = product.title;
    title.append(titleLink);
    card.append(title);

    const price = document.createElement('p');
    price.classList.add('product-card__price');
    price.textContent = product.price.toLocaleString('ru-RU') + ' ₽';
    if (product.oldPrice > product.price) {
      const old = document.createElement('span');
      old.classList.add('product-card__old-price');
      old.textContent = product.oldPrice.toLocaleString('ru-RU') + ' ₽';
      price.append(' ', old);
    }
    card.append(price);

    const actions = document.createElement('div');
    actions.classList.add('product-card__actions');

    // «Подробнее» — ссылка на страницу товара.
    const details = document.createElement('a');
    details.classList.add('button', 'button--secondary', 'product-card__button');
    details.href = 'product.html?id=' + product.id;
    details.textContent = 'Подробнее';
    actions.append(details);

    const toCart = document.createElement('button');
    toCart.classList.add('button', 'product-card__button');
    toCart.type = 'button';
    toCart.textContent = 'В корзину';
    toCart.dataset.cartId = String(product.id);
    if (!product.isAvailable) {
      toCart.disabled = true;
    }
    actions.append(toCart);

    // Кнопка «⇄ Сравнить»: компактная, состояние подтянет compare.js.
    const compare = document.createElement('button');
    compare.type = 'button';
    compare.className = 'product-card__compare';
    compare.dataset.compareId = String(product.id);
    compare.setAttribute('aria-label', 'Добавить к сравнению');
    compare.textContent = '⇄';
    actions.append(compare);

    card.append(actions);
    return card;
  }

  function render() {
    const visible = getVisibleProducts();
    grid.textContent = '';

    visible.forEach((product) => {
      grid.append(createCard(product));
    });

    if (countElement) {
      countElement.textContent = 'Найдено моделей: ' + visible.length;
    }
    if (emptyElement) {
      emptyElement.hidden = visible.length !== 0;
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.query = searchInput.value;
      render();
    });
  }
  if (categorySelect) {
    categorySelect.addEventListener('change', () => {
      state.category = categorySelect.value;
      render();
    });
  }
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      state.sort = sortSelect.value;
      render();
    });
  }

  // Чекбокс «Только избранное» (включается и ссылкой ★ из шапки: ?favorites=1).
  const favoritesCheckbox = document.getElementById('catalog-favorites');
  if (favoritesCheckbox) {
    favoritesCheckbox.checked = state.favoritesOnly;
    favoritesCheckbox.addEventListener('change', () => {
      state.favoritesOnly = favoritesCheckbox.checked;
      render();
    });
  }

  const resetButton = document.getElementById('catalog-reset');
  if (resetButton) {
    resetButton.addEventListener('click', () => {
      state.query = '';
      state.category = 'all';
      state.sort = 'default';
      state.favoritesOnly = false;
      if (searchInput) searchInput.value = '';
      if (categorySelect) categorySelect.value = 'all';
      if (sortSelect) sortSelect.value = 'default';
      if (favoritesCheckbox) favoritesCheckbox.checked = false;
      render();
    });
  }

  // Делегирование: избранное, «В корзину» (через выбор размера).
  grid.addEventListener('click', (event) => {
    const favButton = event.target.closest('[data-favorite-id]');
    if (favButton && window.DecotaUser) {
      window.DecotaUser.toggleFavorite(Number(favButton.dataset.favoriteId));
      render();
      return;
    }
    const cartButton = event.target.closest('[data-cart-id]');
    if (cartButton && window.DecotaSizeModal) {
      window.DecotaSizeModal.open(Number(cartButton.dataset.cartId));
    }
  });

  // Первый рендер — по DOMContentLoaded, когда user.js уже определил избранное
  // (defer-скрипты исполняются до события, но в порядке подключения).
  if (document.readyState === 'complete') {
    render();
  } else {
    document.addEventListener('DOMContentLoaded', render);
  }
})();
