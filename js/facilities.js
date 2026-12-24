/* Facilities page: photo viewer. Plain JavaScript, no libraries.
   Without this script every photo is an ordinary link to its image file. */
(function () {
  'use strict';

  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-fac-photo]'));
  if (!links.length || typeof HTMLDialogElement !== 'function') return;

  var root = document.documentElement;
  var current = 0;
  var opener = null;

  // Build the viewer once.
  var dialog = document.createElement('dialog');
  dialog.className = 'fac-lightbox';
  dialog.setAttribute('aria-label', 'Photo viewer');
  dialog.setAttribute('aria-describedby', 'fac-lightbox-caption');
  dialog.innerHTML =
    '<div class="fac-lightbox-inner">' +
      '<div class="fac-lightbox-bar">' +
        '<p class="fac-lightbox-count"></p>' +
        '<button type="button" class="btn btn-line" data-fac-close>Close</button>' +
      '</div>' +
      '<div class="fac-lightbox-stage"><img alt=""></div>' +
      '<div class="fac-lightbox-foot">' +
        '<p class="fac-lightbox-caption" id="fac-lightbox-caption" aria-live="polite"></p>' +
        '<div class="fac-lightbox-nav">' +
          '<button type="button" class="btn btn-line" data-fac-step="-1">Previous</button>' +
          '<button type="button" class="btn btn-line" data-fac-step="1">Next</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(dialog);

  var image = dialog.querySelector('img');
  var count = dialog.querySelector('.fac-lightbox-count');
  var caption = dialog.querySelector('.fac-lightbox-caption');
  var closeBtn = dialog.querySelector('[data-fac-close]');

  function show(index) {
    current = (index + links.length) % links.length;
    var link = links[current];
    var thumb = link.querySelector('img');
    var figure = link.closest('figure');
    var text = figure && figure.querySelector('figcaption');
    image.width = thumb.getAttribute('width');
    image.height = thumb.getAttribute('height');
    image.alt = thumb.alt;
    image.src = link.getAttribute('href');
    count.textContent = 'Photo ' + (current + 1) + ' of ' + links.length;
    caption.textContent = text ? text.textContent : '';
  }

  // The page behind must not scroll while the viewer is open.
  function lockScroll() {
    var bar = window.innerWidth - root.clientWidth;
    root.classList.add('fac-noscroll');
    if (bar > 0) document.body.style.paddingRight = bar + 'px';
  }
  function unlockScroll() {
    root.classList.remove('fac-noscroll');
    document.body.style.paddingRight = '';
  }

  function open(index) {
    opener = links[index];
    show(index);
    lockScroll();
    dialog.showModal();
    closeBtn.focus();
  }

  links.forEach(function (link, index) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', function (e) {
      // Leave Ctrl, Shift and middle clicks alone: they open the image file itself.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(index);
    });
  });

  dialog.addEventListener('click', function (e) {
    var step = e.target.closest('[data-fac-step]');
    if (step) { show(current + Number(step.getAttribute('data-fac-step'))); return; }
    if (e.target.closest('[data-fac-close]')) { dialog.close(); return; }
    // A click on the dimmed area around the viewer closes it too.
    if (e.target === dialog) {
      var box = dialog.getBoundingClientRect();
      var outside = e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom;
      if (outside) dialog.close();
    }
  });

  dialog.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
  });

  // Runs for Close, Esc and a click outside alike.
  dialog.addEventListener('close', function () {
    unlockScroll();
    image.removeAttribute('src');
    if (opener) opener.focus();
  });
})();
