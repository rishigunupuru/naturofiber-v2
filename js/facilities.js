/* Facilities page: photo viewer. Plain JavaScript, no libraries.
   Without this script every photo link opens its image file.
   With it, a photo opens in the viewer, but only when the viewer can show it
   clearly larger than the page already does. Otherwise the link is left alone. */
(function () {
  'use strict';

  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-fac-photo]'));
  if (!links.length || typeof HTMLDialogElement !== 'function') return;

  var ENLARGE = 1.15;   // the viewer must show a photo at least this many times wider than the page does
  var root = document.documentElement;
  var set = [];         // the photos the viewer steps through, worked out each time it opens
  var current = 0;
  var opener = null;
  var image = null;     // the <img> in the viewer; it exists only while a photo is shown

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
      '<div class="fac-lightbox-stage"></div>' +
      '<div class="fac-lightbox-foot">' +
        '<p class="fac-lightbox-caption" id="fac-lightbox-caption" aria-live="polite"></p>' +
        '<div class="fac-lightbox-nav">' +
          '<button type="button" class="btn btn-line" data-fac-step="-1">Previous</button>' +
          '<button type="button" class="btn btn-line" data-fac-step="1">Next</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(dialog);

  var stage = dialog.querySelector('.fac-lightbox-stage');
  var count = dialog.querySelector('.fac-lightbox-count');
  var caption = dialog.querySelector('.fac-lightbox-caption');
  var nav = dialog.querySelector('.fac-lightbox-nav');
  var closeBtn = dialog.querySelector('[data-fac-close]');

  // The room the viewer has for a photo, in pixels. These numbers repeat .fac-lightbox,
  // .fac-lightbox-inner and .fac-lightbox-stage in css/facilities.css: change both together.
  function stageSize() {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var phone = vw <= 560;
    var box = phone ? vw : Math.min(960, vw - 24);
    var pad = phone ? 8 : Math.max(12, Math.min(24, vw * 0.024));
    var height = Math.max(160, Math.min(700, vh - (phone ? 232 : 196)));
    return { width: box - 2 * pad - 2, height: height - 2 };   // 2 = the stage's 1px border
  }

  // True when the viewer would show this photo clearly larger than the page does now.
  function enlarges(link) {
    var thumb = link.querySelector('img');
    var w = Number(thumb.getAttribute('width'));
    var h = Number(thumb.getAttribute('height'));
    var room = stageSize();
    var inViewer = Math.min(w, room.width, room.height * w / h);
    var onPage = link.getBoundingClientRect().width;
    return onPage > 0 && inViewer >= onPage * ENLARGE;
  }

  // Mark the photos the viewer will open: a zoom cursor, and a note for screen readers.
  function mark() {
    links.forEach(function (link) {
      var yes = enlarges(link);
      link.classList.toggle('fac-zoom-in', yes);
      if (yes) link.setAttribute('aria-haspopup', 'dialog');
      else link.removeAttribute('aria-haspopup');
    });
  }

  function show(index) {
    current = (index + set.length) % set.length;
    var link = set[current];
    var thumb = link.querySelector('img');
    var figure = link.closest('figure');
    var text = figure && figure.querySelector('figcaption');

    // A new <img> for each photo, kept hidden until its file has arrived,
    // so the viewer never shows the previous photo under this photo's caption.
    var next = document.createElement('img');
    next.alt = thumb.alt;
    next.width = thumb.getAttribute('width');
    next.height = thumb.getAttribute('height');
    next.style.visibility = 'hidden';
    next.onload = next.onerror = function () { next.style.visibility = ''; };
    next.src = link.getAttribute('href');
    if (next.complete) next.style.visibility = '';
    if (image) image.remove();
    stage.appendChild(next);
    image = next;

    count.textContent = set.length > 1 ? 'Photo ' + (current + 1) + ' of ' + set.length : '';
    nav.hidden = set.length < 2;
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

  function open(link) {
    // Only the photos the viewer can show clearly larger take part.
    set = links.filter(enlarges);
    opener = link;
    show(set.indexOf(link));
    lockScroll();
    dialog.showModal();
    closeBtn.focus();
  }

  links.forEach(function (link) {
    link.addEventListener('click', function (e) {
      // Leave Ctrl, Shift and middle clicks alone: they open the image file itself.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      // Not clearly larger in the viewer: let the link open the image file.
      if (!enlarges(link)) return;
      e.preventDefault();
      open(link);
    });
  });

  mark();
  window.addEventListener('resize', mark);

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
    if (set.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
  });

  // Runs for Close, Esc and a click outside alike.
  dialog.addEventListener('close', function () {
    unlockScroll();
    if (image) { image.remove(); image = null; }
    if (opener) opener.focus();
  });
})();
