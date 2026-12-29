/* Sticky-Leiste: Aufklappmenü schließt bei Klick daneben und mit Escape. */
(function () {
  var d = document.querySelector('.sb_dropdown');
  if (!d) return;
  document.addEventListener('click', function (e) { if (d.open && !d.contains(e.target)) d.open = false; });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); }
  });
})();
