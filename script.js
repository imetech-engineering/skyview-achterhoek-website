/* =============================================================
   SkyView Achterhoek — gedrag
   De pagina is volledig leesbaar zonder dit script; het voegt de
   diashow, het offertepaneel, de FAQ en de lightbox toe. Alle
   beweging respecteert prefers-reduced-motion, met een CSS-vangnet
   onderaan style.css voor wat daarbuiten valt.
   ============================================================= */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GA_MEASUREMENT_ID = 'G-1LP253W3VD';

  /* ===== GOOGLE ANALYTICS 4 — alleen met toestemming ===== */
  function safeGetCookieConsent() {
    try {
      return localStorage.getItem('cookieConsent');
    } catch (e) {
      return null;
    }
  }

  function safeSetCookieConsent(value) {
    try {
      localStorage.setItem('cookieConsent', value);
    } catch (e) { /* private mode */ }
  }

  function clearStoredCookiePreferences() {
    ['cookieConsent', 'cookiePreferences', 'cookieSettings'].forEach(function (key) {
      try {
        localStorage.removeItem(key);
      } catch (e) { /* private mode */ }
    });
  }

  function hasAnalyticsConsent() {
    return safeGetCookieConsent() === 'all';
  }

  function trackGtagEvent(eventName, params) {
    if (typeof window.gtag !== 'function' || !hasAnalyticsConsent()) return;
    window.gtag('event', eventName, params || {});
  }

  function loadGoogleAnalyticsIfConsented() {
    if (!hasAnalyticsConsent() || window.__skyviewGtagLoaded) return;
    window.__skyviewGtagLoaded = true;

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', GA_MEASUREMENT_ID);

    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
    document.head.appendChild(script);
  }

  loadGoogleAnalyticsIfConsented();

  /* ===== COOKIEBANNER ===== */
  function showCookieBanner() {
    var existing = document.getElementById('consent-panel');
    if (existing) {
      existing.style.display = 'block';
      requestAnimationFrame(function () { existing.classList.add('consent-visible'); });
      return;
    }

    var banner = document.createElement('div');
    banner.id = 'consent-panel';
    banner.className = 'consent-panel';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Cookievoorkeuren');
    banner.innerHTML =
      '<div class="consent-inner">' +
      '<div class="consent-content">' +
      '<div class="consent-icon-wrap">' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/><path d="M8.5 8.5v.01"/><path d="M16 15.5v.01"/><path d="M12 12v.01"/><path d="M11 17v.01"/><path d="M7 14v.01"/></svg>' +
      '</div>' +
      '<div class="consent-text"><h3>Cookievoorkeuren</h3>' +
      '<p>Deze website gebruikt alleen analytische cookies als je daar toestemming voor geeft. Lees de <a href="privacyverklaring.html">privacyverklaring</a>.</p></div></div>' +
      '<div class="consent-actions">' +
      '<button type="button" class="btn btn-outline consent-necessary">Alleen noodzakelijk</button>' +
      '<button type="button" class="btn btn-primary consent-accept">Alles accepteren</button>' +
      '</div></div>';
    document.body.appendChild(banner);
    banner.style.display = 'block';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { banner.classList.add('consent-visible'); });
    });

    function dismiss(choice) {
      safeSetCookieConsent(choice);
      if (choice === 'all') loadGoogleAnalyticsIfConsented();
      banner.classList.remove('consent-visible');
      setTimeout(function () { banner.style.display = 'none'; }, 420);
    }

    banner.querySelector('.consent-accept').addEventListener('click', function () { dismiss('all'); });
    banner.querySelector('.consent-necessary').addEventListener('click', function () { dismiss('necessary'); });
  }

  window.openCookieSettings = function () {
    clearStoredCookiePreferences();
    showCookieBanner();
  };

  setTimeout(function () {
    if (!safeGetCookieConsent() && !document.getElementById('consent-panel')) showCookieBanner();
  }, 400);

  /* De cookielink zit in de footer, die pas na het laden van de component bestaat. */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-cookie-settings-link], .cookie-settings-link');
    if (!link) return;
    e.preventDefault();
    window.openCookieSettings();
  });

  /* ===== COMPONENT-LOADER ===== */
  function loadComponent(containerId, url) {
    var container = document.getElementById(containerId);
    if (!container) return Promise.resolve();
    return fetch(url)
      .then(function (r) { return r.text(); })
      .then(function (html) {
        var temp = document.createElement('div');
        temp.innerHTML = html;
        while (temp.firstChild) {
          container.parentNode.insertBefore(temp.firstChild, container);
        }
        container.remove();
      })
      .catch(function () { });
  }

  /* ===== FORMULIER-FEEDBACK ===== */
  var FORM_FEEDBACK_AUTO_HIDE = 6000;
  var FORM_SUCCESS_ICON =
    '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>';
  var FORM_ERROR_ICON =
    '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>';

  function setOverlayMode(overlay, mode, payload) {
    if (!overlay) return;
    overlay.classList.remove('form-feedback-overlay--success', 'form-feedback-overlay--error', 'form-feedback-overlay--loading');
    if (mode) overlay.classList.add('form-feedback-overlay--' + mode);
    var iconWrap = overlay.querySelector('.form-feedback-overlay__icon');
    var titleEl = overlay.querySelector('.form-feedback-overlay__title');
    var subEl = overlay.querySelector('.form-feedback-overlay__subtitle');
    if (mode === 'loading') {
      if (iconWrap) iconWrap.innerHTML = '';
      if (titleEl) titleEl.textContent = payload.waiting || '';
      if (subEl) subEl.textContent = '';
    } else if (mode === 'success') {
      if (iconWrap) iconWrap.innerHTML = FORM_SUCCESS_ICON;
      if (titleEl) titleEl.textContent = payload.successTitle || '';
      if (subEl) subEl.textContent = payload.successSubtitle || '';
    } else if (mode === 'error') {
      if (iconWrap) iconWrap.innerHTML = FORM_ERROR_ICON;
      if (titleEl) titleEl.textContent = payload.errorText || '';
      if (subEl) subEl.textContent = '';
    }
  }

  function revealOverlay(overlay) {
    if (!overlay) return;
    overlay.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { overlay.classList.add('is-visible'); });
    });
  }

  function hideOverlay(overlay) {
    if (!overlay) return;
    overlay.classList.remove('is-visible', 'form-feedback-overlay--success', 'form-feedback-overlay--error', 'form-feedback-overlay--loading');
    overlay.setAttribute('aria-hidden', 'true');
  }

  function initFormFeedback(form, bannerEl, opts) {
    opts = opts || {};
    if (!form) return null;

    var state = { wrap: null, overlay: null, banner: null, submitBtn: null, hideTimer: null, compact: !!opts.compact };

    if (!form.parentElement || !form.parentElement.classList.contains('form-feedback-wrap')) {
      var wrap = document.createElement('div');
      wrap.className = 'form-feedback-wrap' + (opts.compact ? ' form-feedback-wrap--compact' : '');
      form.parentNode.insertBefore(wrap, form);
      wrap.appendChild(form);
      state.wrap = wrap;
    } else {
      state.wrap = form.parentElement;
      if (opts.compact) state.wrap.classList.add('form-feedback-wrap--compact');
    }

    state.banner = bannerEl;
    if (!state.banner) {
      state.banner = document.createElement('div');
      state.banner.className = 'form-feedback-banner';
      state.banner.setAttribute('role', 'status');
      state.banner.setAttribute('aria-live', 'polite');
      form.appendChild(state.banner);
    }

    state.overlay = state.wrap.querySelector('.form-feedback-overlay');
    if (!state.overlay) {
      state.overlay = document.createElement('div');
      state.overlay.className = 'form-feedback-overlay';
      state.overlay.setAttribute('aria-hidden', 'true');
      state.overlay.innerHTML =
        '<div class="form-feedback-overlay__icon"></div>' +
        '<p class="form-feedback-overlay__title"></p>' +
        '<p class="form-feedback-overlay__subtitle"></p>';
      state.wrap.appendChild(state.overlay);
    }

    state.submitBtn = form.querySelector('button[type="submit"]');
    return state;
  }

  function setSubmitLoading(state, loading, waitingText) {
    if (!state || !state.submitBtn) return;
    state.submitBtn.disabled = loading;
    if (loading) {
      state.submitBtn.classList.add('is-loading');
      state.submitBtn.setAttribute('aria-busy', 'true');
      if (waitingText && !state.submitBtn.dataset.originalHtml) {
        state.submitBtn.dataset.originalHtml = state.submitBtn.innerHTML;
        state.submitBtn.textContent = waitingText;
      }
    } else {
      state.submitBtn.classList.remove('is-loading');
      state.submitBtn.removeAttribute('aria-busy');
      if (state.submitBtn.dataset.originalHtml) {
        state.submitBtn.innerHTML = state.submitBtn.dataset.originalHtml;
        delete state.submitBtn.dataset.originalHtml;
      }
    }
  }

  function showFormFeedbackState(state, type, payload) {
    if (!state || !state.wrap) return;
    payload = payload || {};
    if (state.hideTimer) {
      clearTimeout(state.hideTimer);
      state.hideTimer = null;
    }

    var banner = state.banner;
    var overlay = state.overlay;

    function showBanner(kind, text) {
      if (!banner) return;
      banner.classList.remove('is-error', 'is-loading');
      banner.classList.add(kind);
      banner.textContent = text || '';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { banner.classList.add('is-visible'); });
      });
    }

    if (type === 'hide') {
      if (banner) {
        banner.classList.remove('is-visible', 'is-error', 'is-loading');
        banner.textContent = '';
      }
      hideOverlay(overlay);
      setSubmitLoading(state, false);
      return;
    }

    if (type === 'loading') {
      setSubmitLoading(state, true, payload.waiting);
      if (state.compact) {
        setOverlayMode(overlay, 'loading', payload);
        revealOverlay(overlay);
      } else {
        showBanner('is-loading', payload.waiting);
      }
      return;
    }

    setSubmitLoading(state, false);

    if (type === 'success') {
      if (banner) {
        banner.classList.remove('is-visible', 'is-loading', 'is-error');
        banner.textContent = '';
      }
      setOverlayMode(overlay, 'success', payload);
      revealOverlay(overlay);
      state.hideTimer = setTimeout(function () { showFormFeedbackState(state, 'hide'); }, FORM_FEEDBACK_AUTO_HIDE);
      return;
    }

    if (type === 'error') {
      if (state.compact) {
        setOverlayMode(overlay, 'error', payload);
        revealOverlay(overlay);
      } else {
        hideOverlay(overlay);
        showBanner('is-error', payload.errorText);
      }
      state.hideTimer = setTimeout(function () { showFormFeedbackState(state, 'hide'); }, FORM_FEEDBACK_AUTO_HIDE);
    }
  }

  var FORM_MESSAGES = {
    waiting: 'Verzenden…',
    successTitle: 'Bericht verzonden',
    successSubtitle: 'Ik reageer binnen 24 uur op werkdagen.',
    errorFallback: 'Er ging iets mis. Probeer het opnieuw of mail naar info@skyviewachterhoek.nl.'
  };

  function initWeb3ContactForm(form, resultEl, eventName, opts) {
    if (!form) return;
    var feedback = initFormFeedback(form, resultEl, opts);
    var isSubmitting = false;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (isSubmitting) return;
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      isSubmitting = true;
      showFormFeedbackState(feedback, 'loading', { waiting: FORM_MESSAGES.waiting });

      var fromPageInput = form.querySelector('input[name="from_page"]');
      if (fromPageInput) fromPageInput.value = window.location.pathname + window.location.search;

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      })
        .then(function (response) { return response.json(); })
        .then(function (data) {
          if (data.success) {
            trackGtagEvent(eventName || 'form_submit', { form_id: form.id || 'unknown', page_path: window.location.pathname });
            form.reset();
            showFormFeedbackState(feedback, 'success', {
              successTitle: FORM_MESSAGES.successTitle,
              successSubtitle: FORM_MESSAGES.successSubtitle
            });
          } else {
            showFormFeedbackState(feedback, 'error', { errorText: data.message || FORM_MESSAGES.errorFallback });
          }
        })
        .catch(function () {
          showFormFeedbackState(feedback, 'error', { errorText: FORM_MESSAGES.errorFallback });
        })
        .then(function () { isSubmitting = false; });
    });
  }

  /* ===== FAQ-ACCORDEON =====
     Er staat er altijd maar één open: opent er een, dan klapt de vorige dicht. */
  function initFaqAccordion() {
    /* De klasse .faq-open wordt een frame later gezet, zodat de hoogte-overgang
       op gang komt. Daardoor is hij géén betrouwbare status: klikt iemand snel
       achter elkaar, dan zien de volgende kliks de vorige nog niet als open en
       blijven er meerdere openstaan. Vandaar dat elke lijst zelf bijhoudt welk
       item open is, en dat een nog niet uitgevoerd frame geannuleerd wordt. */
    var pendingFrames = new WeakMap();

    function cancelPending(item) {
      var id = pendingFrames.get(item);
      if (id) {
        cancelAnimationFrame(id);
        pendingFrames.delete(item);
      }
    }

    function closeItem(item) {
      cancelPending(item);
      if (!item.open) return;

      /* Stond hij nog niet uitgeklapt — bijvoorbeeld omdat het openingsframe
         net geannuleerd is — dan komt er geen overgang om op te wachten en
         moet het open-attribuut meteen weg. Anders meldt een screenreader het
         item als uitgeklapt terwijl de inhoud dicht is. */
      var wasUitgeklapt = item.classList.contains('faq-open');
      item.classList.remove('faq-open');

      var answer = item.querySelector('.faq-answer-wrap');
      if (!answer || prefersReduced || !wasUitgeklapt) {
        item.open = false;
        return;
      }
      /* details.open pas weghalen als de hoogte-overgang klaar is, anders
         verdwijnt de inhoud voordat hij is dichtgeklapt. */
      var onEnd = function (event) {
        if (event.propertyName !== 'grid-template-rows') return;
        answer.removeEventListener('transitionend', onEnd);
        if (!item.classList.contains('faq-open')) item.open = false;
      };
      answer.addEventListener('transitionend', onEnd);
    }

    function openItem(item) {
      cancelPending(item);
      item.open = true;
      pendingFrames.set(item, requestAnimationFrame(function () {
        pendingFrames.delete(item);
        item.classList.add('faq-open');
      }));
    }

    document.querySelectorAll('.faq-list').forEach(function (list) {
      var items = Array.prototype.slice.call(list.querySelectorAll('.faq-item'));
      var current = null;

      items.forEach(function (item) {
        if (item.dataset.faqBound === 'true') return;
        item.dataset.faqBound = 'true';

        var summary = item.querySelector('summary');
        var answer = item.querySelector('summary + p, summary + .faq-answer-wrap');
        if (!summary || !answer) return;

        /* Het antwoord in twee lagen wikkelen: de buitenste animeert de hoogte
           via grid-template-rows, de binnenste verbergt de overloop. */
        if (answer.tagName === 'P') {
          var wrap = document.createElement('div');
          wrap.className = 'faq-answer-wrap';
          var inner = document.createElement('div');
          inner.className = 'faq-answer-inner';
          answer.parentNode.insertBefore(wrap, answer);
          inner.appendChild(answer);
          wrap.appendChild(inner);
        }

        summary.addEventListener('click', function (e) {
          e.preventDefault();
          if (current === item) {
            closeItem(item);
            current = null;
            return;
          }
          if (current) closeItem(current);
          openItem(item);
          current = item;
        });
      });
    });
  }

  /* ===== AANGEPASTE SELECT ===== */
  function initCustomSelects() {
    document.querySelectorAll('select[name="service_type"]').forEach(function (select) {
      if (select.dataset.customSelect === 'true') return;
      select.dataset.customSelect = 'true';

      var formGroup = select.closest('.form-group');
      if (!formGroup) return;

      var label = formGroup.querySelector('label[for="' + select.id + '"]');
      var wrapper = document.createElement('div');
      wrapper.className = 'custom-select';

      var triggerId = select.id + '-trigger';
      var listId = select.id + '-listbox';

      var trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'custom-select-trigger input';
      trigger.id = triggerId;
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', listId);
      if (label) {
        if (!label.id) label.id = select.id + '-label';
        trigger.setAttribute('aria-labelledby', label.id + ' ' + triggerId);
      }

      var triggerLabel = document.createElement('span');
      triggerLabel.className = 'custom-select-trigger-label';
      trigger.appendChild(triggerLabel);

      var list = document.createElement('ul');
      list.className = 'custom-select-options';
      list.id = listId;
      list.setAttribute('role', 'listbox');
      list.setAttribute('aria-hidden', 'true');

      select.classList.add('custom-select-native');
      select.tabIndex = -1;
      select.setAttribute('aria-hidden', 'true');

      Array.prototype.forEach.call(select.options, function (option, index) {
        var li = document.createElement('li');
        li.className = 'custom-select-option';
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', option.selected ? 'true' : 'false');
        li.tabIndex = -1;
        li.dataset.value = option.value;
        var optionLabel = document.createElement('span');
        optionLabel.className = 'custom-select-option-label';
        optionLabel.textContent = option.textContent;
        li.appendChild(optionLabel);
        if (index === 0 && !option.value) li.classList.add('is-placeholder');
        list.appendChild(li);
      });

      select.parentNode.insertBefore(wrapper, select);
      wrapper.appendChild(select);
      wrapper.appendChild(trigger);
      wrapper.appendChild(list);

      function setValue(value) {
        select.value = value;
        list.querySelectorAll('.custom-select-option').forEach(function (opt) {
          var selected = opt.dataset.value === value;
          opt.setAttribute('aria-selected', selected ? 'true' : 'false');
          opt.classList.toggle('is-selected', selected);
        });
        var match = select.options[select.selectedIndex];
        triggerLabel.textContent = match ? match.textContent : '';
        trigger.classList.toggle('is-placeholder', !value);
      }

      function closeList() {
        wrapper.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
        list.setAttribute('aria-hidden', 'true');
      }

      function openList() {
        wrapper.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
        list.setAttribute('aria-hidden', 'false');
        var selected = list.querySelector('.custom-select-option.is-selected') || list.firstElementChild;
        if (selected) selected.focus();
      }

      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        if (wrapper.classList.contains('open')) closeList();
        else openList();
      });

      list.addEventListener('click', function (e) {
        var option = e.target.closest('.custom-select-option');
        if (!option) return;
        setValue(option.dataset.value);
        closeList();
        trigger.focus();
      });

      trigger.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!wrapper.classList.contains('open')) openList();
        } else if (e.key === 'Escape') {
          closeList();
        }
      });

      list.addEventListener('keydown', function (e) {
        var options = Array.prototype.slice.call(list.querySelectorAll('.custom-select-option'));
        var idx = options.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          (options[Math.min(idx + 1, options.length - 1)] || options[0]).focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          (options[Math.max(idx - 1, 0)] || options[options.length - 1]).focus();
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (document.activeElement.classList.contains('custom-select-option')) {
            setValue(document.activeElement.dataset.value);
            closeList();
            trigger.focus();
          }
        } else if (e.key === 'Escape') {
          closeList();
          trigger.focus();
        }
      });

      document.addEventListener('click', function (e) {
        if (!wrapper.contains(e.target)) closeList();
      });

      var form = select.closest('form');
      if (form) {
        form.addEventListener('reset', function () {
          setTimeout(function () { setValue(''); }, 0);
        });
      }

      setValue(select.value || '');
    });
  }

  /* ===== REISKOSTEN-CALCULATOR =====
     Alleen op de tarievenpagina. Adres-autoaanvulling via Photon (OpenStreetMap),
     rij-afstand via OSRM. Beide zijn gratis publieke diensten zonder sleutel;
     valt de route-dienst weg, dan schat de calculator de wegafstand als
     hemelsbreedte × 1,3 en zegt dat er ook bij. */
  function initReiskosten() {
    var root = document.querySelector('[data-reiskosten]');
    if (!root) return;

    var ORIGIN = { lat: 51.9105027, lon: 6.5720342 }; // Vierde Broekdijk 1, Aalten
    var FREE_KM = 15;      // binnen deze straal geen reiskosten
    var RATE = 0.35;       // euro per kilometer
    var TRIP = 2;          // retour: heen en terug
    var STARTUP = 50;      // opstart buiten de regio (> FREE_KM)
    var ROAD_FACTOR = 1.3; // benadering wegafstand t.o.v. hemelsbreedte

    var euro = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });

    var form = root.querySelector('[data-reiskosten-form]');
    var input = root.querySelector('#reiskosten-adres');
    var list = root.querySelector('#reiskosten-suggesties');
    var submit = root.querySelector('.reiskosten__submit');
    var status = root.querySelector('[data-reiskosten-status]');
    var result = root.querySelector('[data-reiskosten-result]');
    var out = {
      address: root.querySelector('[data-reiskosten-address]'),
      distance: root.querySelector('[data-reiskosten-distance]'),
      travel: root.querySelector('[data-reiskosten-travel]'),
      startupRow: root.querySelector('[data-reiskosten-startup-row]'),
      startup: root.querySelector('[data-reiskosten-startup]'),
      total: root.querySelector('[data-reiskosten-total]')
    };

    var suggestions = [];
    var activeIndex = -1;
    var chosen = null;       // gekozen suggestie {label, lat, lon}
    var debounceTimer = null;
    var lastQuery = '';

    function setStatus(msg, isError) {
      if (!msg) {
        status.hidden = true;
        status.textContent = '';
        status.classList.remove('is-error');
        return;
      }
      status.hidden = false;
      status.textContent = msg;
      status.classList.toggle('is-error', !!isError);
    }

    function closeList() {
      list.hidden = true;
      list.innerHTML = '';
      input.setAttribute('aria-expanded', 'false');
      activeIndex = -1;
      suggestions = [];
    }

    function labelFor(props) {
      var line1 = [props.name || props.street, props.housenumber].filter(Boolean).join(' ');
      var line2 = [props.postcode, props.city || props.town || props.village || props.county].filter(Boolean).join(' ');
      return { line1: line1 || props.city || props.name || '', line2: line2 };
    }

    function renderSuggestions() {
      list.innerHTML = '';
      suggestions.forEach(function (s, i) {
        var li = document.createElement('li');
        li.className = 'address-suggest__option';
        li.setAttribute('role', 'option');
        li.id = 'reiskosten-optie-' + i;
        li.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
        li.classList.toggle('is-active', i === activeIndex);
        li.innerHTML = s.line2
          ? escapeHtml(s.line1) + '<small>' + escapeHtml(s.line2) + '</small>'
          : escapeHtml(s.line1);
        li.addEventListener('mousedown', function (e) {
          e.preventDefault(); // voorkomt blur vóór de klik
          pick(i);
        });
        list.appendChild(li);
      });
      list.hidden = suggestions.length === 0;
      input.setAttribute('aria-expanded', suggestions.length ? 'true' : 'false');
    }

    function escapeHtml(str) {
      return String(str).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function fetchSuggestions(query) {
      /* Geen lang-parameter: Photon ondersteunt alleen default/de/en/fr, en
         'default' geeft de lokale naam — voor Nederland dus gewoon Nederlands. */
      var url = 'https://photon.komoot.io/api/?q=' + encodeURIComponent(query) +
        '&limit=6&lat=' + ORIGIN.lat + '&lon=' + ORIGIN.lon;
      return fetch(url)
        .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
        .then(function (data) {
          return (data.features || [])
            .filter(function (f) {
              var c = f.properties && f.properties.countrycode;
              return !c || c === 'NL' || c === 'DE'; // Achterhoek grenst aan Duitsland
            })
            .map(function (f) {
              var lbl = labelFor(f.properties || {});
              return { line1: lbl.line1, line2: lbl.line2, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] };
            })
            .filter(function (s) { return s.line1; })
            /* Photon geeft dezelfde plaats vaak meerdere keren terug (kern plus
               wijken zonder postcode). Op weergavelabel ontdubbelen scheelt ruis. */
            .filter(function (s, i, arr) {
              var key = (s.line1 + '|' + s.line2).toLowerCase();
              return arr.findIndex(function (o) { return (o.line1 + '|' + o.line2).toLowerCase() === key; }) === i;
            });
        });
    }

    function haversine(a, b) {
      var R = 6371;
      var dLat = (b.lat - a.lat) * Math.PI / 180;
      var dLon = (b.lon - a.lon) * Math.PI / 180;
      var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
    }

    /* Rij-afstand in km via OSRM; faalt dat, dan een benadering. */
    function roadDistance(dest) {
      var url = 'https://router.project-osrm.org/route/v1/driving/' +
        ORIGIN.lon + ',' + ORIGIN.lat + ';' + dest.lon + ',' + dest.lat + '?overview=false';
      return fetch(url)
        .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
        .then(function (data) {
          if (!data.routes || !data.routes.length) return Promise.reject();
          return { km: data.routes[0].distance / 1000, geschat: false };
        })
        .catch(function () {
          return { km: haversine(ORIGIN, dest) * ROAD_FACTOR, geschat: true };
        });
    }

    function calculate(dest) {
      setStatus('Afstand berekenen…');
      submit.classList.add('is-loading');
      submit.disabled = true;
      roadDistance(dest).then(function (res) {
        var km = res.km;
        var travel = km <= FREE_KM ? 0 : km * TRIP * RATE;
        var startup = km > FREE_KM ? STARTUP : 0;
        var total = travel + startup;

        out.address.textContent = dest.label;
        out.distance.textContent = km.toFixed(1).replace('.', ',') + ' km' + (res.geschat ? ' (geschat)' : '');
        out.travel.textContent = travel === 0 ? 'Gratis — binnen 15 km' : euro.format(travel);
        if (startup > 0) {
          out.startupRow.hidden = false;
          out.startup.textContent = euro.format(startup);
        } else {
          out.startupRow.hidden = true;
        }
        out.total.textContent = total === 0 ? 'Gratis' : euro.format(total);

        result.hidden = false;
        setStatus(res.geschat
          ? 'De route-service was even niet bereikbaar; dit is een schatting. Voor een exacte prijs mail of bel me gerust.'
          : '');
        trackGtagEvent('reiskosten_berekend', { afstand_km: Math.round(km), totaal: Math.round(total) });
      }).catch(function () {
        setStatus('Berekenen lukte niet. Probeer het later opnieuw of vraag een offerte aan.', true);
      }).then(function () {
        submit.classList.remove('is-loading');
        submit.disabled = false;
      });
    }

    function pick(i) {
      var s = suggestions[i];
      if (!s) return;
      chosen = s;
      input.value = s.line2 ? s.line1 + ', ' + s.line2 : s.line1;
      closeList();
      calculate({ lat: s.lat, lon: s.lon, label: input.value });
    }

    input.addEventListener('input', function () {
      chosen = null;
      var q = input.value.trim();
      if (debounceTimer) clearTimeout(debounceTimer);
      if (q.length < 3) { closeList(); return; }
      debounceTimer = setTimeout(function () {
        lastQuery = q;
        fetchSuggestions(q).then(function (items) {
          if (q !== lastQuery) return; // verouderd antwoord negeren
          suggestions = items;
          activeIndex = -1;
          renderSuggestions();
        }).catch(function () { closeList(); });
      }, 250);
    });

    input.addEventListener('keydown', function (e) {
      if (list.hidden || !suggestions.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIndex = Math.min(activeIndex + 1, suggestions.length - 1);
        renderSuggestions();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndex = Math.max(activeIndex - 1, 0);
        renderSuggestions();
      } else if (e.key === 'Enter' && activeIndex >= 0) {
        e.preventDefault();
        pick(activeIndex);
      } else if (e.key === 'Escape') {
        closeList();
      }
    });

    input.addEventListener('blur', function () {
      setTimeout(closeList, 120);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (chosen) {
        calculate({ lat: chosen.lat, lon: chosen.lon, label: input.value });
        return;
      }
      var q = input.value.trim();
      if (q.length < 3) {
        setStatus('Vul eerst een adres of plaats in.', true);
        input.focus();
        return;
      }
      /* Niets gekozen uit de lijst: pak de beste treffer voor de ingetypte tekst. */
      setStatus('Adres opzoeken…');
      fetchSuggestions(q).then(function (items) {
        if (!items.length) {
          setStatus('Dat adres kon ik niet vinden. Controleer de spelling of vraag een offerte aan.', true);
          return;
        }
        var s = items[0];
        input.value = s.line2 ? s.line1 + ', ' + s.line2 : s.line1;
        closeList();
        calculate({ lat: s.lat, lon: s.lon, label: input.value });
      }).catch(function () {
        setStatus('Opzoeken lukte niet. Probeer het later opnieuw of vraag een offerte aan.', true);
      });
    });
  }

  /* ===== INITIALISATIE ===== */
  function init() {
    initWeb3ContactForm(
      document.getElementById('contactForm'),
      document.getElementById('contactResult'),
      'contact_form_submit'
    );
    initWeb3ContactForm(
      document.getElementById('floatingContactForm'),
      document.getElementById('floatingContactResult'),
      'floating_contact_form_submit',
      { compact: true }
    );

    initCustomSelects();
    initFaqAccordion();
    initReiskosten();

    /* Uitgaande klikken meten */
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href]');
      if (!link) return;
      var href = link.getAttribute('href') || '';
      if (href.indexOf('tel:') === 0) {
        trackGtagEvent('tel_click', { link_url: href });
      } else if (href.indexOf('mailto:') === 0) {
        trackGtagEvent('mailto_click', { link_url: href });
      } else if (link.classList.contains('btn-primary') && href.indexOf('contact') !== -1) {
        trackGtagEvent('cta_contact_click', { link_url: href, link_text: (link.textContent || '').trim().slice(0, 80) });
      }
    });

    /* ===== BROODKRUIMELS uit de BreadcrumbList-schema ===== */
    (function initBreadcrumbs() {
      var crumbs = null;
      document.querySelectorAll('script[type="application/ld+json"]').forEach(function (script) {
        if (crumbs) return;
        try {
          var data = JSON.parse(script.textContent);
          if (data['@type'] === 'BreadcrumbList' && data.itemListElement) crumbs = data.itemListElement;
        } catch (err) { /* niet-JSON blok */ }
      });
      if (!crumbs || crumbs.length < 2) return;

      var main = document.querySelector('main');
      if (!main || main.querySelector('.breadcrumbs')) return;

      var nav = document.createElement('nav');
      nav.className = 'breadcrumbs';
      nav.setAttribute('aria-label', 'Broodkruimelpad');
      var ol = document.createElement('ol');
      crumbs.forEach(function (item, index) {
        var li = document.createElement('li');
        if (index !== crumbs.length - 1 && item.item) {
          var a = document.createElement('a');
          a.href = item.item.replace(/^https:\/\/skyviewachterhoek\.nl\/?/, '') || 'index.html';
          a.textContent = item.name;
          li.appendChild(a);
        } else {
          var span = document.createElement('span');
          span.setAttribute('aria-current', 'page');
          span.textContent = item.name;
          li.appendChild(span);
        }
        ol.appendChild(li);
      });
      nav.appendChild(ol);

      var wrap = document.createElement('div');
      wrap.className = 'breadcrumbs-wrap breadcrumbs-wrap--in-section';
      wrap.appendChild(nav);

      var pageHero = main.querySelector('.page-hero');
      var target = pageHero ? pageHero.nextElementSibling : null;
      while (target && !target.classList.contains('section')) target = target.nextElementSibling;
      if (target) target.querySelector('.wrap').insertBefore(wrap, target.querySelector('.wrap').firstChild);
    })();

    /* ===== NAV: uitklapmenu ===== */
    document.querySelectorAll('.nav-dropdown').forEach(function (dropdown) {
      var toggle = dropdown.querySelector('.nav-dropdown-toggle');
      var closeTimer = null;
      var desktop = function () { return window.matchMedia('(min-width: 861px)').matches; };

      function open() {
        if (!desktop()) return;
        clearTimeout(closeTimer);
        dropdown.classList.add('open');
        if (toggle) toggle.setAttribute('aria-expanded', 'true');
      }

      function close() {
        if (!desktop()) return;
        dropdown.classList.remove('open');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      }

      dropdown.addEventListener('mouseenter', open);
      dropdown.addEventListener('mouseleave', function () {
        closeTimer = setTimeout(close, 175);
      });
      dropdown.addEventListener('focusin', open);
      dropdown.addEventListener('focusout', function (e) {
        if (!dropdown.contains(e.relatedTarget)) close();
      });
    });

    /* ===== NAV: mobiel submenu ===== */
    document.querySelectorAll('.mobile-nav-group').forEach(function (group) {
      var toggle = group.querySelector('.mobile-nav-dropdown-toggle');
      if (!toggle) return;
      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        toggle.setAttribute('aria-expanded', group.classList.toggle('open') ? 'true' : 'false');
      });
    });

    /* ===== HEADER: massief zodra de hero uit beeld is ===== */
    var header = document.querySelector('.header');
    var heroSection = document.querySelector('.hero, .page-hero');
    if (header && heroSection) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          header.classList.toggle('scrolled', !entry.isIntersecting);
        });
      }, { threshold: 0, rootMargin: '-64px 0px 0px 0px' }).observe(heroSection);

      var checkTop = function () { header.classList.toggle('at-top', window.scrollY < 16); };
      checkTop();
      window.addEventListener('scroll', checkTop, { passive: true });
    } else if (header) {
      header.classList.add('scrolled');
    }

    /* ===== ACTIEVE NAVIGATIE ===== */
    (function () {
      var path = window.location.pathname.replace(/\/$/, '') || '/';
      function isActive(link) {
        if (link.classList.contains('nav-cta') || link.classList.contains('btn')) return false;
        var lp;
        try {
          lp = new URL(link.getAttribute('href'), window.location.origin).pathname.replace(/\/$/, '') || '/';
        } catch (e) {
          return false;
        }
        if (lp === '/' || lp === '/index.html') return path === '/' || path === '/index.html';
        return path === lp || path === lp.replace(/\.html$/, '');
      }
      document.querySelectorAll('.nav > a, .nav-dropdown-toggle, .mobile-nav a').forEach(function (a) {
        if (isActive(a)) a.classList.add('active');
      });
    })();

    /* ===== MOBIEL MENU ===== */
    var burger = document.querySelector('.burger');
    var mobileNav = document.querySelector('.mobile-nav');
    if (burger && mobileNav) {
      burger.addEventListener('click', function (e) {
        e.stopPropagation();
        var isOpen = mobileNav.classList.toggle('open');
        burger.classList.toggle('open', isOpen);
        burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        burger.setAttribute('aria-label', isOpen ? 'Sluit menu' : 'Open menu');
        document.body.style.overflow = isOpen ? 'hidden' : '';
      });
      mobileNav.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          burger.classList.remove('open');
          burger.setAttribute('aria-expanded', 'false');
          mobileNav.classList.remove('open');
          document.body.style.overflow = '';
        });
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && mobileNav.classList.contains('open')) burger.click();
      });
    }

    /* ===== HERO-DIASHOW (Ken Burns) ===== */
    (function () {
      function initCarousel(selector) {
        var slides = Array.prototype.slice.call(document.querySelectorAll(selector));
        if (slides.length <= 1 || prefersReduced) return;

        var fadeMs = 1400;
        var intervalMs = 6500;

        /* Alleen de eerste slide heeft een background-image in de HTML; de rest draagt
           data-bg en wordt pas opgehaald als hij aan de beurt is. Dat scheelt megabytes
           bij het eerste laden. */

        function loadBg(slide) {
          var bg = slide.getAttribute('data-bg');
          if (bg && !slide.style.backgroundImage) slide.style.backgroundImage = "url('" + bg + "')";
        }

        var current = 0;

        /* De eerstvolgende alvast inladen, anders begint de overgang met een
           foto die nog binnenkomt en zie je hem inpoppen. */
        function preloadNext() {
          loadBg(slides[(current + 1) % slides.length]);
        }
        preloadNext();

        setInterval(function () {
          var outgoing = slides[current];
          /* Beide klassen in één keer wisselen: de animatie is op .active én
             .slide-exiting gedeclareerd en loopt daardoor door in plaats van
             opnieuw te beginnen. */
          outgoing.classList.remove('active');
          outgoing.classList.add('slide-exiting');

          current = (current + 1) % slides.length;
          var incoming = slides[current];
          /* Klassen weghalen en een reflow forceren zet de zoom terug op het
             begin. Dat gebeurt terwijl deze slide nog volledig doorzichtig is,
             dus je ziet die sprong niet. */
          incoming.classList.remove('active', 'slide-exiting');
          loadBg(incoming);
          void incoming.offsetWidth;
          incoming.classList.add('active');
          preloadNext();

          setTimeout(function () { outgoing.classList.remove('slide-exiting'); }, fadeMs);
        }, intervalMs);
      }

      initCarousel('.hero-slide');
      initCarousel('.page-hero-slide');
    })();

    /* ===== SCROLL-PROGRESSBALK ===== */
    var progressBar = document.querySelector('.scroll-progress');
    if (progressBar) {
      var updateProgress = function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        progressBar.style.transform = 'scaleX(' + (h > 0 ? window.scrollY / h : 0).toFixed(4) + ')';
      };
      window.addEventListener('scroll', updateProgress, { passive: true });
      updateProgress();
    }

    /* ===== ZWEVENDE CTA ===== */
    var floatingCta = document.querySelector('.floating-cta');
    if (floatingCta && /contact\.html$/i.test(window.location.pathname)) {
      floatingCta.remove();
      floatingCta = null;
    }
    if (floatingCta) {
      var floatingBtn = floatingCta.querySelector('.floating-btn');
      var floatingPanel = floatingCta.querySelector('.floating-panel');
      var floatingBackdrop = floatingCta.querySelector('.floating-backdrop');
      var floatingClose = floatingCta.querySelector('.floating-panel__close');
      var panelOpen = false;
      var panelCloseTimer = null;
      var panelAnimMs = prefersReduced ? 0 : 420;

      function setPanelOpen(open) {
        if (!floatingPanel || !floatingBtn || panelOpen === open) return;
        panelOpen = open;
        clearTimeout(panelCloseTimer);

        floatingBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        floatingCta.classList.toggle('has-panel-open', open);

        if (open) {
          if (floatingBackdrop) {
            floatingBackdrop.removeAttribute('hidden');
            floatingBackdrop.setAttribute('aria-hidden', 'false');
          }
          floatingPanel.removeAttribute('hidden');
          floatingPanel.setAttribute('aria-hidden', 'false');
          requestAnimationFrame(function () {
            requestAnimationFrame(function () {
              floatingPanel.classList.add('open');
              if (floatingBackdrop) floatingBackdrop.classList.add('open');
            });
          });
          setTimeout(function () {
            if (!panelOpen) return;
            var firstInput = floatingPanel.querySelector('input:not([type="hidden"]):not([type="checkbox"])');
            if (firstInput) firstInput.focus();
          }, panelAnimMs);
        } else {
          floatingPanel.classList.remove('open');
          floatingPanel.setAttribute('aria-hidden', 'true');
          if (floatingBackdrop) {
            floatingBackdrop.classList.remove('open');
            floatingBackdrop.setAttribute('aria-hidden', 'true');
          }
          panelCloseTimer = setTimeout(function () {
            if (panelOpen) return;
            floatingPanel.setAttribute('hidden', '');
            if (floatingBackdrop) floatingBackdrop.setAttribute('hidden', '');
          }, panelAnimMs);
          floatingBtn.focus();
        }
      }

      if (floatingBtn && floatingPanel) {
        floatingBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          setPanelOpen(!panelOpen);
        });
        floatingPanel.addEventListener('click', function (e) { e.stopPropagation(); });
        if (floatingBackdrop) {
          floatingBackdrop.addEventListener('click', function () { setPanelOpen(false); });
        }
        if (floatingClose) {
          floatingClose.addEventListener('click', function (e) {
            e.stopPropagation();
            setPanelOpen(false);
          });
        }
        document.addEventListener('click', function () {
          if (panelOpen) setPanelOpen(false);
        });
        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && panelOpen) setPanelOpen(false);
        });
      }

      var footerEl = document.querySelector('.footer');
      if (footerEl) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            floatingCta.classList.toggle('is-hidden-near-footer', entry.isIntersecting);
            if (entry.isIntersecting && panelOpen) setPanelOpen(false);
          });
        }, { threshold: 0.1 }).observe(footerEl);
      }
    }

    /* ===== CONTACTPAGINA: naar het formulier scrollen ===== */
    (function () {
      var contactFormSection = document.getElementById('contact-form');
      if (!contactFormSection) return;
      document.addEventListener('click', function (e) {
        var link = e.target.closest('a[href]');
        if (!link) return;
        var href = link.getAttribute('href') || '';
        if (href.indexOf('#contact-form') === -1) return;
        e.preventDefault();
        contactFormSection.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
        var nameInput = contactFormSection.querySelector('input[name="name"]');
        if (nameInput) setTimeout(function () { nameInput.focus(); }, prefersReduced ? 0 : 600);
      });
    })();

    /* ===== LIGHTBOX ===== */
    var galleryItems = document.querySelectorAll('.gallery-item');
    if (galleryItems.length) {
      var lightbox = document.createElement('div');
      lightbox.className = 'lightbox';
      lightbox.setAttribute('role', 'dialog');
      lightbox.setAttribute('aria-modal', 'true');
      lightbox.setAttribute('aria-label', 'Vergrote foto');
      lightbox.innerHTML =
        '<div class="lightbox-overlay"></div>' +
        '<button class="lightbox-prev" type="button" aria-label="Vorige foto">' +
        '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></button>' +
        '<img class="lightbox-img" alt="" />' +
        '<button class="lightbox-next" type="button" aria-label="Volgende foto">' +
        '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg></button>' +
        '<button class="lightbox-close" type="button" aria-label="Sluiten">&times;</button>';
      document.body.appendChild(lightbox);

      var lbImg = lightbox.querySelector('.lightbox-img');
      var lbPrev = lightbox.querySelector('.lightbox-prev');
      var lbNext = lightbox.querySelector('.lightbox-next');
      var lbClose = lightbox.querySelector('.lightbox-close');
      var lbOverlay = lightbox.querySelector('.lightbox-overlay');
      var visibleItems = [];
      var currentIndex = 0;
      var lastFocused = null;

      function showImage(index) {
        if (!visibleItems.length) return;
        currentIndex = (index + visibleItems.length) % visibleItems.length;
        var img = visibleItems[currentIndex].querySelector('img');
        /* De pagina toont een verkleinde versie; de lightbox laadt het origineel. */
        lbImg.src = img.getAttribute('data-full') || img.getAttribute('src');
        lbImg.alt = img.getAttribute('alt') || '';
        var hideNav = visibleItems.length <= 1;
        lbPrev.hidden = hideNav;
        lbNext.hidden = hideNav;
      }

      function closeLightbox() {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
        if (lastFocused) lastFocused.focus();
      }

      galleryItems.forEach(function (item) {
        item.addEventListener('click', function () {
          var gallery = item.closest('.gallery');
          /* Alleen door de zichtbare selectie bladeren, niet door weggefilterde foto's. */
          visibleItems = gallery
            ? Array.prototype.slice.call(gallery.querySelectorAll('.gallery-item'))
            : [item];
          lastFocused = item;
          showImage(Math.max(visibleItems.indexOf(item), 0));
          lightbox.classList.add('open');
          document.body.style.overflow = 'hidden';
          lbClose.focus();
        });
      });

      lbPrev.addEventListener('click', function (e) {
        e.stopPropagation();
        showImage(currentIndex - 1);
      });
      lbNext.addEventListener('click', function (e) {
        e.stopPropagation();
        showImage(currentIndex + 1);
      });
      lbClose.addEventListener('click', function (e) {
        e.stopPropagation();
        closeLightbox();
      });
      lbOverlay.addEventListener('click', closeLightbox);
      lbImg.addEventListener('click', function (e) { e.stopPropagation(); });

      document.addEventListener('keydown', function (e) {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
        else if (e.key === 'ArrowRight') showImage(currentIndex + 1);
      });
    }
  }

  /* Inhoud staat altijd zichtbaar in de HTML; breekt het script, dan verlies je
     hooguit de diashow en het offertepaneel — nooit de pagina zelf. */
  function safeInit() {
    try {
      init();
    } catch (err) {
      if (window.console) console.error('SkyView init faalde:', err);
    }
  }

  /* Header, footer en zwevende CTA zijn gedeelde componenten; wacht tot ze er zijn. */
  var needsLoad =
    document.getElementById('header-container') ||
    document.getElementById('footer-container') ||
    document.getElementById('floating-cta-container');

  if (needsLoad) {
    Promise.all([
      loadComponent('header-container', 'components/header.html'),
      loadComponent('footer-container', 'components/footer.html'),
      loadComponent('floating-cta-container', 'components/floating-cta.html')
    ]).then(safeInit);
  } else {
    safeInit();
  }
})();
