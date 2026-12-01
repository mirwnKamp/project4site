// Opening countdown. Markup: <div class="header__content-timer" data-open="2026-12-20T20:00:00+02:00" data-end-msg="...">
// The date is ISO 8601 with the server's UTC offset. Empty or invalid date: the timer stays hidden.
// Digits turn like a drum (p4-digit in ui.css): the old one goes down and back, the new one comes from behind, over the top.
function roll(el, text) {
  if (el.p4Text === text) return;
  var still = !el.p4Text || el.p4Text.length !== text.length || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var old = el.p4Text;
  el.p4Text = text;
  if (still) {
    el.innerHTML = text.replace(/\d/g, '<span class="p4-digit"><span>$&</span></span>');
    return;
  }
  text.split('').forEach(function (d, i) {
    if (d === old[i]) return;
    var cell = el.children[i], out = cell.lastElementChild, next = document.createElement('span');
    while (cell.firstElementChild !== out) cell.firstElementChild.remove(); // a turn that never ended (hidden tab)
    next.textContent = d;
    next.className = 'p4-digit__in';
    out.className = 'p4-digit__out';
    out.setAttribute('aria-hidden', 'true');
    out.addEventListener('animationend', function () { out.remove(); });
    cell.appendChild(next);
  });
}
document.querySelectorAll('.header__content-timer[data-open]').forEach(function (box) {
  var open = Date.parse(box.getAttribute('data-open'));
  if (isNaN(open)) return;
  var time = box.querySelector('.header__content-timer-time');
  var nums = box.querySelectorAll('.header__content-timer-time-num');
  var pad = function (n) { return n < 10 ? '0' + n : String(n); };
  box.hidden = false;
  function tick() {
    var left = Math.floor((open - Date.now()) / 1000);
    if (left <= 0) {
      clearInterval(timer);
      time.innerHTML = '<div class="header__content-timer-time-end flex-cc">' + (box.getAttribute('data-end-msg') || 'SERVER IS ONLINE!') + '</div>';
      return;
    }
    var parts = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
    parts.forEach(function (v, i) {
      roll(nums[i], i ? pad(v) : String(v));
    });
  }
  var timer = setInterval(tick, 1000);
  tick();
});
