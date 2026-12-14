// Каталог (КР №4): генерация карточек, поиск, фильтрация и сортировка.
// Карточки создаются через createElement и заполняются через textContent —
// innerHTML для пользовательских данных не используется.

(function () {
  const grid = document.querySelector('.catalog-products .product-grid, .product-grid[data-catalog]');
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
    sort: 'default'
  };

  // Приводит массив товаров в соответствие с текущим состоянием панели.
  function getVisibleProducts() {
    const query = state.query.trim().toLowerCase();

    let visible = products.filter((product) => {
      const matchesQuery = product.title.toLowerCase().includes(query);
      const matchesCategory = state.category === 'all' || product.category === state.category;
      return matchesQuery && matchesCategory;
    });

    // Сортировка применяется к копии массива, исходный порядок не меняется.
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
    if (product.isAvailable) {
      card.classList.add('product-card--new');
    } else {
      card.classList.add('product-card--out-of-stock');
    }

    const category = CATEGORIES.find((item) => item.id === product.category);

    const badge = document.createElement('span');
    badge.classList.add('product-card__badge');
    if (product.isAvailable) {
      badge.classList.add('product-card__badge--new');
      badge.textContent = 'Свободен';
    } else {
      badge.textContent = 'Занят';
    }
    card.append(badge);

    const categoryLine = document.createElement('p');
    categoryLine.classList.add('product-card__category');
    categoryLine.textContent = category ? category.title : product.category;
    card.append(categoryLine);

    const image = document.createElement('img');
    image.classList.add('product-card__image');
    image.src = product.image;
    image.alt = product.title + ' — ' + product.description;
    image.width = 640;
    image.height = 427;
    image.loading = 'lazy';
    card.append(image);

    const title = document.createElement('h3');
    title.classList.add('product-card__title');
    title.textContent = product.title;
    card.append(title);

    const description = document.createElement('p');
    description.classList.add('product-card__description');
    description.textContent = product.area + ' · ' + product.description;
    card.append(description);

    const price = document.createElement('p');
    price.classList.add('product-card__price');
    price.textContent = 'от ' + product.price + ' руб./час';
    card.append(price);

    const actions = document.createElement('div');
    actions.classList.add('product-card__actions');

    const details = document.createElement('a');
    details.classList.add('product-card__link');
    details.href = 'product.html';
    details.textContent = 'Подробнее';
    actions.append(details);

    const toCart = document.createElement('button');
    toCart.classList.add('button', 'button--secondary', 'product-card__button');
    toCart.type = 'button';
    toCart.textContent = 'В корзину';
    toCart.dataset.productId = String(product.id);
    if (!product.isAvailable) {
      toCart.disabled = true;
    }
    actions.append(toCart);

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
      countElement.textContent = 'Найдено залов: ' + visible.length;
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

  const resetButton = document.getElementById('catalog-reset');

  if (resetButton) {
    resetButton.addEventListener('click', () => {
      state.query = '';
      state.category = 'all';
      state.sort = 'default';

      if (searchInput) {
        searchInput.value = '';
      }
      if (categorySelect) {
        categorySelect.value = 'all';
      }
      if (sortSelect) {
        sortSelect.value = 'default';
      }

      render();
    });
  }

  // Делегирование: кнопки «В корзину» внутри сетки карточек.
  grid.addEventListener('click', (event) => {
    const button = event.target.closest('.product-card__button');
    if (!button || !window.RakursCart) {
      return;
    }
    window.RakursCart.add(Number(button.dataset.productId));
  });

  render();
})();
