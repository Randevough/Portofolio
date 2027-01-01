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
        if (copyLabel) copyLabel.textContent = isSuccess ? 'Copied! âœ“' : 'Copy failed';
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
  var heroAmbientCanvas = $('[data-hero-ambient-canvas]') as HTMLCanvasElement | null;
  var heroMetaEl = $('.hero__meta') as HTMLElement | null;
  var heroFootEl = $('.hero__foot') as HTMLElement | null;
  var heroTitleEl = $('[data-hero-title]') as HTMLElement | null;
  var heroDomain = $('[data-hero-domain]') as HTMLElement | null;
  var heroDomainLeft = $('[data-hero-domain-left]') as HTMLElement | null;
  var heroDomainDot = $('[data-hero-domain-dot]') as HTMLElement | null;
  var heroDomainRight = $('[data-hero-domain-right]') as HTMLElement | null;

  if (heroMask && heroVideo && heroCanvas && heroTitleEl && MOTION) {
    const maskEl = heroMask;
    const videoEl = heroVideo;
    const canvasEl = heroCanvas;
    const introCanvasEl = heroIntroCanvas;
    const ambientCanvasEl = heroAmbientCanvas;
    const titleEl = heroTitleEl;
    const ctx = canvasEl.getContext('2d', { alpha: true });
    const introCtx = introCanvasEl ? introCanvasEl.getContext('2d', { alpha: true }) : null;
    const ambientCtx = ambientCanvasEl ? ambientCanvasEl.getContext('2d', { alpha: true }) : null;
    const lineSpans = Array.from(titleEl.querySelectorAll('.hero__line > span')) as HTMLElement[];
    const INTRO_SEEN_KEY = 'rv_hero_intro_done';

    const T_LIGHT_ENTER = 0.08;
    const T_ABSORB_START = 0.62;
    const T_ABSORB_END = 0.98;
    const T_HOLD_DOMAIN = 0.88;
    const T_ANTICIP_END = 1.12;
    const T_WIPE_START = 1.10;
    const T_WIPE_END = 1.50;
    const T_S_LAUNCH = 1.14;
    const T_W_HIT = 1.58;
    const T_W_LAUNCH = 1.68;
    const T_O_ENTER_OCCLUDED = 1.89;
    const T_O_LAND = 1.95;
    const T_PAUSE_END = 2.24;
    const T_CROUCH_END = 2.29;
    const T_BONK = 2.38;
    const T_SLIDE_DOWN_END = 2.56;
    const T_O_DUCK_START = 2.60;
    const T_O_DUCK_END = 2.82;
    const T_O_EXIT_OCCLUDED = 2.87;
    const T_N_LAND = 3.12;
    const T_N_SETTLE = 3.20;
    const T_N_PEEK = 3.36;
    const T_DROP_START = 3.44;
    const T_DROP_HIT = 3.60;
    const T_OVERSHOOT_END = 3.68;
    const T_PULLBACK_START = 3.72;
    const T_SETTLE_X = 3.80;
    const T_VIDEO_REVEAL = 3.80;
    const T_END = 4.00;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var isCanvasReady = false;
    var isIntroRunning = false;
    var shouldHoldVideo = heroWillIntro && !!(introCanvasEl && introCtx && heroDomain && heroDomainLeft && heroDomainDot && heroDomainRight);
    var isIntroDone = !shouldHoldVideo;
    var isAnimDone = isIntroDone ? false : true;
    var heroStartTime = 0;
    var maskOriginX = 0;
    var maskOriginY = 0;
    var maskW = 0;
    var maskH = 0;
    var activeIntroTl: gsap.core.Timeline | null = null;
    var introTime = 0;
    var isHeroActive = true;
    var hasStartedVideo = false;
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

    interface GlyphMetrics {
      char: string;
      beforeText: string;
      afterText: string;
      lineLeft: number;
      charX: number;
      afterX: number;
      drawY: number;
      baseline: CanvasTextBaseline;
      font: string;
      fontSize: number;
      letterSpacing?: string;
      inkLeft: number;
      inkRight: number;
      inkTop: number;
      inkBottom: number;
      inkW: number;
      inkH: number;
      holeLeft: number;
      holeRight: number;
      holeTop: number;
      holeBottom: number;
      holeCX: number;
      holeCY: number;
      holeW: number;
      holeH: number;
    }

    interface DomainTextMetrics {
      font: string;
      fontSize: number;
      letterSpacing?: string;
      leftText: string;
      leftX: number;
      rightText: string;
      rightX: number;
      baselineY: number;
      sGlyph: GlyphMetrics;
    }

    interface IntroGeometry {
      startX: number;
      startY: number;
      startR: number;
      endX: number;
      endY: number;
      endR: number;
      stuckLocalR: number;
      oHoldScale: number;
      maxDist: number;
      titleFontSize: number;
      isNarrow: boolean;
      domain: DomainTextMetrics;
      wGlyph: GlyphMetrics;
      oGlyph: GlyphMetrics;
      nGlyph: GlyphMetrics;
    }

    interface DotState {
      x: number;
      y: number;
      r: number;
      sx: number;
      sy: number;
      rot: number;
      alpha: number;
      inO: boolean;
    }

    var textCache: TextSpanCache[] = [];
    var introGeom: IntroGeometry | null = null;

    type AmbientVariant = 'night' | 'morning' | 'afternoon';
    interface AmbientMetrics {
      vw: number;
      vh: number;
      isNarrow: boolean;
      bandTop: number;
      bandBottom: number;
      metaCenterY: number;
      variant: AmbientVariant;
    }
    var ambientMetrics: AmbientMetrics | null = null;

    var resolveWibAmbientVariant = function (): AmbientVariant {
      try {
        var params = new URLSearchParams(window.location.search);
        var forced = (params.get('ambience') || '').toLowerCase();
        if (forced === 'night' || forced === 'morning' || forced === 'afternoon') {
          return forced;
        }
      } catch (err) {}

      var hour = 20;
      try {
        var formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          hourCycle: 'h23'
        }).format(new Date());
        var parsed = parseInt(formatted, 10);
        if (!isNaN(parsed)) hour = parsed % 24;
      } catch (err) {
        hour = (new Date().getUTCHours() + 7) % 24;
      }

      if (hour >= 5 && hour <= 10) return 'morning';
      if (hour >= 11 && hour <= 17) return 'afternoon';
      return 'night';
    };

    var measureAmbientMetrics = function (): AmbientMetrics {
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var isNarrow = vw <= 820;
      var metaRect = heroMetaEl ? heroMetaEl.getBoundingClientRect() : null;
      var footRect = heroFootEl ? heroFootEl.getBoundingClientRect() : null;
      var metaTop = metaRect ? Math.min(metaRect.top, vh - 36) : (vh - 64);
      var metaBottom = metaRect ? Math.min(metaRect.bottom, vh) : vh;
      var metaCenterY = (metaTop + metaBottom) * 0.5;
      var safeFloor = footRect ? footRect.bottom + (isNarrow ? 18 : 22) : (metaTop - (isNarrow ? 26 : 86));
      var desiredTop = isNarrow ? (metaTop - 16) : (metaTop - 92);
      var bandTop = Math.max(0, Math.min(metaTop - 8, Math.max(safeFloor, desiredTop)));
      var bandBottom = Math.min(vh, Math.max(bandTop + (isNarrow ? 34 : 58), metaBottom + (isNarrow ? 12 : 42)));
      return {
        vw: vw,
        vh: vh,
        isNarrow: isNarrow,
        bandTop: bandTop,
        bandBottom: bandBottom,
        metaCenterY: metaCenterY,
        variant: resolveWibAmbientVariant()
      };
    };

    var clamp01 = function (v: number): number { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var lerp = function (a: number, b: number, u: number): number { return a + (b - a) * u; };
    var easeOutCubic = function (u: number): number { return 1 - Math.pow(1 - u, 3); };
    var easeInCubic = function (u: number): number { return u * u * u; };
    var easeInOutCubic = function (u: number): number {
      return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    };
    var easeOutQuad = function (u: number): number { return 1 - (1 - u) * (1 - u); };
    var easeInQuad = function (u: number): number { return u * u; };
    var easeInOutSine = function (u: number): number { return -(Math.cos(Math.PI * u) - 1) / 2; };

    var quadBezier = function (p0: number, p1: number, p2: number, u: number): number {
      var m = 1 - u;
      return m * m * p0 + 2 * m * u * p1 + u * u * p2;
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

    var startVideoPlayback = function () {
      if (hasStartedVideo) return;
      hasStartedVideo = true;
      var playPromise = videoEl.play();
      if (playPromise && playPromise.catch) {
        playPromise.catch(function () {});
      }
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

    var applyCanvasLetterSpacing = function (target: CanvasRenderingContext2D, ls?: string) {
      if (ls && 'letterSpacing' in target) {
        (target as unknown as { letterSpacing: string }).letterSpacing = ls;
      }
    };

    var measureDotGlyph = function (font: string, fontSize: number): DotGlyphMetrics {
      var scratch = document.createElement('canvas');
      var mScale = fontSize < 60 ? 4 : 2;
      var logicalSize = Math.max(48, Math.ceil(fontSize * 1.4));
      scratch.width = logicalSize * mScale;
      scratch.height = logicalSize * mScale;
      var sctx = scratch.getContext('2d');
      if (!sctx) {
        return { centerXOffset: 0, centerYOffset: fontSize * 0.72, radius: Math.max(2.5, fontSize * 0.08) };
      }
      sctx.scale(mScale, mScale);
      sctx.font = font;
      sctx.textBaseline = 'top';
      sctx.textAlign = 'left';
      sctx.fillStyle = '#fff';
      var pad = 4;
      sctx.fillText('.', pad, pad);
      var w = sctx.measureText('.').width;
      var data = sctx.getImageData(0, 0, scratch.width, scratch.height).data;
      var minX = scratch.width, minY = scratch.height, maxX = -1, maxY = -1;
      for (var y = 0; y < scratch.height; y++) {
        for (var x = 0; x < scratch.width; x++) {
          if (data[(y * scratch.width + x) * 4 + 3] > 24) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < minX || maxY < minY) {
        return { centerXOffset: w * 0.5, centerYOffset: fontSize * 0.72, radius: Math.max(2.5, fontSize * 0.08) };
      }
      var inkW = (maxX - minX + 1) / mScale;
      var inkH = (maxY - minY + 1) / mScale;
      return {
        centerXOffset: ((minX + maxX + 1) * 0.5) / mScale - pad,
        centerYOffset: ((minY + maxY + 1) * 0.5) / mScale - pad,
        radius: Math.max(2.2, (inkW + inkH) * 0.25)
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

    var measureCharRangeLeft = function (el: HTMLElement, charIdx: number, maskLeft: number): number | null {
      var node = el.firstChild;
      if (!node || node.nodeType !== Node.TEXT_NODE) return null;
      var text = node.textContent || '';
      if (charIdx < 0 || charIdx >= text.length) return null;
      var range = document.createRange();
      range.setStart(node, charIdx);
      range.setEnd(node, charIdx + 1);
      var rects = range.getClientRects();
      if (!rects.length) return null;
      return rects[0].left - maskLeft;
    };

    var measureGlyphMetrics = function (
      el: HTMLElement,
      fullText: string,
      charIdx: number,
      font: string,
      fontSize: number,
      letterSpacing: string | undefined,
      lineLeft: number,
      drawY: number,
      baseline: CanvasTextBaseline,
      maskLeft: number,
      detectHole: boolean
    ): GlyphMetrics {
      var ch = fullText.charAt(charIdx);
      var beforeText = fullText.slice(0, charIdx);
      var afterText = fullText.slice(charIdx + 1);
      var mScale = fontSize < 60 ? 4 : 2;
      var logicalW = Math.max(48, Math.ceil(fontSize * 1.6));
      var logicalH = Math.max(48, Math.ceil(fontSize * 1.8));
      var scratch = document.createElement('canvas');
      scratch.width = logicalW * mScale;
      scratch.height = logicalH * mScale;
      var sctx = scratch.getContext('2d');

      var charX = lineLeft;
      var afterX = lineLeft;
      if (sctx) {
        sctx.font = font;
        applyCanvasLetterSpacing(sctx, letterSpacing);
        charX = lineLeft + (beforeText ? sctx.measureText(beforeText).width : 0);
        afterX = lineLeft + sctx.measureText(fullText.slice(0, charIdx + 1)).width;
      }

      var domCharLeft = measureCharRangeLeft(el, charIdx, maskLeft);
      if (domCharLeft !== null) charX = domCharLeft;
      var domAfterLeft = charIdx + 1 < fullText.length ? measureCharRangeLeft(el, charIdx + 1, maskLeft) : null;
      if (domAfterLeft !== null) afterX = domAfterLeft;

      var padX = 8;
      var padY = baseline === 'alphabetic' ? Math.ceil(fontSize * 1.15) : 6;
      var minX = scratch.width, minY = scratch.height, maxX = -1, maxY = -1;
      var holeLeft = 0, holeRight = 0, holeTop = 0, holeBottom = 0;

      if (sctx) {
        sctx.scale(mScale, mScale);
        sctx.font = font;
        sctx.textBaseline = baseline;
        sctx.textAlign = 'left';
        applyCanvasLetterSpacing(sctx, letterSpacing);
        sctx.fillStyle = '#fff';
        sctx.fillText(ch, padX, padY);

        var imgData = sctx.getImageData(0, 0, scratch.width, scratch.height);
        var data = imgData.data;
        var sw = scratch.width;
        var sh = scratch.height;
        for (var y = 0; y < sh; y++) {
          for (var x = 0; x < sw; x++) {
            if (data[(y * sw + x) * 4 + 3] > 24) {
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (detectHole && maxX > minX && maxY > minY) {
          var cxPx = Math.round((minX + maxX) * 0.5);
          var cyPx = Math.round((minY + maxY) * 0.5);
          var alphaThreshold = 96;
          if (data[(cyPx * sw + cxPx) * 4 + 3] < alphaThreshold) {
            var hl = cxPx;
            while (hl > minX && data[(cyPx * sw + hl - 1) * 4 + 3] < alphaThreshold) hl--;
            var hr = cxPx;
            while (hr < maxX && data[(cyPx * sw + hr + 1) * 4 + 3] < alphaThreshold) hr++;
            var ht = cyPx;
            while (ht > minY && data[((ht - 1) * sw + cxPx) * 4 + 3] < alphaThreshold) ht--;
            var hb = cyPx;
            while (hb < maxY && data[((hb + 1) * sw + cxPx) * 4 + 3] < alphaThreshold) hb++;

            holeLeft = charX + (hl / mScale) - padX;
            holeRight = charX + ((hr + 1) / mScale) - padX;
            holeTop = drawY + (ht / mScale) - padY;
            holeBottom = drawY + ((hb + 1) / mScale) - padY;
          }
        }
      }

      var inkLeft = maxX >= minX ? charX + (minX / mScale) - padX : charX;
      var inkRight = maxX >= minX ? charX + ((maxX + 1) / mScale) - padX : charX + fontSize * 0.5;
      var inkTop = maxY >= minY ? drawY + (minY / mScale) - padY : drawY + fontSize * 0.2;
      var inkBottom = maxY >= minY ? drawY + ((maxY + 1) / mScale) - padY : drawY + fontSize * 0.8;
      var inkW = Math.max(4, inkRight - inkLeft);
      var inkH = Math.max(4, inkBottom - inkTop);

      if (detectHole && (holeRight - holeLeft < 2 || holeBottom - holeTop < 2)) {
        holeLeft = inkLeft + inkW * 0.24;
        holeRight = inkRight - inkW * 0.24;
        holeTop = inkTop + inkH * 0.18;
        holeBottom = inkBottom - inkH * 0.18;
      }

      return {
        char: ch,
        beforeText: beforeText,
        afterText: afterText,
        lineLeft: lineLeft,
        charX: charX,
        afterX: afterX,
        drawY: drawY,
        baseline: baseline,
        font: font,
        fontSize: fontSize,
        letterSpacing: letterSpacing,
        inkLeft: inkLeft,
        inkRight: inkRight,
        inkTop: inkTop,
        inkBottom: inkBottom,
        inkW: inkW,
        inkH: inkH,
        holeLeft: holeLeft,
        holeRight: holeRight,
        holeTop: holeTop,
        holeBottom: holeBottom,
        holeCX: (holeLeft + holeRight) * 0.5,
        holeCY: (holeTop + holeBottom) * 0.5,
        holeW: Math.max(2, holeRight - holeLeft),
        holeH: Math.max(2, holeBottom - holeTop)
      };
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
      if (!introCtx || !heroDomain || !heroDomainLeft || !heroDomainDot || !heroDomainRight || textCache.length < 3 || lineSpans.length < 3) return null;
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
      var rightText = heroDomainRight.textContent || 'site';
      var sIdx = rightText.indexOf('s');
      if (sIdx < 0) sIdx = 0;
      var sGlyph = measureGlyphMetrics(
        heroDomainRight,
        rightText,
        sIdx,
        domainFont,
        domainFontSize,
        domainLetterSpacing,
        rightRect.left - maskRect.left,
        baselineY,
        'alphabetic',
        maskRect.left,
        false
      );

      var getLineLeft = function (line: TextSpanCache): number {
        if (line.align !== 'center') return line.x;
        introCtx.save();
        introCtx.font = line.font;
        applyCanvasLetterSpacing(introCtx, line.letterSpacing);
        var w = introCtx.measureText(line.text).width;
        introCtx.restore();
        return line.x - w * 0.5;
      };

      var titleFontSize = parseFloat(window.getComputedStyle(titleEl).fontSize) || 64;
      var line0 = textCache[0];
      var line1 = textCache[1];
      var line2 = textCache[2];

      var wWordIdx = line0.text.indexOf('web');
      var wIdx = wWordIdx >= 0 ? wWordIdx : 0;
      var wGlyph = measureGlyphMetrics(
        lineSpans[0],
        line0.text,
        wIdx,
        line0.font,
        titleFontSize,
        line0.letterSpacing,
        getLineLeft(line0),
        line0.y,
        'top',
        maskRect.left,
        false
      );

      var toWordIdx = line1.text.indexOf('to');
      var oIdx = toWordIdx >= 0 ? toWordIdx + 1 : line1.text.indexOf('o');
      if (oIdx < 0) oIdx = 0;
      var oGlyph = measureGlyphMetrics(
        lineSpans[1],
        line1.text,
        oIdx,
        line1.font,
        titleFontSize,
        line1.letterSpacing,
        getLineLeft(line1),
        line1.y,
        'top',
        maskRect.left,
        true
      );

      var prodIdx = line2.text.indexOf('production');
      var nIdx = prodIdx >= 0 ? prodIdx + 9 : line2.text.lastIndexOf('n');
      if (nIdx < 0) nIdx = Math.max(0, line2.text.length - 2);
      var nGlyph = measureGlyphMetrics(
        lineSpans[2],
        line2.text,
        nIdx,
        line2.font,
        titleFontSize,
        line2.letterSpacing,
        getLineLeft(line2),
        line2.y,
        'top',
        maskRect.left,
        false
      );

      introCtx.save();
      introCtx.font = line2.font;
      applyCanvasLetterSpacing(introCtx, line2.letterSpacing);
      var fullText = line2.text;
      var baseText = fullText.endsWith('.') ? fullText.slice(0, -1) : fullText;
      var fullW = introCtx.measureText(fullText).width;
      var baseW = introCtx.measureText(baseText).width;
      introCtx.restore();

      var endDotInk = measureDotGlyph(line2.font, titleFontSize);
      var line2Left = line2.align === 'center' ? (line2.x - fullW * 0.5) : line2.x;
      var domDotLeft = fullText.endsWith('.') ? measureCharRangeLeft(lineSpans[2], fullText.length - 1, maskRect.left) : null;
      var endX = (domDotLeft !== null ? domDotLeft : (line2Left + baseW)) + endDotInk.centerXOffset;
      var endY = line2.y + endDotInk.centerYOffset;
      var endR = endDotInk.radius;

      var vw = window.innerWidth;
      var isNarrow = vw <= 820;
      var oHoldScale = vw <= 560 ? 1.26 : (vw <= 820 ? 1.16 : 1.04);
      var holeMin = Math.min(oGlyph.holeW, oGlyph.holeH);
      var stuckLocalR = Math.max(2.6, Math.min(endR * 1.12, holeMin * 0.30));
      if (isNarrow) {
        stuckLocalR = Math.max(2.9, holeMin * 0.34);
      }

      var maxDist = Math.max(
        Math.hypot(endX, endY),
        Math.hypot(maskW - endX, endY),
        Math.hypot(endX, maskH - endY),
        Math.hypot(maskW - endX, maskH - endY)
      );

      return {
        startX: startX,
        startY: startY,
        startR: startR,
        endX: endX,
        endY: endY,
        endR: endR,
        stuckLocalR: stuckLocalR,
        oHoldScale: oHoldScale,
        maxDist: maxDist,
        titleFontSize: titleFontSize,
        isNarrow: isNarrow,
        domain: {
          font: domainFont,
          fontSize: domainFontSize,
          letterSpacing: domainLetterSpacing,
          leftText: heroDomainLeft.textContent || 'rafifernanda',
          leftX: leftRect.left - maskRect.left,
          rightText: rightText,
          rightX: rightRect.left - maskRect.left,
          baselineY: baselineY,
          sGlyph: sGlyph
        },
        wGlyph: wGlyph,
        oGlyph: oGlyph,
        nGlyph: nGlyph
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
      if (isIntroRunning && ambientCanvasEl) {
        // Render soft background ambience at 1x to avoid mobile fillrate cost.
        var avw = window.innerWidth;
        var avh = window.innerHeight;
        ambientCanvasEl.width = Math.max(1, Math.round(avw));
        ambientCanvasEl.height = Math.max(1, Math.round(avh));
        ambientCanvasEl.style.width = avw + 'px';
        ambientCanvasEl.style.height = avh + 'px';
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
        applyCanvasLetterSpacing(target, item.letterSpacing);
        target.fillText(item.text, item.x, currentY);
        target.restore();
      }
    };

    var drawGlyphText = function (target: CanvasRenderingContext2D, text: string, x: number, y: number, font: string, baseline: CanvasTextBaseline, fill: string | CanvasGradient, letterSpacing?: string) {
      if (!text) return;
      target.save();
      target.font = font;
      target.textBaseline = baseline;
      target.textAlign = 'left';
      target.fillStyle = fill;
      applyCanvasLetterSpacing(target, letterSpacing);
      target.fillText(text, x, y);
      target.restore();
    };

    var mixRgb = function (a: [number, number, number], b: [number, number, number], u: number): string {
      var k = clamp01(u);
      return Math.round(lerp(a[0], b[0], k)) + ',' + Math.round(lerp(a[1], b[1], k)) + ',' + Math.round(lerp(a[2], b[2], k));
    };

    var DOT_COLOR_WHITE: [number, number, number] = [245, 245, 242];
    var DOT_COLOR_WARM: [number, number, number] = [255, 206, 148];
    var DOT_COLOR_ACCENT: [number, number, number] = [255, 74, 28];

    interface LightPane {
      x: number;
      w: number;
      intensity: number;
      cool?: boolean;
    }

    interface LightFieldState {
      variant: AmbientVariant;
      coolEnv: number;
      warmStrength: number;
      lightCenterX: number;
      shadowShiftX: number;
      shadowAlpha: number;
      oRimAlpha: number;
      wipeActive: boolean;
      wipeX: number;
      wipeWidth: number;
      wipeEnv: number;
      shrinkActive: boolean;
      shrinkU: number;
      panes: LightPane[];
    }

    var getLightField = function (vw: number, t: number, variant: AmbientVariant, isNarrow: boolean): LightFieldState {
      var roomIn = easeOutCubic(clamp01((t + 0.04) / 0.36));
      var roomOut = 1 - easeInOutCubic(clamp01((t - 3.68) / 0.32));
      var coolEnv = roomIn * roomOut;

      var panes: LightPane[] = [];
      var warmSum = 0;
      var weightedX = 0;

      var pushPane = function (leadFrac: number, offFrac: number, wFrac: number, intensity: number, cool?: boolean) {
        if (intensity <= 0.002) return;
        var px = (leadFrac + offFrac) * vw;
        var pw = wFrac * vw;
        if (px + pw < -vw * 0.25 || px > vw * 1.25) return;
        panes.push({ x: px, w: pw, intensity: intensity, cool: cool });
        var visStart = Math.max(0, px);
        var visEnd = Math.min(vw, px + pw);
        if (visEnd > visStart) {
          var visW = visEnd - visStart;
          var weight = visW * (cool ? intensity * 0.45 : intensity);
          warmSum += weight;
          weightedX += ((visStart + visEnd) * 0.5) * weight;
        }
      };

      // Carriage 1 sweeps right-to-left across 0.08..1.90s, exiting cleanly before the quiet gap.
      if (t >= T_LIGHT_ENTER && t < 1.94) {
        var c1Env = easeOutCubic(clamp01((t - T_LIGHT_ENTER) / 0.22)) * (1 - easeInCubic(clamp01((t - 1.72) / 0.20)));
        var c1Lead = 1.06 - 1.12 * (t - T_LIGHT_ENTER);
        if (isNarrow) {
          pushPane(c1Lead, 0.00, 0.80, 0.92 * c1Env, false);
        } else if (variant === 'morning') {
          pushPane(c1Lead, 0.00, 0.36, 0.72 * c1Env, false);
          pushPane(c1Lead, 0.42, 0.38, 0.95 * c1Env, false);
        } else if (variant === 'afternoon') {
          pushPane(c1Lead, 0.00, 0.24, 0.82 * c1Env, false);
          pushPane(c1Lead, 0.30, 0.24, 1.00 * c1Env, false);
          pushPane(c1Lead, 0.58, 0.22, 0.74 * c1Env, false);
        } else {
          pushPane(c1Lead, 0.00, 0.22, 0.56 * c1Env, true);
          pushPane(c1Lead, 0.25, 0.26, 0.96 * c1Env, false);
          pushPane(c1Lead, 0.55, 0.25, 0.72 * c1Env, false);
        }
      }

      // Carriage 2 enters at 2.25s after the 0.25s inter-carriage quiet beat (1.98..2.23s).
      var shrinkU = clamp01((t - 3.74) / 0.24);
      var shrinkFade = 1 - easeInCubic(shrinkU);
      if (t >= 2.25 && t < T_END) {
        var c2Env = easeOutCubic(clamp01((t - 2.25) / 0.20)) * shrinkFade;
        var c2Lead = 1.04 - 0.96 * (t - 2.25);
        if (isNarrow) {
          pushPane(c2Lead, 0.00, 0.88, 1.00 * c2Env, false);
        } else if (variant === 'morning') {
          pushPane(c2Lead, 0.00, 0.42, 0.86 * c2Env, false);
          pushPane(c2Lead, 0.48, 0.44, 0.78 * c2Env, false);
        } else if (variant === 'afternoon') {
          pushPane(c2Lead, 0.00, 0.26, 0.92 * c2Env, false);
          pushPane(c2Lead, 0.32, 0.32, 1.00 * c2Env, false);
          pushPane(c2Lead, 0.70, 0.28, 0.72 * c2Env, false);
        } else {
          pushPane(c2Lead, 0.00, 0.24, 0.98 * c2Env, false);
          pushPane(c2Lead, 0.28, 0.28, 1.00 * c2Env, false);
          pushPane(c2Lead, 0.60, 0.22, 0.52 * c2Env, true);
          pushPane(c2Lead, 0.86, 0.24, 0.76 * c2Env, false);
        }
      }

      var warmStrength = clamp01(warmSum / (vw * 0.42));
      // During the inter-carriage gap keep the entire screen strictly cool with zero warm wash.
      if (t >= 1.94 && t < 2.25) {
        warmStrength = 0;
        panes = [];
      }

      var lightCenterX = warmSum > 0.01 ? (weightedX / warmSum) : (vw * 0.82);
      // Offset cast shadow away from the active light source (stretches left when light is on the right).
      var relLight = (lightCenterX - vw * 0.42) / Math.max(1, vw * 0.55);
      var clampedRel = Math.max(-1, Math.min(1, relLight));
      var shadowShiftX = -clampedRel * (isNarrow ? 9 : 18);
      var shadowAlpha = warmStrength * (variant === 'afternoon' ? 0.58 : (variant === 'morning' ? 0.38 : 0.48)) * shrinkFade;

      var oRimAlpha = 0;
      if (t >= 2.28 && t < 3.05) {
        var rimIn = easeOutCubic(clamp01((t - 2.28) / 0.22));
        var rimOut = 1 - easeInOutSine(clamp01((t - 2.74) / 0.31));
        oRimAlpha = rimIn * rimOut * Math.max(0.25, warmStrength);
      }

      var wipeActive = t >= T_WIPE_START && t <= T_WIPE_END;
      var wipeU = clamp01((t - T_WIPE_START) / (T_WIPE_END - T_WIPE_START));
      var wipeEased = easeInOutCubic(wipeU);
      var wipeX = lerp(vw * 1.12, -vw * 0.14, wipeEased);
      var wipeWidth = Math.max(34, vw * (isNarrow ? 0.13 : 0.082));
      var wipeEnv = wipeActive ? Math.sin(wipeU * Math.PI) : 0;

      return {
        variant: variant,
        coolEnv: coolEnv,
        warmStrength: warmStrength,
        lightCenterX: lightCenterX,
        shadowShiftX: shadowShiftX,
        shadowAlpha: shadowAlpha,
        oRimAlpha: oRimAlpha,
        wipeActive: wipeActive,
        wipeX: wipeX,
        wipeWidth: wipeWidth,
        wipeEnv: wipeEnv,
        shrinkActive: t >= 3.74 && t < T_END,
        shrinkU: shrinkU,
        panes: panes
      };
    };

    var getDotColor = function (t: number): string {
      if (t < T_ABSORB_START) {
        return 'rgb(245,245,242)';
      }
      if (t < T_ABSORB_END) {
        var u = easeInOutCubic(clamp01((t - T_ABSORB_START) / (T_ABSORB_END - T_ABSORB_START)));
        if (u < 0.45) {
          return 'rgb(' + mixRgb(DOT_COLOR_WHITE, DOT_COLOR_WARM, u / 0.45) + ')';
        }
        return 'rgb(' + mixRgb(DOT_COLOR_WARM, DOT_COLOR_ACCENT, (u - 0.45) / 0.55) + ')';
      }
      return 'rgb(255,74,28)';
    };

    var drawDot = function (target: CanvasRenderingContext2D, dot: DotState, colorRgb: string) {
      if (dot.alpha <= 0.002 || dot.r <= 0.2) return;
      target.save();
      target.translate(dot.x, dot.y);
      if (Math.abs(dot.rot) > 0.001) target.rotate(dot.rot);
      target.scale(dot.sx, dot.sy);
      target.beginPath();
      target.arc(0, 0, dot.r, 0, Math.PI * 2);
      var rgba = colorRgb.replace(/^rgb\(/, 'rgba(').replace(/\)$/, ',' + dot.alpha.toFixed(3) + ')');
      target.fillStyle = rgba;
      target.fill();
      target.restore();
    };

    var drawPencilTicks = function (target: CanvasRenderingContext2D, w: GlyphMetrics, fontSize: number, t: number) {
      var isPose1 = t >= T_W_HIT && t < T_W_HIT + 0.05;
      var isPose2 = t >= T_W_HIT + 0.05 && t < T_W_HIT + 0.102;
      if (!isPose1 && !isPose2) return;

      var strokeW = Math.max(1.25, Math.min(2.6, fontSize * 0.022));
      var baseAngle = isPose1 ? -2.44 : -2.56;
      var secondAngle = isPose1 ? -1.96 : -1.82;
      var len1 = fontSize * (isPose1 ? 0.135 : 0.108);
      var len2 = fontSize * (isPose1 ? 0.185 : 0.155);
      var startGap = fontSize * (isPose1 ? 0.07 : 0.115);
      var anchorX = w.inkLeft;
      var anchorY = w.inkTop + w.inkH * 0.10;
      var alpha = isPose1 ? 0.88 : 0.62;

      var drawHandStroke = function (angle: number, len: number, bend: number, ox: number, oy: number) {
        var sx = ox + Math.cos(angle) * startGap;
        var sy = oy + Math.sin(angle) * startGap;
        var ex = ox + Math.cos(angle) * (startGap + len);
        var ey = oy + Math.sin(angle) * (startGap + len);
        var nx = -Math.sin(angle);
        var ny = Math.cos(angle);
        var cx = (sx + ex) * 0.5 + nx * bend;
        var cy = (sy + ey) * 0.5 + ny * bend;
        target.beginPath();
        target.moveTo(sx, sy);
        target.quadraticCurveTo(cx, cy, ex, ey);
        target.stroke();
      };

      target.save();
      target.strokeStyle = 'rgba(245,245,242,' + alpha.toFixed(3) + ')';
      target.lineWidth = strokeW;
      target.lineCap = 'round';
      drawHandStroke(baseAngle, len1, fontSize * (isPose1 ? 0.012 : -0.010), anchorX, anchorY);
      drawHandStroke(secondAngle, len2, fontSize * (isPose1 ? -0.015 : 0.014), anchorX + fontSize * 0.05, anchorY - fontSize * 0.03);
      target.restore();
    };

    var getOState = function (g: IntroGeometry, t: number) {
      var scale = 1;
      var sx = 1;
      var sy = 1;
      var tx = 0;
      var ty = 0;
      var pivotX = g.oGlyph.holeCX;
      var pivotY = g.oGlyph.holeCY;
      var unit = g.titleFontSize * 0.024;

      if (t >= 1.84 && t < T_O_EXIT_OCCLUDED) {
        scale = lerp(1, g.oHoldScale, easeOutCubic(clamp01((t - 1.84) / 0.14)));
      } else if (t >= T_O_EXIT_OCCLUDED && t < 3.16) {
        scale = lerp(g.oHoldScale, 1, easeInOutCubic(clamp01((t - T_O_EXIT_OCCLUDED) / 0.24)));
      }

      if (t >= T_BONK && t < T_BONK + 0.14) {
        var bt = (t - T_BONK) / 0.14;
        var impulse = Math.sin(bt * Math.PI * 2) * (1 - bt);
        tx = unit * 1.15 * impulse;
        ty = -unit * 1.65 * Math.sin(Math.min(1, bt * 1.5) * Math.PI) * (1 - bt * 0.65);
        sx = 1 + 0.035 * Math.abs(impulse);
        sy = 1 - 0.035 * Math.abs(impulse);
      }

      if (t >= T_O_DUCK_START && t < T_O_DUCK_END) {
        var du = easeInOutSine(clamp01((t - T_O_DUCK_START) / (T_O_DUCK_END - T_O_DUCK_START)));
        pivotY = g.oGlyph.inkBottom;
        sy = lerp(1, 0.78, du);
        sx = lerp(1, 1.09, du);
        ty = du * g.oGlyph.inkH * 0.05;
      } else if (t >= T_O_DUCK_END && t < 3.16) {
        var lu = clamp01((t - T_O_DUCK_END) / 0.33);
        pivotY = g.oGlyph.inkBottom;
        if (lu < 0.24) {
          var su = easeOutCubic(lu / 0.24);
          sy = lerp(0.78, 1.15, su);
          sx = lerp(1.09, 0.92, su);
          ty = lerp(g.oGlyph.inkH * 0.05, -g.oGlyph.inkH * 0.035, su);
        } else {
          var wu = (lu - 0.24) / 0.76;
          var damp = Math.cos(wu * Math.PI * 2.2) * Math.exp(-wu * 3.8);
          sy = 1 + 0.15 * damp;
          sx = 1 - 0.08 * damp;
          ty = -g.oGlyph.inkH * 0.035 * damp;
        }
      }

      return { scale: scale, sx: sx, sy: sy, tx: tx, ty: ty, pivotX: pivotX, pivotY: pivotY };
    };

    var getWState = function (t: number) {
      var dip = 0;
      if (t >= T_W_HIT && t < T_W_HIT + 0.32) {
        var dt = t - T_W_HIT;
        if (dt < 0.055) {
          dip = easeOutQuad(dt / 0.055);
        } else if (dt < 0.125) {
          dip = lerp(1, -0.40, easeInOutSine((dt - 0.055) / 0.070));
        } else {
          var wt = (dt - 0.125) / 0.195;
          dip = -0.40 * Math.cos(wt * Math.PI * 2.5) * Math.exp(-wt * 4.0);
        }
      }
      return dip;
    };

    var getSGlyphState = function (t: number) {
      var rot = 0;
      var tx = 0;
      if (t >= T_HOLD_DOMAIN && t < T_ANTICIP_END) {
        var au = easeInOutSine(clamp01((t - T_HOLD_DOMAIN) / (T_ANTICIP_END - T_HOLD_DOMAIN)));
        rot = 0.095 * au;
        tx = au * 0.035;
      } else if (t >= T_S_LAUNCH && t < T_S_LAUNCH + 0.24) {
        var pu = clamp01((t - T_S_LAUNCH) / 0.24);
        if (pu < 0.18) {
          var k = easeOutQuad(pu / 0.18);
          rot = lerp(0.095, 0.155, k);
          tx = lerp(0.035, 0.05, k);
        } else {
          var sw = (pu - 0.18) / 0.82;
          var damp = Math.cos(sw * Math.PI * 2.4) * Math.exp(-sw * 4.2);
          rot = 0.155 * damp;
          tx = 0.05 * damp;
        }
      }
      return { rot: rot, tx: tx };
    };

    var computeDotState = function (g: IntroGeometry, t: number): DotState {
      var w = g.wGlyph;
      var o = g.oGlyph;
      var n = g.nGlyph;
      var oState = getOState(g, t);

      var rIdle = g.startR;
      var rFlightDesktop = lerp(g.startR, g.endR, 0.5);
      var rMid = g.isNarrow ? Math.max(g.endR * 1.15, g.stuckLocalR * 1.05) : Math.max(rFlightDesktop, g.endR);

      var wHitX = w.inkLeft + w.inkW * 0.28;
      var wHitY = w.inkTop + w.inkH * 0.18 - rMid * 0.82;
      var wPressY = wHitY + w.inkH * 0.17;

      var oHoleRestX = o.holeCX;
      var oHoleRestY = o.holeBottom - g.stuckLocalR * 0.62;
      var oBonkX = o.holeCX + o.holeW * 0.16;
      var oBonkY = o.holeTop + g.stuckLocalR * 0.54;
      var oEntryX = o.holeCX - o.holeW * 0.04;
      var oEntryWorldY = (o.holeTop - (o.holeCY - o.holeTop) * 0.15) - g.stuckLocalR * oState.scale * 1.2;

      var oWorldAt = function (lx: number, ly: number): { x: number; y: number } {
        var sxTotal = oState.scale * oState.sx;
        var syTotal = oState.scale * oState.sy;
        return {
          x: oState.pivotX + (lx - oState.pivotX) * sxTotal + oState.tx,
          y: oState.pivotY + (ly - oState.pivotY) * syTotal + oState.ty
        };
      };

      var nLandX = n.inkLeft + n.inkW * 0.42;
      var nLandY = n.inkTop - g.endR * 0.96;
      var nPeekX = n.inkRight + g.endR * 0.44;
      var nPeekY = n.inkTop - g.endR * 0.54;

      var overshootX = g.endX + g.endR * 1.02;
      var baseHitX = g.endX + g.endR * 0.42;

      if (t <= T_HOLD_DOMAIN) {
        return { x: g.startX, y: g.startY, r: rIdle, sx: 1, sy: 1, rot: 0, alpha: 1, inO: false };
      }

      if (t <= T_ANTICIP_END) {
        var au = easeInOutSine((t - T_HOLD_DOMAIN) / (T_ANTICIP_END - T_HOLD_DOMAIN));
        var leanDist = Math.min(g.domain.sGlyph.inkLeft - g.startX - rIdle * 0.72, rIdle * 1.15);
        return {
          x: g.startX + Math.max(rIdle * 0.35, leanDist) * au,
          y: g.startY + rIdle * 0.08 * au,
          r: rIdle,
          sx: lerp(1, 0.84, au),
          sy: lerp(1, 1.18, au),
          rot: 0.08 * au,
          alpha: 1,
          inO: false
        };
      }

      if (t <= T_W_HIT) {
        var u = (t - T_S_LAUNCH) / (T_W_HIT - T_S_LAUNCH);
        var startX = g.startX + Math.max(rIdle * 0.35, Math.min(g.domain.sGlyph.inkLeft - g.startX - rIdle * 0.72, rIdle * 1.15));
        var startY = g.startY + rIdle * 0.08;
        var apexX = (startX + wHitX) * 0.46;
        var apexY = Math.min(startY, wHitY) - Math.max(g.titleFontSize * 0.92, g.isNarrow ? 64 : 118);
        var px = quadBezier(startX, apexX, wHitX, u);
        var py = quadBezier(startY, apexY, wHitY, u);
        var uPrev = Math.max(0, u - 0.02);
        var dx = px - quadBezier(startX, apexX, wHitX, uPrev);
        var dy = py - quadBezier(startY, apexY, wHitY, uPrev);
        var speed = Math.hypot(dx, dy);
        var stretch = clamp01(speed / 12) * 0.22;
        return {
          x: px,
          y: py,
          r: lerp(rIdle, rMid, easeOutCubic(u)),
          sx: 1 + stretch,
          sy: 1 / (1 + stretch),
          rot: Math.atan2(dy, dx),
          alpha: 1,
          inO: false
        };
      }

      if (t <= T_W_LAUNCH) {
        var wu = (t - T_W_HIT) / (T_W_LAUNCH - T_W_HIT);
        if (wu < 0.50) {
          var dn = easeOutQuad(wu / 0.50);
          return {
            x: wHitX + g.titleFontSize * 0.02 * dn,
            y: lerp(wHitY, wPressY, dn),
            r: rMid,
            sx: lerp(1.38, 1.24, dn),
            sy: lerp(0.68, 0.78, dn),
            rot: -0.08,
            alpha: 1,
            inO: false
          };
        }
        var up = easeInCubic((wu - 0.50) / 0.50);
        return {
          x: wHitX + g.titleFontSize * 0.02 * (1 - up),
          y: lerp(wPressY, wHitY - rMid * 0.12, up),
          r: rMid,
          sx: lerp(1.24, 0.88, up),
          sy: lerp(0.78, 1.15, up),
          rot: 0,
          alpha: 1,
          inO: false
        };
      }

      if (t < T_O_ENTER_OCCLUDED) {
        var ou = (t - T_W_LAUNCH) / (T_O_ENTER_OCCLUDED - T_W_LAUNCH);
        var ox0 = wHitX;
        var oy0 = wHitY - rMid * 0.12;
        var targetEntry = oWorldAt(oEntryX, o.holeTop + g.stuckLocalR * 0.15);
        var ctrlX = lerp(ox0, targetEntry.x, 0.45);
        var ctrlY = Math.min(oy0, oEntryWorldY) - g.titleFontSize * (g.isNarrow ? 0.55 : 0.65);
        var px2 = quadBezier(ox0, ctrlX, targetEntry.x, ou);
        var py2 = quadBezier(oy0, ctrlY, targetEntry.y, ou);
        var op = Math.max(0, ou - 0.02);
        var dx2 = px2 - quadBezier(ox0, ctrlX, targetEntry.x, op);
        var dy2 = py2 - quadBezier(oy0, ctrlY, targetEntry.y, op);
        var st2 = clamp01(Math.hypot(dx2, dy2) / 14) * 0.18;
        return {
          x: px2,
          y: py2,
          r: lerp(rMid, g.stuckLocalR * oState.scale, easeInOutCubic(ou)),
          sx: 1 + st2,
          sy: 1 / (1 + st2),
          rot: Math.atan2(dy2, dx2),
          alpha: 1,
          inO: false
        };
      }

      if (t <= T_O_LAND) {
        var lu = easeInQuad((t - T_O_ENTER_OCCLUDED) / (T_O_LAND - T_O_ENTER_OCCLUDED));
        return {
          x: lerp(oEntryX, oHoleRestX, lu),
          y: lerp(o.holeTop + g.stuckLocalR * 0.15, oHoleRestY, lu),
          r: g.stuckLocalR,
          sx: lerp(0.92, 1.18, lu),
          sy: lerp(1.08, 0.84, lu),
          rot: 0,
          alpha: 1,
          inO: true
        };
      }

      if (t <= T_PAUSE_END) {
        return {
          x: oHoleRestX,
          y: oHoleRestY,
          r: g.stuckLocalR,
          sx: 1,
          sy: 1,
          rot: 0,
          alpha: 1,
          inO: true
        };
      }

      if (t <= T_CROUCH_END) {
        var cu = easeInOutSine((t - T_PAUSE_END) / (T_CROUCH_END - T_PAUSE_END));
        return {
          x: oHoleRestX - o.holeW * 0.02 * cu,
          y: oHoleRestY + g.stuckLocalR * 0.16 * cu,
          r: g.stuckLocalR,
          sx: lerp(1, 1.24, cu),
          sy: lerp(1, 0.76, cu),
          rot: 0,
          alpha: 1,
          inO: true
        };
      }

      if (t <= T_BONK) {
        var hu = easeOutQuad((t - T_CROUCH_END) / (T_BONK - T_CROUCH_END));
        return {
          x: lerp(oHoleRestX - o.holeW * 0.02, oBonkX, hu),
          y: lerp(oHoleRestY + g.stuckLocalR * 0.16, oBonkY, hu),
          r: g.stuckLocalR,
          sx: hu > 0.82 ? 1.28 : 0.86,
          sy: hu > 0.82 ? 0.74 : 1.16,
          rot: hu > 0.82 ? 0.52 : -1.25,
          alpha: 1,
          inO: true
        };
      }

      if (t <= T_SLIDE_DOWN_END) {
        var su = (t - T_BONK) / (T_SLIDE_DOWN_END - T_BONK);
        if (su < 0.25) {
          var rebound = easeOutQuad(su / 0.25);
          return {
            x: lerp(oBonkX, oBonkX + o.holeW * 0.03, rebound),
            y: lerp(oBonkY, oBonkY + g.stuckLocalR * 0.36, rebound),
            r: g.stuckLocalR,
            sx: lerp(1.28, 0.96, rebound),
            sy: lerp(0.74, 1.04, rebound),
            rot: 0.35 * (1 - rebound),
            alpha: 1,
            inO: true
          };
        }
        var slideU = easeInCubic((su - 0.25) / 0.75);
        var sxPos = quadBezier(oBonkX + o.holeW * 0.03, o.holeRight - g.stuckLocalR * 0.52, oHoleRestX, slideU);
        var syPos = lerp(oBonkY + g.stuckLocalR * 0.36, oHoleRestY, slideU);
        var slump = slideU > 0.86 ? (slideU - 0.86) / 0.14 : 0;
        return {
          x: sxPos,
          y: syPos,
          r: g.stuckLocalR,
          sx: lerp(1, 1.22, slump),
          sy: lerp(1, 0.80, slump),
          rot: 0,
          alpha: 1,
          inO: true
        };
      }

      if (t < T_O_EXIT_OCCLUDED) {
        var launchU = t < T_O_DUCK_END ? 0 : easeInCubic((t - T_O_DUCK_END) / (T_O_EXIT_OCCLUDED - T_O_DUCK_END));
        var ry = lerp(oHoleRestY, o.holeTop + g.stuckLocalR * 0.10, launchU);
        return {
          x: lerp(oHoleRestX, oHoleRestX + o.holeW * 0.10, launchU),
          y: ry,
          r: g.stuckLocalR,
          sx: t < T_O_DUCK_END ? lerp(1.22, 1.06, clamp01((t - T_SLIDE_DOWN_END) / 0.10)) : lerp(1.06, 0.84, launchU),
          sy: t < T_O_DUCK_END ? lerp(0.80, 0.94, clamp01((t - T_SLIDE_DOWN_END) / 0.10)) : lerp(0.94, 1.20, launchU),
          rot: 0,
          alpha: 1,
          inO: true
        };
      }

      if (t <= T_N_LAND) {
        var nu = (t - T_O_EXIT_OCCLUDED) / (T_N_LAND - T_O_EXIT_OCCLUDED);
        var exitPos = oWorldAt(oHoleRestX + o.holeW * 0.10, o.holeTop + g.stuckLocalR * 0.10);
        var arcX = lerp(exitPos.x, nLandX, 0.42);
        var arcY = Math.min(exitPos.y, nLandY) - g.titleFontSize * (g.isNarrow ? 0.56 : 0.72);
        var nx = quadBezier(exitPos.x, arcX, nLandX, nu);
        var ny = quadBezier(exitPos.y, arcY, nLandY, nu);
        var np = Math.max(0, nu - 0.02);
        var ndx = nx - quadBezier(exitPos.x, arcX, nLandX, np);
        var ndy = ny - quadBezier(exitPos.y, arcY, nLandY, np);
        var nst = clamp01(Math.hypot(ndx, ndy) / 14) * 0.16;
        return {
          x: nx,
          y: ny,
          r: lerp(g.stuckLocalR * oState.scale, g.endR, easeInOutCubic(nu)),
          sx: 1 + nst,
          sy: 1 / (1 + nst),
          rot: Math.atan2(ndy, ndx),
          alpha: 1,
          inO: false
        };
      }

      if (t <= T_N_SETTLE) {
        var bu = (t - T_N_LAND) / (T_N_SETTLE - T_N_LAND);
        var hop = Math.sin(bu * Math.PI) * g.endR * 0.55;
        return {
          x: lerp(nLandX, nLandX + g.endR * 0.25, bu),
          y: nLandY - hop,
          r: g.endR,
          sx: bu < 0.3 ? lerp(1.16, 1.0, bu / 0.3) : 1,
          sy: bu < 0.3 ? lerp(0.86, 1.0, bu / 0.3) : 1,
          rot: 0,
          alpha: 1,
          inO: false
        };
      }

      if (t <= T_DROP_START) {
        var pu = easeInOutSine(clamp01((t - T_N_SETTLE) / (T_N_PEEK - T_N_SETTLE)));
        var peekDip = pu > 0.65 ? easeInOutSine((pu - 0.65) / 0.35) * g.endR * 0.32 : 0;
        return {
          x: lerp(nLandX + g.endR * 0.25, nPeekX, pu),
          y: lerp(nLandY, nPeekY, pu * 0.72) + peekDip,
          r: g.endR,
          sx: 1,
          sy: 1,
          rot: 0,
          alpha: 1,
          inO: false
        };
      }

      if (t <= T_DROP_HIT) {
        var du = easeInQuad((t - T_DROP_START) / (T_DROP_HIT - T_DROP_START));
        var dCtrlX = lerp(nPeekX, baseHitX, 0.72);
        var dCtrlY = nPeekY + (g.endY - nPeekY) * 0.14;
        var dxPos = quadBezier(nPeekX, dCtrlX, baseHitX, du);
        var dyPos = quadBezier(nPeekY + g.endR * 0.10, dCtrlY, g.endY, du);
        return {
          x: dxPos,
          y: dyPos,
          r: g.endR,
          sx: lerp(0.95, 1.06, du),
          sy: lerp(1.06, 0.94, du),
          rot: 0,
          alpha: 1,
          inO: false
        };
      }

      if (t <= T_OVERSHOOT_END) {
        var ru = easeOutCubic((t - T_DROP_HIT) / (T_OVERSHOOT_END - T_DROP_HIT));
        var tinyBounce = Math.sin(Math.min(1, ru * 1.4) * Math.PI) * g.endR * 0.28 * (1 - ru);
        return {
          x: lerp(baseHitX, overshootX, ru),
          y: g.endY - tinyBounce,
          r: g.endR,
          sx: ru < 0.25 ? lerp(1.22, 1.0, ru / 0.25) : 1,
          sy: ru < 0.25 ? lerp(0.80, 1.0, ru / 0.25) : 1,
          rot: 0,
          alpha: 1,
          inO: false
        };
      }

      if (t <= T_PULLBACK_START) {
        return {
          x: overshootX,
          y: g.endY,
          r: g.endR,
          sx: 1,
          sy: 1,
          rot: 0,
          alpha: 1,
          inO: false
        };
      }

      if (t <= T_SETTLE_X) {
        var pb = easeInOutSine((t - T_PULLBACK_START) / (T_SETTLE_X - T_PULLBACK_START));
        return {
          x: lerp(overshootX, g.endX, pb),
          y: g.endY,
          r: g.endR,
          sx: 1,
          sy: 1,
          rot: 0,
          alpha: 1,
          inO: false
        };
      }

      var suEnd = clamp01((t - T_SETTLE_X) / 0.10);
      var squash = Math.sin(suEnd * Math.PI * 1.5) * Math.exp(-suEnd * 4.5);
      var fadeDot = 1 - clamp01((t - T_VIDEO_REVEAL) / 0.14);
      return {
        x: g.endX,
        y: g.endY,
        r: g.endR,
        sx: 1 + 0.18 * squash,
        sy: 1 - 0.15 * squash,
        rot: 0,
        alpha: fadeDot,
        inO: false
      };
    };

    var buildLitTextFill = function (context: CanvasRenderingContext2D, lf: LightFieldState, alpha: number): string | CanvasGradient {
      if (alpha <= 0.002) return 'rgba(245,245,242,0)';
      var baseArr: [number, number, number] = lf.variant === 'morning'
        ? [236, 238, 236]
        : (lf.variant === 'afternoon' ? [238, 228, 214] : [220, 228, 240]);
      var warmArr: [number, number, number] = lf.variant === 'morning'
        ? [255, 246, 226]
        : (lf.variant === 'afternoon' ? [255, 228, 186] : [255, 230, 194]);
      var base = lf.warmStrength < 0.02
        ? ('rgba(' + baseArr[0] + ',' + baseArr[1] + ',' + baseArr[2] + ',' + alpha.toFixed(3) + ')')
        : ('rgba(' + mixRgb(baseArr, [245, 245, 242], 0.45) + ',' + alpha.toFixed(3) + ')');
      if (lf.warmStrength <= 0.02 || lf.panes.length === 0 || maskW <= 0) return base;

      var grad = context.createLinearGradient(-maskOriginX, 0, Math.max(1, window.innerWidth) - maskOriginX, 0);
      var vwSafe = Math.max(1, window.innerWidth);
      var cNorm = clamp01(lf.lightCenterX / vwSafe);
      var spread = 0.24;
      var s0 = clamp01(cNorm - spread);
      var s1 = clamp01(cNorm + spread);
      var peak = mixRgb(baseArr, warmArr, Math.min(1, 0.35 + lf.warmStrength * 0.65));
      var baseStr = 'rgba(' + baseArr[0] + ',' + baseArr[1] + ',' + baseArr[2] + ',' + alpha.toFixed(3) + ')';
      var peakStr = 'rgba(' + peak + ',' + alpha.toFixed(3) + ')';
      grad.addColorStop(0, baseStr);
      if (s0 > 0.02) grad.addColorStop(s0, baseStr);
      grad.addColorStop(cNorm, peakStr);
      if (s1 < 0.98) grad.addColorStop(s1, baseStr);
      grad.addColorStop(1, baseStr);
      return grad;
    };

    var applyCastShadow = function (context: CanvasRenderingContext2D, lf: LightFieldState) {
      if (lf.shadowAlpha <= 0.02) return;
      context.shadowColor = 'rgba(6,8,12,' + lf.shadowAlpha.toFixed(3) + ')';
      context.shadowBlur = 10;
      context.shadowOffsetX = lf.shadowShiftX;
      context.shadowOffsetY = 4;
    };

    var drawDomainScene = function (context: CanvasRenderingContext2D, g: IntroGeometry, domO: number, t: number, lf: LightFieldState) {
      if (domO <= 0.002) return;
      var fill = buildLitTextFill(context, lf, domO);
      var d = g.domain;
      var s = d.sGlyph;
      var sState = getSGlyphState(t);

      context.save();
      applyCastShadow(context, lf);
      drawGlyphText(context, d.leftText, d.leftX, d.baselineY, d.font, 'alphabetic', fill, d.letterSpacing);

      context.save();
      var sPivotX = s.inkLeft + s.inkW * 0.5;
      var sPivotY = s.inkBottom;
      context.translate(sPivotX + sState.tx * d.fontSize, sPivotY);
      if (Math.abs(sState.rot) > 0.001) context.rotate(sState.rot);
      context.translate(-sPivotX, -sPivotY);
      drawGlyphText(context, s.char, s.charX, s.drawY, s.font, s.baseline, fill, s.letterSpacing);
      context.restore();

      drawGlyphText(context, s.afterText, s.afterX, d.baselineY, d.font, 'alphabetic', fill, d.letterSpacing);
      context.restore();
    };

    var drawOGlyphAndOccludedDot = function (
      context: CanvasRenderingContext2D,
      g: IntroGeometry,
      fill: string | CanvasGradient,
      t: number,
      dot: DotState,
      dotColor: string,
      lf: LightFieldState
    ) {
      var o = g.oGlyph;
      var oState = getOState(g, t);

      context.save();
      context.translate(oState.pivotX + oState.tx, oState.pivotY + oState.ty);
      context.scale(oState.scale * oState.sx, oState.scale * oState.sy);
      context.translate(-oState.pivotX, -oState.pivotY);

      if (dot.inO) {
        context.save();
        context.beginPath();
        context.ellipse(o.holeCX, o.holeCY, o.inkW * 0.44, o.inkH * 0.44, 0, 0, Math.PI * 2);
        context.clip();
        if (lf.oRimAlpha > 0.01) {
          var rimGrad = context.createRadialGradient(
            o.holeCX + o.holeW * 0.24, o.holeCY + o.holeH * 0.16, 1,
            o.holeCX + o.holeW * 0.08, o.holeCY, Math.max(o.holeW, o.holeH) * 0.72
          );
          var rimRgb = lf.variant === 'morning' ? '255,240,206' : (lf.variant === 'afternoon' ? '255,212,148' : '255,194,122');
          rimGrad.addColorStop(0, 'rgba(' + rimRgb + ',' + (0.48 * lf.oRimAlpha).toFixed(3) + ')');
          rimGrad.addColorStop(0.65, 'rgba(' + rimRgb + ',' + (0.14 * lf.oRimAlpha).toFixed(3) + ')');
          rimGrad.addColorStop(1, 'rgba(' + rimRgb + ',0)');
          context.fillStyle = rimGrad;
          context.fillRect(o.holeLeft - o.inkW * 0.2, o.holeTop - o.inkH * 0.2, o.holeW + o.inkW * 0.4, o.holeH + o.inkH * 0.4);
        }
        drawDot(context, dot, dotColor);
        context.restore();
      }

      context.save();
      applyCastShadow(context, lf);
      drawGlyphText(context, o.char, o.charX, o.drawY, o.font, o.baseline, fill, o.letterSpacing);
      context.restore();

      // Subtle warm highlight crescent on the inner-right rim when the second carriage illuminates 'o'.
      if (lf.oRimAlpha > 0.02) {
        context.save();
        context.beginPath();
        context.ellipse(o.holeCX, o.holeCY, o.holeW * 0.49, o.holeH * 0.49, 0, -0.78, 0.92);
        context.strokeStyle = 'rgba(255,204,136,' + (0.62 * lf.oRimAlpha).toFixed(3) + ')';
        context.lineWidth = Math.max(1.5, g.titleFontSize * 0.022);
        context.lineCap = 'round';
        context.stroke();
        context.restore();
      }

      context.restore();
    };

    var drawHeadlineForIntro = function (context: CanvasRenderingContext2D, g: IntroGeometry, fill: string | CanvasGradient, t: number, dot: DotState, dotColor: string, lf: LightFieldState) {
      var line0 = textCache[0];
      var line1 = textCache[1];
      var line2 = textCache[2];
      var w = g.wGlyph;
      var o = g.oGlyph;
      var wDip = getWState(t);

      // Line 0: isolate 'w' so only the hit left side dips deeper.
      context.save();
      applyCastShadow(context, lf);
      drawGlyphText(context, w.beforeText, w.lineLeft, line0.y, line0.font, 'top', fill, line0.letterSpacing);
      if (Math.abs(wDip) > 0.001) {
        context.save();
        var wx = w.inkRight;
        var wy = w.inkBottom;
        var skewMag = g.isNarrow ? 0.20 : 0.14;
        var compMag = g.isNarrow ? 0.18 : 0.13;
        context.translate(wx, wy);
        context.transform(1 + wDip * 0.06, -wDip * skewMag, 0, 1 - wDip * compMag, 0, wDip * w.inkH * 0.02);
        context.translate(-wx, -wy);
        drawGlyphText(context, w.char, w.charX, w.drawY, w.font, w.baseline, fill, w.letterSpacing);
        context.restore();
      } else {
        drawGlyphText(context, w.char, w.charX, w.drawY, w.font, w.baseline, fill, w.letterSpacing);
      }
      drawGlyphText(context, w.afterText, w.afterX, line0.y, line0.font, 'top', fill, line0.letterSpacing);
      context.restore();

      // Line 1: isolate 'o' so the dot clips behind its inner rim while trapped.
      context.save();
      applyCastShadow(context, lf);
      drawGlyphText(context, o.beforeText, o.lineLeft, line1.y, line1.font, 'top', fill, line1.letterSpacing);
      context.restore();
      drawOGlyphAndOccludedDot(context, g, fill, t, dot, dotColor, lf);
      context.save();
      applyCastShadow(context, lf);
      drawGlyphText(context, o.afterText, o.afterX, line1.y, line1.font, 'top', fill, line1.letterSpacing);
      context.restore();

      // Line 2: keep the final period hidden until the dot settles and blooms.
      var line2Base = line2.text.endsWith('.') ? line2.text.slice(0, -1) : line2.text;
      var line2Left = o.lineLeft;
      context.save();
      context.font = line2.font;
      applyCanvasLetterSpacing(context, line2.letterSpacing);
      line2Left = line2.align === 'center' ? (line2.x - context.measureText(line2.text).width * 0.5) : line2.x;
      context.restore();
      context.save();
      applyCastShadow(context, lf);
      drawGlyphText(context, line2Base, line2Left, line2.y, line2.font, 'top', fill, line2.letterSpacing);
      context.restore();
    };

    var getWipeHalfSkew = function (vw: number, variant: AmbientVariant, isNarrow: boolean): number {
      return isNarrow ? vw * 0.03 : (variant === 'afternoon' ? vw * 0.11 : vw * 0.045);
    };

    var drawIntroFrame = function (context: CanvasRenderingContext2D, t: number) {
      var g = introGeom;
      if (!g || !textCtx || maskW === 0 || maskH === 0 || textCache.length < 3) return;

      if (t >= T_VIDEO_REVEAL && isHeroActive && !hasStartedVideo) {
        startVideoPlayback();
      }

      var variant = ambientMetrics ? ambientMetrics.variant : resolveWibAmbientVariant();
      var vw = ambientMetrics ? ambientMetrics.vw : window.innerWidth;
      var lf = getLightField(vw, t, variant, g.isNarrow);
      var dot = computeDotState(g, t);
      var dotColor = getDotColor(t);
      var bloomU = t <= T_VIDEO_REVEAL ? 0 : easeOutCubic(clamp01((t - T_VIDEO_REVEAL) / (T_END - T_VIDEO_REVEAL)));

      context.save();
      context.translate(maskOriginX, maskOriginY);

      if (t < T_WIPE_START) {
        drawDomainScene(context, g, 1, t, lf);
      } else if (t <= T_WIPE_END) {
        var halfSkew = getWipeHalfSkew(vw, variant, g.isNarrow);
        var wipeTopLocalX = (lf.wipeX + halfSkew) - maskOriginX;
        var wipeBotLocalX = (lf.wipeX - halfSkew) - maskOriginX;
        var vwLeft = -maskOriginX - 48;
        var vwRight = vw - maskOriginX + 48;
        var vhTop = -maskOriginY;
        var vhBot = window.innerHeight - maskOriginY;

        // Slanted clip matches the passing mullion shadow angle so the swap stays hidden inside it.
        context.save();
        context.beginPath();
        context.moveTo(vwLeft, vhTop);
        context.lineTo(wipeTopLocalX, vhTop);
        context.lineTo(wipeBotLocalX, vhBot);
        context.lineTo(vwLeft, vhBot);
        context.closePath();
        context.clip();
        drawDomainScene(context, g, 1, t, lf);
        context.restore();

        context.save();
        context.beginPath();
        context.moveTo(wipeTopLocalX, vhTop);
        context.lineTo(vwRight, vhTop);
        context.lineTo(vwRight, vhBot);
        context.lineTo(wipeBotLocalX, vhBot);
        context.closePath();
        context.clip();
        var wipeFill = buildLitTextFill(context, lf, 1);
        drawHeadlineForIntro(context, g, wipeFill, t, dot, dotColor, lf);
        context.restore();
      } else {
        var headFill = buildLitTextFill(context, lf, 1);
        drawHeadlineForIntro(context, g, headFill, t, dot, dotColor, lf);
      }

      if (bloomU > 0.002) {
        var media = getMediaSource();
        if (media.source) {
          textCtx.save();
          textCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          textCtx.clearRect(0, 0, maskW, maskH);
          drawHeadlineText(textCtx, '#ffffff', null);
          textCtx.globalCompositeOperation = 'source-in';
          drawCoverMedia(textCtx, maskW, maskH, media.source, media.w, media.h);
          textCtx.globalCompositeOperation = 'destination-in';
          var bloomR = Math.max(1, lerp(g.endR, g.maxDist * 1.28, bloomU));
          var grad = textCtx.createRadialGradient(g.endX, g.endY, bloomR * 0.62, g.endX, g.endY, bloomR);
          grad.addColorStop(0, 'rgba(0,0,0,1)');
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          textCtx.fillStyle = grad;
          textCtx.fillRect(0, 0, maskW, maskH);
          textCtx.restore();

          context.save();
          context.globalAlpha = clamp01(bloomU * 1.15);
          context.drawImage(textCanvas, 0, 0, maskW, maskH);
          context.restore();
        }
      }

      drawPencilTicks(context, g.wGlyph, g.titleFontSize, t);

      // Brief specular flare as the warm beam turns the white domain dot orange.
      if (t >= T_ABSORB_START + 0.08 && t <= T_ABSORB_END + 0.06) {
        var flareU = Math.sin(clamp01((t - (T_ABSORB_START + 0.08)) / (T_ABSORB_END - T_ABSORB_START - 0.02)) * Math.PI);
        if (flareU > 0.02) {
          context.save();
          var fr = dot.r * (2.6 + flareU * 1.2);
          var fGrad = context.createRadialGradient(dot.x, dot.y, dot.r * 0.4, dot.x, dot.y, fr);
          fGrad.addColorStop(0, 'rgba(255,148,84,' + (0.34 * flareU).toFixed(3) + ')');
          fGrad.addColorStop(0.55, 'rgba(255,96,42,' + (0.12 * flareU).toFixed(3) + ')');
          fGrad.addColorStop(1, 'rgba(255,74,28,0)');
          context.fillStyle = fGrad;
          context.beginPath();
          context.arc(dot.x, dot.y, fr, 0, Math.PI * 2);
          context.fill();
          context.restore();
        }
      }

      if (!dot.inO) {
        drawDot(context, dot, dotColor);
      }

      context.restore();
    };

    var ambientScratch = document.createElement('canvas');
    ambientScratch.width = 256;
    ambientScratch.height = 96;
    var ambientScratchCtx = ambientScratch.getContext('2d', { alpha: true });

    var traceLeafTip = function (
      target: CanvasRenderingContext2D,
      anchorX: number,
      anchorY: number,
      angle: number,
      len: number,
      halfW: number,
      curve: number
    ) {
      target.save();
      target.translate(anchorX, anchorY);
      target.rotate(angle);
      target.beginPath();
      target.moveTo(0, 0);
      target.bezierCurveTo(len * 0.28, -halfW * 1.15 + curve * 0.4, len * 0.68, -halfW * 0.62 + curve, len, curve * 0.85);
      target.bezierCurveTo(len * 0.66, halfW * 0.72 + curve * 0.95, len * 0.26, halfW * 0.98 + curve * 0.2, 0, 0);
      target.closePath();
      target.fill();
      target.restore();
    };

    var DUST_SEEDS = [
      { x: 0.12, y: 0.18, r: 1.4, vx: -0.022, vy: 0.008, a: 0.14 },
      { x: 0.28, y: 0.34, r: 1.1, vx: -0.018, vy: -0.005, a: 0.11 },
      { x: 0.41, y: 0.24, r: 1.7, vx: -0.028, vy: 0.006, a: 0.12 },
      { x: 0.56, y: 0.52, r: 1.2, vx: -0.016, vy: -0.007, a: 0.10 },
      { x: 0.68, y: 0.29, r: 1.5, vx: -0.025, vy: 0.004, a: 0.13 },
      { x: 0.79, y: 0.64, r: 1.3, vx: -0.020, vy: -0.006, a: 0.11 },
      { x: 0.88, y: 0.41, r: 1.1, vx: -0.024, vy: 0.005, a: 0.09 },
      { x: 0.35, y: 0.72, r: 1.4, vx: -0.019, vy: 0.003, a: 0.10 }
    ];

    var drawRoomWash = function (target: CanvasRenderingContext2D, m: AmbientMetrics, lf: LightFieldState) {
      if (lf.coolEnv <= 0.002) return;
      var vw = m.vw;
      var vh = m.vh;
      var rgb = m.variant === 'morning'
        ? '52,70,84'
        : (m.variant === 'afternoon' ? '72,46,24' : '22,44,82');
      var peak = m.variant === 'morning'
        ? 0.22
        : (m.variant === 'afternoon' ? 0.20 : 0.32);

      var grad = target.createRadialGradient(vw * 0.72, vh * 0.18, 0, vw * 0.52, vh * 0.46, Math.max(vw, vh) * 0.96);
      grad.addColorStop(0, 'rgba(' + rgb + ',' + (peak * lf.coolEnv).toFixed(4) + ')');
      grad.addColorStop(0.58, 'rgba(' + rgb + ',' + (peak * 0.74 * lf.coolEnv).toFixed(4) + ')');
      grad.addColorStop(1, 'rgba(' + rgb + ',' + (peak * 0.42 * lf.coolEnv).toFixed(4) + ')');
      target.fillStyle = grad;
      target.fillRect(0, 0, vw, vh);
    };

    var drawFullHeightLightPane = function (
      target: CanvasRenderingContext2D,
      x: number,
      w: number,
      vh: number,
      skewX: number,
      rgb: string,
      alpha: number,
      metaBandY: number
    ) {
      if (alpha <= 0.001 || w <= 2 || x + w + Math.abs(skewX) < -24 || x - Math.abs(skewX) > target.canvas.width + 24) return;
      var drawX = Math.min(x, x + skewX);
      var drawW = w + Math.abs(skewX);

      if (ambientScratchCtx) {
        var sw = ambientScratch.width;
        var sh = ambientScratch.height;
        var skewFrac = Math.min(0.45, Math.abs(skewX) / Math.max(1, drawW));
        var startTop = skewX >= 0 ? sw * skewFrac : 0;
        var endTop = skewX >= 0 ? sw : sw * (1 - skewFrac);
        var startBot = skewX >= 0 ? 0 : sw * skewFrac;
        var endBot = skewX >= 0 ? sw * (1 - skewFrac) : sw;

        ambientScratchCtx.save();
        ambientScratchCtx.setTransform(1, 0, 0, 1, 0, 0);
        ambientScratchCtx.clearRect(0, 0, sw, sh);

        var gradH = ambientScratchCtx.createLinearGradient(0, 0, sw, 0);
        gradH.addColorStop(0, 'rgba(' + rgb + ',0)');
        gradH.addColorStop(0.16, 'rgba(' + rgb + ',' + (alpha * 0.92).toFixed(4) + ')');
        gradH.addColorStop(0.50, 'rgba(' + rgb + ',' + alpha.toFixed(4) + ')');
        gradH.addColorStop(0.84, 'rgba(' + rgb + ',' + (alpha * 0.92).toFixed(4) + ')');
        gradH.addColorStop(1, 'rgba(' + rgb + ',0)');

        ambientScratchCtx.beginPath();
        ambientScratchCtx.moveTo(startTop, 0);
        ambientScratchCtx.lineTo(endTop, 0);
        ambientScratchCtx.lineTo(endBot, sh);
        ambientScratchCtx.lineTo(startBot, sh);
        ambientScratchCtx.closePath();
        ambientScratchCtx.fillStyle = gradH;
        ambientScratchCtx.fill();

        // Keep one continuous shaft from top edge through headline down behind the meta bar.
        ambientScratchCtx.globalCompositeOperation = 'destination-in';
        var metaStop = clamp01(metaBandY / Math.max(1, vh));
        var gradV = ambientScratchCtx.createLinearGradient(0, 0, 0, sh);
        gradV.addColorStop(0, 'rgba(0,0,0,0.22)');
        gradV.addColorStop(0.18, 'rgba(0,0,0,0.68)');
        gradV.addColorStop(0.46, 'rgba(0,0,0,0.92)');
        gradV.addColorStop(Math.min(0.92, metaStop), 'rgba(0,0,0,1)');
        gradV.addColorStop(1, 'rgba(0,0,0,0.52)');
        ambientScratchCtx.fillStyle = gradV;
        ambientScratchCtx.fillRect(0, 0, sw, sh);
        ambientScratchCtx.restore();

        target.drawImage(ambientScratch, drawX, 0, drawW, vh);
        return;
      }

      var fallback = target.createLinearGradient(0, 0, 0, vh);
      fallback.addColorStop(0, 'rgba(' + rgb + ',' + (alpha * 0.2).toFixed(4) + ')');
      fallback.addColorStop(0.5, 'rgba(' + rgb + ',' + alpha.toFixed(4) + ')');
      fallback.addColorStop(1, 'rgba(' + rgb + ',' + (alpha * 0.5).toFixed(4) + ')');
      target.save();
      target.beginPath();
      target.moveTo(x + skewX, 0);
      target.lineTo(x + w + skewX, 0);
      target.lineTo(x + w, vh);
      target.lineTo(x, vh);
      target.closePath();
      target.fillStyle = fallback;
      target.fill();
      target.restore();
    };

    var drawDustGlints = function (target: CanvasRenderingContext2D, m: AmbientMetrics, lf: LightFieldState, t: number) {
      if (m.isNarrow || lf.warmStrength < 0.08 || lf.panes.length === 0) return;
      var vw = m.vw;
      var vh = m.vh;
      var rgb = m.variant === 'morning' ? '255,244,218' : (m.variant === 'afternoon' ? '255,222,172' : '255,212,158');
      for (var i = 0; i < DUST_SEEDS.length; i++) {
        var d = DUST_SEEDS[i];
        var dx = ((d.x + d.vx * t) % 1 + 1) % 1 * vw;
        var dy = ((d.y + d.vy * t) % 1 + 1) % 1 * vh;
        // Only reveal specks caught inside an active lit carriage pane.
        var lit = 0;
        for (var p = 0; p < lf.panes.length; p++) {
          var pane = lf.panes[p];
          if (!pane.cool && dx >= pane.x && dx <= pane.x + pane.w) {
            var centerDist = Math.abs((dx - pane.x) / Math.max(1, pane.w) - 0.5) * 2;
            lit = Math.max(lit, pane.intensity * (1 - centerDist * centerDist));
          }
        }
        if (lit <= 0.12) continue;
        target.fillStyle = 'rgba(' + rgb + ',' + (d.a * lit).toFixed(4) + ')';
        target.beginPath();
        target.arc(dx, dy, d.r, 0, Math.PI * 2);
        target.fill();
      }
    };

    var drawWindowCornerAndLeaves = function (target: CanvasRenderingContext2D, m: AmbientMetrics, lf: LightFieldState, t: number) {
      if (m.isNarrow || lf.coolEnv <= 0.02) return;
      var vw = m.vw;
      var vh = m.vh;
      var beamScale = (0.38 + 0.62 * lf.warmStrength) * lf.coolEnv;
      var baseRgb = m.variant === 'morning'
        ? '250,236,208'
        : (m.variant === 'afternoon' ? '255,214,158' : '202,216,238');
      var baseAlpha = m.variant === 'morning'
        ? 0.085
        : (m.variant === 'afternoon' ? 0.095 : 0.068);

      // Gentle window-frame corner shadow anchoring the offscreen room.
      target.save();
      target.beginPath();
      var addQuad = function (x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) {
        target.moveTo(x0, y0);
        target.lineTo(x1, y1);
        target.lineTo(x2, y2);
        target.lineTo(x3, y3);
        target.closePath();
      };
      if (m.variant === 'afternoon') {
        for (var si = 0; si < 3; si++) {
          var sTopX = vw * (0.76 + si * 0.095);
          var sWidth = vw * (0.048 + (si === 1 ? 0.016 : 0));
          addQuad(sTopX, -vh * 0.03, sTopX + sWidth, -vh * 0.03, sTopX + sWidth - vw * 0.34, vh * 0.52, sTopX - vw * 0.34, vh * 0.52);
        }
      } else {
        var ux = -vw * 0.25;
        var uy = vh * 0.29;
        var vx = vw * 0.135;
        var vy = vh * 0.085;
        var pt = function (pu: number, pv: number) {
          return { x: vw * 0.77 + ux * pu + vx * pv, y: -vh * 0.05 + uy * pu + vy * pv };
        };
        var uRanges = [[0.0, 0.56], [0.63, 1.18]];
        var vRanges = [[0.0, 0.90], [0.99, 1.92]];
        for (var ui = 0; ui < uRanges.length; ui++) {
          for (var vi = 0; vi < vRanges.length; vi++) {
            var p0 = pt(uRanges[ui][0], vRanges[vi][0]);
            var p1 = pt(uRanges[ui][0], vRanges[vi][1]);
            var p2 = pt(uRanges[ui][1], vRanges[vi][1]);
            var p3 = pt(uRanges[ui][1], vRanges[vi][0]);
            addQuad(p0.x, p0.y, p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
          }
        }
      }
      target.clip();
      var grad = target.createLinearGradient(vw * 1.03, -vh * 0.04, vw * 0.50, vh * 0.54);
      grad.addColorStop(0, 'rgba(' + baseRgb + ',' + (baseAlpha * beamScale).toFixed(4) + ')');
      grad.addColorStop(0.55, 'rgba(' + baseRgb + ',' + (baseAlpha * 0.45 * beamScale).toFixed(4) + ')');
      grad.addColorStop(1, 'rgba(' + baseRgb + ',0)');
      target.fillStyle = grad;
      target.fillRect(vw * 0.35, 0, vw * 0.65, vh * 0.72);

      // Cut out swaying leaf-tip silhouettes cleanly without turning darker than #121211.
      var leafStrength = m.variant === 'morning' ? 0.62 : (m.variant === 'afternoon' ? 0.42 : 0.52);
      target.globalCompositeOperation = 'destination-out';
      target.fillStyle = 'rgba(0,0,0,' + (leafStrength * lf.coolEnv).toFixed(3) + ')';
      var sway1 = Math.sin(t * 1.45 + 0.2) * 0.036;
      var sway2 = Math.sin(t * 1.05 + 1.4) * 0.030;
      var leafScale = Math.min(vw * 0.17, vh * 0.26);
      traceLeafTip(target, vw * 1.00, -vh * 0.020, 2.12 + sway1, leafScale * 1.12, leafScale * 0.112, -leafScale * 0.12);
      traceLeafTip(target, vw * 1.03, vh * 0.095, 2.66 + sway2, leafScale * 0.96, leafScale * 0.092, leafScale * 0.08);
      if (m.variant === 'morning') {
        var sway3 = Math.sin(t * 1.25 + 2.5) * 0.026;
        traceLeafTip(target, vw * 0.92, -vh * 0.035, 1.98 + sway3, leafScale * 0.88, leafScale * 0.085, -leafScale * 0.09);
      }
      target.restore();
    };

    var drawMullionWipe = function (target: CanvasRenderingContext2D, m: AmbientMetrics, lf: LightFieldState) {
      if (!lf.wipeActive || lf.wipeEnv <= 0.005) return;
      var vh = m.vh;
      var skew = getWipeHalfSkew(m.vw, m.variant, m.isNarrow);
      var cx = lf.wipeX;
      var hw = lf.wipeWidth * 0.5;
      var feather = Math.max(22, lf.wipeWidth * 0.88);
      var grad = target.createLinearGradient(cx - hw - feather, 0, cx + hw + feather, 0);
      var darkAlpha = (m.isNarrow ? 0.78 : 0.86) * lf.wipeEnv;
      grad.addColorStop(0, 'rgba(8,10,14,0)');
      grad.addColorStop(0.28, 'rgba(8,10,14,' + darkAlpha.toFixed(3) + ')');
      grad.addColorStop(0.72, 'rgba(8,10,14,' + darkAlpha.toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(8,10,14,0)');

      target.save();
      target.fillStyle = grad;
      target.beginPath();
      target.moveTo(cx - hw - feather + skew, 0);
      target.lineTo(cx + hw + feather + skew, 0);
      target.lineTo(cx + hw + feather - skew, vh);
      target.lineTo(cx - hw - feather - skew, vh);
      target.closePath();
      target.fill();
      target.restore();
    };

    var drawAmbientFrame = function (context: CanvasRenderingContext2D, t: number) {
      var m = ambientMetrics;
      if (!m || t < 0 || t >= T_END) return;
      var lf = getLightField(m.vw, t, m.variant, m.isNarrow);
      var vh = m.vh;
      var vw = m.vw;

      drawRoomWash(context, m, lf);

      var skew = m.isNarrow ? vw * 0.06 : (m.variant === 'afternoon' ? vw * 0.22 : vw * 0.09);
      var warmRgb = m.variant === 'morning'
        ? '250,234,200'
        : (m.variant === 'afternoon' ? '255,208,142' : '255,190,118');
      var coolPaneRgb = '176,198,228';
      var peakWarm = m.isNarrow
        ? 0.095
        : (m.variant === 'morning' ? 0.088 : (m.variant === 'afternoon' ? 0.105 : 0.108));

      for (var i = 0; i < lf.panes.length; i++) {
        var pane = lf.panes[i];
        var rgb = pane.cool ? coolPaneRgb : warmRgb;
        var alpha = (pane.cool ? peakWarm * 0.42 : peakWarm) * pane.intensity;
        drawFullHeightLightPane(context, pane.x, pane.w, vh, skew, rgb, alpha, m.metaCenterY);
      }

      // Grounded horizontal rail/sill glint along the lower meta area when night carriages pass.
      if (!m.isNarrow && m.variant === 'night' && lf.panes.length > 0) {
        for (var r = 0; r < lf.panes.length; r++) {
          var rp = lf.panes[r];
          if (rp.cool) continue;
          var rx = Math.max(0, rp.x);
          var rw = Math.min(vw, rp.x + rp.w) - rx;
          if (rw <= 2) continue;
          var rGrad = context.createLinearGradient(rp.x, 0, rp.x + rp.w, 0);
          rGrad.addColorStop(0, 'rgba(255,196,128,0)');
          rGrad.addColorStop(0.5, 'rgba(255,196,128,' + (0.042 * rp.intensity).toFixed(4) + ')');
          rGrad.addColorStop(1, 'rgba(255,196,128,0)');
          context.fillStyle = rGrad;
          context.fillRect(rx, Math.min(vh - 14, m.bandBottom - 26), rw, 12);
        }
      }

      drawDustGlints(context, m, lf, t);
      drawWindowCornerAndLeaves(context, m, lf, t);
      drawMullionWipe(context, m, lf);

      // Pull remaining atmospheric light radially into the final period as the hero video blooms.
      if (lf.shrinkActive && introGeom) {
        var cx = maskOriginX + introGeom.endX;
        var cy = maskOriginY + introGeom.endY;
        var maxR = Math.max(vw, vh) * 1.15;
        var curR = Math.max(12, lerp(maxR, introGeom.endR * 4, easeInCubic(lf.shrinkU)));
        var maskGrad = context.createRadialGradient(cx, cy, curR * 0.25, cx, cy, curR);
        maskGrad.addColorStop(0, 'rgba(0,0,0,' + (1 - lf.shrinkU).toFixed(3) + ')');
        maskGrad.addColorStop(0.72, 'rgba(0,0,0,' + ((1 - lf.shrinkU) * 0.65).toFixed(3) + ')');
        maskGrad.addColorStop(1, 'rgba(0,0,0,0)');
        context.save();
        context.globalCompositeOperation = 'destination-in';
        context.fillStyle = maskGrad;
        context.fillRect(0, 0, vw, vh);
        context.restore();
      }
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
        if (ambientCtx && ambientCanvasEl) {
          var aw = ambientCanvasEl.width;
          var ah = ambientCanvasEl.height;
          if (aw > 0 && ah > 0) {
            ambientCtx.setTransform(1, 0, 0, 1, 0, 0);
            ambientCtx.clearRect(0, 0, aw, ah);
            drawAmbientFrame(ambientCtx, introTime);
          }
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
      if (isHeroActive) startVideoPlayback();

      if (introCtx && introCanvasEl) {
        introCtx.setTransform(1, 0, 0, 1, 0, 0);
        introCtx.clearRect(0, 0, introCanvasEl.width, introCanvasEl.height);
      }
      if (ambientCtx && ambientCanvasEl) {
        ambientCtx.setTransform(1, 0, 0, 1, 0, 0);
        ambientCtx.clearRect(0, 0, ambientCanvasEl.width, ambientCanvasEl.height);
      }

      var media = getMediaSource();
      if (media.source) {
        isCanvasReady = true;
        maskEl.classList.add('is-canvas-ready');
      }
      if (!instant) {
        // Keep the swap from intro canvas to steady video canvas instant with no dark fade dip.
        html.classList.add('hero-intro-instant');
      }
      if (ctx) {
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, canvasEl.width / dpr, canvasEl.height / dpr);
        drawSteadyFrame(ctx);
        ctx.restore();
      }
      window.setTimeout(function () {
        html.classList.remove('hero-intro-instant');
      }, 60);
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
      ambientMetrics = measureAmbientMetrics();

      introTime = 0;
      introCtx.save();
      introCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      introCtx.clearRect(0, 0, introCanvasEl.width / dpr, introCanvasEl.height / dpr);
      drawIntroFrame(introCtx, 0);
      introCtx.restore();
      if (ambientCtx && ambientCanvasEl) {
        ambientCtx.setTransform(1, 0, 0, 1, 0, 0);
        ambientCtx.clearRect(0, 0, ambientCanvasEl.width, ambientCanvasEl.height);
        drawAmbientFrame(ambientCtx, 0);
      }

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
          if (isIntroDone || (isIntroRunning && introTime >= T_VIDEO_REVEAL)) {
            hasStartedVideo = true;
            videoEl.play().catch(function () {});
          }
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
    if (!shouldHoldVideo) {
      startVideoPlayback();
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
