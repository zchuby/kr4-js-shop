// Страница товара (КР №4): product.html?id=N — характеристики, размеры,
// добавление в корзину, избранное, сравнение, похожие модели.

(function () {
  const root = document.getElementById('product-root');
  if (!root || typeof products === 'undefined') {
    return;
  }

  const id = Number(new URLSearchParams(window.location.search).get('id'));
  const product = products.find((item) => item.id === id);

  if (!product) {
    const empty = document.createElement('div');
    empty.className = 'catalog-empty';
    const h2 = document.createElement('h2');
    h2.textContent = 'Товар не найден';
    const p = document.createElement('p');
    p.textContent = 'Модели с номером ' + id + ' не существует — возможно, она была удалена.';
    const link = document.createElement('a');
    link.className = 'button';
    link.href = 'catalog.html';
    link.textContent = 'Вернуться в каталог';
    empty.append(h2, p, link);
    root.append(empty);
    return;
  }

  const category = CATEGORIES.find((item) => item.id === product.category);
  let selectedSize = product.sizes.includes('S') ? 'S' : product.sizes[0];

  const format = (value) => value.toLocaleString('ru-RU') + ' ₽';

  // Заголовок страницы и «вы находитесь» в хлебных крошках.
  document.title = product.title + ' — DECOTA';
  const crumbCurrent = document.querySelector('.breadcrumbs__item--current');
  if (crumbCurrent) {
    crumbCurrent.textContent = product.title;
  }

  const page = document.createElement('div');
  page.className = 'product-page';

  // Левая колонка: большое фото.
  const image = document.createElement('img');
  image.className = 'product-page__image';
  image.src = product.image;
  image.alt = product.title + ' — большое фото товара DECOTA, размеры ' +
    product.sizes.join(', ') + ', артикул ' + product.vendor;
  image.width = 516;
  image.height = 688;
  page.append(image);

  // Правая колонка: информация.
  const info = document.createElement('div');
  info.className = 'product-page__info';

  const cat = document.createElement('p');
  cat.className = 'product-card__category';
  cat.textContent = (category ? category.title : product.category) + ' · арт. ' + product.vendor;
  info.append(cat);

  const title = document.createElement('h1');
  title.className = 'product-page__title';
  title.textContent = product.title;
  info.append(title);

  const price = document.createElement('p');
  price.className = 'product-page__price';
  price.textContent = format(product.price);
  if (product.oldPrice > product.price) {
    const old = document.createElement('span');
    old.className = 'product-card__old-price';
    old.textContent = format(product.oldPrice);
    price.append(' ', old);
  }
  info.append(price);

  const status = document.createElement('p');
  status.className = product.isAvailable ? 'product-card__status' : 'product-card__status product-card__status--busy';
  status.textContent = product.isAvailable ? 'В наличии' : 'Нет в наличии';
  info.append(status);

  const desc = document.createElement('p');
  desc.className = 'product-page__description';
  desc.textContent = product.description;
  info.append(desc);

  // Характеристики.
  const specs = document.createElement('table');
  specs.className = 'specs';
  const caption = document.createElement('caption');
  caption.textContent = 'Характеристики';
  specs.append(caption);
  const tbody = document.createElement('tbody');
  [
    ['Категория', category ? category.title : product.category],
    ['Артикул', product.vendor],
    ['Размеры', product.sizes.join(', ')],
    ['Состав', product.description],
    ['Статус', product.isAvailable ? 'в наличии' : 'нет в наличии']
  ].forEach(([name, value]) => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.setAttribute('scope', 'row');
    th.textContent = name;
    const td = document.createElement('td');
    td.textContent = value;
    tr.append(th, td);
    tbody.append(tr);
  });
  specs.append(tbody);
  info.append(specs);

  // Выбор размера.
  const picker = document.createElement('fieldset');
  picker.className = 'size-picker';
  const legend = document.createElement('legend');
  legend.textContent = 'Размер';
  picker.append(legend);
  product.sizes.forEach((size) => {
    const label = document.createElement('label');
    label.className = size === selectedSize ? 'size-chip size-chip--active' : 'size-chip';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'product-size';
    input.value = size;
    input.checked = size === selectedSize;
    input.addEventListener('change', () => {
      selectedSize = size;
      picker.querySelectorAll('.size-chip').forEach((chip) => chip.classList.remove('size-chip--active'));
      label.classList.add('size-chip--active');
    });
    const text = document.createElement('span');
    text.textContent = size;
    label.append(input, text);
    picker.append(label);
  });
  info.append(picker);

  // Действия: корзина, избранное, сравнение.
  const actions = document.createElement('div');
  actions.className = 'product-card__actions product-page__actions';

  const toCart = document.createElement('button');
  toCart.type = 'button';
  toCart.className = 'button';
  toCart.textContent = 'Добавить в корзину';
  toCart.disabled = !product.isAvailable;
  toCart.addEventListener('click', () => {
    if (window.RakursCart) {
      window.RakursCart.add(product.id, selectedSize);
      if (window.DecotaNotify) {
        window.DecotaNotify.success('В корзину', product.title + ' · размер ' + selectedSize);
      }
    }
  });
  actions.append(toCart);

  const toCartPage = document.createElement('a');
  toCartPage.className = 'button button--secondary';
  toCartPage.href = 'cart.html';
  toCartPage.textContent = 'Перейти в корзину';
  actions.append(toCartPage);

  const isFavorite = window.DecotaUser && window.DecotaUser.isFavorite(product.id);
  const fav = document.createElement('button');
  fav.type = 'button';
  fav.className = 'button button--secondary';
  fav.setAttribute('aria-pressed', String(Boolean(isFavorite)));
  fav.textContent = isFavorite ? '★ В избранном' : '☆ В избранное';
  fav.addEventListener('click', () => {
    if (!window.DecotaUser) {
      return;
    }
    window.DecotaUser.toggleFavorite(product.id);
    const now = window.DecotaUser.isFavorite(product.id);
    fav.textContent = now ? '★ В избранном' : '☆ В избранное';
    fav.setAttribute('aria-pressed', String(now));
  });
  actions.append(fav);

  const compare = document.createElement('button');
  compare.type = 'button';
  compare.className = 'button button--secondary';
  const inCompare = window.DecotaCompare && window.DecotaCompare.read().includes(product.id);
  compare.textContent = inCompare ? '✓ В сравнении' : '⇄ Сравнить';
  compare.addEventListener('click', () => {
    if (!window.DecotaCompare) {
      return;
    }
    window.DecotaCompare.toggle(product.id);
    const now = window.DecotaCompare.read().includes(product.id);
    compare.textContent = now ? '✓ В сравнении' : '⇄ Сравнить';
  });
  actions.append(compare);

  info.append(actions);
  page.append(info);
  root.append(page);

  // Похожие модели той же категории.
  const similar = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  if (similar.length > 0) {
    const section = document.createElement('section');
    section.className = 'section';
    const h2 = document.createElement('h2');
    h2.className = 'section__title';
    h2.textContent = 'Похожие модели';
    section.append(h2);

    const grid = document.createElement('div');
    grid.className = 'product-grid';
    similar.forEach((p) => {
      const card = document.createElement('article');
      card.className = 'product-card';

      const img = document.createElement('img');
      img.className = 'product-card__image';
      img.src = p.thumb || p.image;
      img.alt = p.title + ' — фото похожей модели DECOTA';
      img.width = 360;
      img.height = 480;
      img.loading = 'lazy';
      img.decoding = 'async';
      card.append(img);

      const catLine = document.createElement('p');
      catLine.className = 'product-card__category';
      const c = CATEGORIES.find((x) => x.id === p.category);
      catLine.textContent = c ? c.title : p.category;
      card.append(catLine);

      const t = document.createElement('h3');
      t.className = 'product-card__title';
      const tLink = document.createElement('a');
      tLink.href = 'product.html?id=' + p.id;
      tLink.textContent = p.title;
      t.append(tLink);
      card.append(t);

      const pr = document.createElement('p');
      pr.className = 'product-card__price';
      pr.textContent = format(p.price);
      card.append(pr);

      grid.append(card);
    });
    section.append(grid);
    root.append(section);
  }
})();
