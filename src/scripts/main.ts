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
  var heroWillIntro = MOTION && html.classList.contains('hero-intro') && !!$('[data-hero-intro-canvas]') && !!$('.hero__author');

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
      'Internship opportunity': { label: "What's the role, and who would I work with?", subject: 'New Internship Inquiry | Portfolio' },
      'Freelance project': { label: 'What would you like me to build?', subject: 'New Project Inquiry | Portfolio' },
      'Collaboration': { label: 'What could we work on together?', subject: 'New Collaboration Inquiry | Portfolio' },
      'Other': { label: "What's on your mind?", subject: 'New Message | Portfolio' }
    };
    var DEFAULT_INQUIRY_META = { label: 'Message', subject: 'New Inquiry | Portfolio' };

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
        listbox.classList.remove('is-kb');
        wrap.classList.remove('is-open');
        root.classList.remove('is-up');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.removeAttribute('aria-activedescendant');
      };

      var open = function (initialIndex?: number, viaKeyboard?: boolean) {
        if (trigger.disabled || isOpen) return;
        customSelects.forEach(function (cs) { if (cs !== api) cs.close(); });
        isOpen = true;
        listbox.hidden = false;
        listbox.classList.toggle('is-kb', !!viaKeyboard);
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
          listbox.classList.remove('is-kb');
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
            open(undefined, true);
          } else if (key === 'ArrowDown') {
            e.preventDefault();
            open(Math.max(0, selectEl.selectedIndex), true);
          } else if (key === 'ArrowUp') {
            e.preventDefault();
            open(selectEl.selectedIndex >= 0 ? selectEl.selectedIndex : options.length - 1, true);
          } else if (key === 'Home') {
            e.preventDefault();
            open(0, true);
          } else if (key === 'End') {
            e.preventDefault();
            open(options.length - 1, true);
          }
          return;
        }

        if (key === 'ArrowDown') {
          e.preventDefault();
          listbox.classList.add('is-kb');
          setActiveIndex(activeIndex + 1, true);
        } else if (key === 'ArrowUp') {
          e.preventDefault();
          listbox.classList.add('is-kb');
          setActiveIndex(activeIndex - 1, true);
        } else if (key === 'Home') {
          e.preventDefault();
          listbox.classList.add('is-kb');
          setActiveIndex(0, true);
        } else if (key === 'End') {
          e.preventDefault();
          listbox.classList.add('is-kb');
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
          if (matchIdx > -1) {
            listbox.classList.add('is-kb');
            setActiveIndex(matchIdx, true);
          }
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
      var meta = (picked && INQUIRY_META[picked]) || DEFAULT_INQUIRY_META;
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
          ta.style.height = Math.max(108, ta.scrollHeight) + 'px';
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
  var heroAuthorEl = $('.hero__author') as HTMLElement | null;
  var heroSepEl = $('.hero__sep') as HTMLElement | null;
  var heroRoleEl = $('.hero__role') as HTMLElement | null;
  var heroTitleEl = $('[data-hero-title]') as HTMLElement | null;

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

    const T_STAMP_PEAK = 0.18;
    const T_STAMP_DIP = 0.30;
    const T_STAMP_SETTLE = 0.40;
    const T_DOT_APEX = 0.25;
    const T_DOT_LAND = 0.37;
    const T_DOT_SETTLE = 0.47;
    const T_OUTLINE_END = 0.56;
    const T_PRESSURE_STAMP_START = 0.26;
    const T_PRESSURE_STAMP_PEAK = 0.36;
    const T_PRESSURE_STAMP_END = 0.72;
    const T_DEBOSS_STAMP_START = 0.30;
    const T_DEBOSS_STAMP_PEAK = 0.36;
    const T_DEBOSS_STAMP_FADE_END = 1.34;
    const T_HOLD_DOMAIN = 1.00;
    const T_ANTICIP_END = 1.16;
    const T_DOT_LAUNCH = 1.16;
    const T_W_HIT = 1.48;
    const T_DEBOSS_W_DUR = 0.12;
    const T_COMMA0_DUR = 0.34;
    const T_W_SPREAD_END = 1.72;
    const T_PRESSURE_W_END = 1.94;
    const T_W_LAUNCH = 1.60;
    const T_O_ENTER_OCCLUDED = 1.98;
    const T_O_LAND = 2.08;
    const T_PAUSE_END = 2.30;
    const T_CROUCH_END = 2.37;
    const T_BONK = 2.45;
    const T_SLIDE_DOWN_END = 2.63;
    const T_O_DUCK_START = 2.63;
    const T_O_DUCK_END = 2.81;
    const T_O_EXIT_OCCLUDED = 2.84;
    const T_N_LAND = 3.10;
    const T_DEBOSS_N_DUR = 0.08;
    const T_N_SETTLE = 3.20;
    const T_N_PEEK = 3.28;
    const T_DROP_ANTICIP_END = 3.32;
    const T_DROP_START = 3.32;
    const T_DROP_HIT = 3.40;
    const T_VIDEO_PLAY = 3.40;
    const T_OVERSHOOT_END = 3.50;
    const T_LINE3_INK_END = 3.50;
    const T_PULLBACK_START = 3.50;
    const T_SETTLE_X = 3.60;
    const T_HOLD_END = 3.70;
    const T_VIDEO_REVEAL = 3.70;
    const T_DOT_DISSOLVE_END = 4.00;
    const T_GRAIN_FADE_START = 3.70;
    const T_GRAIN_FADE_END = 4.30;
    const T_VIDEO_FULL = 4.30;
    const T_END = 4.35;
    const INK_HEAL_DUR = 0.10;
    const FIBER_TILE_SIZE = 256;
    const STIPPLE_H = 256;
    const HALFTONE_ANGLE = Math.PI / 6;
    const HALFTONE_COS = Math.cos(HALFTONE_ANGLE);
    const HALFTONE_SIN = Math.sin(HALFTONE_ANGLE);
    const HALFTONE_EDGE_BUCKETS = 12;
    const TWO_PI = Math.PI * 2;
    const VIDEO_CROSSFADE_MS = 220;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var isCanvasReady = false;
    var isIntroRunning = false;
    var shouldHoldVideo = heroWillIntro && !!(introCanvasEl && introCtx && heroAuthorEl);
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
    var hasFinalIntroFrame = false;
    var videoReadyAt: number | null = null;
    var rafId = 0;

    var textCanvas = document.createElement('canvas');
    var textCtx = textCanvas.getContext('2d', { alpha: true });
    var outlineCanvas = document.createElement('canvas');
    var outlineCtx = outlineCanvas.getContext('2d', { alpha: true });
    var sweepCanvas = document.createElement('canvas');
    var sweepCtx = sweepCanvas.getContext('2d', { alpha: true });
    var paperTileCanvas: HTMLCanvasElement | null = null;
    var paperPattern: CanvasPattern | null = null;
    var halftoneCoreBuf: number[] = [];
    var halftoneEdgeBufs: number[][] = [];
    for (var hbInit = 0; hbInit < HALFTONE_EDGE_BUCKETS; hbInit++) halftoneEdgeBufs.push([]);
    var rippleCanvas = document.createElement('canvas');
    var rippleCtx = rippleCanvas.getContext('2d');
    var stippleRightCanvas: HTMLCanvasElement | null = null;
    var stippleRightPattern: CanvasPattern | null = null;
    var stippleLeftPattern: CanvasPattern | null = null;
    var stippleToothW = 4;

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

    interface EyebrowMetrics {
      domainFont: string;
      domainFontSize: number;
      domainBaselineY: number;
      rafiText: string;
      fernandaText: string;
      dotText: string;
      siteText: string;
      rafiStartX: number;
      fernandaStartX: number;
      dotStartX: number;
      siteStartX: number;
      sGlyph: GlyphMetrics;
      authorFont: string;
      authorLetterSpacing?: string;
      authorColor: string;
      authorBaselineY: number;
      muhamadText: string;
      muhamadX: number;
      rafiAuthorText: string;
      rafiTargetX: number;
      fernandaAuthorText: string;
      fernandaTargetX: number;
      rafiCenterDeltaX: number;
      fernandaCenterDeltaX: number;
      sepVisible: boolean;
      sepText: string;
      sepFont: string;
      sepLetterSpacing?: string;
      sepColor: string;
      sepX: number;
      sepBaselineY: number;
      roleText: string;
      roleFont: string;
      roleLetterSpacing?: string;
      roleColor: string;
      roleX: number;
      roleBaselineY: number;
    }

    interface IntroGeometry {
      startX: number;
      startY: number;
      startR: number;
      endDotX: number;
      endX: number;
      endY: number;
      endR: number;
      stuckLocalR: number;
      oHoldScale: number;
      maxDist: number;
      titleFontSize: number;
      isNarrow: boolean;
      eyebrow: EyebrowMetrics;
      wGlyph: GlyphMetrics;
      wAfterCore: string;
      comma0Glyph: GlyphMetrics | null;
      comma0StartT: number;
      oGlyph: GlyphMetrics;
      oAfterCore: string;
      comma1Glyph: GlyphMetrics | null;
      comma1StartT: number;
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
      if (ls && ls !== 'normal' && 'letterSpacing' in target) {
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
        return { centerXOffset: 0, centerYOffset: fontSize * 0.72, radius: Math.max(2.2, fontSize * 0.08) };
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
        return { centerXOffset: w * 0.5, centerYOffset: fontSize * 0.72, radius: Math.max(2.2, fontSize * 0.08) };
      }
      var inkW = (maxX - minX + 1) / mScale;
      var inkH = (maxY - minY + 1) / mScale;
      return {
        centerXOffset: ((minX + maxX + 1) * 0.5) / mScale - pad,
        centerYOffset: ((minY + maxY + 1) * 0.5) / mScale - pad,
        radius: Math.max(2.0, (inkW + inkH) * 0.25)
      };
    };

    var measureAlphabeticBaseline = function (font: string, fontSize: number, rect: DOMRect, maskTop: number): number {
      var scratch = document.createElement('canvas');
      var sctx = scratch.getContext('2d');
      if (sctx) {
        sctx.font = font;
        var m = sctx.measureText('Mg');
        if (typeof m.fontBoundingBoxAscent === 'number' && typeof m.fontBoundingBoxDescent === 'number') {
          var halfLeading = (rect.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) * 0.5;
          return (rect.top - maskTop) + halfLeading + m.fontBoundingBoxAscent;
        }
      }
      return (rect.top - maskTop) + fontSize * 0.8;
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

    var measureRangeBox = function (el: HTMLElement, startIdx: number, endIdx: number, maskLeft: number): { left: number; width: number } | null {
      var node = el.firstChild;
      if (!node || node.nodeType !== Node.TEXT_NODE) return null;
      var text = node.textContent || '';
      if (startIdx < 0 || endIdx > text.length || endIdx <= startIdx) return null;
      var range = document.createRange();
      range.setStart(node, startIdx);
      range.setEnd(node, endIdx);
      var rect = range.getBoundingClientRect();
      if (rect.width <= 0) return null;
      return { left: rect.left - maskLeft, width: rect.width };
    };

    var measureGlyphMetrics = function (
      el: HTMLElement | null,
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

      if (el) {
        var domCharLeft = measureCharRangeLeft(el, charIdx, maskLeft);
        if (domCharLeft !== null) charX = domCharLeft;
        var domAfterLeft = charIdx + 1 < fullText.length ? measureCharRangeLeft(el, charIdx + 1, maskLeft) : null;
        if (domAfterLeft !== null) afterX = domAfterLeft;
      }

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
      if (!introCtx || !heroAuthorEl || textCache.length < 3 || lineSpans.length < 3) return null;
      var maskRect = maskEl.getBoundingClientRect();
      var vw = window.innerWidth;
      var isNarrow = vw <= 820;

      var authorRect = heroAuthorEl.getBoundingClientRect();
      var authorStyle = window.getComputedStyle(heroAuthorEl);
      var authorFontSize = parseFloat(authorStyle.fontSize) || 12.5;
      var authorFont = authorStyle.fontWeight + ' ' + authorStyle.fontSize + ' ' + authorStyle.fontFamily;
      var authorLetterSpacing = ('letterSpacing' in authorStyle) ? (authorStyle as unknown as { letterSpacing: string }).letterSpacing : undefined;
      var authorRaw = heroAuthorEl.textContent || 'Muhamad Rafi Fernanda';
      var authorUpper = authorStyle.textTransform === 'uppercase';
      var authorDisplay = authorUpper ? authorRaw.toUpperCase() : authorRaw;
      var authorBaselineY = measureAlphabeticBaseline(authorFont, authorFontSize, authorRect, maskRect.top);

      var rafiIdx = authorRaw.indexOf('Rafi');
      var fernandaIdx = authorRaw.indexOf('Fernanda');
      if (rafiIdx < 0) rafiIdx = 0;
      if (fernandaIdx < 0) fernandaIdx = Math.max(0, authorRaw.length - 8);
      var muhamadText = authorDisplay.slice(0, rafiIdx);
      var rafiAuthorText = authorDisplay.slice(rafiIdx, rafiIdx + 4);
      var fernandaAuthorText = authorDisplay.slice(fernandaIdx);

      var muhamadBox = rafiIdx > 0 ? measureRangeBox(heroAuthorEl, 0, rafiIdx, maskRect.left) : null;
      var rafiBox = measureRangeBox(heroAuthorEl, rafiIdx, rafiIdx + 4, maskRect.left);
      var fernandaBox = measureRangeBox(heroAuthorEl, fernandaIdx, authorRaw.length, maskRect.left);

      introCtx.save();
      introCtx.font = authorFont;
      applyCanvasLetterSpacing(introCtx, authorLetterSpacing);
      var muhamadX = muhamadBox ? muhamadBox.left : (authorRect.left - maskRect.left);
      var rafiTargetX = rafiBox ? rafiBox.left : (muhamadX + introCtx.measureText(muhamadText).width);
      var rafiTargetW = rafiBox ? rafiBox.width : introCtx.measureText(rafiAuthorText).width;
      var fernandaTargetX = fernandaBox ? fernandaBox.left : (muhamadX + introCtx.measureText(authorDisplay.slice(0, fernandaIdx)).width);
      var fernandaTargetW = fernandaBox ? fernandaBox.width : introCtx.measureText(fernandaAuthorText).width;
      introCtx.restore();

      var sepVisible = false;
      var sepText = '|';
      var sepFont = authorFont;
      var sepLetterSpacing = authorLetterSpacing;
      var sepColor = '#3E3C36';
      var sepX = 0;
      var sepBaselineY = authorBaselineY;
      if (heroSepEl) {
        var sepStyle = window.getComputedStyle(heroSepEl);
        var sepRect = heroSepEl.getBoundingClientRect();
        if (sepStyle.display !== 'none' && sepRect.width > 0) {
          sepVisible = true;
          sepText = sepStyle.textTransform === 'uppercase' ? (heroSepEl.textContent || '|').toUpperCase() : (heroSepEl.textContent || '|');
          sepFont = sepStyle.fontWeight + ' ' + sepStyle.fontSize + ' ' + sepStyle.fontFamily;
          sepLetterSpacing = ('letterSpacing' in sepStyle) ? (sepStyle as unknown as { letterSpacing: string }).letterSpacing : undefined;
          sepColor = sepStyle.color || sepColor;
          sepX = sepRect.left - maskRect.left;
          sepBaselineY = measureAlphabeticBaseline(sepFont, parseFloat(sepStyle.fontSize) || authorFontSize, sepRect, maskRect.top);
        }
      }

      var roleText = '';
      var roleFont = authorFont;
      var roleLetterSpacing = authorLetterSpacing;
      var roleColor = '#B2B1AA';
      var roleX = 0;
      var roleBaselineY = authorBaselineY;
      if (heroRoleEl) {
        var roleStyle = window.getComputedStyle(heroRoleEl);
        var roleRect = heroRoleEl.getBoundingClientRect();
        roleText = roleStyle.textTransform === 'uppercase' ? (heroRoleEl.textContent || '').toUpperCase() : (heroRoleEl.textContent || '');
        roleFont = roleStyle.fontWeight + ' ' + roleStyle.fontSize + ' ' + roleStyle.fontFamily;
        roleLetterSpacing = ('letterSpacing' in roleStyle) ? (roleStyle as unknown as { letterSpacing: string }).letterSpacing : undefined;
        roleColor = roleStyle.color || roleColor;
        roleX = roleRect.left - maskRect.left;
        roleBaselineY = measureAlphabeticBaseline(roleFont, parseFloat(roleStyle.fontSize) || authorFontSize, roleRect, maskRect.top);
      }

      // Borrow the author slot at a slightly larger Inter Tight reading size so the domain dot reads clearly.
      var domainFontSize = isNarrow
        ? Math.max(15.5, Math.min(18, vw * 0.044))
        : Math.max(17, Math.min(20, vw * 0.014));
      var domainFamily = window.getComputedStyle(titleEl).fontFamily;
      var domainFont = '600 ' + domainFontSize.toFixed(2) + 'px ' + domainFamily;
      var domainLetterSpacing = '-0.02em';
      var rafiText = 'rafi';
      var fernandaText = 'fernanda';
      var dotText = '.';
      var siteText = 'site';

      introCtx.save();
      introCtx.font = domainFont;
      applyCanvasLetterSpacing(introCtx, domainLetterSpacing);
      var rafiDomainW = introCtx.measureText(rafiText).width;
      var fernandaDomainW = introCtx.measureText(fernandaText).width;
      var dotDomainW = introCtx.measureText(dotText).width;
      var siteDomainW = introCtx.measureText(siteText).width;
      var domainMetrics = introCtx.measureText('Mg');
      introCtx.restore();

      var dotGap = Math.max(1.0, domainFontSize * 0.06);
      var fullDomainW = rafiDomainW + fernandaDomainW + dotGap + dotDomainW + dotGap + siteDomainW;
      var authorCenterX = (authorRect.left - maskRect.left) + authorRect.width * 0.5;
      var domainLeftX = isNarrow ? (authorCenterX - fullDomainW * 0.5) : (authorRect.left - maskRect.left);
      var rafiStartX = domainLeftX;
      var fernandaStartX = rafiStartX + rafiDomainW;
      var dotStartX = fernandaStartX + fernandaDomainW + dotGap;
      var siteStartX = dotStartX + dotDomainW + dotGap;

      var authorCenterY = (authorRect.top - maskRect.top) + authorRect.height * 0.5;
      var dAscent = typeof domainMetrics.fontBoundingBoxAscent === 'number' ? domainMetrics.fontBoundingBoxAscent : domainFontSize * 0.78;
      var dDescent = typeof domainMetrics.fontBoundingBoxDescent === 'number' ? domainMetrics.fontBoundingBoxDescent : domainFontSize * 0.22;
      var domainBaselineY = authorCenterY + (dAscent - dDescent) * 0.5;

      var domainDotInk = measureDotGlyph(domainFont, domainFontSize);
      var dotTopY = domainBaselineY - dAscent;
      var startX = dotStartX + domainDotInk.centerXOffset;
      var startY = dotTopY + domainDotInk.centerYOffset;
      var startR = Math.max(2.3, domainDotInk.radius * 0.94);

      var sGlyph = measureGlyphMetrics(
        null,
        siteText,
        0,
        domainFont,
        domainFontSize,
        domainLetterSpacing,
        siteStartX,
        domainBaselineY,
        'alphabetic',
        maskRect.left,
        false
      );

      var rafiCenterDeltaX = (rafiTargetX + rafiTargetW * 0.5) - (rafiStartX + rafiDomainW * 0.5);
      var fernandaCenterDeltaX = (fernandaTargetX + fernandaTargetW * 0.5) - (fernandaStartX + fernandaDomainW * 0.5);
      // Ensure a clean visible gap always opens between "rafi" and "fernanda" during the split.
      if (fernandaCenterDeltaX - rafiCenterDeltaX < domainFontSize * 0.58) {
        var extra = (domainFontSize * 0.58 - (fernandaCenterDeltaX - rafiCenterDeltaX)) * 0.5;
        rafiCenterDeltaX -= extra;
        fernandaCenterDeltaX += extra;
      }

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
      var comma0Idx = line0.text.lastIndexOf(',');
      var comma0Glyph = comma0Idx > wIdx
        ? measureGlyphMetrics(
            lineSpans[0],
            line0.text,
            comma0Idx,
            line0.font,
            titleFontSize,
            line0.letterSpacing,
            getLineLeft(line0),
            line0.y,
            'top',
            maskRect.left,
            false
          )
        : null;
      var wAfterCore = comma0Glyph ? line0.text.slice(wIdx + 1, comma0Idx) : wGlyph.afterText;
      var wCXInit = (wGlyph.inkLeft + wGlyph.inkRight) * 0.5;
      var comma0Frac = comma0Glyph ? clamp01((comma0Glyph.inkLeft - wCXInit) / Math.max(1, maskW + 24 - wCXInit)) : 0;
      var comma0StartT = comma0Glyph
        ? Math.max(T_W_HIT + 0.05, Math.min(T_O_LAND - 0.36, T_W_HIT + 0.42 * (1 - Math.cbrt(1 - comma0Frac))))
        : T_W_HIT;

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
      var comma1Idx = line1.text.lastIndexOf(',');
      var comma1Glyph = comma1Idx > oIdx
        ? measureGlyphMetrics(
            lineSpans[1],
            line1.text,
            comma1Idx,
            line1.font,
            titleFontSize,
            line1.letterSpacing,
            getLineLeft(line1),
            line1.y,
            'top',
            maskRect.left,
            false
          )
        : null;
      var oAfterCore = comma1Glyph ? line1.text.slice(oIdx + 1, comma1Idx) : oGlyph.afterText;
      var comma1Frac = comma1Glyph ? clamp01((comma1Glyph.inkLeft - oGlyph.afterX) / Math.max(1, maskW + 24 - oGlyph.afterX)) : 0;
      var comma1StartT = comma1Glyph
        ? Math.max(T_O_EXIT_OCCLUDED + 0.02, Math.min(T_N_SETTLE - 0.18, T_O_EXIT_OCCLUDED + 0.30 * (1 - Math.cbrt(1 - comma1Frac))))
        : T_O_EXIT_OCCLUDED;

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
      var endDotX = domDotLeft !== null ? domDotLeft : (line2Left + baseW);
      var endX = endDotX + endDotInk.centerXOffset;
      var endY = line2.y + endDotInk.centerYOffset;
      var endR = endDotInk.radius;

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
        endDotX: endDotX,
        endX: endX,
        endY: endY,
        endR: endR,
        stuckLocalR: stuckLocalR,
        oHoldScale: oHoldScale,
        maxDist: maxDist,
        titleFontSize: titleFontSize,
        isNarrow: isNarrow,
        eyebrow: {
          domainFont: domainFont,
          domainFontSize: domainFontSize,
          domainBaselineY: domainBaselineY,
          rafiText: rafiText,
          fernandaText: fernandaText,
          dotText: dotText,
          siteText: siteText,
          rafiStartX: rafiStartX,
          fernandaStartX: fernandaStartX,
          dotStartX: dotStartX,
          siteStartX: siteStartX,
          sGlyph: sGlyph,
          authorFont: authorFont,
          authorLetterSpacing: authorLetterSpacing,
          authorColor: authorStyle.color || '#F5F5F2',
          authorBaselineY: authorBaselineY,
          muhamadText: muhamadText,
          muhamadX: muhamadX,
          rafiAuthorText: rafiAuthorText,
          rafiTargetX: rafiTargetX,
          fernandaAuthorText: fernandaAuthorText,
          fernandaTargetX: fernandaTargetX,
          rafiCenterDeltaX: rafiCenterDeltaX,
          fernandaCenterDeltaX: fernandaCenterDeltaX,
          sepVisible: sepVisible,
          sepText: sepText,
          sepFont: sepFont,
          sepLetterSpacing: sepLetterSpacing,
          sepColor: sepColor,
          sepX: sepX,
          sepBaselineY: sepBaselineY,
          roleText: roleText,
          roleFont: roleFont,
          roleLetterSpacing: roleLetterSpacing,
          roleColor: roleColor,
          roleX: roleX,
          roleBaselineY: roleBaselineY
        },
        wGlyph: wGlyph,
        wAfterCore: wAfterCore,
        comma0Glyph: comma0Glyph,
        comma0StartT: comma0StartT,
        oGlyph: oGlyph,
        oAfterCore: oAfterCore,
        comma1Glyph: comma1Glyph,
        comma1StartT: comma1StartT,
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
        outlineCanvas.width = Math.round(rect.width * dpr);
        outlineCanvas.height = Math.round(rect.height * dpr);
        sweepCanvas.width = Math.round(vw);
        sweepCanvas.height = Math.round(vh);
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

    var strokeGlyphText = function (target: CanvasRenderingContext2D, text: string, x: number, y: number, font: string, fontSize: number, baseline: CanvasTextBaseline, stroke: string, letterSpacing?: string) {
      if (!text) return;
      target.save();
      target.font = font;
      target.textBaseline = baseline;
      target.textAlign = 'left';
      target.lineJoin = 'round';
      target.miterLimit = 2;
      // Double stroke width because destination-out trims the inner half to remove variable-font seams.
      target.lineWidth = Math.max(1.0, Math.min(1.5, fontSize * 0.0115)) * 2;
      target.strokeStyle = stroke;
      applyCanvasLetterSpacing(target, letterSpacing);
      target.strokeText(text, x, y);
      target.restore();
    };

    var DOT_COLOR = 'rgb(255,74,28)';

    var drawDot = function (target: CanvasRenderingContext2D, dot: DotState) {
      if (dot.alpha <= 0.002 || dot.r <= 0.2) return;
      target.save();
      target.translate(dot.x, dot.y);
      if (Math.abs(dot.rot) > 0.001) target.rotate(dot.rot);
      target.scale(dot.sx, dot.sy);
      target.beginPath();
      target.arc(0, 0, dot.r, 0, Math.PI * 2);
      target.fillStyle = DOT_COLOR.replace(/^rgb\(/, 'rgba(').replace(/\)$/, ',' + dot.alpha.toFixed(3) + ')');
      target.fill();
      target.restore();
    };

    var drawPencilTicks = function (target: CanvasRenderingContext2D, w: GlyphMetrics, fontSize: number, t: number) {
      var isPose1 = t >= T_W_HIT && t < T_W_HIT + 0.05;
      var isPose2 = t >= T_W_HIT + 0.05 && t < T_W_HIT + 0.102;
      if (!isPose1 && !isPose2) return;

      var strokeW = Math.max(1.25, Math.min(2.4, fontSize * 0.020));
      var baseAngle = isPose1 ? -2.44 : -2.56;
      var secondAngle = isPose1 ? -1.96 : -1.82;
      var len1 = fontSize * (isPose1 ? 0.13 : 0.105);
      var len2 = fontSize * (isPose1 ? 0.175 : 0.15);
      var startGap = fontSize * (isPose1 ? 0.07 : 0.115);
      var anchorX = w.inkLeft;
      var anchorY = w.inkTop + w.inkH * 0.10;
      var alpha = isPose1 ? 0.85 : 0.58;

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

      if (t >= 1.94 && t < T_O_EXIT_OCCLUDED) {
        scale = lerp(1, g.oHoldScale, easeOutCubic(clamp01((t - 1.94) / 0.14)));
      } else if (t >= T_O_EXIT_OCCLUDED && t < 3.12) {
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
      } else if (t >= T_O_DUCK_END && t < 3.12) {
        var lu = clamp01((t - T_O_DUCK_END) / 0.28);
        pivotY = g.oGlyph.inkBottom;
        if (lu < 0.26) {
          var su = easeOutCubic(lu / 0.26);
          sy = lerp(0.78, 1.15, su);
          sx = lerp(1.09, 0.92, su);
          ty = lerp(g.oGlyph.inkH * 0.05, -g.oGlyph.inkH * 0.035, su);
        } else {
          var wu = (lu - 0.26) / 0.74;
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
      if (t >= T_W_HIT && t < T_W_HIT + 0.30) {
        var dt = t - T_W_HIT;
        if (dt < 0.055) {
          dip = easeOutQuad(dt / 0.055);
        } else if (dt < 0.125) {
          dip = lerp(1, -0.40, easeInOutSine((dt - 0.055) / 0.070));
        } else {
          var wt = (dt - 0.125) / 0.175;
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
        rot = 0.105 * au;
        tx = au * 0.035;
      } else if (t >= T_DOT_LAUNCH && t < T_DOT_LAUNCH + 0.22) {
        var pu = clamp01((t - T_DOT_LAUNCH) / 0.22);
        if (pu < 0.20) {
          var k = easeOutQuad(pu / 0.20);
          rot = lerp(0.105, 0.16, k);
          tx = lerp(0.035, 0.05, k);
        } else {
          var sw = (pu - 0.20) / 0.80;
          var damp = Math.cos(sw * Math.PI * 2.4) * Math.exp(-sw * 4.2);
          rot = 0.16 * damp;
          tx = 0.05 * damp;
        }
      }
      return { rot: rot, tx: tx };
    };

    var createSeededRng = function (seed: number): () => number {
      var s = seed >>> 0;
      return function () {
        s = (s + 0x6D2B79F5) >>> 0;
        var t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    };

    var drawWrappedFiber = function (
      targetCtx: CanvasRenderingContext2D,
      rgb: string,
      x0: number,
      y0: number,
      angle: number,
      len: number,
      bend: number,
      width: number,
      alpha: number
    ) {
      var x1 = x0 + Math.cos(angle) * len;
      var y1 = y0 + Math.sin(angle) * len;
      var nx = -Math.sin(angle);
      var ny = Math.cos(angle);
      var cx = (x0 + x1) * 0.5 + nx * bend;
      var cy = (y0 + y1) * 0.5 + ny * bend;
      targetCtx.strokeStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
      targetCtx.lineWidth = width;
      for (var ox = -FIBER_TILE_SIZE; ox <= FIBER_TILE_SIZE; ox += FIBER_TILE_SIZE) {
        for (var oy = -FIBER_TILE_SIZE; oy <= FIBER_TILE_SIZE; oy += FIBER_TILE_SIZE) {
          var minX = Math.min(x0, x1, cx) + ox;
          var maxX = Math.max(x0, x1, cx) + ox;
          var minY = Math.min(y0, y1, cy) + oy;
          var maxY = Math.max(y0, y1, cy) + oy;
          if (maxX < -2 || minX > FIBER_TILE_SIZE + 2 || maxY < -2 || minY > FIBER_TILE_SIZE + 2) continue;
          targetCtx.beginPath();
          targetCtx.moveTo(x0 + ox, y0 + oy);
          targetCtx.quadraticCurveTo(cx + ox, cy + oy, x1 + ox, y1 + oy);
          targetCtx.stroke();
        }
      }
    };

    var ensureIntroTextures = function (isNarrow: boolean) {
      if (!paperTileCanvas) {
        var pCanvas = document.createElement('canvas');
        pCanvas.width = FIBER_TILE_SIZE;
        pCanvas.height = FIBER_TILE_SIZE;
        var pCtx = pCanvas.getContext('2d');
        if (pCtx) {
          var paperCtx = pCtx;
          var rng = createSeededRng(172903);
          paperCtx.lineCap = 'round';
          // Draw tiled fibers across wrap offsets so seams never show on large screens.
          for (var i = 0; i < 240; i++) {
            var angle = rng() * Math.PI * 2;
            if (rng() < 0.45) angle = (rng() - 0.5) * 0.55;
            var len = 7 + rng() * 19;
            drawWrappedFiber(paperCtx, '245,245,242', rng() * FIBER_TILE_SIZE, rng() * FIBER_TILE_SIZE, angle, len, (rng() - 0.5) * len * 0.35, 0.55 + rng() * 0.45, 0.28 + rng() * 0.52);
          }
          for (var j = 0; j < 26; j++) {
            var la = (rng() - 0.5) * 1.1;
            var ll = 26 + rng() * 34;
            drawWrappedFiber(paperCtx, '245,245,242', rng() * FIBER_TILE_SIZE, rng() * FIBER_TILE_SIZE, la, ll, (rng() - 0.5) * 10, 0.7 + rng() * 0.45, 0.34 + rng() * 0.36);
          }
          for (var k = 0; k < 110; k++) {
            paperCtx.fillStyle = 'rgba(245,245,242,' + (0.22 + rng() * 0.45).toFixed(3) + ')';
            var sz = 0.65 + rng() * 0.9;
            paperCtx.fillRect(rng() * FIBER_TILE_SIZE, rng() * FIBER_TILE_SIZE, sz, sz);
          }
        }
        paperTileCanvas = pCanvas;
        if (introCtx) paperPattern = introCtx.createPattern(pCanvas, 'repeat');
      }

      stippleToothW = isNarrow ? 3 : 4;
      if (!stippleRightCanvas) {
        var rCanvas = document.createElement('canvas');
        var lCanvas = document.createElement('canvas');
        rCanvas.width = stippleToothW;
        rCanvas.height = STIPPLE_H;
        lCanvas.width = stippleToothW;
        lCanvas.height = STIPPLE_H;
        var rCtx = rCanvas.getContext('2d');
        var lCtx = lCanvas.getContext('2d');
        if (rCtx && lCtx) {
          var srng = createSeededRng(428191);
          for (var sy = 0; sy < STIPPLE_H; sy++) {
            var rowJitter = (srng() - 0.5) * 0.26;
            for (var sx = 0; sx < stippleToothW; sx++) {
              var u = (sx + 0.5) / stippleToothW;
              var prob = Math.pow(1 - u, 1.35) + rowJitter;
              if (srng() < prob) {
                var speckAlpha = clamp01(0.65 + (1 - u) * 0.35);
                rCtx.fillStyle = 'rgba(0,0,0,' + speckAlpha.toFixed(3) + ')';
                rCtx.fillRect(sx, sy, 1, 1);
                lCtx.fillStyle = 'rgba(0,0,0,' + speckAlpha.toFixed(3) + ')';
                lCtx.fillRect(stippleToothW - 1 - sx, sy, 1, 1);
              }
            }
          }
        }
        stippleRightCanvas = rCanvas;
        if (textCtx) {
          stippleRightPattern = textCtx.createPattern(rCanvas, 'repeat-y');
          stippleLeftPattern = textCtx.createPattern(lCanvas, 'repeat-y');
        }
      }
    };

    var getStampDomainScale = function (g: IntroGeometry, t: number): number {
      var peak = g.isNarrow ? 1.10 : 1.18;
      if (t <= 0) return 0.82;
      if (t < T_STAMP_PEAK) return lerp(0.82, peak, easeOutCubic(t / T_STAMP_PEAK));
      if (t < T_STAMP_DIP) return lerp(peak, 0.97, easeInOutCubic((t - T_STAMP_PEAK) / (T_STAMP_DIP - T_STAMP_PEAK)));
      if (t < T_STAMP_SETTLE) return lerp(0.97, 1.00, easeOutCubic((t - T_STAMP_DIP) / (T_STAMP_SETTLE - T_STAMP_DIP)));
      return 1.00;
    };

    var getOutlineEnter = function (t: number): number {
      if (t <= T_STAMP_PEAK) return 0;
      return easeOutCubic(clamp01((t - T_STAMP_PEAK) / (T_OUTLINE_END - T_STAMP_PEAK)));
    };

    var getDotScaleOffset = function (g: IntroGeometry, t: number) {
      var eb = g.eyebrow;
      var anchorX = eb.rafiStartX;
      var anchorY = eb.domainBaselineY - eb.domainFontSize * 0.36;
      var peak = g.isNarrow ? 1.10 : 1.18;
      var s = getStampDomainScale(g, t);
      var scaledX = anchorX + (g.startX - anchorX) * s;
      var peakX = anchorX + (g.startX - anchorX) * peak;
      var liftUnit = eb.domainFontSize;
      var peakLift = liftUnit * (g.isNarrow ? 0.32 : 0.42);
      var midLift = liftUnit * (g.isNarrow ? 0.16 : 0.24);
      var alpha = easeOutCubic(clamp01(t / 0.10));

      if (t < T_STAMP_PEAK) {
        var u0 = easeOutCubic(clamp01(t / T_STAMP_PEAK));
        return {
          x: scaledX,
          y: anchorY + (g.startY - anchorY) * s - midLift * u0,
          r: g.startR * s,
          sx: lerp(0.96, 1.04, u0),
          sy: lerp(1.04, 0.96, u0),
          alpha: alpha
        };
      }
      if (t < T_DOT_APEX) {
        var u1 = easeOutCubic(clamp01((t - T_STAMP_PEAK) / (T_DOT_APEX - T_STAMP_PEAK)));
        return {
          x: lerp(peakX, lerp(peakX, g.startX, 0.52), u1),
          y: anchorY + (g.startY - anchorY) * peak - lerp(midLift, peakLift, u1),
          r: g.startR * lerp(peak, peak * 1.06, u1),
          sx: lerp(1.04, 0.94, u1),
          sy: lerp(0.96, 1.07, u1),
          alpha: 1
        };
      }
      if (t < T_DOT_LAND) {
        var u2 = easeInQuad(clamp01((t - T_DOT_APEX) / (T_DOT_LAND - T_DOT_APEX)));
        var startDropX = lerp(peakX, g.startX, 0.52);
        var startDropY = anchorY + (g.startY - anchorY) * peak - peakLift;
        return {
          x: lerp(startDropX, g.startX, u2),
          y: lerp(startDropY, g.startY + 0.5, u2),
          r: g.startR * lerp(peak * 1.06, 1.0, u2),
          sx: lerp(0.94, 0.90, u2),
          sy: lerp(1.07, 1.12, u2),
          alpha: 1
        };
      }
      var u3 = clamp01((t - T_DOT_LAND) / (T_DOT_SETTLE - T_DOT_LAND));
      var hop = Math.sin(u3 * Math.PI) * liftUnit * (g.isNarrow ? 0.11 : 0.15) * (1 - u3 * 0.4);
      var squash = Math.cos(u3 * Math.PI * 1.5) * Math.exp(-u3 * 4.2);
      return {
        x: g.startX,
        y: g.startY - hop,
        r: g.startR,
        sx: 1 + 0.22 * squash,
        sy: 1 - 0.19 * squash,
        alpha: 1
      };
    };

    var drawPaperAmbience = function (context: CanvasRenderingContext2D, g: IntroGeometry, t: number) {
      var paperFade = 1 - easeInOutCubic(clamp01((t - T_GRAIN_FADE_START) / (T_GRAIN_FADE_END - T_GRAIN_FADE_START)));
      if (paperFade <= 0.004 || !paperPattern) return;

      var vw = window.innerWidth;
      var vh = window.innerHeight;
      context.save();
      context.globalAlpha = 0.036 * paperFade;
      context.fillStyle = paperPattern;
      context.fillRect(0, 0, vw, vh);
      context.restore();

      if (!sweepCtx || !paperPattern) return;
      var sCtx = sweepCtx;
      var pattern = paperPattern;

      var drawFiberEllipse = function (
        cx: number,
        cy: number,
        rx: number,
        ry: number,
        angle: number,
        alpha: number
      ) {
        if (alpha <= 0.003 || rx <= 2 || ry <= 2) return;
        sCtx.save();
        sCtx.setTransform(1, 0, 0, 1, 0, 0);
        sCtx.clearRect(0, 0, sweepCanvas.width, sweepCanvas.height);
        sCtx.fillStyle = pattern;
        sCtx.fillRect(0, 0, sweepCanvas.width, sweepCanvas.height);
        sCtx.globalCompositeOperation = 'destination-in';
        sCtx.translate(cx, cy);
        sCtx.rotate(angle);
        sCtx.scale(rx, ry);
        var maskGrad = sCtx.createRadialGradient(0, 0, 0, 0, 0, 1);
        maskGrad.addColorStop(0, 'rgba(0,0,0,1)');
        maskGrad.addColorStop(0.45, 'rgba(0,0,0,0.58)');
        maskGrad.addColorStop(1, 'rgba(0,0,0,0)');
        sCtx.fillStyle = maskGrad;
        sCtx.beginPath();
        sCtx.arc(0, 0, 1, 0, Math.PI * 2);
        sCtx.fill();
        sCtx.restore();

        context.save();
        context.globalAlpha = alpha * paperFade;
        context.drawImage(sweepCanvas, 0, 0, vw, vh);
        context.restore();
      };

      // Mobile uses one shorter fiber sweep above the headline, clear of copy and CTAs.
      if (g.isNarrow) {
        if (t >= T_PRESSURE_STAMP_START && t <= T_PRESSURE_STAMP_END) {
          var mEnv = t < T_PRESSURE_STAMP_PEAK
            ? easeOutCubic((t - T_PRESSURE_STAMP_START) / (T_PRESSURE_STAMP_PEAK - T_PRESSURE_STAMP_START))
            : 1 - easeInOutCubic((t - T_PRESSURE_STAMP_PEAK) / (T_PRESSURE_STAMP_END - T_PRESSURE_STAMP_PEAK));
          var mX = lerp(vw * 0.24, vw * 0.72, easeInOutSine(clamp01((t - T_PRESSURE_STAMP_START) / (T_PRESSURE_STAMP_END - T_PRESSURE_STAMP_START))));
          var mY = Math.max(88, maskOriginY - 22);
          drawFiberEllipse(mX, mY, vw * 0.30, 56, -0.09, 0.145 * mEnv);
        }
        return;
      }

      // Moment 1: stamp settle beneath the author/domain slot (0.30s).
      if (t >= T_PRESSURE_STAMP_START && t <= T_PRESSURE_STAMP_END) {
        var sEnv = t < T_PRESSURE_STAMP_PEAK
          ? easeOutCubic((t - T_PRESSURE_STAMP_START) / (T_PRESSURE_STAMP_PEAK - T_PRESSURE_STAMP_START))
          : 1 - easeInOutCubic((t - T_PRESSURE_STAMP_PEAK) / (T_PRESSURE_STAMP_END - T_PRESSURE_STAMP_PEAK));
        var stampCx = maskOriginX + g.eyebrow.rafiStartX + g.eyebrow.domainFontSize * 4.4;
        var stampCy = maskOriginY + g.eyebrow.domainBaselineY + g.eyebrow.domainFontSize * 0.45;
        var stampSpread = easeOutCubic(clamp01((t - T_PRESSURE_STAMP_START) / 0.26));
        drawFiberEllipse(stampCx, stampCy, lerp(110, 290, stampSpread), lerp(48, 108, stampSpread), -0.06, 0.165 * sEnv);
        return;
      }

      // Moment 2: angled sheen spreading outward into empty space left and right of line 1 (1.48s).
      if (t >= T_W_HIT && t <= T_PRESSURE_W_END) {
        var wSpreadU = easeOutCubic(clamp01((t - T_W_HIT) / (T_W_SPREAD_END - T_W_HIT)));
        var wEnv = t < T_W_SPREAD_END
          ? easeOutQuad((t - T_W_HIT) / (T_W_SPREAD_END - T_W_HIT))
          : 1 - easeInOutCubic((t - T_W_SPREAD_END) / (T_PRESSURE_W_END - T_W_SPREAD_END));
        var line0 = textCache[0];
        var wCy = maskOriginY + line0.y + line0.height * 0.46;
        var wLeftCx = lerp(maskOriginX + g.wGlyph.inkLeft, Math.max(40, maskOriginX * 0.72), wSpreadU);
        var wRightCx = lerp(maskOriginX + g.wGlyph.inkRight, Math.min(vw - 80, maskOriginX + maskW + (vw - (maskOriginX + maskW)) * 0.32), wSpreadU);
        var wRx = lerp(140, Math.min(340, vw * 0.25), wSpreadU);
        var wRy = lerp(66, 128, wSpreadU);
        var wTilt = -0.18;
        drawFiberEllipse(wLeftCx, wCy - 10 * wSpreadU, wRx, wRy, wTilt, 0.16 * wEnv);
        drawFiberEllipse(wRightCx, wCy + 14 * wSpreadU, wRx * 1.15, wRy * 1.05, wTilt, 0.185 * wEnv);
        return;
      }

      // Moment 3: completely still during 'o' pause (2.08-2.84s). Half-strength near 'n' (3.10s), punch pulse on '.' slam (3.40-3.62s).
      if (t >= T_N_LAND && t < T_DROP_HIT) {
        var nPeak = 3.16;
        var nEnv = t < nPeak
          ? easeOutQuad((t - T_N_LAND) / (nPeak - T_N_LAND))
          : 1 - easeInOutCubic((t - nPeak) / (T_DROP_HIT - nPeak));
        var nSpread = easeOutCubic(clamp01((t - T_N_LAND) / 0.22));
        var nCx = maskOriginX + g.nGlyph.inkRight + lerp(16, 86, nSpread);
        var nCy = maskOriginY + g.nGlyph.inkBottom + lerp(6, 16, nSpread);
        drawFiberEllipse(nCx, nCy, lerp(96, 200, nSpread), lerp(44, 82, nSpread), -0.14, 0.092 * nEnv);
      }
    };

    var drawImpactHalftone = function (context: CanvasRenderingContext2D, g: IntroGeometry, t: number) {
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var spacing = g.isNarrow ? 4 : 5;
      var maxDotR = g.isNarrow ? 1.0 : 1.5;
      var minDotR = 0.5;
      var holeL = g.oGlyph.holeLeft - 1;
      var holeT = g.oGlyph.holeTop - 1;
      var holeR = g.oGlyph.holeRight + 1;
      var holeB = g.oGlyph.holeBottom + 1;
      var contacts = [
        { hit: T_DOT_LAND, dur: 0.30, r: g.isNarrow ? 62 : 140 },
        { hit: T_DOT_LAUNCH, dur: 0.30, r: g.isNarrow ? 62 : 140 },
        { hit: T_W_HIT, dur: 0.36, r: g.isNarrow ? 84 : 200 },
        { hit: T_O_LAND, dur: 0.22, r: g.isNarrow ? 48 : 110 },
        { hit: T_BONK, dur: 0.22, r: g.isNarrow ? 48 : 110 },
        { hit: T_N_LAND, dur: 0.30, r: g.isNarrow ? 62 : 140 },
        { hit: T_DROP_HIT, dur: 0.36, r: g.isNarrow ? 84 : 200 }
      ];
      contacts.forEach(function (spec, index) {
        var age = t - spec.hit;
        if (age < 0 || age >= spec.dur) return;
        var dot = computeDotState(g, spec.hit);
        var x = dot.x;
        var y = dot.y + dot.r;
        if (index === 3) { x = g.oGlyph.holeCX; y = g.oGlyph.inkBottom + 2; }
        if (index === 4) { x = g.oGlyph.inkRight + 2; y = g.oGlyph.inkTop; }
        var cx = maskOriginX + x;
        var cy = maskOriginY + y;

        // Punch in at 35ms, hold peak while the reveal reaches full radius at 90ms, then shrink and fade.
        var spread = Math.max(0.08, easeOutCubic(clamp01(age / 0.09)));
        var holdEnd = Math.min(0.095, spec.dur * 0.45);
        var envAlpha = 1;
        var dotScale = 1;
        if (age < 0.035) {
          envAlpha = easeOutCubic(age / 0.035);
        } else if (age > holdEnd) {
          var tailU = clamp01((age - holdEnd) / (spec.dur - holdEnd));
          envAlpha = Math.pow(1 - tailU, 1.6);
          dotScale = Math.pow(1 - tailU, 0.8);
        }
        if (envAlpha <= 0.004 || dotScale <= 0.05) return;

        var activeR = spec.r * spread;
        var activeR2 = activeR * activeR;
        var boundR = activeR + maxDotR + 0.5;
        // Anchor the 30deg dot lattice to poster coordinates so dots stay locked as the reveal expands.
        var uc = x * HALFTONE_COS + y * HALFTONE_SIN;
        var vc = -x * HALFTONE_SIN + y * HALFTONE_COS;
        var colMin = Math.floor((uc - boundR) / spacing);
        var colMax = Math.ceil((uc + boundR) / spacing);
        var rowMin = Math.floor((vc - boundR) / spacing);
        var rowMax = Math.ceil((vc + boundR) / spacing);

        halftoneCoreBuf.length = 0;
        for (var hbReset = 0; hbReset < HALFTONE_EDGE_BUCKETS; hbReset++) {
          halftoneEdgeBufs[hbReset].length = 0;
        }

        for (var row = rowMin; row <= rowMax; row++) {
          var v = row * spacing;
          var dv = v - vc;
          var dv2 = dv * dv;
          if (dv2 >= activeR2) continue;
          var vSin = v * HALFTONE_SIN;
          var vCos = v * HALFTONE_COS;
          for (var col = colMin; col <= colMax; col++) {
            var u = col * spacing;
            var du = u - uc;
            var dist2 = du * du + dv2;
            if (dist2 >= activeR2) continue;
            var px = maskOriginX + u * HALFTONE_COS - vSin;
            var py = maskOriginY + u * HALFTONE_SIN + vCos;
            if (px < -maxDotR || px > vw + maxDotR || py < -maxDotR || py > vh + maxDotR) continue;

            var rNorm = Math.sqrt(dist2) / activeR;
            var dotR: number;
            var edgeAlpha: number;
            if (rNorm <= 0.18) {
              dotR = maxDotR * dotScale;
              edgeAlpha = 1;
            } else if (rNorm <= 0.75) {
              dotR = lerp(maxDotR, minDotR, (rNorm - 0.18) / 0.57) * dotScale;
              edgeAlpha = 1;
            } else {
              var rimV = (rNorm - 0.75) / 0.25;
              edgeAlpha = 1 - easeInQuad(rimV);
              var rimScale = rNorm <= 0.85 ? 1 : 1 - (rNorm - 0.85) / 0.15;
              dotR = minDotR * rimScale * dotScale;
            }
            if (dotR < 0.12) continue;

            if (edgeAlpha >= 0.999) {
              halftoneCoreBuf.push(px, py, dotR);
            } else {
              var bucket = Math.floor(edgeAlpha * HALFTONE_EDGE_BUCKETS);
              if (bucket >= HALFTONE_EDGE_BUCKETS) bucket = HALFTONE_EDGE_BUCKETS - 1;
              if (bucket < 0) bucket = 0;
              halftoneEdgeBufs[bucket].push(px, py, dotR);
            }
          }
        }

        if (!halftoneCoreBuf.length) {
          var hasEdge = false;
          for (var chk = 0; chk < HALFTONE_EDGE_BUCKETS; chk++) {
            if (halftoneEdgeBufs[chk].length) { hasEdge = true; break; }
          }
          if (!hasEdge) return;
        }

        context.save();
        var nearX = Math.max(maskOriginX + holeL, Math.min(cx, maskOriginX + holeR));
        var nearY = Math.max(maskOriginY + holeT, Math.min(cy, maskOriginY + holeB));
        if (Math.hypot(cx - nearX, cy - nearY) <= activeR + maxDotR + 1.5) {
          context.beginPath();
          context.rect(0, 0, vw, vh);
          context.rect(maskOriginX + holeL, maskOriginY + holeT, holeR - holeL, holeB - holeT);
          context.clip('evenodd');
        }
        context.fillStyle = '#FFFFFF';
        if (halftoneCoreBuf.length) {
          context.globalAlpha = envAlpha;
          context.beginPath();
          for (var ci = 0; ci < halftoneCoreBuf.length; ci += 3) {
            var dxC = halftoneCoreBuf[ci];
            var dyC = halftoneCoreBuf[ci + 1];
            var drC = halftoneCoreBuf[ci + 2];
            context.moveTo(dxC + drC, dyC);
            context.arc(dxC, dyC, drC, 0, TWO_PI);
          }
          context.fill();
        }
        for (var bi = 0; bi < HALFTONE_EDGE_BUCKETS; bi++) {
          var edgeBuf = halftoneEdgeBufs[bi];
          if (!edgeBuf.length) continue;
          var bucketAlpha = envAlpha * ((bi + 0.5) / HALFTONE_EDGE_BUCKETS);
          if (bucketAlpha <= 0.01) continue;
          context.globalAlpha = bucketAlpha;
          context.beginPath();
          for (var ei = 0; ei < edgeBuf.length; ei += 3) {
            var dxE = edgeBuf[ei];
            var dyE = edgeBuf[ei + 1];
            var drE = edgeBuf[ei + 2];
            context.moveTo(dxE + drE, dyE);
            context.arc(dxE, dyE, drE, 0, TWO_PI);
          }
          context.fill();
        }
        context.restore();
      });
    };

    var drawDebossImpressions = function (context: CanvasRenderingContext2D, g: IntroGeometry, t: number) {
      if (!textCtx || maskW <= 0 || maskH <= 0) return;
      var tCtx = textCtx;

      // Desktop-only blind deboss left under rafifernanda.site; fades as domain swaps to author name.
      if (!g.isNarrow && t >= T_DEBOSS_STAMP_START && t <= T_DEBOSS_STAMP_FADE_END) {
        var dEnv = 0;
        if (t < T_DEBOSS_STAMP_PEAK) {
          dEnv = easeOutCubic((t - T_DEBOSS_STAMP_START) / (T_DEBOSS_STAMP_PEAK - T_DEBOSS_STAMP_START));
        } else if (t < T_DOT_LAUNCH) {
          dEnv = 1;
        } else {
          dEnv = 1 - easeInCubic((t - T_DOT_LAUNCH) / (T_DEBOSS_STAMP_FADE_END - T_DOT_LAUNCH));
        }
        if (dEnv > 0.01) {
          var eb = g.eyebrow;
          var stripH = Math.min(Math.floor(textCanvas.height / dpr), Math.ceil(eb.domainFontSize * 2.4));
          if (stripH > 4) {
            var yOff = Math.ceil(eb.domainFontSize * 1.4 - eb.domainBaselineY);
            var dxD = lerp(1.1, 0.85, clamp01((t - T_DEBOSS_STAMP_START) / 0.12));
            var dyD = lerp(2.0, 1.55, clamp01((t - T_DEBOSS_STAMP_START) / 0.12));
            var drawDomainRun = function (tc: CanvasRenderingContext2D, ox: number, oy: number, fill: string) {
              drawGlyphText(tc, eb.rafiText, eb.rafiStartX + ox, eb.domainBaselineY + oy, eb.domainFont, 'alphabetic', fill, '-0.02em');
              drawGlyphText(tc, eb.fernandaText, eb.fernandaStartX + ox, eb.domainBaselineY + oy, eb.domainFont, 'alphabetic', fill, '-0.02em');
              drawGlyphText(tc, eb.siteText, eb.siteStartX + ox, eb.domainBaselineY + oy, eb.domainFont, 'alphabetic', fill, '-0.02em');
            };
            tCtx.save();
            tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            tCtx.clearRect(0, 0, maskW, maskH);
            drawDomainRun(tCtx, dxD, yOff + dyD, '#F5F5F2');
            tCtx.globalCompositeOperation = 'destination-out';
            drawDomainRun(tCtx, 0, yOff, '#000');
            tCtx.restore();

            context.save();
            context.globalAlpha = 0.24 * dEnv;
            context.drawImage(textCanvas, 0, 0, maskW * dpr, stripH * dpr, 0, -yOff, maskW, stripH);
            context.restore();
          }
        }
      }

      var drawGlyphDeboss = function (glyph: GlyphMetrics, u: number, startDx: number, startDy: number, peakAlpha: number) {
        var fadeEnv = u < 0.16 ? easeOutQuad(u / 0.16) : 1 - easeInOutCubic((u - 0.16) / 0.84);
        if (fadeEnv <= 0.01) return;
        var tighten = easeOutCubic(u);
        var ox = lerp(startDx, 0.25, tighten);
        var oy = lerp(startDy, 0.4, tighten);
        tCtx.save();
        tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        tCtx.clearRect(0, 0, maskW, maskH);
        drawGlyphText(tCtx, glyph.char, glyph.charX + ox, glyph.drawY + oy, glyph.font, glyph.baseline, '#F5F5F2', glyph.letterSpacing);
        tCtx.globalCompositeOperation = 'destination-out';
        drawGlyphText(tCtx, glyph.char, glyph.charX, glyph.drawY, glyph.font, glyph.baseline, '#000', glyph.letterSpacing);
        tCtx.restore();

        context.save();
        context.globalAlpha = peakAlpha * fadeEnv;
        context.drawImage(textCanvas, 0, 0, maskW, maskH);
        context.restore();
      };

      // Letter 'w' deboss tightens and vanishes within 120ms (1.48-1.60s).
      if (t >= T_W_HIT && t <= T_W_HIT + T_DEBOSS_W_DUR) {
        drawGlyphDeboss(
          g.wGlyph,
          clamp01((t - T_W_HIT) / T_DEBOSS_W_DUR),
          g.isNarrow ? 1.5 : 2.5,
          g.isNarrow ? 2.8 : 4.5,
          g.isNarrow ? 0.26 : 0.30
        );
      }

      // Letter 'n' deboss tightens and vanishes faster within 80ms (3.10-3.18s).
      if (t >= T_N_LAND && t <= T_N_LAND + T_DEBOSS_N_DUR) {
        drawGlyphDeboss(
          g.nGlyph,
          clamp01((t - T_N_LAND) / T_DEBOSS_N_DUR),
          g.isNarrow ? 1.0 : 1.6,
          g.isNarrow ? 1.8 : 3.0,
          g.isNarrow ? 0.20 : 0.24
        );
      }
    };

    var getCommaSwingAngle = function (g: IntroGeometry, which: 0 | 1, t: number): number {
      var c = which === 0 ? g.comma0Glyph : g.comma1Glyph;
      if (!c) return 0;
      var startT = which === 0 ? g.comma0StartT : g.comma1StartT;
      var dur = which === 0 ? T_COMMA0_DUR : Math.max(0.18, Math.min(0.30, T_N_SETTLE - g.comma1StartT));
      if (t <= startT || t >= startT + dur) return 0;

      var u = clamp01((t - startT) / dur);
      var wave = (Math.sin(u * Math.PI * 2) * Math.pow(1 - u, 1.3)) / 0.72;
      var arm = Math.max(4, c.inkBottom - (c.inkTop + c.inkH * 0.14));
      var maxTipPx = g.isNarrow ? 1.0 : (which === 0 ? 4.5 : 3.2);
      return -(maxTipPx / arm) * wave;
    };

    var drawCommaGlyph = function (
      context: CanvasRenderingContext2D,
      g: IntroGeometry,
      which: 0 | 1,
      t: number,
      mode: 'stroke' | 'fill',
      paint: string
    ) {
      var c = which === 0 ? g.comma0Glyph : g.comma1Glyph;
      if (!c) return;
      var angle = getCommaSwingAngle(g, which, t);
      if (Math.abs(angle) > 0.0005) {
        var pivotX = c.inkLeft + c.inkW * 0.52;
        var pivotY = c.inkTop + c.inkH * 0.14;
        context.save();
        context.translate(pivotX, pivotY);
        context.rotate(angle);
        context.translate(-pivotX, -pivotY);
        if (mode === 'stroke') {
          strokeGlyphText(context, c.char, c.charX, c.drawY, c.font, c.fontSize, c.baseline, paint, c.letterSpacing);
        } else {
          drawGlyphText(context, c.char, c.charX, c.drawY, c.font, c.baseline, paint, c.letterSpacing);
        }
        context.restore();
      } else if (mode === 'stroke') {
        strokeGlyphText(context, c.char, c.charX, c.drawY, c.font, c.fontSize, c.baseline, paint, c.letterSpacing);
      } else {
        drawGlyphText(context, c.char, c.charX, c.drawY, c.font, c.baseline, paint, c.letterSpacing);
      }
      if (c.afterText) {
        if (mode === 'stroke') {
          strokeGlyphText(context, c.afterText, c.afterX, c.drawY, c.font, c.fontSize, c.baseline, paint, c.letterSpacing);
        } else {
          drawGlyphText(context, c.afterText, c.afterX, c.drawY, c.font, c.baseline, paint, c.letterSpacing);
        }
      }
    };

    var computeDotState = function (g: IntroGeometry, t: number): DotState {
      var w = g.wGlyph;
      var o = g.oGlyph;
      var n = g.nGlyph;
      var oState = getOState(g, t);

      var rIdle = g.startR;
      var rFlightDesktop = lerp(g.startR, g.endR, 0.56);
      var rMid = g.isNarrow ? Math.max(g.endR * 1.15, g.stuckLocalR * 1.05) : Math.max(rFlightDesktop, g.endR * 0.88);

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

      var overshootX = g.endX + g.endR;
      var baseHitX = g.endX + g.endR * 0.25;

      if (t <= T_DOT_SETTLE) {
        var pop = getDotScaleOffset(g, t);
        return {
          x: pop.x,
          y: pop.y,
          r: pop.r,
          sx: pop.sx,
          sy: pop.sy,
          rot: 0,
          alpha: pop.alpha,
          inO: false
        };
      }

      if (t <= T_HOLD_DOMAIN) {
        return { x: g.startX, y: g.startY, r: rIdle, sx: 1, sy: 1, rot: 0, alpha: 1, inO: false };
      }

      if (t <= T_ANTICIP_END) {
        var au = easeInOutSine((t - T_HOLD_DOMAIN) / (T_ANTICIP_END - T_HOLD_DOMAIN));
        var leanDist = Math.max(rIdle * 0.45, Math.min(g.eyebrow.sGlyph.inkLeft - g.startX - rIdle * 0.65, rIdle * 1.2));
        return {
          x: g.startX + leanDist * au,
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
        var u = (t - T_DOT_LAUNCH) / (T_W_HIT - T_DOT_LAUNCH);
        var startDist = Math.max(rIdle * 0.45, Math.min(g.eyebrow.sGlyph.inkLeft - g.startX - rIdle * 0.65, rIdle * 1.2));
        var startX = g.startX + startDist;
        var startY = g.startY + rIdle * 0.08;
        var apexX = lerp(startX, wHitX, 0.42);
        var apexY = Math.min(startY, wHitY) - Math.max(g.titleFontSize * 0.34, g.isNarrow ? 26 : 44);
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
        var ctrlY = Math.min(oy0, oEntryWorldY) - g.titleFontSize * (g.isNarrow ? 0.52 : 0.62);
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

      if (t <= T_N_PEEK) {
        var pu = easeInOutSine(clamp01((t - T_N_SETTLE) / (T_N_PEEK - T_N_SETTLE)));
        var peekDip = pu > 0.65 ? easeInOutSine((pu - 0.65) / 0.35) * g.endR * 0.28 : 0;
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

      if (t <= T_DROP_ANTICIP_END) {
        var auN = easeInOutSine(clamp01((t - T_N_PEEK) / (T_DROP_ANTICIP_END - T_N_PEEK)));
        return {
          x: nPeekX - g.endR * 0.22 * auN,
          y: nPeekY + g.endR * 0.28 - g.endR * 0.16 * auN,
          r: g.endR,
          sx: lerp(1, 1.05, auN),
          sy: lerp(1, 0.95, auN),
          rot: 0,
          alpha: 1,
          inO: false
        };
      }

      if (t < T_DROP_HIT) {
        var du = easeInCubic((t - T_DROP_START) / (T_DROP_HIT - T_DROP_START));
        var dStartX = nPeekX - g.endR * 0.22;
        var dStartY = nPeekY + g.endR * 0.12;
        var dCtrlX = lerp(dStartX, baseHitX, 0.72);
        var dCtrlY = dStartY + (g.endY - dStartY) * 0.14;
        var dxPos = quadBezier(dStartX, dCtrlX, baseHitX, du);
        var dyPos = quadBezier(dStartY, dCtrlY, g.endY, du);
        return {
          x: dxPos,
          y: dyPos,
          r: g.endR,
          sx: lerp(0.96, 0.84, du),
          sy: lerp(1.04, 1.22, du),
          rot: 0,
          alpha: 1,
          inO: false
        };
      }

      if (t <= T_OVERSHOOT_END) {
        var ru = easeOutCubic((t - T_DROP_HIT) / (T_OVERSHOOT_END - T_DROP_HIT));
        var tinyBounce = Math.sin(Math.min(1, ru * 1.4) * Math.PI) * g.endR * 0.34 * (1 - ru);
        var sqDecay = easeInOutSine(clamp01((t - T_DROP_HIT) / 0.065));
        return {
          x: lerp(baseHitX, overshootX, ru),
          y: g.endY - tinyBounce,
          r: g.endR,
          sx: lerp(1 / 0.84, 1.0, sqDecay),
          sy: lerp(0.84, 1.0, sqDecay),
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
        var rawPb = clamp01((t - T_PULLBACK_START) / (T_SETTLE_X - T_PULLBACK_START));
        var pb = 1 - Math.pow(1 - rawPb, 4);
        var snapSq = Math.sin(rawPb * Math.PI) * 0.08 * (1 - rawPb);
        return {
          x: lerp(overshootX, g.endX, pb),
          y: g.endY,
          r: g.endR,
          sx: 1 + snapSq,
          sy: 1 - snapSq,
          rot: 0,
          alpha: 1,
          inO: false
        };
      }

      // Hold completely locked on the exact period center (3.60-3.70s).
      return {
        x: g.endX,
        y: g.endY,
        r: g.endR,
        sx: 1,
        sy: 1,
        rot: 0,
        alpha: t < T_HOLD_END ? 1 : 0,
        inO: false
      };
    };

    var rgbaWithAlpha = function (color: string, alpha: number): string {
      var a = clamp01(alpha);
      if (color.indexOf('rgb(') === 0) {
        return color.replace(/^rgb\(/, 'rgba(').replace(/\)$/, ',' + a.toFixed(3) + ')');
      }
      var hexMatch = /^#([0-9a-f]{6})$/i.exec(color.trim());
      if (hexMatch) {
        var v = parseInt(hexMatch[1], 16);
        return 'rgba(' + ((v >> 16) & 255) + ',' + ((v >> 8) & 255) + ',' + (v & 255) + ',' + a.toFixed(3) + ')';
      }
      return color;
    };

    var drawEyebrowMorph = function (context: CanvasRenderingContext2D, g: IntroGeometry, t: number) {
      var eb = g.eyebrow;
      var enterU = easeOutCubic(clamp01(t / 0.11));
      var stampScale = getStampDomainScale(g, t);
      var stampAnchorX = eb.rafiStartX;
      var stampAnchorY = eb.domainBaselineY - eb.domainFontSize * 0.36;
      // Sequential swap: split and clear domain before fading in the full uppercase author name.
      var splitU = easeInOutCubic(clamp01((t - T_DOT_LAUNCH) / 0.18));
      var siteOutU = easeOutCubic(clamp01((t - T_DOT_LAUNCH) / 0.10));
      var domainOutU = easeInCubic(clamp01((t - (T_DOT_LAUNCH + 0.05)) / 0.13));
      var nameInU = easeOutCubic(clamp01((t - (T_DOT_LAUNCH + 0.17)) / 0.18));
      var roleInU = easeOutCubic(clamp01((t - (T_DOT_LAUNCH + 0.22)) / 0.24));

      var domainAlpha = enterU * (1 - domainOutU);
      if (domainAlpha > 0.002) {
        var domFill = 'rgba(245,245,242,' + domainAlpha.toFixed(3) + ')';
        var rafiX = eb.rafiStartX + eb.rafiCenterDeltaX * splitU;
        var fernandaX = eb.fernandaStartX + eb.fernandaCenterDeltaX * splitU;
        var domY = eb.domainBaselineY;

        context.save();
        if (Math.abs(stampScale - 1) > 0.001) {
          context.translate(stampAnchorX, stampAnchorY);
          context.scale(stampScale, stampScale);
          context.translate(-stampAnchorX, -stampAnchorY);
        }

        drawGlyphText(context, eb.rafiText, rafiX, domY, eb.domainFont, 'alphabetic', domFill, '-0.02em');
        drawGlyphText(context, eb.fernandaText, fernandaX, domY, eb.domainFont, 'alphabetic', domFill, '-0.02em');

        var siteAlpha = enterU * (1 - siteOutU);
        if (siteAlpha > 0.002) {
          var siteFill = 'rgba(245,245,242,' + siteAlpha.toFixed(3) + ')';
          var s = eb.sGlyph;
          var sState = getSGlyphState(t);
          var siteDriftX = siteOutU * 6;
          context.save();
          var sPivotX = s.inkLeft + s.inkW * 0.5 + siteDriftX;
          var sPivotY = s.inkBottom;
          context.translate(sPivotX + sState.tx * eb.domainFontSize, sPivotY);
          if (Math.abs(sState.rot) > 0.001) context.rotate(sState.rot);
          context.translate(-sPivotX, -sPivotY);
          drawGlyphText(context, s.char, s.charX + siteDriftX, s.drawY, s.font, s.baseline, siteFill, s.letterSpacing);
          context.restore();
          drawGlyphText(context, s.afterText, s.afterX + siteDriftX, domY, eb.domainFont, 'alphabetic', siteFill, '-0.02em');
        }
        context.restore();
      }

      if (nameInU > 0.002) {
        var nameColor = rgbaWithAlpha(eb.authorColor, nameInU);
        var muhamadOffset = (1 - nameInU) * -5;
        var rafiOffset = (1 - nameInU) * -3;
        var fernandaOffset = (1 - nameInU) * 3;
        drawGlyphText(context, eb.muhamadText, eb.muhamadX + muhamadOffset, eb.authorBaselineY, eb.authorFont, 'alphabetic', nameColor, eb.authorLetterSpacing);
        drawGlyphText(context, eb.rafiAuthorText, eb.rafiTargetX + rafiOffset, eb.authorBaselineY, eb.authorFont, 'alphabetic', nameColor, eb.authorLetterSpacing);
        drawGlyphText(context, eb.fernandaAuthorText, eb.fernandaTargetX + fernandaOffset, eb.authorBaselineY, eb.authorFont, 'alphabetic', nameColor, eb.authorLetterSpacing);
      }

      if (roleInU > 0.002) {
        if (eb.sepVisible) {
          drawGlyphText(context, eb.sepText, eb.sepX, eb.sepBaselineY, eb.sepFont, 'alphabetic', rgbaWithAlpha(eb.sepColor, roleInU), eb.sepLetterSpacing);
        }
        drawGlyphText(context, eb.roleText, eb.roleX, eb.roleBaselineY, eb.roleFont, 'alphabetic', rgbaWithAlpha(eb.roleColor, roleInU), eb.roleLetterSpacing);
      }
    };

    var drawOTransformed = function (
      context: CanvasRenderingContext2D,
      g: IntroGeometry,
      t: number,
      mode: 'stroke' | 'fill' | 'occlude',
      paint: string
    ) {
      var o = g.oGlyph;
      var oState = getOState(g, t);
      context.save();
      context.translate(oState.pivotX + oState.tx, oState.pivotY + oState.ty);
      context.scale(oState.scale * oState.sx, oState.scale * oState.sy);
      context.translate(-oState.pivotX, -oState.pivotY);
      if (mode === 'stroke') {
        strokeGlyphText(context, o.char, o.charX, o.drawY, o.font, o.fontSize, o.baseline, paint, o.letterSpacing);
      } else {
        drawGlyphText(context, o.char, o.charX, o.drawY, o.font, o.baseline, paint, o.letterSpacing);
      }
      context.restore();
    };

    var getYieldOffset = function (g: IntroGeometry, t: number, which: 'web' | 'production') {
      var start = which === 'web' ? T_W_HIT : T_N_LAND;
      var duration = which === 'web' ? 0.16 : 0.10;
      var u = (t - start) / duration;
      if (u <= 0 || u >= 1) return 0;
      var distance = g.isNarrow ? 1 : (which === 'web' ? 3 : 2);
      return Math.sin(u * Math.PI) * distance * (which === 'web' ? 1 : -1);
    };

    var drawYieldingRun = function (
      context: CanvasRenderingContext2D, text: string, x: number, y: number,
      font: string, fontSize: number, letterSpacing: string | undefined,
      mode: 'stroke' | 'fill', paint: string, start: number, end: number, offset: number
    ) {
      var drawRun = function (run: string, at: number) {
        if (mode === 'stroke') strokeGlyphText(context, run, at, y, font, fontSize, 'top', paint, letterSpacing);
        else drawGlyphText(context, run, at, y, font, 'top', paint, letterSpacing);
      };
      if (Math.abs(offset) < 0.001) {
        drawRun(text, x);
        return;
      }
      context.save();
      context.font = font;
      applyCanvasLetterSpacing(context, letterSpacing);
      var before = text.slice(0, start);
      var moving = text.slice(start, end);
      var movingX = x + context.measureText(before).width;
      var afterX = x + context.measureText(text.slice(0, end)).width;
      context.restore();
      drawRun(before, x);
      drawRun(moving, movingX + offset);
      drawRun(text.slice(end), afterX);
    };

    var drawLine0Glyphs = function (context: CanvasRenderingContext2D, g: IntroGeometry, t: number, mode: 'stroke' | 'fill', paint: string) {
      var line0 = textCache[0];
      var w = g.wGlyph;
      var wDip = getWState(t);

      if (mode === 'stroke') {
        strokeGlyphText(context, w.beforeText, w.lineLeft, line0.y, line0.font, g.titleFontSize, 'top', paint, line0.letterSpacing);
      } else {
        drawGlyphText(context, w.beforeText, w.lineLeft, line0.y, line0.font, 'top', paint, line0.letterSpacing);
      }

      if (Math.abs(wDip) > 0.001) {
        context.save();
        var wx = w.inkRight;
        var wy = w.inkBottom;
        var skewMag = g.isNarrow ? 0.20 : 0.14;
        var compMag = g.isNarrow ? 0.18 : 0.13;
        context.translate(wx, wy);
        context.transform(1 + wDip * 0.06, -wDip * skewMag, 0, 1 - wDip * compMag, 0, wDip * w.inkH * 0.02);
        context.translate(-wx, -wy);
        if (mode === 'stroke') {
          strokeGlyphText(context, w.char, w.charX, w.drawY, w.font, w.fontSize, w.baseline, paint, w.letterSpacing);
        } else {
          drawGlyphText(context, w.char, w.charX, w.drawY, w.font, w.baseline, paint, w.letterSpacing);
        }
        context.restore();
      } else if (mode === 'stroke') {
        strokeGlyphText(context, w.char, w.charX, w.drawY, w.font, w.fontSize, w.baseline, paint, w.letterSpacing);
      } else {
        drawGlyphText(context, w.char, w.charX, w.drawY, w.font, w.baseline, paint, w.letterSpacing);
      }

      drawYieldingRun(context, g.wAfterCore, w.afterX, line0.y, line0.font, g.titleFontSize,
        line0.letterSpacing, mode, paint, 0, 2, getYieldOffset(g, t, 'web'));
      if (g.comma0Glyph) {
        drawCommaGlyph(context, g, 0, t, mode, paint);
      }
    };

    var drawLine1Glyphs = function (context: CanvasRenderingContext2D, g: IntroGeometry, t: number, mode: 'stroke' | 'fill', paint: string) {
      var line1 = textCache[1];
      var o = g.oGlyph;
      if (mode === 'stroke') {
        strokeGlyphText(context, o.beforeText, o.lineLeft, line1.y, line1.font, g.titleFontSize, 'top', paint, line1.letterSpacing);
        drawOTransformed(context, g, t, 'stroke', paint);
        strokeGlyphText(context, g.oAfterCore, o.afterX, line1.y, line1.font, g.titleFontSize, 'top', paint, line1.letterSpacing);
      } else {
        drawGlyphText(context, o.beforeText, o.lineLeft, line1.y, line1.font, 'top', paint, line1.letterSpacing);
        drawOTransformed(context, g, t, 'fill', paint);
        drawGlyphText(context, g.oAfterCore, o.afterX, line1.y, line1.font, 'top', paint, line1.letterSpacing);
      }
      if (g.comma1Glyph) {
        drawCommaGlyph(context, g, 1, t, mode, paint);
      }
    };

    var drawLine1Left = function (context: CanvasRenderingContext2D, g: IntroGeometry, t: number, paint: string) {
      var line1 = textCache[1];
      var o = g.oGlyph;
      drawGlyphText(context, o.beforeText, o.lineLeft, line1.y, line1.font, 'top', paint, line1.letterSpacing);
      drawOTransformed(context, g, t, 'fill', paint);
    };

    var drawLine1After = function (context: CanvasRenderingContext2D, g: IntroGeometry, t: number, paint: string) {
      var line1 = textCache[1];
      var o = g.oGlyph;
      drawGlyphText(context, g.oAfterCore, o.afterX, line1.y, line1.font, 'top', paint, line1.letterSpacing);
      if (g.comma1Glyph) {
        drawCommaGlyph(context, g, 1, t, 'fill', paint);
      }
    };

    var drawLine2Period = function (context: CanvasRenderingContext2D, g: IntroGeometry, paint: string) {
      var line2 = textCache[2];
      var clipLeft = Math.max(g.nGlyph.inkRight + 2, g.endDotX + 0.5);
      context.save();
      context.beginPath();
      context.rect(clipLeft, line2.y - 8, maskW - clipLeft + 32, line2.height + 16);
      context.clip();
      context.font = line2.font;
      context.fillStyle = paint;
      context.textBaseline = 'top';
      context.textAlign = line2.align;
      applyCanvasLetterSpacing(context, line2.letterSpacing);
      context.fillText(line2.text, line2.x, line2.y);
      context.restore();
    };

    var drawMediaIntoMask = function (target: CanvasRenderingContext2D, cWidth: number, cHeight: number, compositeOp: GlobalCompositeOperation): boolean {
      var hasVideo = videoEl.readyState >= 2;
      var hasPoster = !!(posterImg && posterImg.complete && posterImg.naturalWidth > 0);
      if (hasVideo) {
        if (videoReadyAt === null) videoReadyAt = performance.now();
        var fadeU = hasPoster ? easeOutCubic(clamp01((performance.now() - videoReadyAt) / VIDEO_CROSSFADE_MS)) : 1;
        if (fadeU < 0.995 && hasPoster && posterImg) {
          target.globalCompositeOperation = compositeOp;
          drawCoverMedia(target, cWidth, cHeight, posterImg, posterImg.naturalWidth || 16, posterImg.naturalHeight || 9);
          target.save();
          target.globalCompositeOperation = 'source-atop';
          target.globalAlpha = fadeU;
          drawCoverMedia(target, cWidth, cHeight, videoEl, videoEl.videoWidth || 16, videoEl.videoHeight || 9);
          target.restore();
        } else {
          target.globalCompositeOperation = compositeOp;
          drawCoverMedia(target, cWidth, cHeight, videoEl, videoEl.videoWidth || 16, videoEl.videoHeight || 9);
        }
        target.globalCompositeOperation = 'source-over';
        return true;
      }
      if (hasPoster && posterImg) {
        target.globalCompositeOperation = compositeOp;
        drawCoverMedia(target, cWidth, cHeight, posterImg, posterImg.naturalWidth || 16, posterImg.naturalHeight || 9);
        target.globalCompositeOperation = 'source-over';
        return true;
      }
      return false;
    };

    var drawLine2Glyphs = function (context: CanvasRenderingContext2D, g: IntroGeometry, t: number, mode: 'stroke' | 'fill', paint: string) {
      var line2 = textCache[2];
      var line2Base = line2.text.endsWith('.') ? line2.text.slice(0, -1) : line2.text;
      var line2Left = line2.x;
      context.save();
      context.font = line2.font;
      applyCanvasLetterSpacing(context, line2.letterSpacing);
      line2Left = line2.align === 'center' ? (line2.x - context.measureText(line2.text).width * 0.5) : line2.x;
      context.restore();
      var neighborIndex = Math.max(0, g.nGlyph.beforeText.length - 1);
      drawYieldingRun(context, line2Base, line2Left, line2.y, line2.font, g.titleFontSize,
        line2.letterSpacing, mode, paint, neighborIndex, neighborIndex + 1, getYieldOffset(g, t, 'production'));
    };

    var compositeLineInk = function (
      target: CanvasRenderingContext2D,
      drawFn: (c: CanvasRenderingContext2D) => void,
      fillLeft: number,
      fillRight: number,
      leftTooth: number,
      rightTooth: number,
      leftHeal: number,
      rightHeal: number
    ) {
      if (!textCtx || fillRight <= fillLeft) return;
      var solidLeft = Math.max(0, fillLeft);
      var solidRight = Math.min(maskW, fillRight);
      var lClipLeft = Math.max(0, fillLeft - leftTooth);
      var lClipW = Math.max(0, fillLeft - lClipLeft);
      var rClipLeft = Math.max(0, fillRight);
      var rClipRight = Math.min(maskW, fillRight + rightTooth);
      var rClipW = Math.max(0, rClipRight - rClipLeft);

      textCtx.save();
      textCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      textCtx.clearRect(0, 0, maskW, maskH);
      drawFn(textCtx);
      textCtx.restore();

      // Draw crisp solid core clipped strictly to [solidLeft, solidRight] so paused edges never leak.
      if (solidRight > solidLeft) {
        target.save();
        target.beginPath();
        target.rect(solidLeft, -48, solidRight - solidLeft, maskH + 96);
        target.clip();
        target.drawImage(textCanvas, 0, 0, maskW, maskH);
        target.restore();
      }

      var hasLeftStrip = leftTooth > 0 && lClipW > 0.2 && stippleLeftPattern;
      var hasRightStrip = rightTooth > 0 && rClipW > 0.2 && stippleRightPattern;
      if (!hasLeftStrip && !hasRightStrip) return;

      // Paint healing fill behind the stipple mask so voids turn solid over 100ms after arrival.
      if (hasLeftStrip && leftHeal > 0.005) {
        target.save();
        target.globalAlpha = clamp01(leftHeal);
        target.beginPath();
        target.rect(lClipLeft, -48, lClipW, maskH + 96);
        target.clip();
        target.drawImage(textCanvas, 0, 0, maskW, maskH);
        target.restore();
      }
      if (hasRightStrip && rightHeal > 0.005) {
        target.save();
        target.globalAlpha = clamp01(rightHeal);
        target.beginPath();
        target.rect(rClipLeft, -48, rClipW, maskH + 96);
        target.clip();
        target.drawImage(textCanvas, 0, 0, maskW, maskH);
        target.restore();
      }

      textCtx.save();
      textCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (hasLeftStrip && leftHeal < 0.995 && stippleLeftPattern) {
        textCtx.save();
        textCtx.beginPath();
        textCtx.rect(lClipLeft, 0, lClipW, maskH);
        textCtx.clip();
        textCtx.globalCompositeOperation = 'destination-in';
        textCtx.translate(fillLeft - stippleToothW, 0);
        textCtx.fillStyle = stippleLeftPattern;
        textCtx.fillRect(0, 0, stippleToothW, maskH);
        textCtx.restore();
      }
      if (hasRightStrip && rightHeal < 0.995 && stippleRightPattern) {
        textCtx.save();
        textCtx.beginPath();
        textCtx.rect(rClipLeft, 0, rClipW, maskH);
        textCtx.clip();
        textCtx.globalCompositeOperation = 'destination-in';
        textCtx.translate(fillRight, 0);
        textCtx.fillStyle = stippleRightPattern;
        textCtx.fillRect(0, 0, stippleToothW, maskH);
        textCtx.restore();
      }
      textCtx.restore();

      if (hasLeftStrip && leftHeal < 0.995) {
        target.save();
        target.beginPath();
        target.rect(lClipLeft, -48, lClipW, maskH + 96);
        target.clip();
        target.drawImage(textCanvas, 0, 0, maskW, maskH);
        target.restore();
      }
      if (hasRightStrip && rightHeal < 0.995) {
        target.save();
        target.beginPath();
        target.rect(rClipLeft, -48, rClipW, maskH + 96);
        target.clip();
        target.drawImage(textCanvas, 0, 0, maskW, maskH);
        target.restore();
      }
    };

    var drawDotInO = function (context: CanvasRenderingContext2D, g: IntroGeometry, t: number, dot: DotState) {
      var o = g.oGlyph;
      var oState = getOState(g, t);
      context.save();
      context.translate(oState.pivotX + oState.tx, oState.pivotY + oState.ty);
      context.scale(oState.scale * oState.sx, oState.scale * oState.sy);
      context.translate(-oState.pivotX, -oState.pivotY);
      context.beginPath();
      context.ellipse(o.holeCX, o.holeCY, o.inkW * 0.44, o.inkH * 0.44, 0, 0, Math.PI * 2);
      context.clip();
      drawDot(context, dot);
      context.restore();
    };

    var drawHeadlinePoster = function (context: CanvasRenderingContext2D, g: IntroGeometry, t: number, dot: DotState) {
      var enterU = getOutlineEnter(t);
      if (enterU <= 0.002) return;

      var inkPaint = '#F5F5F2';
      var inkPad = 24;
      var tooth = stippleToothW;

      // While 'o' is still outlined, occlude the entering dot behind the letterform stroke.
      if (dot.inO && t < T_O_LAND) {
        drawDotInO(context, g, t, dot);
        drawOTransformed(context, g, t, 'occlude', '#121211');
      }

      if (g.isNarrow || !outlineCtx) {
        var mobilePaint = 'rgba(245,245,242,' + (0.25 * enterU).toFixed(3) + ')';
        drawLine0Glyphs(context, g, t, 'fill', mobilePaint);
        drawLine1Glyphs(context, g, t, 'fill', mobilePaint);
        drawLine2Glyphs(context, g, t, 'fill', mobilePaint);
      } else {
        // Knockout variable-font interior seams via destination-out so only outer contours remain.
        outlineCtx.save();
        outlineCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        outlineCtx.clearRect(0, 0, maskW, maskH);
        drawLine0Glyphs(outlineCtx, g, t, 'stroke', '#F5F5F2');
        drawLine1Glyphs(outlineCtx, g, t, 'stroke', '#F5F5F2');
        drawLine2Glyphs(outlineCtx, g, t, 'stroke', '#F5F5F2');
        outlineCtx.globalCompositeOperation = 'destination-out';
        drawLine0Glyphs(outlineCtx, g, t, 'fill', '#000');
        drawLine1Glyphs(outlineCtx, g, t, 'fill', '#000');
        drawLine2Glyphs(outlineCtx, g, t, 'fill', '#000');
        outlineCtx.restore();

        context.save();
        context.globalAlpha = 0.40 * enterU;
        context.drawImage(outlineCanvas, 0, 0, maskW, maskH);
        context.restore();
      }

      // Once 'o' fills solid, draw the trapped dot above the outline pass so no haze sits on top of it.
      if (dot.inO && t >= T_O_LAND) {
        drawDotInO(context, g, t, dot);
      }

      // Line 0 ink floods outward from 'w' toward both edges with a speckled tooth that heals in 100ms.
      if (t >= T_W_HIT) {
        var u0 = easeOutCubic(clamp01((t - T_W_HIT) / 0.42));
        var h0 = clamp01((t - (T_W_HIT + 0.42)) / INK_HEAL_DUR);
        var wCX = (g.wGlyph.inkLeft + g.wGlyph.inkRight) * 0.5;
        compositeLineInk(
          context,
          function (c) { drawLine0Glyphs(c, g, t, 'fill', inkPaint); },
          lerp(wCX, -inkPad, u0),
          lerp(wCX, maskW + inkPad, u0),
          tooth,
          tooth,
          h0,
          h0
        );
      }

      // Separate 'o' and preceding text from 'end,' so scaling/bouncing never clips or stipples 'o'.
      if (t >= T_O_LAND) {
        if (t < T_O_EXIT_OCCLUDED) {
          var oStateNow = getOState(g, t);
          var oLeftNow = oStateNow.pivotX + (g.oGlyph.inkLeft - oStateNow.pivotX) * (oStateNow.scale * oStateNow.sx) + oStateNow.tx;
          var u1L = easeOutCubic(clamp01((t - T_O_LAND) / 0.28));
          var h1L = clamp01((t - (T_O_LAND + 0.28)) / INK_HEAL_DUR);
          compositeLineInk(
            context,
            function (c) { drawLine1Left(c, g, t, inkPaint); },
            lerp(oLeftNow, -inkPad, u1L),
            maskW + inkPad,
            tooth,
            0,
            h1L,
            1
          );
        } else {
          drawLine1Left(context, g, t, inkPaint);
          var u1R = easeOutCubic(clamp01((t - T_O_EXIT_OCCLUDED) / 0.30));
          var h1R = clamp01((t - (T_O_EXIT_OCCLUDED + 0.30)) / INK_HEAL_DUR);
          compositeLineInk(
            context,
            function (c) { drawLine1After(c, g, t, inkPaint); },
            g.oGlyph.afterX,
            lerp(g.oGlyph.afterX, maskW + inkPad, u1R),
            0,
            tooth,
            1,
            h1R
          );
        }
      }

      // Line 2 ink sweeps right-to-left and heals solid before the 3.60s hold.
      if (t >= T_N_LAND) {
        var u2 = easeOutCubic(clamp01((t - T_N_LAND) / (T_LINE3_INK_END - T_N_LAND)));
        var h2 = clamp01((t - T_LINE3_INK_END) / INK_HEAL_DUR);
        var nRightEdge = g.nGlyph.inkRight + 4;
        compositeLineInk(
          context,
          function (c) { drawLine2Glyphs(c, g, t, 'fill', inkPaint); },
          lerp(nRightEdge, -inkPad, u2),
          nRightEdge,
          tooth,
          0,
          h2,
          1
        );
      }
    };

    var getRippleState = function (g: IntroGeometry, t: number) {
      var u = clamp01((t - T_VIDEO_REVEAL) / (T_VIDEO_FULL - T_VIDEO_REVEAL));
      var band = g.isNarrow ? 32 : 104;
      var wordRadius = Math.min(g.maxDist * 0.30, g.titleFontSize * 2.25);
      var elapsed = Math.max(0, t - T_VIDEO_REVEAL);
      var radius = elapsed <= 0.15
        ? lerp(g.endR * 1.5, wordRadius, easeOutQuad(elapsed / 0.15))
        : lerp(wordRadius, g.maxDist + band * 0.35, Math.pow(clamp01((elapsed - 0.15) / 0.45), 0.85));
      var shakeU = (t - T_VIDEO_REVEAL) / 0.12;
      var shake = shakeU < 0 || shakeU >= 1 ? 0
        : shakeU < 0.45 ? -(1 - shakeU / 0.45)
        : 0.5 * (1 - (shakeU - 0.45) / 0.55);
      return {
        radius: radius,
        band: band,
        amplitude: (g.isNarrow ? 1.8 : 4.2) * (1 - Math.pow(u, 4)),
        shake: shake * (g.isNarrow ? 1 : 2)
      };
    };

    var sampleRipple = function (
      g: IntroGeometry, state: { radius: number; band: number; amplitude: number; shake: number },
      x: number, y: number, tile: number
    ) {
      var dx = x - g.endX;
      var dy = y - g.endY;
      var distance = Math.hypot(dx, dy);
      var q = (distance - state.radius) / state.band;
      var bend = 0;
      if (q >= 0 && q < 0.7) {
        var lead = Math.cos((q / 0.7) * Math.PI * 0.5);
        bend = lead * lead * state.amplitude;
      } else if (q < 0 && q > -1.5) {
        var wake = -q / 1.5;
        bend = Math.cos(wake * Math.PI * 1.75) * Math.pow(1 - wake * wake, 2.7) * state.amplitude;
      }
      var centerLock = clamp01((distance - g.endR * 1.5 - tile) / tile);
      return {
        x: (dx / Math.max(1, distance) * bend + state.shake) * centerLock,
        y: (dy / Math.max(1, distance) * bend + state.shake * 0.65) * centerLock
      };
    };

    var createRippleRenderer = function () {
      var surface = document.createElement('canvas');
      const gl = surface.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
      if (!gl) return null;
      var compile = function (type: number, source: string) {
        var shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };
      var vertex = compile(gl.VERTEX_SHADER,
        'attribute vec2 position; varying vec2 uv; void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}');
      var fragment = compile(gl.FRAGMENT_SHADER, `
        precision highp float;
        uniform sampler2D image;
        uniform vec2 size;
        uniform vec2 center;
        uniform vec4 wave;
        uniform float lockRadius;
        varying vec2 uv;
        void main(){
          vec2 p=vec2(uv.x,1.-uv.y)*size;
          vec2 delta=p-center;
          float distance=length(delta);
          float q=(distance-wave.x)/wave.y;
          float bend=0.;
          if(q>=0.&&q<.7){
            float lead=cos((q/.7)*1.57079633);
            bend=lead*lead*wave.z;
          }else if(q<0.&&q>-1.5){
            float wake=-q/1.5;
            bend=cos(wake*5.49778714)*pow(1.-wake*wake,2.7)*wave.z;
          }
          float locked=smoothstep(lockRadius,lockRadius*1.7,distance);
          vec2 offset=(delta/max(1.,distance)*bend+vec2(wave.w,wave.w*.65))*locked;
          vec2 source=(p-offset)/size;
          gl_FragColor=texture2D(image,vec2(source.x,1.-source.y));
        }`);
      var program = gl.createProgram();
      var buffer = gl.createBuffer();
      var texture = gl.createTexture();
      if (!vertex || !fragment || !program || !buffer || !texture) {
        if (vertex) gl.deleteShader(vertex);
        if (fragment) gl.deleteShader(fragment);
        if (program) gl.deleteProgram(program);
        if (buffer) gl.deleteBuffer(buffer);
        if (texture) gl.deleteTexture(texture);
        return null;
      }
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        gl.deleteBuffer(buffer);
        gl.deleteTexture(texture);
        return null;
      }
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
      var position = gl.getAttribLocation(program, 'position');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
      var sizeUniform = gl.getUniformLocation(program, 'size');
      var centerUniform = gl.getUniformLocation(program, 'center');
      var waveUniform = gl.getUniformLocation(program, 'wave');
      var lockUniform = gl.getUniformLocation(program, 'lockRadius');
      return {
        canvas: surface,
        draw: function (source: HTMLCanvasElement, width: number, height: number, cx: number, cy: number,
          state: { radius: number; band: number; amplitude: number; shake: number }, lockRadius: number) {
          if (gl.isContextLost()) return false;
          if (surface.width !== source.width || surface.height !== source.height) {
            surface.width = source.width;
            surface.height = source.height;
          }
          gl.viewport(0, 0, surface.width, surface.height);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
          gl.uniform2f(sizeUniform, width, height);
          gl.uniform2f(centerUniform, cx, cy);
          gl.uniform4f(waveUniform, state.radius, state.band, state.amplitude, state.shake);
          gl.uniform1f(lockUniform, lockRadius);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
          return !gl.isContextLost();
        },
        dispose: function () {
          gl.deleteTexture(texture);
          gl.deleteBuffer(buffer);
          gl.deleteProgram(program);
          surface.width = 0;
          surface.height = 0;
        }
      };
    };
    var rippleRenderer: ReturnType<typeof createRippleRenderer> = null;

    var drawSurfaceRipple = function (context: CanvasRenderingContext2D, g: IntroGeometry, t: number) {
      if (t < T_VIDEO_REVEAL || t >= T_VIDEO_FULL || !rippleCtx || !introCanvasEl) return;
      var pad = 16;
      var x0 = Math.floor((maskOriginX - pad) * dpr) / dpr;
      var y0 = Math.floor((maskOriginY - pad) * dpr) / dpr;
      var width = Math.ceil((maskW + pad * 2) * dpr) / dpr;
      var height = Math.ceil((maskH + pad * 2) * dpr) / dpr;
      var rw = Math.round(width * dpr);
      var rh = Math.round(height * dpr);
      if (rippleCanvas.width !== rw || rippleCanvas.height !== rh) {
        rippleCanvas.width = rw;
        rippleCanvas.height = rh;
      }
      rippleCtx.clearRect(0, 0, rw, rh);
      rippleCtx.drawImage(introCanvasEl, x0 * dpr, y0 * dpr, rw, rh, 0, 0, rw, rh);
      var state = getRippleState(g, t);
      if (rippleRenderer && rippleRenderer.draw(rippleCanvas, width, height,
        maskOriginX + g.endX - x0, maskOriginY + g.endY - y0, state, g.endR * 1.5)) {
        context.save();
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        context.clearRect(x0, y0, width, height);
        context.drawImage(rippleRenderer.canvas, x0, y0, width, height);
        context.restore();
        return;
      }
      var tile = g.isNarrow ? 4 : 8;
      context.save();
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Resample only moving patches from an immutable snapshot, keeping destination edges joined.
      for (var y = 0; y < height; y += tile) {
        for (var x = 0; x < width; x += tile) {
          var tw = Math.min(tile, width - x);
          var th = Math.min(tile, height - y);
          var offset = sampleRipple(g, state, x0 + x + tw * 0.5 - maskOriginX, y0 + y + th * 0.5 - maskOriginY, tile);
          if (Math.abs(offset.x) + Math.abs(offset.y) < 0.02) continue;
          context.clearRect(x0 + x, y0 + y, tw, th);
          context.drawImage(rippleCanvas, (x - offset.x) * dpr, (y - offset.y) * dpr,
            tw * dpr, th * dpr, x0 + x, y0 + y, tw, th);
        }
      }
      context.restore();
    };

    var drawRippleRing = function (context: CanvasRenderingContext2D, g: IntroGeometry, t: number) {
      if (t < T_VIDEO_REVEAL || t >= T_VIDEO_FULL) return;
      var u = clamp01((t - T_VIDEO_REVEAL) / (T_VIDEO_FULL - T_VIDEO_REVEAL));
      var state = getRippleState(g, t);
      context.save();
      context.translate(maskOriginX, maskOriginY);
      context.beginPath();
      context.rect(-12, -12, maskW + 24, maskH + 24);
      context.clip();
      context.globalAlpha = 0.94 * (1 - easeInQuad(clamp01((u - 0.55) / 0.45)));
      var ringInk = context.createLinearGradient(0, -12, 0, maskH + 12);
      ringInk.addColorStop(0, 'rgba(245,245,242,0)');
      ringInk.addColorStop(0.05, '#F5F5F2');
      ringInk.addColorStop(0.92, '#F5F5F2');
      ringInk.addColorStop(1, 'rgba(245,245,242,0)');
      context.strokeStyle = ringInk;
      context.lineWidth = lerp(g.isNarrow ? 2 : 3, 1, u);
      context.beginPath();
      context.arc(g.endX, g.endY, state.radius, 0, Math.PI * 2);
      context.stroke();
      context.restore();
    };

    var drawIntroFrame = function (context: CanvasRenderingContext2D, t: number) {
      var g = introGeom;
      if (!g || !textCtx || maskW === 0 || maskH === 0 || textCache.length < 3) return;

      // Start hidden video playback at 3.40s before the 3.70s ripple.
      if (t >= T_VIDEO_PLAY && isHeroActive && !hasStartedVideo) {
        startVideoPlayback();
      }

      var dot = computeDotState(g, t);
      var vu = t <= T_VIDEO_REVEAL ? 0 : clamp01((t - T_VIDEO_REVEAL) / (T_VIDEO_FULL - T_VIDEO_REVEAL));
      drawPaperAmbience(context, g, t);
      drawImpactHalftone(context, g, t);

      context.save();
      context.translate(maskOriginX, maskOriginY);

      drawDebossImpressions(context, g, t);
      if (t < T_VIDEO_FULL) {
        drawHeadlinePoster(context, g, t, dot);
      }

      // Lock the real period for the hold, then dissolve only this glyph during the reveal.
      if (t >= T_SETTLE_X && t < T_VIDEO_FULL) {
        var dissolveU = easeInOutSine(clamp01((t - T_VIDEO_REVEAL) / (T_DOT_DISSOLVE_END - T_VIDEO_REVEAL)));
        var periodColor = 'rgb('
          + Math.round(lerp(255, 245, dissolveU)) + ','
          + Math.round(lerp(74, 245, dissolveU)) + ','
          + Math.round(lerp(28, 242, dissolveU)) + ')';
        drawLine2Period(context, g, periodColor);
      }

      // Video follows behind the traveling crest, clipped to the existing headline.
      if (vu > 0 && ctx) {
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, canvasEl.width / dpr, canvasEl.height / dpr);
        drawHeadlineText(ctx, '#F5F5F2', null);
        var hasMedia = drawMediaIntoMask(ctx, maskW, maskH, 'source-in');
        ctx.restore();
        if (hasMedia) {
          var ripple = getRippleState(g, t);
          var revealRadius = Math.max(0, ripple.radius - ripple.band * 0.2);
          context.save();
          context.beginPath();
          if (t >= T_VIDEO_FULL) context.rect(-24, -24, maskW + 48, maskH + 48);
          else context.arc(g.endX, g.endY, revealRadius, 0, Math.PI * 2);
          context.clip();
          context.drawImage(canvasEl, 0, 0, maskW, maskH);
          context.restore();
          hasFinalIntroFrame = t >= T_VIDEO_FULL;
        }
      }

      if (t >= T_VIDEO_REVEAL && t < T_DOT_DISSOLVE_END) {
        var orangeFade = 1 - easeInOutSine(clamp01((t - T_VIDEO_REVEAL) / (T_DOT_DISSOLVE_END - T_VIDEO_REVEAL)));
        context.save();
        context.globalAlpha = orangeFade;
        drawLine2Period(context, g, '#FF4A1C');
        context.restore();
      }

      drawPencilTicks(context, g.wGlyph, g.titleFontSize, t);

      if (!dot.inO && t < T_SETTLE_X) {
        if (t >= T_PULLBACK_START) {
          context.save();
          context.translate(dot.x, dot.y);
          context.scale(dot.sx, dot.sy);
          context.translate(-g.endX, -g.endY);
          drawLine2Period(context, g, '#FF4A1C');
          context.restore();
        } else {
          drawDot(context, dot);
        }
      }

      context.restore();
      drawSurfaceRipple(context, g, t);
      drawRippleRing(context, g, t);
      context.save();
      context.translate(maskOriginX, maskOriginY);
      drawEyebrowMorph(context, g, t);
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

      drawHeadlineText(context, '#F5F5F2', elapsed);

      if (drawMediaIntoMask(context, maskW, maskH, 'source-in')) {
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

    var finishIntroImmediate = function () {
      detachSkipListeners();
      if (activeIntroTl) {
        activeIntroTl.kill();
        activeIntroTl = null;
      }
      isIntroRunning = false;
      isIntroDone = true;
      heroStartTime = 1;
      isAnimDone = true;
      html.classList.add('hero-intro-instant');
      markIntroSeen();
      startHero();
      if (isHeroActive) startVideoPlayback();

      // Pre-draw the exact matching hero canvas frame BEFORE releasing the intro canvas overlay.
      if (!hasFinalIntroFrame) {
        syncCanvasDimensions();
        if (ctx) {
          ctx.save();
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, canvasEl.width / dpr, canvasEl.height / dpr);
          drawSteadyFrame(ctx);
          ctx.restore();
        }
      }
      var media = getMediaSource();
      if (media.source) {
        isCanvasReady = true;
        maskEl.classList.add('is-canvas-ready');
      }
      void canvasEl.offsetWidth;

      setHeroFinalClasses();
      if (introCtx && introCanvasEl) {
        introCtx.setTransform(1, 0, 0, 1, 0, 0);
        introCtx.clearRect(0, 0, introCanvasEl.width, introCanvasEl.height);
      }
      if (rippleRenderer) {
        rippleRenderer.dispose();
        rippleRenderer = null;
      }
      rippleCanvas.width = 0;
      rippleCanvas.height = 0;
      sweepCanvas.width = 0;
      sweepCanvas.height = 0;
      halftoneCoreBuf.length = 0;
      for (var hbClear = 0; hbClear < halftoneEdgeBufs.length; hbClear++) {
        halftoneEdgeBufs[hbClear].length = 0;
      }
      paperPattern = null;
      paperTileCanvas = null;
      stippleRightPattern = null;
      stippleLeftPattern = null;
      stippleRightCanvas = null;

      window.setTimeout(function () {
        html.classList.remove('hero-intro-instant');
      }, 60);
      scheduleRender();
    };

    var attachSkipListeners = function (initW: number, initH: number) {
      var skip = function () {
        if (isIntroRunning) finishIntroImmediate();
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
      if (!introCtx || !introCanvasEl || !textCtx || !heroAuthorEl) {
        finishIntroImmediate();
        return;
      }
      isIntroRunning = true;
      maskEl.classList.add('is-intro-playing');
      syncCanvasDimensions();
      introGeom = measureIntroGeometry();
      if (!introGeom) {
        finishIntroImmediate();
        return;
      }
      ensureIntroTextures(introGeom.isNarrow);
      rippleRenderer = createRippleRenderer();

      introTime = 0;
      hasFinalIntroFrame = false;
      introCtx.save();
      introCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      introCtx.clearRect(0, 0, introCanvasEl.width / dpr, introCanvasEl.height / dpr);
      drawIntroFrame(introCtx, 0);
      introCtx.restore();

      attachSkipListeners(window.innerWidth, window.innerHeight);

      gsap.ticker.tick();
      html.classList.remove('hero-intro');
      html.classList.add('hero-intro-playing');
      var state = { t: 0 };
      activeIntroTl = gsap.timeline({
        onComplete: function () { finishIntroImmediate(); }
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
          if ((isIntroDone || (isIntroRunning && introTime >= T_VIDEO_PLAY)) && videoEl.paused) {
            if (hasStartedVideo) videoEl.play().catch(function () {});
            else startVideoPlayback();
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
        finishIntroImmediate();
      } else if (e.persisted) {
        setHeroFinalClasses();
        syncCanvasDimensions();
      }
    });

    videoEl.preload = 'auto';
    if (!shouldHoldVideo) {
      startVideoPlayback();
    }

    if (heroWillIntro && introCanvasEl && introCtx && heroAuthorEl) {
      var introSettled = false;
      var resolveIntroStart = function (canAnimate: boolean) {
        if (introSettled) return;
        introSettled = true;
        if (canAnimate && (window.scrollY || 0) <= 8 && !window.location.hash) {
          startIntro();
        } else {
          finishIntroImmediate();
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
