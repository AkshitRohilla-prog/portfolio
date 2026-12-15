/* /cv only: pause each card's scene animation while the card is off-screen. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle('is-paused', !e.isIntersecting); });
  });
  document.querySelectorAll('.cvcard').forEach(function (c) { io.observe(c); });
})();
