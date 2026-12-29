import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { sound } from './audio';
import { STACK } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

// Studio Grotesk main script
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

  // Stack evidence interaction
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
        // Preview hovered stack; locked active stack remains visibly active
        renderEvidence(i);
      });

      el.addEventListener('mouseleave', function () {
        // Return evidence to locked active stack (or reset if none locked)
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
          // Toggle off
          lockedIndex = null;
          updateActiveClasses();
          renderEvidence(null);
        } else {
          // Lock active selection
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

  // Split words for text animation
  $$('[data-split]').forEach(function (el) {
    if (el.querySelector('.word')) return;
    var words = (el.textContent || '').trim().split(/\s+/);
    el.innerHTML = words.map(function (w, i) {
      return '<span class="word"><span style="--d:' + (i * 45) + 'ms">' + esc(w) + '</span></span>';
    }).join(' ');
  });

  // Scroll reveals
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

  // Hero intro (non-blocking, no splash delay or UA sniffing)
  var loader = $('[data-loader]');
  var heroTitle = $('[data-hero-title]');

  if (heroTitle) {
    $$('.hero__line > span', heroTitle).forEach(function (s, i) {
      s.style.setProperty('--d', (i * 95) + 'ms');
    });
  }

  function startHero() {
    var heroEl = $('.hero');
    if (heroEl) heroEl.classList.add('is-pushed');
    if (heroTitle) heroTitle.classList.add('is-in');
    $$('.hero [data-fade]').forEach(function (el, i) {
      el.style.setProperty('--d', (150 + i * 90) + 'ms');
      el.classList.add('is-in');
    });
  }

  if (loader) loader.classList.add('is-ready', 'is-out', 'is-done');
  startHero();

  // Pointer spotlight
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

  /* ---------------------------------------------------------------
     CLOCK
     --------------------------------------------------------------- */
  var clocks = $$('[data-clock]');
  if (clocks.length) {
    var tick = function () {
      var t = new Date().toLocaleTimeString('en-GB', {
        timeZone: 'Asia/Jakarta', hour12: false,
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      });
      clocks.forEach(function (c) { c.textContent = t + ' WIB'; });
    };
    tick();
    setInterval(tick, 1000);
  }

  // Nav & mobile menu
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

  // Contact form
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

    var syncInquiryType = function (value?: string | null) {
      var picked = value !== undefined ? value : getSelectedInquiry();
      var isFreelance = picked === 'Freelance project';
      freelanceFields.forEach(function (wrap) {
        wrap.hidden = !isFreelance;
        $$('select, input, textarea', wrap).forEach(function (ctrl) {
          (ctrl as HTMLSelectElement | HTMLInputElement | HTMLTextAreaElement).disabled = !isFreelance;
        });
      });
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
      setTimeout(function () { syncInquiryType(null); }, 0);
    });

    var formMountedAt = Date.now();
    var SUBMIT_COOLDOWN_MS = 60000;
    var COOLDOWN_KEY = 'rv_cf_last_submit';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form) return;

      // Rate limiting: 60-second cooldown per client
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

      // Time-trap anti-bot: submissions under 2 seconds from mount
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

    /* Quick inquiry pre-fill from Services cards */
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

    /* 1-Click Copy Email to Clipboard */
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

  // Hero video canvas text mask
  var heroMask = $('[data-hero-mask]') as HTMLElement | null;
  var heroVideo = $('[data-hero-video]') as HTMLVideoElement | null;
  var heroCanvas = $('[data-hero-canvas]') as HTMLCanvasElement | null;
  var heroTitleEl = $('[data-hero-title]') as HTMLElement | null;

  if (heroMask && heroVideo && heroCanvas && heroTitleEl && MOTION) {
    var ctx = heroCanvas.getContext('2d', { alpha: true });
    var lineSpans = Array.from(heroTitleEl.querySelectorAll('.hero__line > span')) as HTMLElement[];
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var isCanvasReady = false;
    var isAnimDone = false;

    interface TextSpanCache {
      text: string;
      font: string;
      letterSpacing?: string;
      align?: CanvasTextAlign;
      x: number;
      y: number;
      width: number;
      height: number;
      delay: number;
    }
    var textCache: TextSpanCache[] = [];

    var titleEl = heroTitleEl;
    var videoEl = heroVideo;
    var updateMetrics = function () {
      if (!heroMask || !titleEl) return;
      var maskRect = heroMask.getBoundingClientRect();
      var isCenter = window.getComputedStyle(titleEl).textAlign === 'center';
      textCache = lineSpans.map(function (span, i) {
        var box = span.parentElement || span;
        var boxRect = box.getBoundingClientRect();
        var style = window.getComputedStyle(span);
        var x = isCenter ? (boxRect.left - maskRect.left + boxRect.width / 2) : (boxRect.left - maskRect.left);
        return {
          text: span.textContent || '',
          font: style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily,
          letterSpacing: ('letterSpacing' in style) ? (style as any).letterSpacing : undefined,
          align: (isCenter ? 'center' : 'left') as CanvasTextAlign,
          x: x,
          y: boxRect.top - maskRect.top,
          width: boxRect.width,
          height: boxRect.height,
          delay: i * 95
        };
      });
    };

    var posterImg: HTMLImageElement | null = null;
    var posterUrl = heroVideo.getAttribute('poster') || heroVideo.poster;
    if (posterUrl) {
      posterImg = new Image();
      posterImg.src = posterUrl;
    }

    // Exact cubic-bezier(.22, 1, .36, 1) solver matching CSS var(--ease)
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

    var heroStartTime = 0;
    var startCanvasMotion = function () {
      if (heroStartTime === 0) {
        heroStartTime = performance.now();
      }
    };

    if (titleEl.classList.contains('is-in')) {
      startCanvasMotion();
    } else {
      var heroObs = new MutationObserver(function () {
        if (titleEl.classList.contains('is-in')) {
          heroObs.disconnect();
          startCanvasMotion();
        }
      });
      heroObs.observe(titleEl, { attributes: true, attributeFilter: ['class'] });
    }

    var resizeCanvas = function () {
      if (!heroMask || !heroCanvas) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = heroMask.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      heroCanvas.width = Math.round(rect.width * dpr);
      heroCanvas.height = Math.round(rect.height * dpr);
      heroCanvas.style.width = rect.width + 'px';
      heroCanvas.style.height = rect.height + 'px';
      updateMetrics();
    };

    var renderMask = function () {
      var context = ctx;
      if (!context || !heroMask || !heroCanvas || !heroVideo || !heroTitleEl) return;
      var cWidth = heroCanvas.width / dpr;
      var cHeight = heroCanvas.height / dpr;

      if (cWidth === 0 || cHeight === 0) {
        requestAnimationFrame(renderMask);
        return;
      }

      context.save();
      context.scale(dpr, dpr);
      context.clearRect(0, 0, cWidth, cHeight);

      // 1. Draw Text as Destination Mask with staggered line slide
      var now = performance.now();
      isAnimDone = (heroStartTime === 1) || (heroStartTime > 0 && now - heroStartTime > 1350);

      for (var i = 0; i < textCache.length; i++) {
        var item = textCache[i];
        var currentY = item.y;

        if (!isAnimDone && heroStartTime > 0) {
          var elapsed = now - heroStartTime - item.delay;
          if (elapsed < 0) {
            continue;
          }
          var p = Math.min(1, elapsed / 1050);
          var eased = easeOutStudio(p);
          currentY = item.y + (1 - eased) * (item.height * 1.1);
        } else if (heroStartTime === 0) {
          continue;
        }

        context.save();
        context.beginPath();
        if (item.align === 'center') {
          context.rect(0, item.y, cWidth, item.height + 2);
        } else {
          context.rect(item.x, item.y, item.width, item.height + 2);
        }
        context.clip();
        context.font = item.font;
        context.fillStyle = '#ffffff';
        context.textBaseline = 'top';
        context.textAlign = item.align || 'left';
        if (item.letterSpacing && 'letterSpacing' in context) {
          (context as any).letterSpacing = item.letterSpacing;
        }
        context.fillText(item.text, item.x, currentY);
        context.restore();
      }

      // Composite video or poster image into text glyphs
      var hasVideo = heroVideo.readyState >= 2;
      var hasPoster = !!(posterImg && posterImg.complete && posterImg.naturalWidth > 0);

      if (hasVideo || hasPoster) {
        context.globalCompositeOperation = 'source-in';

        var sourceMedia: CanvasImageSource = hasVideo ? heroVideo : (posterImg as HTMLImageElement);
        var vw = (hasVideo ? heroVideo.videoWidth : (posterImg as HTMLImageElement).naturalWidth) || 16;
        var vh = (hasVideo ? heroVideo.videoHeight : (posterImg as HTMLImageElement).naturalHeight) || 9;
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

        context.drawImage(sourceMedia, drawX, drawY, drawW, drawH);
        context.globalCompositeOperation = 'source-over';

        if (!isCanvasReady) {
          var isMidAnimation = !isAnimDone && heroStartTime > 0 && (now - heroStartTime < 1150);
          if (!isMidAnimation) {
            isCanvasReady = true;
            heroMask.classList.add('is-canvas-ready');
          }
        }
      }

      context.restore();
      if (isHeroActive) {
        rafId = requestAnimationFrame(renderMask);
      }
    };

    var isHeroActive = true;
    var rafId = 0;
    var scheduleRender = function () {
      if (isHeroActive && !rafId) {
        rafId = requestAnimationFrame(renderMask);
      }
    };

    var heroScrollObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        isHeroActive = e.isIntersecting;
        if (isHeroActive) {
          if (videoEl) videoEl.play().catch(function () {});
          scheduleRender();
        } else {
          if (videoEl) videoEl.pause();
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }
      });
    }, { rootMargin: '60px 0px 60px 0px', threshold: 0 });
    heroScrollObs.observe(heroMask);

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    if ('fonts' in document) {
      document.fonts.ready.then(function () {
        if (!isAnimDone && heroStartTime > 0 && (performance.now() - heroStartTime < 1200)) {
          setTimeout(resizeCanvas, 1200);
        } else {
          resizeCanvas();
        }
      });
    }

    heroVideo.preload = 'auto';
    var playPromise = heroVideo.play();
    if (playPromise && playPromise.catch) {
      playPromise.catch(function () {});
    }

    scheduleRender();
  } else if (heroVideo) {
    heroVideo.pause();
    heroVideo.removeAttribute('autoplay');
  }

  /* ---------- page transition curtain ---------- */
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
      try {
        sessionStorage.setItem('rv-visited', '1');
      } catch (err) {}
      if (curtain) {
        curtain.classList.add('is-cover');
        requestAnimationFrame(function () { if (curtain) curtain.classList.add('is-on'); });
      }
      setTimeout(function () { if (href) window.location.href = href; }, 560);
    });
  }

  /* ---------- background warms on the human sections ---------- */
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

  // Motion enhancements (GSAP)
  if (!MOTION) return;

  // Smooth scroll (desktop)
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

  // Section rail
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

  // Responsive animations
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
