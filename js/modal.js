// Модальная карточка товара (КР №4): описание, состав, размеры, добавление в корзину.
// Используется нативный <dialog>: Esc закрывает, фокус в ловушке.

(function () {
  const dialog = document.getElementById('product-dialog');
  if (!dialog) {
    return;
  }

  const body = document.getElementById('product-dialog-body');
  let lastFocused = null;

  function build(product) {
    const category = CATEGORIES.find((item) => item.id === product.category);
    body.textContent = '';

    const image = document.createElement('img');
    image.className = 'product-dialog__image';
    image.src = product.image;
    image.alt = product.title + ' — ' + product.vendor;
    image.width = 516;
    image.height = 688;
    body.append(image);

    const info = document.createElement('div');
    info.className = 'product-dialog__info';

    const cat = document.createElement('p');
    cat.className = 'product-card__category';
    cat.textContent = (category ? category.title : '') + ' · арт. ' + product.vendor;
    info.append(cat);

    const title = document.createElement('h2');
    title.textContent = product.title;
    info.append(title);

    const price = document.createElement('p');
    price.className = 'product-card__price';
    price.textContent = product.price.toLocaleString('ru-RU') + ' ₽';
    if (product.oldPrice > product.price) {
      const old = document.createElement('span');
      old.className = 'product-card__old-price';
      old.textContent = product.oldPrice.toLocaleString('ru-RU') + ' ₽';
      price.append(' ', old);
    }
    info.append(price);

    const desc = document.createElement('p');
    desc.className = 'product-dialog__description';
    desc.textContent = product.description;
    info.append(desc);

    const sizes = document.createElement('form');
    sizes.className = 'product-dialog__sizes';
    const legend = document.createElement('span');
    legend.className = 'product-dialog__sizes-label';
    legend.textContent = 'Размер';
    sizes.append(legend);
    product.sizes.forEach((size, index) => {
      const label = document.createElement('label');
      label.className = 'size-chip';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'dialog-size';
      input.value = size;
      if (index === 1) {
        input.checked = true;
      }
      const text = document.createElement('span');
      text.textContent = size;
      label.append(input, text);
      sizes.append(label);
    });
    info.append(sizes);

    const actions = document.createElement('div');
    actions.className = 'product-card__actions';
    const toCart = document.createElement('button');
    toCart.type = 'button';
    toCart.className = 'button';
    toCart.textContent = 'Добавить в корзину';
    toCart.addEventListener('click', () => {
      if (window.RakursCart) {
        window.RakursCart.add(product.id);
        dialog.close();
      }
    });
    actions.append(toCart);
    info.append(actions);

    body.append(info);
  }

  window.DecotaProductModal = {
    open(productId) {
      const product = products.find((item) => item.id === productId);
      if (!product) {
        return;
      }
      build(product);
      lastFocused = document.activeElement;
      dialog.showModal();
    }
  };

  document.getElementById('product-dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    if (lastFocused) {
      lastFocused.focus();
    }
  });
})();
