// Валидация форм (КР №4): базовая клиентская проверка полей.
// Ошибки выводятся на страницу рядом с полями — alert() не используется.

(function () {
  // Помечает незаполненные обязательные поля и показывает связанные
  // с ними тексты ошибок (связь — через aria-describedby).
  function markInvalid(form) {
    form.querySelectorAll('input, select, textarea').forEach((element) => {
      if (element.willValidate && !element.checkValidity()) {
        element.setAttribute('aria-invalid', 'true');
      } else {
        element.removeAttribute('aria-invalid');
      }

      const describedBy = element.getAttribute('aria-describedby');

      if (describedBy) {
        describedBy.split(' ').forEach((id) => {
          const hint = document.getElementById(id);

          if (hint && hint.classList.contains('order-form__error')) {
            hint.hidden = element.getAttribute('aria-invalid') !== 'true';
          }
        });
      }
    });
  }

  function hideErrors(form) {
    form.querySelectorAll('.order-form__error').forEach((hint) => {
      hint.hidden = true;
    });
  }

  function handleForm(formId, onSuccess) {
    const form = document.getElementById(formId);
    if (!form) {
      return;
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      markInvalid(form);

      if (form.checkValidity() && typeof onSuccess === 'function') {
        onSuccess(form);
      }
    });
  }

  // Форма оформления заказа на cart.html: очищаем корзину после успеха.
  handleForm('order-form', (form) => {
    const success = document.getElementById('success-message');
    form.reset();
    hideErrors(form);

    if (window.RakursCart) {
      // Заказ уходит в личный кабинет: состав + сумма на момент оформления.
      if (window.DecotaUser && typeof products !== 'undefined') {
        const items = window.RakursCart.read().map((item) => {
          const product = products.find((p) => p.id === item.id);
          return product
            ? { id: item.id, title: product.title, price: product.price, size: item.size, quantity: item.quantity }
            : null;
        }).filter(Boolean);
        const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        window.DecotaUser.addOrder(items, total);
      }
      window.RakursCart.clear();
      document.dispatchEvent(new CustomEvent('cart:changed'));
    }

    if (success) {
      success.hidden = false;
      success.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  });

  // Форма обратной связи на contacts.html.
  handleForm('feedback-form', (form) => {
    const success = document.getElementById('feedback-success');
    form.reset();
    hideErrors(form);

    if (success) {
      success.hidden = false;
    }
  });

  // Быстрый заказ в модальном окне: сообщение на странице вместо alert().
  handleForm('quick-order-form', () => {
    const dialog = document.getElementById('quick-order-dialog');
    const success = document.getElementById('quick-order-success');

    if (dialog) {
      dialog.close();
    }

    if (success) {
      success.hidden = false;
    }
  });
})();
