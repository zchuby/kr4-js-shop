// Модальное окно выбора размера при добавлении в корзину (КР №4).
// Нативный <dialog>: Esc закрывает, клик по фону тоже.

window.DecotaSizeModal = (function () {
  let dialog = null;

  function ensureDom() {
    if (dialog) {
      return;
    }
    dialog = document.createElement('dialog');
    dialog.className = 'size-dialog';
    dialog.setAttribute('aria-label', 'Выбор размера');
    document.body.appendChild(dialog);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  function open(productId) {
    const product = typeof products !== 'undefined' ? products.find((item) => item.id === productId) : null;
    if (!product) {
      return;
    }
    ensureDom();

    let selected = product.sizes.includes('S') ? 'S' : product.sizes[0];

    dialog.textContent = '';

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'size-dialog__close';
    close.setAttribute('aria-label', 'Закрыть');
    close.textContent = '×';
    close.addEventListener('click', () => dialog.close());
    dialog.append(close);

    const title = document.createElement('h2');
    title.textContent = product.title;
    dialog.append(title);

    const price = document.createElement('p');
    price.className = 'size-dialog__price';
    price.textContent = product.price.toLocaleString('ru-RU') + ' ₽';
    dialog.append(price);

    const picker = document.createElement('fieldset');
    picker.className = 'size-picker';
    const legend = document.createElement('legend');
    legend.textContent = 'Выберите размер';
    picker.append(legend);
    product.sizes.forEach((size) => {
      const label = document.createElement('label');
      label.className = size === selected ? 'size-chip size-chip--active' : 'size-chip';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'size-modal';
      input.value = size;
      input.checked = size === selected;
      input.addEventListener('change', () => {
        selected = size;
        picker.querySelectorAll('.size-chip').forEach((chip) => chip.classList.remove('size-chip--active'));
        label.classList.add('size-chip--active');
      });
      const text = document.createElement('span');
      text.textContent = size;
      label.append(input, text);
      picker.append(label);
    });
    dialog.append(picker);

    const actions = document.createElement('div');
    actions.className = 'order-form__actions';
    const confirm = document.createElement('button');
    confirm.type = 'button';
    confirm.className = 'button';
    confirm.textContent = 'Добавить в корзину';
    confirm.addEventListener('click', () => {
      if (window.RakursCart) {
        window.RakursCart.add(product.id, selected);
        if (window.DecotaNotify) {
          window.DecotaNotify.success('В корзину', product.title + ' · размер ' + selected);
        }
      }
      dialog.close();
    });
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'button button--secondary';
    cancel.textContent = 'Отмена';
    cancel.addEventListener('click', () => dialog.close());
    actions.append(confirm, cancel);
    dialog.append(actions);

    dialog.showModal();
  }

  return { open: open };
})();
