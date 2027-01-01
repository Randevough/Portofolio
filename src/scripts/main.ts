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

  var heroRoot = $('[data-hero]');
  var heroName = $('[data-hero-name]');
  var heroVisual = $('[data-hero-visual]');
  var heroRafi = $('[data-hero-rafi]');
  var heroFernanda = $('[data-hero-fernanda]');
  var heroChars = heroFernanda ? $$('[data-hero-ch]', heroFernanda) : [];
  var heroIStem = $('[data-hero-i-stem]');
  var heroBaseline = $('[data-hero-baseline]');
  var heroSite = $('[data-hero-site]');
  var heroDot = $('[data-hero-dot]');
  var heroAside = $('[data-hero-aside]');
  var heroMeta = $('[data-hero-meta]');

  if (heroRoot && heroName && heroVisual && heroRafi && heroFernanda && heroIStem && heroBaseline && heroSite && heroDot && heroAside && heroMeta) {
    const hName = heroName;
    const hVisual = heroVisual;
    const hRafi = heroRafi;
    const hFernanda = heroFernanda;
    const hIStem = heroIStem;
    const hBaseline = heroBaseline;
    const hSite = heroSite;
    const hDot = heroDot;
    const hAside = heroAside;
    const hMeta = heroMeta;
    const hChars = heroChars;
    var INTRO_SEEN_KEY = 'rv_hero_intro_done';
    var DOT_CENTER_X_RATIO = 0.49;
    var DOT_CENTER_Y_EM = 0.695;
    var DOT_SIZE_EM = 0.16;
    var PERIOD_ADVANCE_EM = 0.24;
    var isIntroRunning = false;
    var activeIntroTl: gsap.core.Timeline | null = null;
    var activeHopTl: gsap.core.Timeline | null = null;

    var markIntroSeen = function () {
      try {
        sessionStorage.setItem(INTRO_SEEN_KEY, '1');
      } catch (err) {}
    };

    interface DotMetrics {
      fontSize: number;
      dotSize: number;
      targetX: number;
      targetY: number;
      baselineY: number;
    }

    var measureDotMetrics = function (): DotMetrics {
      var fontSize = parseFloat(window.getComputedStyle(hName).fontSize) || 120;
      var nvRect = hVisual.getBoundingClientRect();
      var stemRect = hIStem.getBoundingClientRect();
      var baseRect = hBaseline.getBoundingClientRect();
      var dotSize = fontSize * DOT_SIZE_EM;
      var baselineY = baseRect.bottom - nvRect.top;
      return {
        fontSize: fontSize,
        dotSize: dotSize,
        targetX: stemRect.left - nvRect.left + stemRect.width * DOT_CENTER_X_RATIO,
        targetY: baselineY - fontSize * DOT_CENTER_Y_EM,
        baselineY: baselineY
      };
    };

    var syncDotToSlot = function (): DotMetrics {
      var m = measureDotMetrics();
      hVisual.style.setProperty('--dot-x', m.targetX.toFixed(2) + 'px');
      hVisual.style.setProperty('--dot-y', m.targetY.toFixed(2) + 'px');
      hVisual.style.setProperty('--dot-size', m.dotSize.toFixed(2) + 'px');
      var stemOriginY = Math.max(0, m.baselineY - (hIStem.getBoundingClientRect().top - hVisual.getBoundingClientRect().top));
      hIStem.style.transformOrigin = '50% ' + stemOriginY.toFixed(1) + 'px';
      return m;
    };

    var setHeroFinalClasses = function () {
      html.classList.remove('hero-intro', 'hero-intro-playing');
      html.classList.add('hero-intro-done');
    };

    var clearIntroStyles = function () {
      gsap.set([hRafi, hFernanda, hSite, hDot, hIStem, hAside, hMeta], { clearProps: 'transform,opacity,visibility' });
      if (hChars.length) gsap.set(hChars, { clearProps: 'transform' });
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
      clearIntroStyles();
      setHeroFinalClasses();
      markIntroSeen();
      syncDotToSlot();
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

    var clamp01 = function (v: number): number { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var easeOutPower3 = function (u: number): number { return 1 - Math.pow(1 - u, 3); };
    var hermite = function (p0: number, p1: number, m0: number, m1: number, u: number): number {
      var u2 = u * u;
      var u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * m1;
    };

    var runIntro = function () {
      if (!MOTION || !html.classList.contains('hero-intro')) {
        setHeroFinalClasses();
        syncDotToSlot();
        return;
      }

      clearIntroStyles();
      var m = syncDotToSlot();
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var isMobile = vw <= 560;

      var nvRect = hVisual.getBoundingClientRect();
      var rafiRect = hRafi.getBoundingClientRect();
      var fernRect = hFernanda.getBoundingClientRect();
      var siteRect = hSite.getBoundingClientRect();
      var F = m.fontSize;

      var periodAdvance = F * PERIOD_ADVANCE_EM;
      var rawDomainW = rafiRect.width + fernRect.width + periodAdvance + siteRect.width;
      var maxDomainW = isMobile ? Math.max(240, vw - 40) : Math.min(vw * 0.68, 860);
      var s0 = Math.min(maxDomainW / Math.max(1, rawDomainW), isMobile ? 0.86 : 0.72);

      var domainW = rawDomainW * s0;
      var startRafiX = (vw / 2 - domainW / 2) - nvRect.left;
      var targetCenterBaseY = vh * (isMobile ? 0.39 : 0.46);
      var startBaselineY = targetCenterBaseY + F * s0 * 0.34 - nvRect.top;
      var startWordY = startBaselineY - m.baselineY * s0;
      var startFernX = startRafiX + rafiRect.width * s0;
      var fernFinalLeft = fernRect.left - nvRect.left;
      var fernFinalTop = fernRect.top - nvRect.top;
      var startFernDx = startFernX - fernFinalLeft;
      var startFernDy = startWordY - fernFinalTop;

      var startDotX = startFernX + (fernRect.width + periodAdvance * 0.5) * s0;
      var startDotY = startBaselineY - (F * 0.08) * s0;
      var startSiteX = startFernX + (fernRect.width + periodAdvance) * s0;
      var startSiteY = startWordY;

      var dotScale0 = Math.min(1, s0 * 1.06);
      var dropDist = F * s0 * (isMobile ? 0.62 : 0.92);
      var floorY = startBaselineY + dropDist;
      var bounceH = F * s0 * (isMobile ? 0.24 : 0.38);

      var T_HOLD = isMobile ? 0.14 : 0.18;
      var T_DROP = isMobile ? 0.25 : 0.31;
      var T_BOUNCE = isMobile ? 0.36 : 0.44;
      var T_GLIDE = isMobile ? 0.72 : 0.92;
      var T_ARC = isMobile ? 1.08 : 1.34;
      var T_SPLIT = isMobile ? 0.38 : 0.50;
      var T_SETTLE = T_ARC - 0.10;
      var T_END = isMobile ? 1.30 : 1.60;

      var glideEndX = isMobile ? (m.targetX + F * 0.04) : (m.targetX + F * 0.12);
      var vxGlide = (glideEndX - startDotX) / (T_GLIDE - T_DROP);
      var arcDur = T_ARC - T_GLIDE;
      var apexY = m.targetY - m.dotSize * (isMobile ? 0.9 : 1.45);
      var liftPx = 4;

      var charOffsets = hChars.map(function (el) {
        var cr = el.getBoundingClientRect();
        return {
          el: el,
          relCenter: (cr.left - fernRect.left) + cr.width * 0.5,
          radius: Math.max(cr.width * 1.15, F * 0.34)
        };
      });

      var dotSetX = gsap.quickSetter(hDot, 'x', 'px');
      var dotSetY = gsap.quickSetter(hDot, 'y', 'px');
      var dotSetSX = gsap.quickSetter(hDot, 'scaleX');
      var dotSetSY = gsap.quickSetter(hDot, 'scaleY');
      var rafiSetX = gsap.quickSetter(hRafi, 'x', 'px');
      var rafiSetY = gsap.quickSetter(hRafi, 'y', 'px');
      var rafiSetSX = gsap.quickSetter(hRafi, 'scaleX');
      var rafiSetSY = gsap.quickSetter(hRafi, 'scaleY');
      var fernSetX = gsap.quickSetter(hFernanda, 'x', 'px');
      var fernSetY = gsap.quickSetter(hFernanda, 'y', 'px');
      var fernSetSX = gsap.quickSetter(hFernanda, 'scaleX');
      var fernSetSY = gsap.quickSetter(hFernanda, 'scaleY');
      var charSetYs = charOffsets.map(function (c) { return gsap.quickSetter(c.el, 'y', 'px'); });
      var siteSetX = gsap.quickSetter(hSite, 'x', 'px');
      var siteSetY = gsap.quickSetter(hSite, 'y', 'px');
      var siteSetR = gsap.quickSetter(hSite, 'rotation', 'deg');
      var siteSetO = gsap.quickSetter(hSite, 'opacity');
      var stemSetSY = gsap.quickSetter(hIStem, 'scaleY');
      var asideSetY = gsap.quickSetter(hAside, 'y', 'px');
      var asideSetO = gsap.quickSetter(hAside, 'opacity');
      var metaSetY = gsap.quickSetter(hMeta, 'y', 'px');
      var metaSetO = gsap.quickSetter(hMeta, 'opacity');

      // Reserve exact opening state before revealing visual wrapper.
      gsap.set(hSite, { scale: s0, opacity: 1, visibility: 'visible', x: startSiteX, y: startSiteY, rotation: 0 });
      gsap.set([hAside, hMeta], { opacity: 0, y: 8 });

      var evalFrame = function (t: number) {
        var splitU = clamp01((t - T_SPLIT) / (T_SETTLE - T_SPLIT));
        // Clear vertical gap before fernanda slides under rafi so glyphs never collide.
        var rafiXE = easeOutPower3(splitU);
        var rafiYE = easeOutPower3(clamp01(splitU * 1.45));
        var fernXE = splitU < 0.5 ? 4 * splitU * splitU * splitU : 1 - Math.pow(-2 * splitU + 2, 3) / 2;
        var fernYE = easeOutPower3(clamp01(splitU * 1.18));
        var scaleE = easeOutPower3(splitU);
        var curRafiX = startRafiX * (1 - rafiXE);
        var curRafiY = startWordY * (1 - rafiYE);
        var curRafiS = s0 + (1 - s0) * scaleE;
        var curFernDx = startFernDx * (1 - fernXE);
        var curFernDy = startFernDy * (1 - fernYE);
        var curFernS = s0 + (1 - s0) * scaleE;

        rafiSetX(curRafiX);
        rafiSetY(curRafiY);
        rafiSetSX(curRafiS);
        rafiSetSY(curRafiS);
        fernSetX(curFernDx);
        fernSetY(curFernDy);
        fernSetSX(curFernS);
        fernSetSY(curFernS);

        // Site tilts and drops out of frame after the dot breaks loose.
        var siteU = clamp01((t - (T_HOLD + 0.04)) / 0.28);
        siteSetX(startSiteX + siteU * F * 0.14);
        siteSetY(startSiteY + siteU * siteU * F * 1.15);
        siteSetR(siteU * 20);
        siteSetO(1 - clamp01((t - (T_HOLD + 0.10)) / 0.20));

        // Single continuous dot trajectory (C1 horizontal velocity from bounce through takeoff).
        var dx = startDotX;
        var dy = startDotY;
        var dScale = dotScale0;
        var squashX = 1;
        var squashY = 1;

        if (t <= T_HOLD) {
          dx = startDotX;
          dy = startDotY;
        } else if (t <= T_DROP) {
          var u = (t - T_HOLD) / (T_DROP - T_HOLD);
          dx = startDotX;
          dy = startDotY + (floorY - startDotY) * (u * u);
          squashX = 1 - u * 0.06;
          squashY = 1 + u * 0.08;
        } else if (t <= T_BOUNCE) {
          var ub = (t - T_DROP) / (T_BOUNCE - T_DROP);
          dx = startDotX + vxGlide * (t - T_DROP);
          dy = floorY - 4 * bounceH * ub * (1 - ub);
          if (ub < 0.18) {
            var sq = 1 - ub / 0.18;
            squashX = 1 + sq * 0.22;
            squashY = 1 - sq * 0.24;
          }
        } else if (t <= T_GLIDE) {
          dx = startDotX + vxGlide * (t - T_DROP);
          dy = floorY;
          var ug = (t - T_BOUNCE) / (T_GLIDE - T_BOUNCE);
          if (ug < 0.12) {
            var sq2 = 1 - ug / 0.12;
            squashX = 1 + sq2 * 0.12;
            squashY = 1 - sq2 * 0.12;
          }
          dScale = dotScale0 + (1 - dotScale0) * (ug * 0.35);
        } else if (t <= T_ARC) {
          var ua = (t - T_GLIDE) / arcDur;
          dx = hermite(glideEndX, m.targetX, vxGlide * arcDur * 0.65, 0, ua);
          var peakU = 0.62;
          if (ua <= peakU) {
            var up = ua / peakU;
            var rise = 1 - Math.pow(1 - up, 2);
            dy = floorY + (apexY - floorY) * rise;
          } else {
            var ud = (ua - peakU) / (1 - peakU);
            dy = apexY + (m.targetY - apexY) * (ud * ud);
          }
          dScale = dotScale0 + (1 - dotScale0) * (0.35 + ua * 0.65);
          var stretch = Math.sin(ua * Math.PI) * 0.06;
          squashX = 1 - stretch * 0.7;
          squashY = 1 + stretch;
        } else {
          dx = m.targetX;
          dy = m.targetY;
          dScale = 1;
          var ul = clamp01((t - T_ARC) / (T_END - T_ARC));
          var impactPulse = ul < 0.22 ? Math.sin((ul / 0.22) * Math.PI) : 0;
          squashX = 1 + impactPulse * 0.1;
          squashY = 1 - impactPulse * 0.1;
        }

        dotSetX(dx - m.targetX);
        dotSetY(dy - m.targetY);
        dotSetSX(dScale * squashX);
        dotSetSY(dScale * squashY);

        // Letterpress nudge as dot rolls under fernanda (desktop/tablet only).
        if (!isMobile && t >= T_DROP + 0.02 && t <= T_GLIDE + 0.08) {
          for (var i = 0; i < charOffsets.length; i++) {
            var ch = charOffsets[i];
            var chScreenX = fernFinalLeft + curFernDx + ch.relCenter * curFernS;
            var dist = Math.abs(dx - chScreenX);
            var hitR = ch.radius * curFernS;
            if (dist < hitR && t <= T_GLIDE) {
              var lift = -liftPx * 0.5 * (1 + Math.cos(Math.PI * dist / hitR));
              charSetYs[i](lift);
            } else {
              charSetYs[i](0);
            }
          }
        } else if (!isMobile && t > T_GLIDE + 0.08) {
          for (var j = 0; j < charSetYs.length; j++) charSetYs[j](0);
        }

        // Stem 3% compression + single upright recovery on landing.
        if (t >= T_ARC) {
          var ui = clamp01((t - T_ARC) / (T_END - T_ARC));
          var stemScale = 1;
          if (ui < 0.2) {
            stemScale = 1 - 0.03 * Math.sin((ui / 0.2) * (Math.PI / 2));
          } else {
            var ur = (ui - 0.2) / 0.8;
            stemScale = 0.97 + 0.03 * (1 - Math.pow(1 - ur, 3));
          }
          stemSetSY(stemScale);

          var metaE = easeOutPower3(ui);
          var metaY = 8 * (1 - metaE);
          asideSetY(metaY);
          asideSetO(metaE);
          metaSetY(metaY);
          metaSetO(metaE);
        } else {
          stemSetSY(1);
          asideSetY(8);
          asideSetO(0);
          metaSetY(8);
          metaSetO(0);
        }
      };

      var state = { t: 0 };
      evalFrame(0);
      html.classList.remove('hero-intro');
      html.classList.add('hero-intro-playing');
      isIntroRunning = true;
      attachSkipListeners(vw, vh);

      var tl = gsap.timeline({
        onComplete: finishIntroImmediate
      });
      tl.to(state, {
        t: T_END,
        duration: T_END,
        ease: 'none',
        onUpdate: function () {
          evalFrame(state.t);
        }
      });
      activeIntroTl = tl;
    };

    var playDotHop = function () {
      if (!MOTION || isIntroRunning) return;
      if (activeHopTl) {
        activeHopTl.kill();
        activeHopTl = null;
        gsap.set([hDot, hIStem], { clearProps: 'transform' });
      }
      var m = syncDotToSlot();
      var hopH = Math.max(18, m.fontSize * 0.34);
      var tl = gsap.timeline({
        onComplete: function () {
          gsap.set([hDot, hIStem], { clearProps: 'transform' });
          activeHopTl = null;
        }
      });
      tl.to(hDot, { y: -hopH, scaleX: 0.94, scaleY: 1.07, duration: 0.16, ease: 'power2.out' })
        .to(hDot, { y: 0, scaleX: 1.08, scaleY: 0.92, duration: 0.14, ease: 'power2.in' })
        .to(hIStem, { scaleY: 0.97, duration: 0.05, ease: 'power1.out' }, '<+=0.11')
        .to(hDot, { scaleX: 1, scaleY: 1, duration: 0.14, ease: 'power2.out' })
        .to(hIStem, { scaleY: 1, duration: 0.18, ease: 'back.out(2)' }, '<');
      activeHopTl = tl;
    };

    var navMark = $('.nav__mark[href="#top"]');
    if (navMark) {
      navMark.addEventListener('click', function () {
        if (!MOTION || isIntroRunning) return;
        var y = window.scrollY || window.pageYOffset;
        if (y <= 120) playDotHop();
        else setTimeout(playDotHop, 460);
      });
    }

    var startWhenFontsReady = function () {
      if (!html.classList.contains('hero-intro') || !MOTION) {
        setHeroFinalClasses();
        syncDotToSlot();
        return;
      }
      var settled = false;
      var done = function (canAnimate: boolean) {
        if (settled) return;
        settled = true;
        if (canAnimate && (window.scrollY || 0) <= 8 && !window.location.hash) {
          runIntro();
        } else {
          finishIntroImmediate();
        }
      };

      var fontReadyPromise = ('fonts' in document) ? document.fonts.ready : Promise.resolve();
      var timer = window.setTimeout(function () { done(false); }, 350);
      fontReadyPromise.then(function () {
        window.clearTimeout(timer);
        done(true);
      }).catch(function () {
        window.clearTimeout(timer);
        done(false);
      });
    };

    window.addEventListener('pageshow', function (e) {
      if (e.persisted && isIntroRunning) finishIntroImmediate();
      else if (e.persisted) {
        setHeroFinalClasses();
        syncDotToSlot();
      }
    });

    var heroResizeTimer: ReturnType<typeof setTimeout> | null = null;
    window.addEventListener('resize', function () {
      if (heroResizeTimer) clearTimeout(heroResizeTimer);
      heroResizeTimer = setTimeout(function () {
        if (!isIntroRunning) syncDotToSlot();
      }, 120);
    }, { passive: true });
    if ('fonts' in document) {
      document.fonts.ready.then(function () {
        if (!isIntroRunning) syncDotToSlot();
      });
    }

    startWhenFontsReady();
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
