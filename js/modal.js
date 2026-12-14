// Модальное окно быстрого заказа (КР №4).
// Открытие и закрытие, подстановка названия зала, focus trap
// и возврат фокуса на кнопку после закрытия.

(function () {
  const quickDialog = document.getElementById('quick-order-dialog');
  const quickButton = document.querySelector('.product__quick-button');
  const closeQuickDialogButton = document.getElementById('close-quick-dialog');
  const quickOrderProduct = document.getElementById('quick-order-product');
  const selectedProductInput = document.getElementById('selected-product');

  if (!quickDialog) {
    return;
  }

  if (quickButton) {
    quickButton.addEventListener('click', () => {
      if (selectedProductInput) {
        selectedProductInput.value = quickButton.dataset.product;
      }

      if (quickOrderProduct) {
        quickOrderProduct.textContent = 'Вы бронируете: ' + quickButton.dataset.product;
      }

      quickDialog.showModal();

      const firstField = quickDialog.querySelector('input:not([type="hidden"])');

      if (firstField) {
        firstField.focus();
      }
    });
  }

  if (closeQuickDialogButton) {
    closeQuickDialogButton.addEventListener('click', () => {
      quickDialog.close();
    });
  }

  // Закрытие по клику на затемнение вокруг окна.
  quickDialog.addEventListener('click', (event) => {
    if (event.target === quickDialog) {
      quickDialog.close();
    }
  });

  // Фокус не выходит за пределы открытого окна (Tab / Shift+Tab).
  quickDialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || !quickDialog.open) {
      return;
    }

    const focusable = quickDialog.querySelectorAll(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (focusable.length === 0) {
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  quickDialog.addEventListener('close', () => {
    if (quickButton) {
      quickButton.focus();
    }
  });
})();
