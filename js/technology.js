/* Technology page. Plain JavaScript, no libraries.
   On narrow screens the comparison table shows the parameter names beside one
   approach at a time. This script adds the three buttons that choose which one.
   Without it, the stylesheet lists all three answers under each parameter. */
(function () {
  'use strict';

  var box = document.getElementById('tech-compare');
  if (!box) { return; }
  var heads = box.querySelectorAll('thead th[data-col]');
  if (!heads.length) { return; }

  var bar = document.createElement('div');
  bar.className = 'tech-switch-bar';
  var group = document.createElement('div');
  group.className = 'tech-switch';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Approach shown beside the parameters');

  var buttons = [];
  Array.prototype.forEach.call(heads, function (th) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-col', th.getAttribute('data-col'));
    b.setAttribute('aria-pressed', 'false');
    b.textContent = th.textContent.replace(/\s+/g, ' ').trim();
    group.appendChild(b);
    buttons.push(b);
  });
  bar.appendChild(group);
  box.insertBefore(bar, box.firstChild);

  function show(col) {
    box.setAttribute('data-show', col);
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-col') === col ? 'true' : 'false');
    });
  }

  function choose(button) {
    if (button.getAttribute('aria-pressed') === 'true') { return; }
    box.classList.add('tech-moved'); /* lets the new answers fade in, after a click only */
    show(button.getAttribute('data-col'));
  }

  group.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (b && group.contains(b)) { choose(b); }
  });

  /* Left and Right (and Home and End) move between the three buttons */
  group.addEventListener('keydown', function (e) {
    var i = buttons.indexOf(document.activeElement);
    if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) { return; }
    var next = -1;
    if (e.key === 'ArrowRight') { next = (i + 1) % buttons.length; }
    else if (e.key === 'ArrowLeft') { next = (i + buttons.length - 1) % buttons.length; }
    else if (e.key === 'Home') { next = 0; }
    else if (e.key === 'End') { next = buttons.length - 1; }
    if (next < 0) { return; }
    e.preventDefault();
    buttons[next].focus();
    choose(buttons[next]);
  });

  show('nf');
  box.classList.add('tech-js');
})();
