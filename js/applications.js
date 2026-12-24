/* Applications page: the industry picker. Plain JavaScript, no libraries.

   The page already holds all five industry blocks. This script adds a list of
   industry buttons (a tab list) beside them and shows one block at a time.
   The id on each block's heading is its address: applications.html#automotive
   opens the Automotive block. */
(function () {
  'use strict';

  var root = document.getElementById('app-explorer');
  if (!root) return;
  var box = root.querySelector('.app-panels');
  var panels = Array.prototype.slice.call(root.querySelectorAll('.app-panel'));
  var titles = panels.map(function (panel) { return panel.querySelector('h3[id]'); });
  if (!box || !panels.length || titles.indexOf(null) > -1) return;

  var motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var current = -1;

  // Build the buttons from the headings that are already in the page.
  var picker = document.createElement('div');
  picker.className = 'app-picker';
  picker.setAttribute('role', 'tablist');
  picker.setAttribute('aria-label', 'Industries');
  picker.setAttribute('aria-orientation', 'vertical');

  var tabs = panels.map(function (panel, i) {
    var name = titles[i].id;
    var tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'app-tab';
    tab.id = 'app-tab-' + name;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'app-panel-' + name);
    tab.textContent = titles[i].textContent;
    picker.appendChild(tab);

    panel.id = 'app-panel-' + name;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    return tab;
  });

  function select(index, animate) {
    if (index === current) return;
    tabs.forEach(function (tab, i) {
      var on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
      panels[i].classList.remove('app-swap');
    });
    current = index;
    if (animate && !(motion && motion.matches)) {
      void panels[index].offsetWidth; // restart the fade if it was still running
      panels[index].classList.add('app-swap');
    }
  }

  function indexFromAddress() {
    var hash = window.location.hash;
    for (var i = 0; i < titles.length; i++) {
      if (hash === '#' + titles[i].id) return i;
    }
    return -1;
  }

  // Put the industry in the address without moving the page or adding a Back step.
  function setAddress(index) {
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#' + titles[index].id);
    }
  }

  function pick(index, focus) {
    select(index, true);
    setAddress(index);
    if (focus) tabs[index].focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { pick(i, false); });
  });

  picker.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var from = tabs.indexOf(document.activeElement);
    if (from < 0) return;
    var last = tabs.length - 1;
    var to;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': to = from === last ? 0 : from + 1; break;
      case 'ArrowLeft': case 'ArrowUp': to = from === 0 ? last : from - 1; break;
      case 'Home': to = 0; break;
      case 'End': to = last; break;
      default: return;
    }
    e.preventDefault();
    pick(to, true);
  });

  /* When someone arrives at applications.html#automotive the browser scrolls to
     that heading. This sets how far above the heading it should stop, so that
     the picker (and the section heading, when the screen has room) shows too. */
  var header = document.querySelector('.site-header');
  var intro = root.parentNode.querySelector('.section-head');
  function measure() {
    var bar = header ? header.offsetHeight : 0;
    var start = picker.getBoundingClientRect().top;
    if (intro) {
      var introTop = intro.getBoundingClientRect().top;
      var whole = root.getBoundingClientRect().bottom - introTop;
      if (whole <= window.innerHeight - bar - 32) start = introTop;
    }
    var title = titles[current].getBoundingClientRect().top;
    root.style.setProperty('--app-offset', Math.round(title - start + bar + 16) + 'px');
  }

  root.insertBefore(picker, box);
  root.classList.add('app-js');
  var first = indexFromAddress();
  select(first < 0 ? 0 : first, false);
  measure();

  var waiting = false;
  window.addEventListener('resize', function () {
    if (waiting) return;
    waiting = true;
    window.requestAnimationFrame(function () { waiting = false; measure(); });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

  // The address changed while the page was open (a link, or Back and Forward).
  window.addEventListener('hashchange', function () {
    var index = indexFromAddress();
    if (index < 0) return;
    select(index, false);
    measure();
    titles[index].scrollIntoView();
  });
})();
