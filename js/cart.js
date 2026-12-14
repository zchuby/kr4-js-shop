// Корзина магазина DECOTA (КР №4): localStorage, количество, сумма.

window.RakursCart = (function () {
  const STORAGE_KEY = 'decota-cart';
  const BADGE_SELECTOR = '.cart-count';

  function read() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function write(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    updateBadge();
  }

  function find(id) {
    return products.find((product) => product.id === id);
  }

  function updateBadge() {
    document.querySelectorAll(BADGE_SELECTOR).forEach((badge) => {
      const count = read().reduce((sum, item) => sum + item.quantity, 0);
      badge.textContent = count > 0 ? String(count) : '';
      badge.hidden = count === 0;
    });
  }

  function add(id) {
    const items = read();
    const existing = items.find((item) => item.id === id);
    if (existing) {
      existing.quantity += 1;
    } else {
      items.push({ id: id, quantity: 1 });
    }
    write(items);
  }

  function remove(id) {
    write(read().filter((item) => item.id !== id));
  }

  function setQuantity(id, quantity) {
    if (quantity <= 0) {
      remove(id);
      return;
    }
    write(read().map((item) => (item.id === id ? { id: id, quantity: quantity } : item)));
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
      image.alt = product.title;
      image.width = 96;
      image.height = 128;
      row.append(image);

      const info = document.createElement('div');
      info.className = 'cart-item__info';

      const title = document.createElement('h3');
      title.className = 'cart-item__title';
      title.textContent = product.title;
      info.append(title);

      const vendor = document.createElement('p');
      vendor.className = 'cart-item__vendor';
      vendor.textContent = 'арт. ' + product.vendor;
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
        window.RakursCart.setQuantity(item.id, item.quantity - 1);
        render();
        if (window.DecotaNotify) { window.DecotaNotify.info('Корзина', 'Количество обновлено'); }
      });
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'button button--secondary';
      plus.textContent = '+';
      plus.setAttribute('aria-label', 'Добавить одну штуку');
      plus.addEventListener('click', () => {
        window.RakursCart.setQuantity(item.id, item.quantity + 1);
        render();
      });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button';
      remove.textContent = 'Удалить';
      remove.addEventListener('click', () => {
        window.RakursCart.remove(item.id);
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
