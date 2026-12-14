// Корзина (самостоятельная доработка КР №4).
// Хранится в localStorage, считает сумму и количество, используется
// на страницах каталога, корзины и в форме заявки.

window.RakursCart = (function () {
  const STORAGE_KEY = 'rakurs-cart';
  const CART_BADGE_SELECTOR = '.cart-count';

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
    document.querySelectorAll(CART_BADGE_SELECTOR).forEach((badge) => {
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
    let items = read();

    if (quantity <= 0) {
      remove(id);
      return;
    }

    items = items.map((item) => (item.id === id ? { id: id, quantity: quantity } : item));
    write(items);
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
    return value.toLocaleString('ru-RU') + ' руб.';
  }

  return {
    read: read,
    add: add,
    remove: remove,
    setQuantity: setQuantity,
    clear: clear,
    total: total,
    find: find,
    formatPrice: formatPrice,
    updateBadge: updateBadge
  };
})();

// Отрисовка страницы корзины: cart.html.
(function () {
  const container = document.getElementById('cart-items');
  if (!container) {
    return;
  }

  const totalElement = document.getElementById('cart-total');
  const emptyElement = document.getElementById('cart-empty');
  const checkoutButton = document.getElementById('cart-checkout');

  function render() {
    const items = window.RakursCart.read();
    container.textContent = '';

    items.forEach((item) => {
      const product = window.RakursCart.find(item.id);
      if (!product) {
        return;
      }

      const row = document.createElement('div');
      row.classList.add('cart-item');

      const title = document.createElement('h3');
      title.classList.add('cart-item__title');
      title.textContent = product.title;
      row.append(title);

      const price = document.createElement('p');
      price.classList.add('cart-item__price');
      price.textContent = window.RakursCart.formatPrice(product.price) + '/час × ' + item.quantity + ' ч = ' +
        window.RakursCart.formatPrice(product.price * item.quantity);
      row.append(price);

      const controls = document.createElement('div');
      controls.classList.add('cart-item__controls');

      const minus = document.createElement('button');
      minus.classList.add('button', 'button--secondary');
      minus.type = 'button';
      minus.textContent = '−1 час';
      minus.addEventListener('click', () => {
        window.RakursCart.setQuantity(item.id, item.quantity - 1);
        render();
      });
      controls.append(minus);

      const plus = document.createElement('button');
      plus.classList.add('button', 'button--secondary');
      plus.type = 'button';
      plus.textContent = '+1 час';
      plus.addEventListener('click', () => {
        window.RakursCart.setQuantity(item.id, item.quantity + 1);
        render();
      });
      controls.append(plus);

      const remove = document.createElement('button');
      remove.classList.add('button');
      remove.type = 'button';
      remove.textContent = 'Убрать';
      remove.addEventListener('click', () => {
        window.RakursCart.remove(item.id);
        render();
      });
      controls.append(remove);

      row.append(controls);
      container.append(row);
    });

    const isEmpty = items.length === 0;
    if (emptyElement) {
      emptyElement.hidden = !isEmpty;
    }
    if (checkoutButton) {
      checkoutButton.hidden = isEmpty;
    }
    if (totalElement) {
      totalElement.textContent = isEmpty ? '' : 'Итого: ' + window.RakursCart.formatPrice(window.RakursCart.total());
    }
  }

  if (checkoutButton) {
    checkoutButton.addEventListener('click', () => {
      window.location.href = 'order.html';
    });
  }

  render();
})();
