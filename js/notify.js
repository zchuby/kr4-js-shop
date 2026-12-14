// Уведомления (КР-4): тосты справа внизу + стек, авто-скрытие.
window.DecotaNotify = (function () {
  var stack = document.createElement('div');
  stack.className = 'notify-stack';
  stack.setAttribute('aria-live', 'polite');
  document.addEventListener('DOMContentLoaded', function () {
    document.body.appendChild(stack);
  });

  function show(title, text, kind) {
    var n = document.createElement('div');
    n.className = 'notify notify--' + (kind || 'info');
    var t = document.createElement('strong');
    t.textContent = title;
    var p = document.createElement('span');
    p.textContent = text;
    var x = document.createElement('button');
    x.type = 'button';
    x.setAttribute('aria-label', 'Закрыть уведомление');
    x.textContent = '×';
    x.addEventListener('click', function () { hide(n); });
    n.append(t, p, x);
    stack.appendChild(n);
    requestAnimationFrame(function () { n.classList.add('notify--in'); });
    setTimeout(function () { hide(n); }, 4000);
  }

  function hide(n) {
    n.classList.remove('notify--in');
    setTimeout(function () { n.remove(); }, 300);
  }

  return {
    success: function (t, x) { show(t, x, 'success'); },
    info:    function (t, x) { show(t, x, 'info'); },
    error:   function (t, x) { show(t, x, 'error'); }
  };
})();
