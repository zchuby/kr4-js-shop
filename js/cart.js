// Корзина магазина DECOTA (КР №4): localStorage, количество, сумма.
// Позиция корзины = товар + размер: один товар в разных размерах — разные строки.

window.RakursCart = (function () {
  const STORAGE_KEY = 'decota-cart';
  const BADGE_SELECTOR = '.cart-count';

  function find(id) {
    return typeof products !== 'undefined' ? products.find((product) => product.id === id) : null;
  }

  function read() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) {
        return [];
      }
      // Старые записи без размера мигрируем: берём первый размер товара.
      return parsed
        .map((item) => {
          if (item && typeof item.id === 'number' && item.quantity > 0) {
            if (item.size) {
              return item;
            }
            const product = find(item.id);
            return { id: item.id, size: product && product.sizes ? product.sizes[0] : 'S', quantity: item.quantity };
          }
          return null;
        })
        .filter(Boolean);
    } catch (error) {
      return [];
    }
  }

  function write(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    updateBadge();
  }

  function updateBadge() {
    document.querySelectorAll(BADGE_SELECTOR).forEach((badge) => {
      const count = read().reduce((sum, item) => sum + item.quantity, 0);
      badge.textContent = count > 0 ? String(count) : '';
      badge.hidden = count === 0;
    });
  }

  function add(id, size) {
    const currentSize = size || 'S';
    const items = read();
    const existing = items.find((item) => item.id === id && item.size === currentSize);
    if (existing) {
      existing.quantity += 1;
    } else {
      items.push({ id: id, size: currentSize, quantity: 1 });
    }
    write(items);
  }

  function remove(id, size) {
    write(read().filter((item) => !(item.id === id && item.size === size)));
  }

  function setQuantity(id, size, quantity) {
    if (quantity <= 0) {
      remove(id, size);
      return;
    }
    write(read().map((item) => (item.id === id && item.size === size ? { id: id, size: size, quantity: quantity } : item)));
  }

  function clear() {
    write([]);
  }

  function total() {
    return read().reduce((sum, item) => {
      const product = find(item.id);
      return product ? sum + product.price * item.quantity : sum;
    }, 0);
  }

  function formatPrice(value) {
    return value.toLocaleString('ru-RU') + ' ₽';
  }

  return {
    read: read, add: add, remove: remove, setQuantity: setQuantity,
    clear: clear, total: total, find: find, formatPrice: formatPrice, updateBadge: updateBadge
  };
})();

// Отрисовка корзины на странице cart.html: состав + итог + синхронизация с формой.
(function () {
  const container = document.getElementById('cart-items');
  if (!container) {
    return;
  }
  const totalElement = document.getElementById('cart-total');
  const emptyElement = document.getElementById('cart-empty');
  const checkout = document.getElementById('checkout-section');

  function render() {
    const items = window.RakursCart.read();
    container.textContent = '';

    items.forEach((item) => {
      const product = window.RakursCart.find(item.id);
      if (!product) {
        return;
      }
      const row = document.createElement('div');
      row.className = 'cart-item';

      const image = document.createElement('img');
      image.className = 'cart-item__image';
      image.src = product.image;
      image.alt = 'Миниатюра товара: ' + product.title + ', размер ' + item.size;
      image.width = 96;
      image.height = 128;
      row.append(image);

      const info = document.createElement('div');
      info.className = 'cart-item__info';

      // Название ведёт на страницу товара.
      const title = document.createElement('h3');
      title.className = 'cart-item__title';
      const titleLink = document.createElement('a');
      titleLink.href = 'product.html?id=' + product.id;
      titleLink.textContent = product.title;
      title.append(titleLink);
      info.append(title);

      const vendor = document.createElement('p');
      vendor.className = 'cart-item__vendor';
      vendor.textContent = 'арт. ' + product.vendor + ' · размер ' + item.size;
      info.append(vendor);

      const price = document.createElement('p');
      price.className = 'cart-item__price';
      price.textContent = window.RakursCart.formatPrice(product.price) + ' × ' + item.quantity + ' шт = ' +
        window.RakursCart.formatPrice(product.price * item.quantity);
      info.append(price);

      const controls = document.createElement('div');
      controls.className = 'cart-item__controls';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'button button--secondary';
      minus.textContent = '−';
      minus.setAttribute('aria-label', 'Убрать одну штуку');
      minus.addEventListener('click', () => {
        window.RakursCart.setQuantity(item.id, item.size, item.quantity - 1);
        render();
        if (window.DecotaNotify) { window.DecotaNotify.info('Корзина', 'Количество обновлено'); }
      });
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'button button--secondary';
      plus.textContent = '+';
      plus.setAttribute('aria-label', 'Добавить одну штуку');
      plus.addEventListener('click', () => {
        window.RakursCart.setQuantity(item.id, item.size, item.quantity + 1);
        render();
      });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button';
      remove.textContent = 'Удалить';
      remove.setAttribute('aria-label', 'Удалить ' + product.title + ' из корзины');
      remove.addEventListener('click', () => {
        window.RakursCart.remove(item.id, item.size);
        render();
        if (window.DecotaNotify) { window.DecotaNotify.info('Корзина', 'Товар удалён'); }
      });
      controls.append(minus, plus, remove);
      info.append(controls);

      row.append(info);
      container.append(row);
    });

    const isEmpty = items.length === 0;
    if (emptyElement) {
      emptyElement.hidden = !isEmpty;
    }
    if (checkout) {
      checkout.hidden = isEmpty;
    }
    if (totalElement) {
      totalElement.textContent = isEmpty ? '' : 'Итого: ' + window.RakursCart.formatPrice(window.RakursCart.total());
    }
  }

  document.addEventListener('cart:changed', render);

  render();
})();
