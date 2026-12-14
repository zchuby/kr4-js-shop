// Сравнение товаров (КР-4): выбор до 4 позиций в каталоге,
// шапка сравнения + модальное окно с таблицей характеристик.
window.DecotaCompare = (function () {
  var KEY = 'decota-compare';
  var MAX = 4;

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.slice(0, MAX) : [];
    } catch (e) { return []; }
  }

  function write(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
    updateBadge();
  }

  function toggle(id) {
    var list = read();
    var i = list.indexOf(id);
    if (i >= 0) {
      list.splice(i, 1);
      write(list);
      if (window.DecotaNotify) { window.DecotaNotify.info('Сравнение', 'Товар убран из сравнения'); }
      return false;
    }
    if (list.length >= MAX) {
      if (window.DecotaNotify) { window.DecotaNotify.error('Сравнение', 'Максимум ' + MAX + ' товара'); }
      return false;
    }
    list.push(id);
    write(list);
    if (window.DecotaNotify) { window.DecotaNotify.success('Сравнение', 'Добавлено, всего: ' + list.length); }
    return true;
  }

  function find(id) {
    return typeof products !== 'undefined' ? products.find(function (p) { return p.id === id; }) : null;
  }

  var dialog;

  function ensureDom() {
    if (dialog) { return; }
    dialog = document.createElement('dialog');
    dialog.className = 'compare-dialog';
    dialog.setAttribute('aria-label', 'Сравнение товаров');
    document.body.appendChild(dialog);
    dialog.addEventListener('click', function (e) { if (e.target === dialog) { dialog.close(); } });
  }

  // Бейдж ⇄ в шапке + открытие таблицы по клику.
  function updateBadge() {
    document.querySelectorAll('.cmp-count').forEach(function (badge) {
      var count = read().length;
      badge.textContent = count > 0 ? String(count) : '';
      badge.hidden = count === 0;
    });
  }

  function bindHeaderButton() {
    document.querySelectorAll('.header-icon--compare').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (read().length === 0) {
          if (window.DecotaNotify) { window.DecotaNotify.info('Сравнение', 'Отмечайте товары кнопкой ⇄ в каталоге'); }
          return;
        }
        openDialog();
      });
    });
  }

  function openDialog() {
    var list = read().map(find).filter(Boolean);
    if (!list.length) { return; }
    var rows = [
      ['Фото', function (p) { return p.image; }],
      ['Название', function (p) { return p.title; }],
      ['Артикул', function (p) { return p.vendor; }],
      ['Категория', function (p) {
        if (typeof CATEGORIES === 'undefined') { return p.category; }
        const cat = CATEGORIES.find(function (c) { return c.id === p.category; });
        return cat ? cat.title : p.category;
      }],
      ['Цена', function (p) { return p.price.toLocaleString('ru-RU') + ' ₽'; }],
      ['Размеры', function (p) { return p.sizes ? p.sizes.join(', ') : '—'; }],
      ['Состав', function (p) { return p.description; }]
    ];

    var html = '<button class="compare-dialog__close" type="button" aria-label="Закрыть">×</button><h2>Сравнение товаров</h2>';
    rows.forEach(function (row, ri) {
      html += '<div class="compare-row' + (ri === 0 ? ' compare-row--img' : '') + '"><div class="compare-row__name">' + row[0] + '</div>';
      list.forEach(function (p) {
        if (ri === 0) {
          html += '<div><img class="compare-row__img" src="' + row[1](p) + '" alt="Фото товара: ' + p.title + ' — карточка сравнения DECOTA"></div>';
        } else {
          html += '<div>' + row[1](p) + '</div>';
        }
      });
      html += '</div>';
    });
    dialog.innerHTML = html;
    dialog.querySelector('.compare-dialog__close').addEventListener('click', function () { dialog.close(); });
    dialog.showModal();
  }

  // Синхронизация кнопок «⇄» в карточках с текущим списком сравнения
  // (карточки рендерит catalog.js до загрузки compare.js).
  function syncButtons() {
    var list = read();
    document.querySelectorAll('[data-compare-id]').forEach(function (btn) {
      var id = Number(btn.dataset.compareId);
      var on = list.indexOf(id) >= 0;
      btn.textContent = on ? '✓' : '⇄';
      btn.classList.toggle('product-card__compare--active', on);
      btn.setAttribute('aria-label', on ? 'Убрать из сравнения' : 'Добавить к сравнению');
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    ensureDom();
    updateBadge();
    bindHeaderButton();
    syncButtons();
  });

  return { read: read, toggle: toggle, openDialog: openDialog, find: find, syncButtons: syncButtons, MAX: MAX };
})();

// Кнопка «Сравнить» в карточках каталога (делегирование).
document.addEventListener('DOMContentLoaded', function () {
  var grid = document.querySelector('.product-grid[data-catalog]');
  if (!grid) { return; }
  grid.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-compare-id]');
    if (!btn) { return; }
    window.DecotaCompare.toggle(Number(btn.dataset.compareId));
    window.DecotaCompare.syncButtons();
  });
});
