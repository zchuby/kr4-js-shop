// Виджет «Чат с консультантом» (КР-4): плавающая кнопка, окно,
// простые автоответы по ключевым словам. Внешний сервис не нужен.
(function () {
  var button = document.createElement('button');
  button.type = 'button';
  button.className = 'chat-toggle';
  button.setAttribute('aria-label', 'Чат с консультантом');
  button.textContent = '💬';

  var win = document.createElement('div');
  win.className = 'chat-window';
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', 'Чат с консультантом');
  win.hidden = true;
  win.innerHTML =
    '<div class="chat__head"><span>Консультант DECOTA</span>' +
    '<button type="button" class="chat__close" aria-label="Закрыть чат">×</button></div>' +
    '<div class="chat__log" aria-live="polite"></div>' +
    '<div class="chat__hints"></div>' +
    '<form class="chat__form"><input class="chat__input" placeholder="Напишите вопрос…" ' +
    'aria-label="Сообщение консультанту"><button class="button" type="submit">→</button></form>';

  document.addEventListener('DOMContentLoaded', function () {
    document.body.append(button, win);
  });

  var ANSWERS = [
    { re: /размер|размерн|xs|s\b|m\b|l\b/i, text: 'Размерная сетка XS–L с посадкой по фигуре. Между двумя размерами: меньший — плотно, больший — оверсайз 🙂' },
    { re: /доставк|курьер|пункт|срок/i, text: 'Отправляем в день заказа (до 16:00), доставка по России 1–3 дня. По Москве можно забрать из шоурума в день заказа.' },
    { re: /возврат|обмен/i, text: 'Возврат 14 дней без объяснений + примерка при получении: не подошло — сразу отказ от заказа.' },
    { re: /оплат|карт|сбп|рассрочк/i, text: 'Оплата картой онлайн, СБП или наличными при получении. Промокод DECOTA10 — минус 10% на первый заказ 🎁' },
    { re: /скидк|промо|акци/i, text: 'Сейчас действует промокод DECOTA10 (−10%). Постоянным покупателям приходят персональные промокоды на e-mail.' },
    { re: /шоурум|адрес|где вы|магазин/i, text: 'Шоурум: Москва, Нижний Кисельный пер., 5, вход со двора, 2 этаж. Пн–Пт 10–21, Сб 10–20, Вс 11–19.' },
    { re: /состав|ткань|материал|альпак/i, text: 'В составе шерсть альпаки и вискоза — мягко и тепло. Точный состав указан на странице каждого товара.' },
    { re: /привет|здравств|хай|добр/i, text: 'Привет! Я консультант DECOTA 👋 Спрашивайте про размеры, доставку, оплату и возврат.' },
    { re: /спасибо|благодар/i, text: 'Всегда пожалуйста! Если что — я здесь 💜' }
  ];

  var HINTS = ['Размеры', 'Доставка', 'Оплата', 'Возврат', 'Промокод'];

  function log(who, text) {
    var m = document.createElement('div');
    m.className = 'chat__msg chat__msg--' + who;
    m.textContent = text;
    win.querySelector('.chat__log').appendChild(m);
    win.querySelector('.chat__log').scrollTop = 1e9;
  }

  function answer(q) {
    for (var i = 0; i < ANSWERS.length; i++) {
      if (ANSWERS[i].re.test(q)) { return ANSWERS[i].text; }
    }
    return 'Уточните, пожалуйста: размеры, доставка, оплата или возврат? Могу позвать живого менеджера — оставьте телефон в заявке на странице Контакты.';
  }

  button.addEventListener('click', function () {
    var opened = win.hidden;
    win.hidden = !opened;
    if (opened) { return; }
    if (!win.querySelector('.chat__msg')) {
      log('bot', 'Привет! Я консультант DECOTA 👋 Чем помочь?');
    }
    win.querySelector('.chat__input').focus();
  });

  win.querySelector('.chat__close').addEventListener('click', function () {
    win.hidden = true;
  });

  var hints = win.querySelector('.chat__hints');
  HINTS.forEach(function (h) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chat__hint';
    b.textContent = h;
    b.addEventListener('click', function () {
      log('me', h);
      setTimeout(function () { log('bot', answer(h)); }, 400);
    });
    hints.appendChild(b);
  });

  win.querySelector('.chat__form').addEventListener('submit', function (e) {
    e.preventDefault();
    var input = win.querySelector('.chat__input');
    var q = input.value.trim();
    if (!q) { return; }
    log('me', q);
    input.value = '';
    setTimeout(function () { log('bot', answer(q)); }, 500);
  });
})();
