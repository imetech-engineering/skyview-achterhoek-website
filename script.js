/* =============================================================
   SkyView Achterhoek — gedrag
   Elke animatie respecteert prefers-reduced-motion; globals.css
   heeft daarnaast een CSS-vangnet voor alles wat hierbuiten valt.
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

  /* ===== FAQ-ACCORDEON ===== */
  function initFaqAccordion() {
    document.querySelectorAll('.faq-item').forEach(function (item) {
      if (item.dataset.faqBound === 'true') return;
      item.dataset.faqBound = 'true';

      var summary = item.querySelector('summary');
      var answer = item.querySelector('summary + p, summary + .faq-answer-wrap');
      if (!summary || !answer) return;

      if (answer.tagName === 'P') {
        var wrap = document.createElement('div');
        wrap.className = 'faq-answer-wrap';
        var inner = document.createElement('div');
        inner.className = 'faq-answer-inner';
        answer.parentNode.insertBefore(wrap, answer);
        inner.appendChild(answer);
        wrap.appendChild(inner);
        answer = wrap;
      }

      summary.addEventListener('click', function (e) {
        e.preventDefault();
        if (item.classList.contains('faq-open')) {
          item.classList.remove('faq-open');
          var onEnd = function (event) {
            if (event.propertyName !== 'grid-template-rows') return;
            answer.removeEventListener('transitionend', onEnd);
            item.open = false;
          };
          answer.addEventListener('transitionend', onEnd);
          if (prefersReduced) item.open = false;
        } else {
          item.open = true;
          requestAnimationFrame(function () { item.classList.add('faq-open'); });
        }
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
        setInterval(function () {
          var outgoing = slides[current];
          outgoing.classList.remove('active');
          outgoing.classList.add('slide-exiting');

          current = (current + 1) % slides.length;
          var incoming = slides[current];
          incoming.classList.remove('active', 'slide-exiting');
          loadBg(incoming);
          void incoming.offsetWidth;
          incoming.classList.add('active');

          setTimeout(function () { outgoing.classList.remove('slide-exiting'); }, fadeMs);
        }, intervalMs);
      }

      initCarousel('.hero-slide');
      initCarousel('.page-hero-slide');
    })();

    /* ===== BINNENKOMEN BIJ SCROLLEN ===== */
    var revealSelector = '.reveal, .reveal-left, .reveal-right, .reveal-blur, .reveal-rotate';
    if (prefersReduced) {
      document.querySelectorAll(revealSelector).forEach(function (el) { el.classList.add('visible'); });
    } else {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -60px 0px', threshold: 0.01 });
      document.querySelectorAll(revealSelector).forEach(function (el) { revealObserver.observe(el); });
    }

    /* ===== ACCENTSTREEP ONDER SECTIEKOPPEN ===== */
    if (!prefersReduced) {
      var headingObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in-view');
          headingObserver.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -15% 0px', threshold: 0.25 });
      document.querySelectorAll('.heading-animate').forEach(function (el) { headingObserver.observe(el); });
    } else {
      document.querySelectorAll('.heading-animate').forEach(function (el) { el.classList.add('in-view'); });
    }

    /* ===== TELLERS IN DE HERO ===== */
    (function () {
      var counters = document.querySelectorAll('.hero-stat-num[data-count]');
      if (!counters.length) return;

      function run(el) {
        var target = parseInt(el.getAttribute('data-count'), 10);
        if (isNaN(target)) return;
        var suffix = el.getAttribute('data-suffix') || '';
        if (prefersReduced) {
          el.textContent = target + suffix;
          return;
        }
        var duration = 1600;
        var startTime = null;
        requestAnimationFrame(function frame(now) {
          if (startTime === null) startTime = now;
          var progress = Math.min((now - startTime) / duration, 1);
          el.textContent = Math.floor(target * (1 - Math.pow(1 - progress, 3))) + suffix;
          if (progress < 1) requestAnimationFrame(frame);
          else el.textContent = target + suffix;
        });
      }

      setTimeout(function () { counters.forEach(run); }, prefersReduced ? 0 : 700);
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

    /* ===== LICHTE PARALLAX — alleen footer-decoratie en hero-labels ===== */
    if (!prefersReduced) {
      var decos = document.querySelectorAll('.deco[data-speed]');
      var heroImage = document.querySelector('[data-parallax="hero-image"]');
      var heroTags = document.querySelectorAll('[data-parallax="hero-tag"]');

      if (decos.length || heroImage || heroTags.length) {
        var ticking = false;

        var updateParallax = function () {
          decos.forEach(function (el) {
            var speed = parseFloat(el.getAttribute('data-speed') || '0.04');
            var rect = el.parentElement.getBoundingClientRect();
            var center = rect.top + rect.height / 2;
            var parts = 'translateY(' + (-center * speed).toFixed(1) + 'px)';
            var rot = parseFloat(el.getAttribute('data-rotate') || '0');
            if (rot) parts += ' rotate(' + (center * rot).toFixed(1) + 'deg)';
            el.style.transform = parts;
          });

          if (heroImage) heroImage.style.transform = 'translateY(' + (window.scrollY * 0.04).toFixed(1) + 'px)';

          heroTags.forEach(function (el) {
            var speed = parseFloat(el.getAttribute('data-speed') || '0.02');
            el.style.transform = 'translateY(' + (window.scrollY * speed).toFixed(1) + 'px)';
          });

          ticking = false;
        };

        window.addEventListener('scroll', function () {
          if (!ticking) {
            requestAnimationFrame(updateParallax);
            ticking = true;
          }
        }, { passive: true });
        updateParallax();
      }
    }

    /* ===== BINNENKOMST HERO ===== */
    var heroContent = document.querySelector('.hero-content');
    if (heroContent) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { heroContent.classList.add('hero-entered'); });
      });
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

  /* Zonder JS staat de inhoud gewoon zichtbaar (html.js stuurt het verbergen aan).
     Breekt het script alsnog halverwege, dan halen we dat hier terug — een lege
     pagina is een veel erger falen dan een pagina zonder animaties. */
  function revealEverything() {
    document.documentElement.classList.remove('js');
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-blur, .reveal-rotate')
      .forEach(function (el) { el.classList.add('visible'); });
    document.querySelectorAll('.heading-animate').forEach(function (el) { el.classList.add('in-view'); });
  }

  function safeInit() {
    try {
      init();
    } catch (err) {
      revealEverything();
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
    ]).then(safeInit, revealEverything);
  } else {
    safeInit();
  }
})();
