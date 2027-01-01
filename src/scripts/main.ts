import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { sound } from './audio';
import { STACK } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

(function () {
  'use strict';
  sound.bindAutoListeners();

  var html = document.documentElement;
  var DESKTOP = '(min-width: 821px)';

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  html.classList.add('js-ready');

  var MOTION = html.classList.contains('motion');
  var FINE = html.classList.contains('fine');
  var $ = function <T extends HTMLElement = HTMLElement>(s: string, c?: Element | Document): T | null { return (c || document).querySelector<T>(s); };
  var $$ = function <T extends HTMLElement = HTMLElement>(s: string, c?: Element | Document): T[] { return Array.prototype.slice.call((c || document).querySelectorAll<T>(s)); };
  var esc = function (s: string): string { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  var stackHost = $('[data-stack]');
  var proofHost = $('[data-proof]');
  var stackHint = $('[data-stack-hint]');

  if (stackHost && proofHost) {
    var proofItems = $$('[data-proof-id]', proofHost);
    var techItems = $$('.stack__item', stackHost);
    var lockedIndex: number | null = null;

    var renderEvidence = function (i: number | null) {
      if (i === null || i === undefined) {
        proofItems.forEach(function (el) {
          el.classList.remove('is-on');
          el.classList.remove('is-dim');
        });
        if (stackHint) stackHint.textContent = 'Select a tool to see the projects that use it';
      } else {
        var t = STACK[i];
        if (!t) return;
        proofItems.forEach(function (el) {
          var attr = el.getAttribute('data-proof-id');
          var hit = attr ? t.p.indexOf(attr) > -1 : false;
          el.classList.toggle('is-on', hit);
          el.classList.toggle('is-dim', !hit);
        });
        if (stackHint) {
          stackHint.textContent = t.n + ': used in ' + t.p.length + (t.p.length > 1 ? ' projects' : ' project');
        }
      }
    };

    var updateActiveClasses = function () {
      techItems.forEach(function (el, k) {
        el.classList.toggle('is-active', k === lockedIndex);
      });
    };

    var triggerClickAnim = function (el: HTMLElement) {
      el.classList.remove('is-clicked');
      void el.offsetWidth;
      el.classList.add('is-clicked');
      sound.playClick();
      setTimeout(function () {
        el.classList.remove('is-clicked');
      }, 500);
    };

    techItems.forEach(function (el, i) {
      el.addEventListener('mouseenter', function () {
        sound.playStackHover(i);
        renderEvidence(i);
      });

      el.addEventListener('mouseleave', function () {
        renderEvidence(lockedIndex);
      });

      el.addEventListener('focus', function () {
        sound.playStackHover(i);
        renderEvidence(i);
      });

      el.addEventListener('blur', function () {
        renderEvidence(lockedIndex);
      });

      el.addEventListener('click', function () {
        triggerClickAnim(el);
        if (lockedIndex === i) {
          lockedIndex = null;
          updateActiveClasses();
          renderEvidence(null);
        } else {
          lockedIndex = i;
          updateActiveClasses();
          renderEvidence(i);
        }
      });
    });

    stackHost.addEventListener('mouseleave', function () {
      renderEvidence(lockedIndex);
      updateActiveClasses();
    });

    updateActiveClasses();
    renderEvidence(null);
  }

  $$('[data-split]').forEach(function (el) {
    if (el.querySelector('.word')) return;
    var words = (el.textContent || '').trim().split(/\s+/);
    el.innerHTML = words.map(function (w, i) {
      return '<span class="word"><span style="--d:' + (i * 45) + 'ms">' + esc(w) + '</span></span>';
    }).join(' ');
  });

  var revealTargets = $$('[data-split], [data-fade], .section__head');

  function showAll() {
    revealTargets.forEach(function (el) { el.classList.add('is-in'); });
    var t = $('[data-hero-title]');
    if (t) t.classList.add('is-in');
  }

  if (!MOTION || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          (e.target as HTMLElement).classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.02 });

    revealTargets.forEach(function (el) {
      if (el.closest('.hero')) return;
      io.observe(el);
    });
  }

  var heroTitle = $('[data-hero-title]');
  var heroWillIntro = MOTION && html.classList.contains('hero-intro') && !!$('[data-hero-domain]');

  if (heroTitle) {
    $$('.hero__line > span', heroTitle).forEach(function (s, i) {
      s.style.setProperty('--d', (i * 95) + 'ms');
    });
  }

  function startHero() {
    if (heroTitle) heroTitle.classList.add('is-in');
    $$('.hero [data-fade]').forEach(function (el, i) {
      el.style.setProperty('--d', (150 + i * 90) + 'ms');
      el.classList.add('is-in');
    });
  }

  if (!heroWillIntro) {
    startHero();
  }

  var spot = $('[data-spot]');
  if (spot && FINE && MOTION) {
    var tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    var cxp = tx, cyp = ty, spotRunning = false;

    var drift = function () {
      cxp += (tx - cxp) * 0.045;
      cyp += (ty - cyp) * 0.045;
      if (spot) {
        spot.style.setProperty('--mx', cxp.toFixed(1) + 'px');
        spot.style.setProperty('--my', cyp.toFixed(1) + 'px');
      }
      if (Math.abs(tx - cxp) > 0.4 || Math.abs(ty - cyp) > 0.4) {
        requestAnimationFrame(drift);
      } else {
        spotRunning = false;
      }
    };

    window.addEventListener('mousemove', function (e: MouseEvent) {
      tx = e.clientX; ty = e.clientY;
      if (spot) spot.classList.add('is-on');
      if (!spotRunning) { spotRunning = true; requestAnimationFrame(drift); }
    }, { passive: true });

    window.addEventListener('mouseleave', function () { if (spot) spot.classList.remove('is-on'); });
  }

  var nav = $('[data-nav]');
  var burger = $('[data-burger]') as HTMLButtonElement | null;
  var navmenu = $('[data-navmenu]');
  var inertTargets = $$('main, footer, [data-srail]');
  var lastY = 0;

  function onScrollNav() {
    if (!nav) return;
    var y = window.scrollY || window.pageYOffset;
    nav.classList.toggle('is-solid', y > 40);
    if (!html.classList.contains('menu-open')) {
      nav.classList.toggle('is-hidden', y > lastY && y > 320);
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  function setBackgroundInert(isInert: boolean) {
    inertTargets.forEach(function (el) {
      if (isInert) el.setAttribute('inert', '');
      else el.removeAttribute('inert');
    });
  }

  function closeMenu(returnFocus?: boolean) {
    if (!html.classList.contains('menu-open')) return;
    html.classList.remove('menu-open');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    if (navmenu) navmenu.setAttribute('inert', '');
    setBackgroundInert(false);
    if (returnFocus && burger) burger.focus();
  }

  function openMenu() {
    html.classList.add('menu-open');
    if (burger) burger.setAttribute('aria-expanded', 'true');
    if (nav) nav.classList.remove('is-hidden');
    if (navmenu) navmenu.removeAttribute('inert');
    setBackgroundInert(true);
    var firstLink = navmenu ? $('a', navmenu) : null;
    if (firstLink) {
      var targetLink = firstLink;
      requestAnimationFrame(function () { targetLink.focus(); });
    }
  }

  if (burger) {
    burger.addEventListener('click', function () {
      if (html.classList.contains('menu-open')) closeMenu(true);
      else openMenu();
    });
  }
  if (navmenu) $$('a', navmenu).forEach(function (a) { a.addEventListener('click', function () { closeMenu(false); }); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(true); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1020) closeMenu(false); });

  var form = $('[data-cform]') as HTMLFormElement | null;
  if (form) {
    var status = $('[data-cform-status]', form);
    var sendBtn = $('[data-send]', form) as HTMLButtonElement | null;
    var sendLabel = $('[data-send-label]', form);
    var ta = $('[data-counter]', form) as HTMLTextAreaElement | null;
    var counter = $('[data-count]', form);
    var msgLabel = $('[data-msg-label]', form);
    var subjectInput = $('[data-form-subject]', form) as HTMLInputElement | null;
    var inquiryGroup = $('[data-inquiry-group]', form) as HTMLFieldSetElement | null;
    var inquiryRadios = $$('input[name="inquiry_type"]', form) as HTMLInputElement[];
    var freelanceFields = $$('[data-freelance-field]', form);

    var INQUIRY_META: Record<string, { label: string; subject: string }> = {
      'Internship': { label: 'Tell me about the role and team', subject: 'New Internship Inquiry | Portfolio' },
      'Freelance project': { label: 'What are you building?', subject: 'New Project Inquiry | Portfolio' },
      'Something else': { label: 'How can I help?', subject: 'New Message | Portfolio' }
    };

    var getSelectedInquiry = function (): string | null {
      var picked = inquiryRadios.find(function (r) { return r.checked; });
      return picked ? picked.value : null;
    };

    var setInquiryError = function (isBad: boolean) {
      if (inquiryGroup) inquiryGroup.classList.toggle('is-bad', isBad);
      inquiryRadios.forEach(function (r) {
        r.setAttribute('aria-invalid', isBad ? 'true' : 'false');
        var errId = r.dataset.error;
        if (!errId) return;
        var ids = (r.getAttribute('aria-describedby') || '')
          .split(/\s+/)
          .filter(function (id) { return id && id !== errId; });
        if (isBad) ids.push(errId);
        if (ids.length) r.setAttribute('aria-describedby', ids.join(' '));
        else r.removeAttribute('aria-describedby');
      });
    };

    interface CustomSelectApi {
      close: () => void;
      setDisabled: (disabled: boolean) => void;
      syncFromNative: () => void;
    }

    var SVG_NS = 'http://www.w3.org/2000/svg';
    var makeSvgIcon = function (cls: string, pathD: string, viewBox: string) {
      var svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('class', cls);
      svg.setAttribute('viewBox', viewBox);
      svg.setAttribute('fill', 'none');
      svg.setAttribute('aria-hidden', 'true');
      var path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', pathD);
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '1.8');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(path);
      return svg;
    };

    var customSelects: CustomSelectApi[] = [];
    var enhanceSelect = function (wrap: HTMLElement): CustomSelectApi | null {
      var rawSelect = $('select', wrap) as HTMLSelectElement | null;
      var rawLabel = $('label', wrap) as HTMLLabelElement | null;
      if (!rawSelect || !rawLabel || !rawSelect.id) return null;
      var selectEl: HTMLSelectElement = rawSelect;
      var labelEl: HTMLLabelElement = rawLabel;

      var baseId = selectEl.id;
      var labelId = baseId + '-label';
      var valueId = baseId + '-value';
      var listboxId = baseId + '-listbox';
      var options = Array.from(selectEl.options);
      if (!options.length) return null;

      labelEl.id = labelId;
      labelEl.htmlFor = baseId;
      selectEl.id = baseId + '-native';
      selectEl.classList.add('visually-hidden');
      selectEl.tabIndex = -1;
      selectEl.setAttribute('aria-hidden', 'true');

      var root = document.createElement('div');
      root.className = 'cselect';

      var trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.id = baseId;
      trigger.className = 'cselect__trigger';
      trigger.setAttribute('role', 'combobox');
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', listboxId);
      trigger.setAttribute('aria-labelledby', labelId + ' ' + valueId);
      trigger.disabled = selectEl.disabled;

      var valueEl = document.createElement('span');
      valueEl.id = valueId;
      valueEl.className = 'cselect__value';
      trigger.appendChild(valueEl);
      trigger.appendChild(makeSvgIcon('cselect__chev', 'M3.5 5.75L8 10.25L12.5 5.75', '0 0 16 16'));

      var listbox = document.createElement('div');
      listbox.id = listboxId;
      listbox.className = 'cselect__list';
      listbox.setAttribute('role', 'listbox');
      listbox.setAttribute('aria-labelledby', labelId);
      listbox.setAttribute('data-lenis-prevent', '');
      listbox.hidden = true;

      var optionEls: HTMLDivElement[] = [];
      var activeIndex = Math.max(0, selectEl.selectedIndex);
      var isOpen = false;
      var typeBuffer = '';
      var typeTimer: ReturnType<typeof setTimeout> | null = null;

      var updateSelectionUI = function () {
        var idx = selectEl.selectedIndex >= 0 ? selectEl.selectedIndex : 0;
        valueEl.textContent = options[idx] ? options[idx].text : '';
        optionEls.forEach(function (el, k) {
          el.setAttribute('aria-selected', k === idx ? 'true' : 'false');
        });
      };

      var setActiveIndex = function (idx: number, shouldScroll?: boolean) {
        var clamped = Math.max(0, Math.min(optionEls.length - 1, idx));
        activeIndex = clamped;
        optionEls.forEach(function (el, k) {
          el.classList.toggle('is-active', k === clamped);
        });
        if (isOpen && optionEls[clamped]) {
          trigger.setAttribute('aria-activedescendant', optionEls[clamped].id);
          if (shouldScroll) optionEls[clamped].scrollIntoView({ block: 'nearest' });
        }
      };

      var close = function () {
        if (!isOpen) return;
        isOpen = false;
        listbox.hidden = true;
        wrap.classList.remove('is-open');
        root.classList.remove('is-up');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.removeAttribute('aria-activedescendant');
      };

      var open = function (initialIndex?: number) {
        if (trigger.disabled || isOpen) return;
        customSelects.forEach(function (cs) { if (cs !== api) cs.close(); });
        isOpen = true;
        listbox.hidden = false;
        wrap.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');

        var rect = trigger.getBoundingClientRect();
        var menuHeight = Math.min(listbox.scrollHeight + 12, 280);
        var spaceBelow = window.innerHeight - rect.bottom;
        root.classList.toggle('is-up', spaceBelow < menuHeight && rect.top > spaceBelow);

        var startIdx = initialIndex !== undefined ? initialIndex : Math.max(0, selectEl.selectedIndex);
        setActiveIndex(startIdx, true);
      };

      var commitIndex = function (idx: number) {
        if (!options[idx]) return;
        var changed = selectEl.selectedIndex !== idx;
        selectEl.selectedIndex = idx;
        updateSelectionUI();
        if (changed) selectEl.dispatchEvent(new Event('change', { bubbles: true }));
        close();
      };

      options.forEach(function (opt, idx) {
        var optEl = document.createElement('div');
        optEl.id = baseId + '-opt-' + idx;
        optEl.className = 'cselect__opt';
        optEl.setAttribute('role', 'option');
        optEl.setAttribute('data-value', opt.value);
        optEl.setAttribute('aria-selected', idx === selectEl.selectedIndex ? 'true' : 'false');

        var textEl = document.createElement('span');
        textEl.className = 'cselect__opt-label';
        textEl.textContent = opt.text;
        optEl.appendChild(textEl);
        optEl.appendChild(makeSvgIcon('cselect__check', 'M3 8.5L6.5 12L13 4.5', '0 0 16 16'));

        optEl.addEventListener('pointerenter', function () {
          setActiveIndex(idx, false);
        });
        optEl.addEventListener('click', function () {
          commitIndex(idx);
          trigger.focus();
        });

        listbox.appendChild(optEl);
        optionEls.push(optEl);
      });

      // Keep focus on the combobox trigger while clicking an option.
      listbox.addEventListener('mousedown', function (e) { e.preventDefault(); });

      trigger.addEventListener('click', function () {
        if (isOpen) close();
        else {
          trigger.focus();
          open();
        }
      });

      trigger.addEventListener('keydown', function (e) {
        if (trigger.disabled) return;
        var key = e.key;
        if (!isOpen) {
          if (key === 'Enter' || key === ' ') {
            e.preventDefault();
            open();
          } else if (key === 'ArrowDown') {
            e.preventDefault();
            open(Math.max(0, selectEl.selectedIndex));
          } else if (key === 'ArrowUp') {
            e.preventDefault();
            open(selectEl.selectedIndex >= 0 ? selectEl.selectedIndex : options.length - 1);
          } else if (key === 'Home') {
            e.preventDefault();
            open(0);
          } else if (key === 'End') {
            e.preventDefault();
            open(options.length - 1);
          }
          return;
        }

        if (key === 'ArrowDown') {
          e.preventDefault();
          setActiveIndex(activeIndex + 1, true);
        } else if (key === 'ArrowUp') {
          e.preventDefault();
          setActiveIndex(activeIndex - 1, true);
        } else if (key === 'Home') {
          e.preventDefault();
          setActiveIndex(0, true);
        } else if (key === 'End') {
          e.preventDefault();
          setActiveIndex(options.length - 1, true);
        } else if (key === 'Enter' || key === ' ') {
          e.preventDefault();
          commitIndex(activeIndex);
        } else if (key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          close();
        } else if (key === 'Tab') {
          close();
        } else if (key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          if (typeTimer) clearTimeout(typeTimer);
          typeBuffer += key.toLowerCase();
          typeTimer = setTimeout(function () { typeBuffer = ''; }, 500);
          var matchIdx = options.findIndex(function (opt) {
            return opt.text.toLowerCase().indexOf(typeBuffer) === 0;
          });
          if (matchIdx > -1) setActiveIndex(matchIdx, true);
        }
      });

      root.addEventListener('focusout', function (e) {
        if (!isOpen) return;
        var next = (e as FocusEvent).relatedTarget as Node | null;
        if (next && root.contains(next)) return;
        close();
      });

      root.appendChild(trigger);
      root.appendChild(listbox);
      selectEl.insertAdjacentElement('afterend', root);
      wrap.classList.add('is-enhanced');
      updateSelectionUI();

      var api: CustomSelectApi = {
        close: close,
        setDisabled: function (disabled: boolean) {
          if (disabled) close();
          selectEl.disabled = disabled;
          trigger.disabled = disabled;
        },
        syncFromNative: function () {
          updateSelectionUI();
        }
      };
      return api;
    };

    freelanceFields.forEach(function (wrap) {
      var api = enhanceSelect(wrap);
      if (api) customSelects.push(api);
    });

    if (customSelects.length) {
      document.addEventListener('pointerdown', function (e) {
        var target = e.target as Element | null;
        if (target && target.closest('.cselect')) return;
        customSelects.forEach(function (cs) { cs.close(); });
      });
    }

    var syncInquiryType = function (value?: string | null) {
      var picked = value !== undefined ? value : getSelectedInquiry();
      var isFreelance = picked === 'Freelance project';
      freelanceFields.forEach(function (wrap) {
        wrap.hidden = !isFreelance;
        $$('select, input, textarea', wrap).forEach(function (ctrl) {
          (ctrl as HTMLSelectElement | HTMLInputElement | HTMLTextAreaElement).disabled = !isFreelance;
        });
      });
      customSelects.forEach(function (cs) { cs.setDisabled(!isFreelance); });
      var meta = (picked && INQUIRY_META[picked]) || INQUIRY_META['Freelance project'];
      if (msgLabel) msgLabel.textContent = meta.label;
      if (subjectInput) subjectInput.value = meta.subject;
    };

    inquiryRadios.forEach(function (r) {
      r.addEventListener('change', function () {
        setInquiryError(false);
        syncInquiryType(r.value);
      });
    });
    syncInquiryType();

    if (ta && counter) {
      var sync = function () {
        if (ta && counter) {
          counter.textContent = ta.value.length + ' / ' + (ta.getAttribute('maxlength') || '600');
          ta.style.height = 'auto';
          ta.style.height = Math.max(96, ta.scrollHeight) + 'px';
        }
      };
      ta.addEventListener('input', sync);
      sync();
    }

    var validity = function (input: HTMLInputElement | HTMLTextAreaElement) {
      var v = input.value.trim();
      if (!v) return false;
      if (input.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      return true;
    };

    var setFieldError = function (
      f: HTMLElement,
      input: HTMLInputElement | HTMLTextAreaElement,
      isBad: boolean
    ) {
      f.classList.toggle('is-bad', isBad);
      input.setAttribute('aria-invalid', isBad ? 'true' : 'false');
      var errId = input.dataset.error;
      if (!errId) return;
      var ids = (input.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter(function (id) { return id && id !== errId; });
      if (isBad) ids.push(errId);
      if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
      else input.removeAttribute('aria-describedby');
    };

    $$('[data-field]', form || undefined).forEach(function (f) {
      var input = $('input, textarea', f) as HTMLInputElement | HTMLTextAreaElement | null;
      if (!input) return;
      input.addEventListener('blur', function () {
        if (!input) return;
        if (input.value.trim() === '') { setFieldError(f, input, false); return; }
        setFieldError(f, input, !validity(input));
      });
      input.addEventListener('input', function () {
        if (!input) return;
        if (f.classList.contains('is-bad') && validity(input)) setFieldError(f, input, false);
      });
    });

    form.addEventListener('reset', function () {
      if (!form) return;
      $$('[data-field]', form).forEach(function (f) {
        var input = $('input, textarea', f) as HTMLInputElement | HTMLTextAreaElement | null;
        if (input) setFieldError(f, input, false);
      });
      setInquiryError(false);
      setTimeout(function () {
        syncInquiryType(null);
        customSelects.forEach(function (cs) { cs.close(); cs.syncFromNative(); });
      }, 0);
    });

    var formMountedAt = Date.now();
    var SUBMIT_COOLDOWN_MS = 60000;
    var COOLDOWN_KEY = 'rv_cf_last_submit';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form) return;

      // 60s client cooldown between submissions.
      var lastSubmit = 0;
      try {
        lastSubmit = parseInt(localStorage.getItem(COOLDOWN_KEY) || '0', 10);
      } catch (err) {}

      var now = Date.now();
      if (now - lastSubmit < SUBMIT_COOLDOWN_MS) {
        var waitSecs = Math.ceil((SUBMIT_COOLDOWN_MS - (now - lastSubmit)) / 1000);
        if (status) {
          status.textContent = 'Please wait ' + waitSecs + 's before sending another message.';
          status.className = 'cform__status mono is-err';
        }
        return;
      }

      // Block submissions under 2s from mount.
      if (now - formMountedAt < 2000) {
        if (status) {
          status.textContent = 'Please take a moment before sending.';
          status.className = 'cform__status mono is-err';
        }
        return;
      }

      var bad = 0;
      var firstBad: HTMLElement | null = null;
      var textFields = $$('[data-field]', form);
      var validateField = function (f: HTMLElement) {
        var input = $('input, textarea', f) as HTMLInputElement | HTMLTextAreaElement | null;
        if (!input || !input.required) return;
        var ok = validity(input);
        setFieldError(f, input, !ok);
        if (!ok) {
          if (!firstBad) firstBad = input;
          bad++;
        }
      };

      var msgField = textFields.find(function (f) { return !!f.querySelector('textarea[name="message"]'); });
      textFields.forEach(function (f) { if (f !== msgField) validateField(f); });

      if (inquiryRadios.length) {
        var hasInquiry = !!getSelectedInquiry();
        setInquiryError(!hasInquiry);
        if (!hasInquiry) {
          if (!firstBad) firstBad = inquiryRadios[0];
          bad++;
        }
      }

      if (msgField) validateField(msgField);
      if (bad) {
        if (status) {
          status.textContent = bad + ' field' + (bad > 1 ? 's need' : ' needs') + ' attention';
          status.className = 'cform__status mono is-err';
        }
        if (firstBad) (firstBad as HTMLElement).focus();
        return;
      }

      var key = form.querySelector('[name="access_key"]') as HTMLInputElement | null;
      if (key && key.value.indexOf('YOUR_') === 0) {
        var nameInput = form.querySelector('[name="name"]') as HTMLInputElement | null;
        var emailInput = form.querySelector('[name="email"]') as HTMLInputElement | null;
        var msgInput = form.querySelector('[name="message"]') as HTMLTextAreaElement | null;
        var senderName = nameInput ? nameInput.value.trim() : '';
        var senderEmail = emailInput ? emailInput.value.trim() : '';
        var senderMsg = msgInput ? msgInput.value.trim() : '';

        var subject = encodeURIComponent('Project Inquiry from ' + (senderName || 'Portfolio Visitor'));
        var body = encodeURIComponent(
          'Hi Rafi,\n\n' +
          (senderMsg ? senderMsg + '\n\n' : '') +
          '---\n' +
          'From: ' + senderName + '\n' +
          'Email: ' + senderEmail
        );
        var gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1&to=muhamadrafifernanda@gmail.com&su=' + subject + '&body=' + body;

        window.open(gmailUrl, '_blank', 'noopener,noreferrer');

        if (status) {
          status.textContent = 'Redirecting to Gmail with your inquiry...';
          status.className = 'cform__status mono is-ok';
        }
        return;
      }

      if (sendBtn) {
        sendBtn.classList.add('is-busy');
        sendBtn.disabled = true;
      }
      if (sendLabel) sendLabel.textContent = 'Sending';
      if (status) {
        status.textContent = '';
        status.className = 'cform__status mono';
      }

      fetch(form.action, { method: 'POST', body: new FormData(form) })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (sendBtn) sendBtn.classList.remove('is-busy');
          if (!d || !d.success) throw new Error('rejected');
          try {
            localStorage.setItem(COOLDOWN_KEY, Date.now().toString());
          } catch (err) {}
          if (sendBtn) sendBtn.classList.add('is-done');
          if (sendLabel) sendLabel.textContent = 'Sent';
          if (status) {
            status.textContent = 'Message received. I will get back to you shortly.';
            status.className = 'cform__status mono is-ok';
          }
          if (form) form.reset();
          if (counter) counter.textContent = '0 / 600';
          setTimeout(function () {
            if (sendBtn) {
              sendBtn.classList.remove('is-done');
              sendBtn.disabled = false;
            }
            if (sendLabel) sendLabel.textContent = 'Send message';
          }, 4500);
        })
        .catch(function () {
          if (sendBtn) {
            sendBtn.classList.remove('is-busy');
            sendBtn.disabled = false;
          }
          if (sendLabel) sendLabel.textContent = 'Try again';
          if (status) {
            status.textContent = 'Something broke. Email muhamadrafifernanda@gmail.com instead.';
            status.className = 'cform__status mono is-err';
          }
        });
    });

    var svcButtons = $$('[data-svc-inquire]');
    svcButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var freelanceRadio = inquiryRadios.find(function (r) { return r.value === 'Freelance project'; });
        if (freelanceRadio) {
          freelanceRadio.checked = true;
          setInquiryError(false);
          syncInquiryType('Freelance project');
        }
        var msg = btn.getAttribute('data-svc-msg');
        if (ta && msg) {
          ta.value = msg;
          ta.dispatchEvent(new Event('input', { bubbles: true }));
          var textarea = ta;
          setTimeout(function () {
            textarea.focus();
            textarea.setSelectionRange(textarea.value.length, textarea.value.length);
          }, 850);
        }
      });
    });

    var copyBtn = $('[data-copy-email]') as HTMLButtonElement | null;
    var copyLabel = $('[data-copy-label]') as HTMLElement | null;
    if (copyBtn) {
      var cBtn = copyBtn;
      var copyTimer: ReturnType<typeof setTimeout> | null = null;
      var showCopyState = function (isSuccess: boolean) {
        if (copyTimer) clearTimeout(copyTimer);
        cBtn.classList.toggle('is-copied', isSuccess);
        cBtn.classList.toggle('is-copy-err', !isSuccess);
        if (copyLabel) copyLabel.textContent = isSuccess ? 'Copied! ✓' : 'Copy failed';
        copyTimer = setTimeout(function () {
          cBtn.classList.remove('is-copied', 'is-copy-err');
          if (copyLabel) copyLabel.textContent = 'Copy';
        }, 2400);
      };

      cBtn.addEventListener('click', function () {
        var email = cBtn.getAttribute('data-copy-email') || 'muhamadrafifernanda@gmail.com';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email)
            .then(function () { showCopyState(true); })
            .catch(function () { showCopyState(false); });
        } else {
          showCopyState(false);
        }
      });
    }
  }

  var heroMask = $('[data-hero-mask]') as HTMLElement | null;
  var heroVideo = $('[data-hero-video]') as HTMLVideoElement | null;
  var heroCanvas = $('[data-hero-canvas]') as HTMLCanvasElement | null;
  var heroIntroCanvas = $('[data-hero-intro-canvas]') as HTMLCanvasElement | null;
  var heroTitleEl = $('[data-hero-title]') as HTMLElement | null;
  var heroDomain = $('[data-hero-domain]') as HTMLElement | null;
  var heroDomainLeft = $('[data-hero-domain-left]') as HTMLElement | null;
  var heroDomainDot = $('[data-hero-domain-dot]') as HTMLElement | null;
  var heroDomainRight = $('[data-hero-domain-right]') as HTMLElement | null;
  var heroFadeEls = $$('.hero [data-fade]');

  if (heroMask && heroVideo && heroCanvas && heroTitleEl && MOTION) {
    const maskEl = heroMask;
    const videoEl = heroVideo;
    const canvasEl = heroCanvas;
    const introCanvasEl = heroIntroCanvas;
    const titleEl = heroTitleEl;
    const ctx = canvasEl.getContext('2d', { alpha: true });
    const introCtx = introCanvasEl ? introCanvasEl.getContext('2d', { alpha: true }) : null;
    const lineSpans = Array.from(titleEl.querySelectorAll('.hero__line > span')) as HTMLElement[];
    const INTRO_SEEN_KEY = 'rv_hero_intro_done';
    const T_OPEN = 0.40;
    const T_SWEEP_END = 1.20;
    const T_SHRINK_END = 1.34;
    const T_HOLD_END = 1.40;
    const T_END = 1.60;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var isCanvasReady = false;
    var isIntroRunning = false;
    var isIntroDone = !heroWillIntro || !introCanvasEl || !introCtx || !heroDomain || !heroDomainLeft || !heroDomainDot || !heroDomainRight;
    var isAnimDone = isIntroDone ? false : true;
    var heroStartTime = 0;
    var maskOriginX = 0;
    var maskOriginY = 0;
    var maskW = 0;
    var maskH = 0;
    var activeIntroTl: gsap.core.Timeline | null = null;
    var introTime = 0;
    var isHeroActive = true;
    var rafId = 0;

    var textCanvas = document.createElement('canvas');
    var textCtx = textCanvas.getContext('2d', { alpha: true });

    interface TextSpanCache {
      text: string;
      font: string;
      letterSpacing?: string;
      align: CanvasTextAlign;
      x: number;
      y: number;
      width: number;
      height: number;
      delay: number;
    }

    interface DotGlyphMetrics {
      centerXOffset: number;
      centerYOffset: number;
      radius: number;
    }

    interface DomainTextMetrics {
      font: string;
      letterSpacing?: string;
      leftText: string;
      leftX: number;
      rightText: string;
      rightX: number;
      baselineY: number;
    }

    interface IntroGeometry {
      startX: number;
      startY: number;
      startR: number;
      endX: number;
      endY: number;
      endR: number;
      peekR: number;
      sweepR: number;
      c1x: number;
      c1y: number;
      c2x: number;
      c2y: number;
      maxDist: number;
      rimW: number;
      domain: DomainTextMetrics;
    }

    var textCache: TextSpanCache[] = [];
    var introGeom: IntroGeometry | null = null;

    var clamp01 = function (v: number): number { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var lerp = function (a: number, b: number, u: number): number { return a + (b - a) * u; };
    var easeOutCubic = function (u: number): number { return 1 - Math.pow(1 - u, 3); };
    var easeInOutCubic = function (u: number): number {
      return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    };
    var easeInOutSine = function (u: number): number { return -(Math.cos(Math.PI * u) - 1) / 2; };

    var cubicBezier = function (p0: number, p1: number, p2: number, p3: number, u: number): number {
      var m = 1 - u;
      return m * m * m * p0 + 3 * m * m * u * p1 + 3 * m * u * u * p2 + u * u * u * p3;
    };

    var markIntroSeen = function () {
      try {
        sessionStorage.setItem(INTRO_SEEN_KEY, '1');
      } catch (err) {}
    };

    var setHeroFinalClasses = function () {
      html.classList.remove('hero-intro', 'hero-intro-playing');
      html.classList.add('hero-intro-done');
      maskEl.classList.remove('is-intro-playing');
    };

    var posterImg: HTMLImageElement | null = null;
    var posterUrl = videoEl.getAttribute('poster') || videoEl.poster;
    if (posterUrl) {
      posterImg = new Image();
      posterImg.src = posterUrl;
    }

    // Match CSS var(--ease) cubic-bezier(.22, 1, .36, 1).
    var easeOutStudio = function (p: number): number {
      if (p <= 0) return 0;
      if (p >= 1) return 1;
      var t = p;
      for (var k = 0; k < 5; k++) {
        var xt = 3 * 0.22 * (1 - t) * (1 - t) * t + 3 * 0.36 * (1 - t) * t * t + t * t * t;
        var dxt = 3 * 0.22 * (1 - t) * (1 - 3 * t) + 3 * 0.36 * t * (2 - 3 * t) + 3 * t * t;
        if (Math.abs(dxt) < 1e-5) break;
        t -= (xt - p) / dxt;
        t = Math.max(0, Math.min(1, t));
      }
      return 1 - Math.pow(1 - t, 3);
    };

    var measureDotGlyph = function (font: string, fontSize: number): DotGlyphMetrics {
      var scratch = document.createElement('canvas');
      var size = Math.max(64, Math.ceil(fontSize * 1.4));
      scratch.width = size;
      scratch.height = size;
      var sctx = scratch.getContext('2d');
      if (!sctx) {
        return { centerXOffset: 0, centerYOffset: fontSize * 0.72, radius: Math.max(3, fontSize * 0.08) };
      }
      sctx.clearRect(0, 0, size, size);
      sctx.font = font;
      sctx.textBaseline = 'top';
      sctx.textAlign = 'left';
      sctx.fillStyle = '#fff';
      var pad = 4;
      sctx.fillText('.', pad, pad);
      var w = sctx.measureText('.').width;
      var data = sctx.getImageData(0, 0, size, size).data;
      var minX = size, minY = size, maxX = -1, maxY = -1;
      for (var y = 0; y < size; y++) {
        for (var x = 0; x < size; x++) {
          if (data[(y * size + x) * 4 + 3] > 24) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < minX || maxY < minY) {
        return { centerXOffset: w * 0.5, centerYOffset: fontSize * 0.72, radius: Math.max(3, fontSize * 0.08) };
      }
      var inkW = maxX - minX + 1;
      var inkH = maxY - minY + 1;
      return {
        centerXOffset: (minX + maxX + 1) * 0.5 - pad,
        centerYOffset: (minY + maxY + 1) * 0.5 - pad,
        radius: Math.max(2.5, (inkW + inkH) * 0.25)
      };
    };

    var measureDomainBaseline = function (font: string, fontSize: number, spanRect: DOMRect, maskTop: number): number {
      var scratch = document.createElement('canvas');
      var sctx = scratch.getContext('2d');
      if (sctx) {
        sctx.font = font;
        var m = sctx.measureText('Mg');
        if (typeof m.fontBoundingBoxAscent === 'number' && typeof m.fontBoundingBoxDescent === 'number') {
          var halfLeading = (fontSize - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) * 0.5;
          return (spanRect.top - maskTop) + halfLeading + m.fontBoundingBoxAscent;
        }
      }
      return (spanRect.top - maskTop) + fontSize * 0.8;
    };

    var updateMetrics = function () {
      var maskRect = maskEl.getBoundingClientRect();
      maskOriginX = maskRect.left;
      maskOriginY = maskRect.top;
      maskW = maskRect.width;
      maskH = maskRect.height;
      var isCenter = window.getComputedStyle(titleEl).textAlign === 'center';
      textCache = lineSpans.map(function (span, i) {
        var box = span.parentElement || span;
        var boxRect = box.getBoundingClientRect();
        var style = window.getComputedStyle(span);
        var x = isCenter ? (boxRect.left - maskRect.left + boxRect.width / 2) : (boxRect.left - maskRect.left);
        return {
          text: span.textContent || '',
          font: style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily,
          letterSpacing: ('letterSpacing' in style) ? (style as unknown as { letterSpacing: string }).letterSpacing : undefined,
          align: (isCenter ? 'center' : 'left') as CanvasTextAlign,
          x: x,
          y: boxRect.top - maskRect.top,
          width: boxRect.width,
          height: boxRect.height,
          delay: i * 95
        };
      });
    };

    var measureIntroGeometry = function (): IntroGeometry | null {
      if (!introCtx || !heroDomain || !heroDomainLeft || !heroDomainDot || !heroDomainRight || textCache.length < 3) return null;
      var maskRect = maskEl.getBoundingClientRect();
      var leftRect = heroDomainLeft.getBoundingClientRect();
      var dotRect = heroDomainDot.getBoundingClientRect();
      var rightRect = heroDomainRight.getBoundingClientRect();
      var domainStyle = window.getComputedStyle(heroDomain);
      var domainFontSize = parseFloat(domainStyle.fontSize) || 32;
      var domainFont = domainStyle.fontWeight + ' ' + domainStyle.fontSize + ' ' + domainStyle.fontFamily;
      var domainLetterSpacing = ('letterSpacing' in domainStyle) ? (domainStyle as unknown as { letterSpacing: string }).letterSpacing : undefined;
      var domainDotInk = measureDotGlyph(domainFont, domainFontSize);
      var startX = dotRect.left - maskRect.left + domainDotInk.centerXOffset;
      var startY = dotRect.top - maskRect.top + domainDotInk.centerYOffset;
      var startR = domainDotInk.radius;
      var baselineY = measureDomainBaseline(domainFont, domainFontSize, leftRect, maskRect.top);

      var line0 = textCache[0];
      var line1 = textCache[1];
      var line2 = textCache[2];
      introCtx.save();
      introCtx.font = line2.font;
      if (line2.letterSpacing && 'letterSpacing' in introCtx) {
        (introCtx as unknown as { letterSpacing: string }).letterSpacing = line2.letterSpacing;
      }
      var fullText = line2.text;
      var baseText = fullText.endsWith('.') ? fullText.slice(0, -1) : fullText;
      var fullW = introCtx.measureText(fullText).width;
      var baseW = introCtx.measureText(baseText).width;
      introCtx.restore();

      var titleFontSize = parseFloat(window.getComputedStyle(titleEl).fontSize) || 64;
      var endDotInk = measureDotGlyph(line2.font, titleFontSize);
      var line2Left = line2.align === 'center' ? (line2.x - fullW * 0.5) : line2.x;
      var endX = line2Left + baseW + endDotInk.centerXOffset;
      var endY = line2.y + endDotInk.centerYOffset;
      var endR = endDotInk.radius;

      var isNarrow = window.innerWidth <= 820;
      var peekR = isNarrow ? Math.min(54, Math.max(36, maskH * 0.34)) : Math.min(126, Math.max(76, maskH * 0.30));
      var sweepR = peekR * 1.18;

      var line0Left = line0.align === 'center' ? (maskW - line0.width) * 0.5 : line0.x;
      var line1Left = line1.align === 'center' ? (maskW - line1.width) * 0.5 : line1.x;
      var c1x = isNarrow ? (line0Left - maskW * 0.04) : (line0Left - maskW * 0.06);
      var c1y = line0.y + line0.height * 0.16;
      var c2x = line1Left + line1.width * (isNarrow ? 0.36 : 0.28);
      var c2y = line1.y + line1.height * 0.62;

      var d1 = Math.hypot(endX, endY);
      var d2 = Math.hypot(maskW - endX, endY);
      var d3 = Math.hypot(endX, maskH - endY);
      var d4 = Math.hypot(maskW - endX, maskH - endY);
      var maxDist = Math.max(d1, d2, d3, d4);

      return {
        startX: startX,
        startY: startY,
        startR: startR,
        endX: endX,
        endY: endY,
        endR: endR,
        peekR: peekR,
        sweepR: sweepR,
        c1x: c1x,
        c1y: c1y,
        c2x: c2x,
        c2y: c2y,
        maxDist: maxDist,
        rimW: isNarrow ? 1.5 : 2,
        domain: {
          font: domainFont,
          letterSpacing: domainLetterSpacing,
          leftText: heroDomainLeft.textContent || 'rafifernanda',
          leftX: leftRect.left - maskRect.left,
          rightText: heroDomainRight.textContent || 'site',
          rightX: rightRect.left - maskRect.left,
          baselineY: baselineY
        }
      };
    };

    var syncCanvasDimensions = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = maskEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      canvasEl.width = Math.round(rect.width * dpr);
      canvasEl.height = Math.round(rect.height * dpr);
      canvasEl.style.width = rect.width + 'px';
      canvasEl.style.height = rect.height + 'px';

      if (isIntroRunning && introCanvasEl && textCtx) {
        var vw = window.innerWidth;
        var vh = window.innerHeight;
        introCanvasEl.width = Math.round(vw * dpr);
        introCanvasEl.height = Math.round(vh * dpr);
        introCanvasEl.style.width = vw + 'px';
        introCanvasEl.style.height = vh + 'px';
        textCanvas.width = Math.round(rect.width * dpr);
        textCanvas.height = Math.round(rect.height * dpr);
      }
      updateMetrics();
    };

    var getMediaSource = function (): { source: CanvasImageSource | null; w: number; h: number } {
      var hasVideo = videoEl.readyState >= 2;
      var hasPoster = !!(posterImg && posterImg.complete && posterImg.naturalWidth > 0);
      if (hasVideo) {
        return { source: videoEl, w: videoEl.videoWidth || 16, h: videoEl.videoHeight || 9 };
      }
      if (hasPoster && posterImg) {
        return { source: posterImg, w: posterImg.naturalWidth || 16, h: posterImg.naturalHeight || 9 };
      }
      return { source: null, w: 16, h: 9 };
    };

    var drawCoverMedia = function (target: CanvasRenderingContext2D, cWidth: number, cHeight: number, source: CanvasImageSource, vw: number, vh: number) {
      var videoRatio = vw / vh;
      var canvasRatio = cWidth / cHeight;
      var drawW: number, drawH: number, drawX: number, drawY: number;

      if (canvasRatio > videoRatio) {
        drawW = cWidth * 1.1;
        drawH = drawW / videoRatio;
        drawX = (cWidth - drawW) / 2;
        drawY = (cHeight - drawH) / 2;
      } else {
        drawH = cHeight * 1.1;
        drawW = drawH * videoRatio;
        var isMobile = window.innerWidth <= 820;
        drawX = (cWidth - drawW) * (isMobile ? 0.5 : 0.38);
        drawY = (cHeight - drawH) / 2;
      }
      target.drawImage(source, drawX, drawY, drawW, drawH);
    };

    var drawHeadlineText = function (target: CanvasRenderingContext2D, fill: string, animElapsed: number | null) {
      for (var i = 0; i < textCache.length; i++) {
        var item = textCache[i];
        var currentY = item.y;
        if (animElapsed !== null) {
          var elapsed = animElapsed - item.delay;
          if (elapsed < 0) continue;
          var p = Math.min(1, elapsed / 1050);
          var eased = easeOutStudio(p);
          currentY = item.y + (1 - eased) * (item.height * 1.1);
        }
        target.save();
        target.beginPath();
        if (item.align === 'center') {
          target.rect(0, item.y, maskW, item.height + 2);
        } else {
          target.rect(item.x, item.y, item.width, item.height + 2);
        }
        target.clip();
        target.font = item.font;
        target.fillStyle = fill;
        target.textBaseline = 'top';
        target.textAlign = item.align;
        if (item.letterSpacing && 'letterSpacing' in target) {
          (target as unknown as { letterSpacing: string }).letterSpacing = item.letterSpacing;
        }
        target.fillText(item.text, item.x, currentY);
        target.restore();
      }
    };

    var drawDomainText = function (target: CanvasRenderingContext2D, d: DomainTextMetrics, fill: string) {
      target.save();
      target.font = d.font;
      target.textBaseline = 'alphabetic';
      target.textAlign = 'left';
      target.fillStyle = fill;
      if (d.letterSpacing && 'letterSpacing' in target) {
        (target as unknown as { letterSpacing: string }).letterSpacing = d.letterSpacing;
      }
      target.fillText(d.leftText, d.leftX, d.baselineY);
      target.fillText(d.rightText, d.rightX, d.baselineY);
      target.restore();
    };

    var drawIntroFrame = function (context: CanvasRenderingContext2D, t: number) {
      var g = introGeom;
      if (!g || !textCtx || maskW === 0 || maskH === 0) return;

      var media = getMediaSource();
      var cx = g.startX;
      var cy = g.startY;
      var r = g.startR;
      var peepAlpha = 0;
      var orangeFillAlpha = 1;
      var rimAlpha = 0;
      var ghostAlpha = 0;
      var maskRevealAlpha = 0;
      var maskCircleR = g.peekR;
      var maskCircleX = g.startX;
      var maskCircleY = g.startY;
      var softMask = true;
      var isBloom = false;

      if (t <= T_OPEN) {
        var uo = clamp01(t / T_OPEN);
        r = lerp(g.startR, g.peekR, easeOutCubic(Math.min(1, uo * 1.12)));
        peepAlpha = clamp01((t - 0.04) / 0.20);
        orangeFillAlpha = 1 - clamp01((t - 0.04) / 0.20);
        rimAlpha = clamp01(t / 0.06);
        ghostAlpha = clamp01((t - 0.36) / 0.16) * 0.14;
        maskRevealAlpha = clamp01((t - 0.36) / 0.16);
        maskCircleX = cx;
        maskCircleY = cy;
        maskCircleR = r * 1.05;
      } else if (t <= T_SWEEP_END) {
        var us = clamp01((t - T_OPEN) / (T_SWEEP_END - T_OPEN));
        var ue = easeInOutSine(us);
        cx = cubicBezier(g.startX, g.c1x, g.c2x, g.endX, ue);
        cy = cubicBezier(g.startY, g.c1y, g.c2y, g.endY, ue);
        r = g.peekR + (g.sweepR - g.peekR) * Math.sin(us * Math.PI);
        peepAlpha = 1 - clamp01((t - T_OPEN) / 0.14);
        orangeFillAlpha = 0;
        rimAlpha = 1;
        ghostAlpha = lerp(0.035, 0.14, clamp01((t - T_OPEN) / 0.14));
        maskRevealAlpha = 1;
        maskCircleX = cx;
        maskCircleY = cy;
        maskCircleR = r * 1.08;
      } else if (t <= T_SHRINK_END) {
        var ur = clamp01((t - T_SWEEP_END) / (T_SHRINK_END - T_SWEEP_END));
        var ure = easeInOutCubic(ur);
        cx = g.endX;
        cy = g.endY;
        r = lerp(g.peekR, g.endR, ure);
        peepAlpha = 0;
        orangeFillAlpha = clamp01((t - (T_SWEEP_END + 0.07)) / 0.07);
        rimAlpha = 1;
        ghostAlpha = 0.14 + 0.02 * ure;
        maskRevealAlpha = 1 - clamp01((t - (T_SWEEP_END + 0.09)) / 0.05);
        maskCircleX = cx;
        maskCircleY = cy;
        maskCircleR = r * 1.08;
      } else if (t <= T_HOLD_END) {
        cx = g.endX;
        cy = g.endY;
        r = g.endR;
        orangeFillAlpha = 1;
        rimAlpha = 0;
        ghostAlpha = 0.16;
        maskRevealAlpha = 0;
      } else {
        var ub = clamp01((t - T_HOLD_END) / (T_END - T_HOLD_END));
        var ube = easeOutCubic(ub);
        cx = g.endX;
        cy = g.endY;
        r = g.endR;
        orangeFillAlpha = 1 - clamp01((t - T_HOLD_END) / 0.15);
        rimAlpha = 0;
        ghostAlpha = 0.16 * (1 - clamp01(ub * 2));
        maskRevealAlpha = 1;
        maskCircleX = g.endX;
        maskCircleY = g.endY;
        maskCircleR = lerp(g.endR, g.maxDist * 1.24, ube);
        softMask = false;
        isBloom = true;
      }

      var domO = t <= 0.30 ? 1 : (1 - clamp01((t - 0.30) / 0.16));

      var metaU = t <= T_SHRINK_END ? 0 : easeOutCubic(clamp01((t - T_SHRINK_END) / (T_END - T_SHRINK_END)));
      var metaY = (8 * (1 - metaU)).toFixed(2) + 'px';
      var metaO = metaU.toFixed(3);
      for (var fi = 0; fi < heroFadeEls.length; fi++) {
        var fe = heroFadeEls[fi];
        fe.style.opacity = metaO;
        fe.style.transform = 'translate3d(0,' + metaY + ',0)';
      }

      context.save();
      context.translate(maskOriginX, maskOriginY);

      if (ghostAlpha > 0.002) {
        drawHeadlineText(context, 'rgba(245,245,242,' + ghostAlpha.toFixed(3) + ')', null);
      }

      if (maskRevealAlpha > 0.002 && maskCircleR > 0.5) {
        textCtx.save();
        textCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        textCtx.clearRect(0, 0, maskW, maskH);
        drawHeadlineText(textCtx, '#ffffff', null);
        textCtx.globalCompositeOperation = 'source-in';
        if (media.source) {
          drawCoverMedia(textCtx, maskW, maskH, media.source, media.w, media.h);
        } else {
          textCtx.fillStyle = '#FF4A1C';
          textCtx.fillRect(0, 0, maskW, maskH);
        }
        textCtx.globalCompositeOperation = 'destination-in';
        var featherInner = isBloom ? (maskCircleR * 0.78) : (softMask ? maskCircleR * 0.42 : maskCircleR * 0.65);
        var grad = textCtx.createRadialGradient(maskCircleX, maskCircleY, Math.max(0, featherInner), maskCircleX, maskCircleY, Math.max(1, maskCircleR));
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        textCtx.fillStyle = grad;
        textCtx.fillRect(0, 0, maskW, maskH);
        textCtx.restore();

        context.save();
        context.globalAlpha = maskRevealAlpha;
        context.drawImage(textCanvas, 0, 0, maskW, maskH);
        context.restore();
      }

      // Base white domain text outside the expanding dot/lens.
      if (domO > 0.002) {
        drawDomainText(context, g.domain, 'rgba(245,245,242,' + domO.toFixed(3) + ')');
      }

      // Peephole video disc + solid orange fill with crisp knockout dark ink inside.
      if ((peepAlpha > 0.002 || orangeFillAlpha > 0.002) && r > 0.5) {
        context.save();
        context.beginPath();
        context.arc(cx, cy, r, 0, Math.PI * 2);
        context.clip();

        if (peepAlpha > 0.002) {
          context.save();
          context.globalAlpha = peepAlpha;
          if (media.source) {
            drawCoverMedia(context, maskW, maskH, media.source, media.w, media.h);
          } else {
            context.fillStyle = '#FF4A1C';
            context.fillRect(cx - r, cy - r, r * 2, r * 2);
          }
          context.restore();
        }

        if (orangeFillAlpha > 0.002) {
          context.fillStyle = 'rgba(255,74,28,' + orangeFillAlpha.toFixed(3) + ')';
          context.fillRect(cx - r - 1, cy - r - 1, r * 2 + 2, r * 2 + 2);
        }

        // Knockout dark ink over the bright peephole / orange fill keeps domain legible.
        if (domO > 0.002) {
          var inkAlpha = domO * Math.max(peepAlpha, orangeFillAlpha);
          drawDomainText(context, g.domain, 'rgba(18,18,17,' + inkAlpha.toFixed(3) + ')');
        }
        context.restore();
      }

      // Single crisp orange lens rim (constant CSS stroke width via viewport canvas).
      if (rimAlpha > 0.002 && r > 0.5) {
        context.save();
        context.beginPath();
        context.arc(cx, cy, r, 0, Math.PI * 2);
        context.strokeStyle = 'rgba(255,74,28,' + rimAlpha.toFixed(3) + ')';
        context.lineWidth = g.rimW;
        context.stroke();
        context.restore();
      }

      context.restore();
    };

    var drawSteadyFrame = function (context: CanvasRenderingContext2D) {
      var now = performance.now();
      isAnimDone = (heroStartTime === 1) || (heroStartTime > 0 && now - heroStartTime > 1350);

      var elapsed: number | null = null;
      if (!isAnimDone && heroStartTime > 0) {
        elapsed = now - heroStartTime;
      } else if (heroStartTime === 0) {
        return;
      }

      drawHeadlineText(context, '#ffffff', elapsed);

      var media = getMediaSource();
      if (media.source) {
        context.globalCompositeOperation = 'source-in';
        drawCoverMedia(context, maskW, maskH, media.source, media.w, media.h);
        context.globalCompositeOperation = 'source-over';

        if (!isCanvasReady) {
          var isMidAnimation = !isAnimDone && heroStartTime > 0 && (now - heroStartTime < 1150);
          if (!isMidAnimation) {
            isCanvasReady = true;
            maskEl.classList.add('is-canvas-ready');
          }
        }
      }
    };

    var renderMask = function () {
      rafId = 0;
      if (isIntroRunning && introCtx && introCanvasEl) {
        var iw = introCanvasEl.width / dpr;
        var ih = introCanvasEl.height / dpr;
        if (iw > 0 && ih > 0) {
          introCtx.save();
          introCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          introCtx.clearRect(0, 0, iw, ih);
          drawIntroFrame(introCtx, introTime);
          introCtx.restore();
        }
      } else if (ctx) {
        var cw = canvasEl.width / dpr;
        var ch = canvasEl.height / dpr;
        if (cw > 0 && ch > 0) {
          ctx.save();
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, cw, ch);
          drawSteadyFrame(ctx);
          ctx.restore();
        }
      }

      if (isHeroActive) {
        rafId = requestAnimationFrame(renderMask);
      }
    };

    var scheduleRender = function () {
      if (isHeroActive && !rafId) {
        rafId = requestAnimationFrame(renderMask);
      }
    };

    var removeSkipListeners: Array<() => void> = [];
    var detachSkipListeners = function () {
      while (removeSkipListeners.length) {
        var fn = removeSkipListeners.pop();
        if (fn) fn();
      }
    };

    var clearIntroInlineStyles = function () {
      if (heroDomain) heroDomain.style.removeProperty('opacity');
      for (var fi = 0; fi < heroFadeEls.length; fi++) {
        heroFadeEls[fi].style.removeProperty('opacity');
        heroFadeEls[fi].style.removeProperty('transform');
      }
    };

    var finishIntroImmediate = function (instant: boolean) {
      detachSkipListeners();
      if (activeIntroTl) {
        activeIntroTl.kill();
        activeIntroTl = null;
      }
      isIntroRunning = false;
      isIntroDone = true;
      heroStartTime = 1;
      isAnimDone = true;
      if (instant) {
        html.classList.add('hero-intro-instant');
      }
      clearIntroInlineStyles();
      setHeroFinalClasses();
      markIntroSeen();
      startHero();
      syncCanvasDimensions();

      if (introCtx && introCanvasEl) {
        introCtx.setTransform(1, 0, 0, 1, 0, 0);
        introCtx.clearRect(0, 0, introCanvasEl.width, introCanvasEl.height);
      }

      var media = getMediaSource();
      if (media.source) {
        isCanvasReady = true;
        maskEl.classList.add('is-canvas-ready');
      }
      if (ctx) {
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, canvasEl.width / dpr, canvasEl.height / dpr);
        drawSteadyFrame(ctx);
        ctx.restore();
      }
      if (instant) {
        window.setTimeout(function () {
          html.classList.remove('hero-intro-instant');
        }, 60);
      }
      scheduleRender();
    };

    var attachSkipListeners = function (initW: number, initH: number) {
      var skip = function () {
        if (isIntroRunning) finishIntroImmediate(true);
      };
      var skipKeys = new Set(['Tab', 'Enter', ' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Escape', 'Home', 'End']);
      var onKeyDown = function (e: KeyboardEvent) {
        if (skipKeys.has(e.key)) skip();
      };
      var onScroll = function () {
        if ((window.scrollY || window.pageYOffset) > 4) skip();
      };
      var onResize = function () {
        if (Math.abs(window.innerWidth - initW) > 12 || Math.abs(window.innerHeight - initH) > 120) skip();
      };

      window.addEventListener('wheel', skip, { passive: true });
      window.addEventListener('touchstart', skip, { passive: true });
      window.addEventListener('pointerdown', skip, { passive: true });
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      window.addEventListener('orientationchange', skip, { passive: true });

      removeSkipListeners.push(function () {
        window.removeEventListener('wheel', skip);
        window.removeEventListener('touchstart', skip);
        window.removeEventListener('pointerdown', skip);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('orientationchange', skip);
      });
    };

    var startIntro = function () {
      if (!introCtx || !introCanvasEl || !textCtx || !heroDomain || !heroDomainLeft || !heroDomainDot || !heroDomainRight) {
        finishIntroImmediate(true);
        return;
      }
      isIntroRunning = true;
      maskEl.classList.add('is-intro-playing');
      html.classList.remove('hero-intro');
      html.classList.add('hero-intro-playing');
      syncCanvasDimensions();
      introGeom = measureIntroGeometry();
      if (!introGeom) {
        finishIntroImmediate(true);
        return;
      }

      introTime = 0;
      introCtx.save();
      introCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      introCtx.clearRect(0, 0, introCanvasEl.width / dpr, introCanvasEl.height / dpr);
      drawIntroFrame(introCtx, 0);
      introCtx.restore();

      attachSkipListeners(window.innerWidth, window.innerHeight);

      var state = { t: 0 };
      activeIntroTl = gsap.timeline({
        onComplete: function () { finishIntroImmediate(false); }
      });
      activeIntroTl.to(state, {
        t: T_END,
        duration: T_END,
        ease: 'none',
        onUpdate: function () {
          introTime = state.t;
        }
      });
      scheduleRender();
    };

    var startSteadyMask = function () {
      setHeroFinalClasses();
      isIntroDone = true;
      isAnimDone = false;
      var beginMotion = function () {
        if (heroStartTime === 0) heroStartTime = performance.now();
      };
      if (titleEl.classList.contains('is-in')) {
        beginMotion();
      } else {
        var heroObs = new MutationObserver(function () {
          if (titleEl.classList.contains('is-in')) {
            heroObs.disconnect();
            beginMotion();
          }
        });
        heroObs.observe(titleEl, { attributes: true, attributeFilter: ['class'] });
      }
      syncCanvasDimensions();
      scheduleRender();
    };

    var heroScrollObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        isHeroActive = e.isIntersecting;
        if (isHeroActive) {
          videoEl.play().catch(function () {});
          scheduleRender();
        } else {
          videoEl.pause();
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }
      });
    }, { rootMargin: '60px 0px 60px 0px', threshold: 0 });
    heroScrollObs.observe(maskEl);

    window.addEventListener('resize', function () {
      if (!isIntroRunning) syncCanvasDimensions();
    });

    window.addEventListener('pageshow', function (e) {
      if (e.persisted && isIntroRunning) {
        finishIntroImmediate(true);
      } else if (e.persisted) {
        setHeroFinalClasses();
        syncCanvasDimensions();
      }
    });

    videoEl.preload = 'auto';
    var playPromise = videoEl.play();
    if (playPromise && playPromise.catch) {
      playPromise.catch(function () {});
    }

    if (heroWillIntro && introCanvasEl && introCtx && heroDomain && heroDomainLeft && heroDomainDot && heroDomainRight) {
      var introSettled = false;
      var resolveIntroStart = function (canAnimate: boolean) {
        if (introSettled) return;
        introSettled = true;
        if (canAnimate && (window.scrollY || 0) <= 8 && !window.location.hash) {
          startIntro();
        } else {
          finishIntroImmediate(true);
        }
      };

      var fontReadyPromise = ('fonts' in document) ? document.fonts.ready : Promise.resolve();
      var introTimer = window.setTimeout(function () { resolveIntroStart(false); }, 350);
      fontReadyPromise.then(function () {
        window.clearTimeout(introTimer);
        resolveIntroStart(true);
      }).catch(function () {
        window.clearTimeout(introTimer);
        resolveIntroStart(false);
      });
    } else {
      startSteadyMask();
      if ('fonts' in document) {
        document.fonts.ready.then(function () {
          if (!isAnimDone && heroStartTime > 0 && (performance.now() - heroStartTime < 1200)) {
            setTimeout(syncCanvasDimensions, 1200);
          } else {
            syncCanvasDimensions();
          }
        });
      }
    }
  } else if (heroVideo) {
    heroVideo.pause();
    heroVideo.removeAttribute('autoplay');
    if (heroWillIntro) {
      html.classList.remove('hero-intro', 'hero-intro-playing');
      html.classList.add('hero-intro-done');
      startHero();
    }
  }

  var curtain = $('[data-pt-curtain]');
  if (curtain && MOTION) {
    window.addEventListener('pageshow', function () {
      if (curtain) curtain.classList.remove('is-cover', 'is-on');
    });

    document.addEventListener('click', function (e) {
      var target = e.target as HTMLElement | null;
      var a = target && target.closest ? target.closest<HTMLAnchorElement>('a[data-pt]') : null;
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      e.preventDefault();
      sound.playTransition();
      if (curtain) {
        curtain.classList.add('is-cover');
        requestAnimationFrame(function () { if (curtain) curtain.classList.add('is-on'); });
      }
      setTimeout(function () { if (href) window.location.href = href; }, 560);
    });
  }

  var tintZones = [
    { id: 'about', c: '#161513' },
    { id: 'experience', c: '#161513' },
    { id: 'contact', c: '#141412' }
  ].map(function (z) { return { el: document.getElementById(z.id), c: z.c }; })
   .filter(function (z): z is { el: HTMLElement; c: string } { return !!z.el; });

  if (tintZones.length && MOTION) {
    var mainEl = $('main');
    var applyTint = function (c: string) {
      document.body.style.backgroundColor = c;
      if (mainEl) mainEl.style.backgroundColor = c;
    };
    var tintObs = new IntersectionObserver(function (entries) {
      var hit: IntersectionObserverEntry | null = null;
      entries.forEach(function (en) { if (en.isIntersecting) hit = en; });
      if (hit) {
        var matching = tintZones.filter(function (z) { return z.el === (hit as IntersectionObserverEntry).target; });
        if (matching.length) applyTint(matching[0].c);
      } else if (!tintZones.some(function (z) {
        var r = z.el.getBoundingClientRect();
        return r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.5;
      })) applyTint('#121211');
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    tintZones.forEach(function (z) { tintObs.observe(z.el); });
  }

  if (!MOTION) return;

  var lenis: any = null;
  var isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.innerWidth <= 820);
  if (!isTouch) {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t: number) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  function scrollToY(y: number) {
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  }

  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      scrollToY(target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - 10);
    });
  });

  var railBtns = $$('[data-srail-to]');
  if (railBtns.length) {
    railBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var targetId = b.getAttribute('data-srail-to');
        var t = targetId ? document.getElementById(targetId) : null;
        if (!t) return;
        scrollToY(t.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - 10);
      });
    });

    var railMap = railBtns.map(function (b) {
      var targetId = b.getAttribute('data-srail-to');
      return { btn: b, el: targetId ? document.getElementById(targetId) : null };
    }).filter(function (r): r is { btn: HTMLElement; el: HTMLElement } { return !!r.el; });

    var markRail = function () {
      if (window.innerWidth <= 820) return;
      var mid = window.innerHeight * 0.42;
      var active: HTMLElement | null = null;
      railMap.forEach(function (r) {
        var box = r.el.getBoundingClientRect();
        if (box.top <= mid && box.bottom >= mid) active = r.btn;
      });
      railMap.forEach(function (r) { r.btn.classList.toggle('is-on', r.btn === active); });
    };
    markRail();
    window.addEventListener('scroll', markRail, { passive: true });
    window.addEventListener('resize', markRail);
  }

  var mm = gsap.matchMedia();

  mm.add(DESKTOP, function () {
    var pin = $('[data-work-pin]');
    var track = $('[data-work-track]');
    var bar = $('[data-work-bar]');
    var count = $('[data-work-count]');
    var panels = $$('.panel', track || document);
    var workSection = pin ? (pin.closest('.work') || pin) : null;

    var focusHandlers: Array<{ el: HTMLElement; fn: () => void }> = [];
    if (pin && track && panels.length) {
      var run = function () { return Math.max(1, (track as HTMLElement).scrollWidth - window.innerWidth); };

      gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });

      var workTween = gsap.to(track, {
        x: function () { return -run(); },
        ease: 'none',
        scrollTrigger: {
          trigger: workSection,
          start: 'top top',
          end: function () { return '+=' + Math.max(1, Math.round(run() / 1.75)); },
          pin: workSection,
          pinSpacing: true,
          scrub: true,
          snap: {
            snapTo: panels.length > 1 ? 1 / (panels.length - 1) : 1,
            directional: false,
            duration: { min: 0.25, max: 0.6 },
            delay: 0.08,
            ease: 'power2.inOut'
          },
          invalidateOnRefresh: true,
          onUpdate: function (self: any) {
            var p = self.progress;
            if (bar) gsap.set(bar, { scaleX: Math.max(.02, p) });
            if (count) {
              var idx = Math.min(panels.length, Math.floor(p * panels.length) + 1);
              count.textContent = ('0' + idx).slice(-2) + ' / ' + ('0' + panels.length).slice(-2);
            }
          }
        }
      });

      var workST = workTween.scrollTrigger;
      if (workST && panels.length > 1) {
        panels.forEach(function (panel, idx) {
          var onFocusIn = function () {
            if (!workST) return;
            var rect = panel.getBoundingClientRect();
            var visible = rect.left >= 0 && rect.right <= window.innerWidth;
            var inBand = workST.isActive || (window.scrollY >= workST.start - 20 && window.scrollY <= workST.end + 20);
            if (visible && inBand) return;
            var targetY = workST.start + (idx / (panels.length - 1)) * (workST.end - workST.start);
            if (lenis) lenis.scrollTo(targetY, { duration: 0.45 });
            else window.scrollTo({ top: targetY, behavior: 'smooth' });
          };
          panel.addEventListener('focusin', onFocusIn);
          focusHandlers.push({ el: panel, fn: onFocusIn });
        });
      }
    }

    var skewEls = $$('[data-skew]');
    if (skewEls.length) {
      var setSkew = gsap.quickTo(skewEls, 'skewY', { duration: .6, ease: 'power3' });
      ScrollTrigger.create({
        onUpdate: function (self: any) {
          setSkew(gsap.utils.clamp(-2, 2, self.getVelocity() / -420));
        }
      });
    }

    var foot = $('[data-foot]');
    var spacer = $('[data-footspacer]');
    var sizeFooter: (() => void) | null = null;
    if (foot && spacer) {
      html.classList.add('footreveal');
      sizeFooter = function () {
        if (spacer && foot) spacer.style.height = foot.offsetHeight + 'px';
      };
      sizeFooter();
      window.addEventListener('resize', sizeFooter);
    }

    return function () {
      focusHandlers.forEach(function (h) { h.el.removeEventListener('focusin', h.fn); });
      if (sizeFooter) window.removeEventListener('resize', sizeFooter);
      html.classList.remove('footreveal');
      if (track) gsap.set(track, { clearProps: 'transform' });
      if (skewEls.length) gsap.set(skewEls, { clearProps: 'transform' });
    };
  });

  if (FINE) {
    $$('[data-magnetic]').forEach(function (el) {
      var xTo = gsap.quickTo(el, 'x', { duration: .5, ease: 'power3' });
      var yTo = gsap.quickTo(el, 'y', { duration: .5, ease: 'power3' });
      el.addEventListener('mousemove', function (e: MouseEvent) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * .28);
        yTo((e.clientY - (r.top + r.height / 2)) * .38);
      });
      el.addEventListener('mouseleave', function () { xTo(0); yTo(0); });
    });
  }

  if (FINE) {
    var cursor = $('[data-cursor]');
    var cLabel = $('[data-cursor-label]');
    if (cursor) {
      var cx = gsap.quickTo(cursor, 'x', { duration: .28, ease: 'power3' });
      var cy = gsap.quickTo(cursor, 'y', { duration: .28, ease: 'power3' });
      window.addEventListener('mousemove', function (e: MouseEvent) {
        if (window.innerWidth <= 820) return;
        if (cursor) cursor.classList.add('is-active');
        cx(e.clientX); cy(e.clientY);
      });
      window.addEventListener('mouseleave', function () { if (cursor) cursor.classList.remove('is-active'); });
      $$('[data-hover]').forEach(function (el) {
        el.addEventListener('mouseenter', function () {
          if (window.innerWidth <= 820) return;
          var hoverText = el.getAttribute('data-hover');
          if (cLabel && hoverText) cLabel.textContent = hoverText;
          if (cursor) cursor.classList.add('is-label');
        });
        el.addEventListener('mouseleave', function () { if (cursor) cursor.classList.remove('is-label'); });
      });
    }
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  var rt: any;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { ScrollTrigger.refresh(); }, 200);
  });
})();
