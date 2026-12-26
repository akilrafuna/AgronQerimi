function init() {
  var states = [[0.24, 0, 0], [1, 1, 1], [1, 0, 1]];
  document.querySelectorAll('[data-explainer]').forEach(function (el) {
    var svg = el.querySelector('svg'), tabs = [].slice.call(el.querySelectorAll('[role=tab]')), panels = el.querySelectorAll('[role=tabpanel]');
    var now = states[0].slice(), raf = 0, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function draw(a) {
      var v = vessel(a[0], a[1], a[2]);
      ['wall', 'plaque', 'lumen', 'wire', 'balloon', 'mesh'].forEach(function (k) { var p = svg.querySelector('.v-' + k); p.setAttribute('d', v[k]); if (k + 'O' in v) p.style.opacity = v[k + 'O']; });
    }
    function go(i, focus) {
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; panels[j].hidden = j !== i; });
      if (focus) tabs[i].focus();
      cancelAnimationFrame(raf);
      var from = now.slice(), to = states[i], t0 = performance.now(), d = still ? 1 : 750;
      (function tick(t) {
        var p = Math.min(1, Math.max(0, (t - t0) / d)), e = 1 - Math.pow(1 - p, 3);
        now = from.map(function (v, k) { return v + (to[k] - v) * e; }); draw(now);
        if (p < 1) raf = requestAnimationFrame(tick);
      })(t0);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { go(i); });
      t.addEventListener('keydown', function (ev) { var k = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (k) { ev.preventDefault(); go((i + k + 3) % 3, true); } });
    });
  });
  // Videos load from YouTube only after a click.
  document.querySelectorAll('[data-yt]').forEach(function (el) {
    el.addEventListener('click', function (ev) {
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      ev.preventDefault();
      var box = document.createElement('div'), f = document.createElement('iframe');
      box.className = 'video'; f.src = 'https://www.youtube-nocookie.com/embed/' + el.dataset.yt + '?autoplay=1&rel=0'; f.title = el.dataset.title; f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true;
      box.appendChild(f); el.replaceWith(box); f.focus();
    });
  });
  // The call bar on phones appears once the main call button has left the screen.
  var bar = document.querySelector('.callbar'), main = document.querySelector('[data-call]');
  if (bar && main && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { bar.classList.toggle('on', !e[0].isIntersecting); }).observe(main);
  else if (bar) bar.classList.add('on');
}
init();
