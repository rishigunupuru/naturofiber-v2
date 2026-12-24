/* NaturoFiber contact page: the enquiry form and the map button.
   Plain JavaScript, no libraries. */
(function () {
  'use strict';

  // Paste the Web3Forms access key between the quotes once the company inbox
  // has received it. While it is empty, the form opens the visitor's email app
  // with the message filled in, instead of sending the message itself.
  var WEB3FORMS_KEY = '';
  var COMPANY_EMAIL = 'naturofiberbits@gmail.com';

  var WEB3FORMS_URL = 'https://api.web3forms.com/submit';
  var MAP_SRC = 'https://www.openstreetmap.org/export/embed.html?bbox=75.575%2C28.355%2C75.600%2C28.373&layer=mapnik&marker=28.3639%2C75.5870';
  var EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var key = String(WEB3FORMS_KEY || '').replace(/\s+/g, '');
  var canSend = key !== '' && typeof window.fetch === 'function';

  /* ---- Enquiry form ---- */

  var form = document.getElementById('enquiry');
  if (form) {
    var button = document.getElementById('enquiry-send');
    var how = document.getElementById('enquiry-how');
    var status = document.getElementById('enquiry-status');
    var product = document.getElementById('enquiry-product');
    var sending = false;

    // The three fields that must be filled in, in page order.
    // Each test returns the message to show, or '' when the value is fine.
    var checks = [
      { id: 'enquiry-name', word: 'name', test: function (v) { return v ? '' : 'Enter your name'; } },
      { id: 'enquiry-email', word: 'email', test: function (v) {
        if (!v) return 'Enter your email address';
        return EMAIL_FORMAT.test(v) ? '' : 'Enter an email address in the form name@example.com';
      } },
      { id: 'enquiry-message', word: 'message', test: function (v) { return v ? '' : 'Enter your message'; } }
    ];

    var value = function (name) {
      return String(form.elements[name].value || '').trim();
    };

    // Shows or clears the message under one field and keeps aria-* in step.
    var mark = function (check, message) {
      var input = document.getElementById(check.id);
      var note = document.getElementById(check.id + '-error');
      note.textContent = message;
      note.hidden = !message;
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', note.id);
      } else {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
      }
    };

    // Writes the one-line result under the button. The company address in the
    // text becomes an email link. Built from text nodes, never from HTML.
    var say = function (text) {
      status.textContent = '';
      status.classList.toggle('contact-status-on', !!text);
      if (!text) return;
      text.split(COMPANY_EMAIL).forEach(function (part, i) {
        if (i) {
          var link = document.createElement('a');
          link.href = 'mailto:' + COMPANY_EMAIL;
          link.textContent = COMPANY_EMAIL;
          status.appendChild(link);
        }
        status.appendChild(document.createTextNode(part));
      });
    };

    var list = function (words) {
      if (words.length === 1) return 'Check this field: ' + words[0] + '.';
      return 'Check these fields: ' + words.slice(0, -1).join(', ') + ' and ' + words[words.length - 1] + '.';
    };

    var read = function () {
      return {
        name: value('name'),
        organisation: value('organisation'),
        email: value('email'),
        role: value('role'),
        product: value('product'),
        message: value('message')
      };
    };

    var subjectFor = function (data) {
      return 'Website enquiry from ' + data.name;
    };

    // Empty key: hand the message to the visitor's own email app.
    var openEmailApp = function (data) {
      var body = [
        'Name: ' + data.name,
        'Organisation: ' + (data.organisation || 'Not given'),
        'Email: ' + data.email,
        'I am: ' + (data.role || 'Not given'),
        'Product or topic: ' + (data.product || 'Not given'),
        '',
        'Message:',
        data.message
      ].join('\n').replace(/\r?\n/g, '\r\n');
      window.location.href = 'mailto:' + COMPANY_EMAIL +
        '?subject=' + encodeURIComponent(subjectFor(data)) +
        '&body=' + encodeURIComponent(body);
      say('Your email app should open with the message filled in. If it does not, write to ' + COMPANY_EMAIL + '.');
    };

    // Key set: send the message through Web3Forms.
    var send = function (data) {
      var hadFocus = document.activeElement === button;
      var stop = typeof window.AbortController === 'function' ? new AbortController() : null;
      var timer = stop ? window.setTimeout(function () { stop.abort(); }, 20000) : 0;

      var finish = function (sent) {
        window.clearTimeout(timer);
        sending = false;
        button.disabled = false;
        button.textContent = 'Send message';
        if (sent) {
          form.reset();
          checks.forEach(function (check) { mark(check, ''); });
          say('Message sent.');
        } else {
          say('The message could not be sent. Write to ' + COMPANY_EMAIL + ' instead.');
        }
        // A disabled button can lose the keyboard focus: give it back.
        if (hadFocus && (!document.activeElement || document.activeElement === document.body)) button.focus();
      };

      sending = true;
      button.disabled = true;
      button.textContent = 'Sending\u2026';
      say('');

      window.fetch(WEB3FORMS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        signal: stop ? stop.signal : undefined,
        body: JSON.stringify({
          access_key: key,
          subject: subjectFor(data),
          from_name: 'NaturoFiber website',
          name: data.name,
          organisation: data.organisation,
          email: data.email,
          role: data.role,
          product: data.product,
          message: data.message
        })
      }).then(function (response) {
        return response.json().then(function (reply) {
          return response.ok && !!reply && reply.success === true;
        });
      }).then(finish, function () { finish(false); });
    };

    // The script does the checking, so the browser's own pop-up bubbles are off.
    form.noValidate = true;

    // The button says what will happen when it is pressed.
    if (canSend) {
      button.textContent = 'Send message';
      if (how) how.hidden = true;
    }

    // contact.html?product=FRP%20rebars fills in "Product or topic".
    // The value is set as text; it is never written into the page as HTML.
    if (product && !product.value && typeof window.URLSearchParams === 'function') {
      var wanted = new URLSearchParams(window.location.search).get('product');
      if (wanted) product.value = wanted.replace(/\s+/g, ' ').trim().slice(0, 120);
    }

    // Once a field has a message under it, clear the message as soon as the field is right.
    checks.forEach(function (check) {
      var input = document.getElementById(check.id);
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true' && !check.test(input.value.trim())) {
          mark(check, '');
          // Keep the summary line in step: name only the fields that still need attention.
          var left = checks.filter(function (c) {
            return document.getElementById(c.id).getAttribute('aria-invalid') === 'true';
          });
          say(left.length ? list(left.map(function (c) { return c.word; })) : '');
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (sending) return;

      // The hidden tick box is only ever ticked by spam programs: do nothing.
      if (form.elements.botcheck && form.elements.botcheck.checked) return;

      var failed = [];
      checks.forEach(function (check) {
        var input = document.getElementById(check.id);
        var message = check.test(input.value.trim());
        mark(check, message);
        if (message) failed.push(check);
      });
      if (failed.length) {
        say(list(failed.map(function (check) { return check.word; })));
        document.getElementById(failed[0].id).focus();
        return;
      }

      if (canSend) send(read()); else openEmailApp(read());
    });
  }

  /* ---- Map: nothing is requested from OpenStreetMap until the button is pressed ---- */

  var mapBox = document.getElementById('contact-map');
  var mapButton = document.getElementById('contact-map-btn');
  if (mapBox && mapButton) {
    mapBox.hidden = false;
    mapButton.addEventListener('click', function () {
      var frame = document.createElement('iframe');
      frame.title = 'Map showing BITS Pilani campus, Pilani';
      frame.setAttribute('loading', 'lazy');
      frame.src = MAP_SRC;

      // The bar under the grid says the map is on its way; the map then covers the whole box.
      var bar = mapButton.parentNode;
      var wait = document.createElement('p');
      wait.textContent = 'Loading the map\u2026';
      bar.style.minHeight = bar.offsetHeight + 'px';
      bar.textContent = '';
      bar.appendChild(wait);

      mapBox.appendChild(frame);
      frame.focus();
    });
  }
})();
