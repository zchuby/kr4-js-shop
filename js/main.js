// Общая инициализация проекта (КР №4): мобильная навигация,
// кнопка «Наверх», счётчик корзины и сводка корзины на странице заявки.

(function () {
  // Мобильная навигация: кнопка «Меню» показывает и скрывает навигацию.
  // Без JavaScript меню всегда видно.
  const navToggle = document.querySelector('.site-header__toggle');
  const siteNav = document.getElementById('site-nav');

  if (navToggle && siteNav) {
    document.documentElement.classList.add('js-nav');

    navToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('site-nav--open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Кнопка «Наверх»: плавная прокрутка к началу страницы.
  const toTopButton = document.querySelector('.to-top');

  if (toTopButton) {
    toTopButton.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Счётчик корзины в шапке.
  if (window.RakursCart) {
    window.RakursCart.updateBadge();
  }

  // Сводка корзины на странице заявки: что бронируем и на какую сумму.
  const orderSummary = document.getElementById('order-summary');
  const orderSummaryList = document.getElementById('order-summary-list');
  const orderSummaryTotal = document.getElementById('order-summary-total');

  if (orderSummary && orderSummaryList && window.RakursCart) {
    const items = window.RakursCart.read();

    if (items.length > 0) {
      items.forEach((item) => {
        const product = window.RakursCart.find(item.id);

        if (!product) {
          return;
        }

        const line = document.createElement('li');
        line.textContent = product.title + ' — ' + item.quantity + ' ч × ' +
          window.RakursCart.formatPrice(product.price);
        orderSummaryList.append(line);
      });

      if (orderSummaryTotal) {
        orderSummaryTotal.textContent = 'Итого: ' + window.RakursCart.formatPrice(window.RakursCart.total());
      }

      orderSummary.hidden = false;
    }
  }
})();
