/* ==========================================================================
   SUMA BIRADAR — FUTURISTIC PORTFOLIO INTERACTIVITY
   Three.js Blue-Violet Particles · Scroll Timeline · Theme · Form Handling
========================================================================== */

(() => {
  'use strict';

  /**
   * Optional Formspree / Web3Forms endpoint for live email delivery.
   * Leave empty ('') to use client-side validation + mailto fallback.
   * Example: 'https://formspree.io/f/your_form_id'
   */
  const CONTACT_ENDPOINT = '';
  const CONTACT_RECIPIENT = 'sumamallangoudabirdar@gmail.com';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     DOM Helpers & Toast
  ------------------------------------------------------------------------ */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const toastEl = $('#toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2800);
  }

  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      showToast(successMsg);
    } catch {
      showToast('Unable to copy automatically — please copy manually.');
    }
  }

  /* ------------------------------------------------------------------------
     Theme Toggle (Dark / Light)
  ------------------------------------------------------------------------ */
  const rootEl = document.documentElement;
  const themeToggleBtn = $('#theme-toggle');
  const metaThemeColor = $('meta[name="theme-color"]');
  const THEME_STORAGE_KEY = 'suma-portfolio-theme';

  function applyTheme(theme) {
    rootEl.setAttribute('data-theme', theme);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme === 'dark' ? '#040407' : '#f4f6fc');
    }
  }

  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark') {
      applyTheme(savedTheme);
    }
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const nextTheme = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch {
        // Ignore storage error
      }
      showToast(nextTheme === 'dark' ? 'Dark futuristic mode enabled' : 'Light mode enabled');
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
  ------------------------------------------------------------------------ */
  const mobileMenuBtn = $('#mobile-menu-btn');
  const mobileDrawer = $('#mobile-drawer');

  function setMobileMenu(open) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    mobileMenuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    mobileDrawer.classList.toggle('is-open', open);
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen);
    });

    $$('.mobile-nav-link', mobileDrawer).forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    document.addEventListener('click', (event) => {
      if (
        mobileDrawer.classList.contains('is-open') &&
        !mobileDrawer.contains(event.target) &&
        !mobileMenuBtn.contains(event.target)
      ) {
        setMobileMenu(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Spy, Sticky Header, Timeline Progress & Back-to-Top
  ------------------------------------------------------------------------ */
  const headerEl = $('#site-header');
  const backToTopBtn = $('#back-to-top');
  const navLinks = $$('.nav-link');
  const sections = $$('main section[id]');
  const timelineEl = $('#experience-timeline');
  const timelineProgressEl = $('#timeline-progress');

  let scrollTicking = false;

  function updateOnScroll() {
    scrollTicking = false;
    const scrollY = window.scrollY;

    if (headerEl) {
      headerEl.classList.toggle('is-scrolled', scrollY > 24);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', scrollY > 520);
    }

    // Active nav highlight
    let currentId = 'home';
    const offset = 150;
    sections.forEach((sec) => {
      if (scrollY >= sec.offsetTop - offset) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('is-active', target === currentId);
    });

    // Animated experience timeline beam
    if (timelineEl && timelineProgressEl) {
      const rect = timelineEl.getBoundingClientRect();
      const viewportMid = window.innerHeight * 0.65;
      const total = rect.height || 1;
      const progressed = Math.min(Math.max((viewportMid - rect.top) / total, 0), 1);
      timelineProgressEl.style.height = `${Math.round(progressed * 100)}%`;
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateOnScroll);
      }
    },
    { passive: true }
  );
  updateOnScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Animations
  ------------------------------------------------------------------------ */
  const revealEls = $$('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     Floating Code Editor Tabs & Copy Snippet
  ------------------------------------------------------------------------ */
  const codeTabs = $$('.code-tab');
  const codeBlocks = $$('.code-block');
  const copyCodeBtn = $('#copy-code-btn');

  codeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetKey = tab.dataset.tab;
      codeTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      codeBlocks.forEach((block) => {
        const match = block.id === `code-tab-${targetKey}`;
        block.classList.toggle('is-active', match);
        block.hidden = !match;
      });
    });
  });

  if (copyCodeBtn) {
    copyCodeBtn.addEventListener('click', () => {
      const activeBlock = $('.code-block.is-active');
      if (!activeBlock) return;
      // Strip two-digit line numbers before copying
      const cleanCode = activeBlock.innerText
        .split('\n')
        .map((line) => line.replace(/^\d{2}\s?/, ''))
        .join('\n')
        .trim();
      copyToClipboard(cleanCode, 'Code snippet copied to clipboard');
    });
  }

  /* ------------------------------------------------------------------------
     Desktop Custom Cursor & Subtle Hero Parallax / Card Tilt
  ------------------------------------------------------------------------ */
  const cursorDot = $('#cursor-dot');
  const cursorRing = $('#cursor-ring');
  const silhouetteStage = $('#silhouette-stage');
  const heroSection = $('#home');

  if (isFinePointer && !prefersReducedMotion && cursorDot && cursorRing) {
    document.body.classList.add('has-custom-cursor');
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    window.addEventListener(
      'mousemove',
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursorDot.style.transform = `translate3d(${mouseX - 3.5}px, ${mouseY - 3.5}px, 0)`;
      },
      { passive: true }
    );

    const interactiveSelector = 'a, button, input, textarea, summary, .project-card, .cert-card';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelector)) {
        document.body.classList.add('cursor-hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelector)) {
        document.body.classList.remove('cursor-hover');
      }
    });

    function animateCursor() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.transform = `translate3d(${ringX - 17}px, ${ringY - 17}px, 0)`;
      requestAnimationFrame(animateCursor);
    }
    requestAnimationFrame(animateCursor);
  }

  if (isFinePointer && !prefersReducedMotion && heroSection && silhouetteStage) {
    heroSection.addEventListener(
      'mousemove',
      (e) => {
        const rect = heroSection.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        silhouetteStage.style.transform = `translate3d(${nx * 14}px, ${ny * 12}px, 0)`;
      },
      { passive: true }
    );
    heroSection.addEventListener('mouseleave', () => {
      silhouetteStage.style.transform = 'translate3d(0, 0, 0)';
    });
  }

  if (isFinePointer && !prefersReducedMotion) {
    $$('.project-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 4.5).toFixed(2)}deg) rotateY(${(x * 4.5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     Experience & Achievements, Project & Certification Category Filtering
  ------------------------------------------------------------------------ */
  const expFilterBtns = $$('.exp-filter-btn');
  const expGroups = $$('.exp-category-block');

  expFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetGroup = btn.dataset.expFilter;
      expFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      expGroups.forEach((group) => {
        const match = targetGroup === 'all' || group.dataset.expGroup === targetGroup;
        group.classList.toggle('is-hidden', !match);
      });
    });
  });

  const filterBtns = $$('.project-filters .filter-btn');
  const projectCards = $$('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      projectCards.forEach((card) => {
        const match = category === 'all' || card.dataset.category === category;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  const certFilterBtns = $$('.cert-filter-btn');
  const certCards = $$('.cert-card');

  certFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.certFilter;
      certFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      certCards.forEach((card) => {
        const cats = (card.dataset.certCategory || '').split(/\s+/);
        const match = category === 'all' || cats.includes(category);
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* ------------------------------------------------------------------------
     Certificate Lightbox (Larger View + New Tab) & Placeholder Link Modal
  ------------------------------------------------------------------------ */
  const modalBackdrop = $('#preview-modal');
  const modalPanel = modalBackdrop?.querySelector('.modal-panel');
  const modalTitle = $('#modal-title');
  const modalBody = $('#modal-body');
  const modalCloseBtn = $('#modal-close-btn');
  let lastFocusedEl = null;
  let activeCertModalIdx = -1;

  function openModal(title, contentNode, isCertModal = false) {
    if (!modalBackdrop || !modalTitle || !modalBody) return;
    lastFocusedEl = document.activeElement;
    modalTitle.textContent = title;
    modalBody.innerHTML = '';
    modalBody.appendChild(contentNode);
    modalPanel?.classList.toggle('is-cert-modal', isCertModal);
    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    modalCloseBtn?.focus();
  }

  function closeModal() {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.hidden = true;
    modalPanel?.classList.remove('is-cert-modal');
    activeCertModalIdx = -1;
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function getVisibleCertPreviewButtons() {
    return certCards
      .filter((card) => !card.classList.contains('is-hidden'))
      .map((card) => card.querySelector('.cert-preview-btn'))
      .filter(Boolean);
  }

  function openCertAtIndex(index) {
    const visibleBtns = getVisibleCertPreviewButtons();
    if (!visibleBtns.length) return;

    const normalized = ((index % visibleBtns.length) + visibleBtns.length) % visibleBtns.length;
    activeCertModalIdx = normalized;

    const btn = visibleBtns[normalized];
    const src = btn.dataset.certSrc || '';
    const title = btn.dataset.certTitle || 'Certificate Preview';

    const stage = document.createElement('div');
    stage.className = 'cert-modal-stage';

    const img = document.createElement('img');
    img.src = src;
    img.alt = title;

    const bar = document.createElement('div');
    bar.className = 'cert-modal-bar';

    const nav = document.createElement('div');
    nav.className = 'cert-modal-nav';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'cert-modal-btn';
    prevBtn.textContent = '← Previous';
    prevBtn.addEventListener('click', () => openCertAtIndex(activeCertModalIdx - 1));

    const counter = document.createElement('span');
    counter.className = 'cert-modal-counter';
    counter.textContent = `${normalized + 1} / ${visibleBtns.length}`;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'cert-modal-btn';
    nextBtn.textContent = 'Next →';
    nextBtn.addEventListener('click', () => openCertAtIndex(activeCertModalIdx + 1));

    nav.append(prevBtn, counter, nextBtn);

    const newTabLink = document.createElement('a');
    newTabLink.href = src;
    newTabLink.target = '_blank';
    newTabLink.rel = 'noopener noreferrer';
    newTabLink.className = 'cert-modal-btn cert-modal-btn--primary';
    newTabLink.textContent = 'Open in New Tab ↗';

    bar.append(nav, newTabLink);
    stage.append(img, bar);
    openModal(title, stage, true);
  }

  certCards.forEach((card) => {
    const previewBtn = card.querySelector('.cert-preview-btn');
    const bodyEl = card.querySelector('.cert-card__body');
    if (!previewBtn) return;

    const openHandler = () => {
      const visibleBtns = getVisibleCertPreviewButtons();
      const idx = visibleBtns.indexOf(previewBtn);
      if (idx !== -1) openCertAtIndex(idx);
    };

    previewBtn.addEventListener('click', openHandler);

    if (bodyEl && previewBtn.dataset.certSrc) {
      const actions = document.createElement('div');
      actions.className = 'cert-card__actions';

      const zoomBtn = document.createElement('button');
      zoomBtn.type = 'button';
      zoomBtn.className = 'cert-action-btn cert-action-btn--primary';
      zoomBtn.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6" stroke-linecap="round"/></svg><span>Larger View</span>';
      zoomBtn.addEventListener('click', openHandler);

      const newTab = document.createElement('a');
      newTab.href = previewBtn.dataset.certSrc;
      newTab.target = '_blank';
      newTab.rel = 'noopener noreferrer';
      newTab.className = 'cert-action-btn';
      newTab.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>New Tab</span>';

      actions.append(zoomBtn, newTab);
      bodyEl.appendChild(actions);
    }
  });

  $$('.placeholder-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const projectName = link.dataset.project || 'Project';
      const kind = link.dataset.kind || 'Link';

      const wrapper = document.createElement('div');
      wrapper.className = 'modal-note';

      const p1 = document.createElement('p');
      p1.textContent = `This ${kind} button for "${projectName}" is ready for your actual repository or deployment link so no placeholder or fabricated URL is published.`;

      const p2 = document.createElement('p');
      p2.innerHTML = `Paste your real URL into <code>href="..."</code> on this project card in <code>index.html</code> and remove the <code>placeholder-link</code> class.`;

      wrapper.append(p1, p2);
      openModal(`${projectName} · ${kind}`, wrapper, false);
    });
  });

  modalCloseBtn?.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      setMobileMenu(false);
    } else if (modalBackdrop && !modalBackdrop.hidden && activeCertModalIdx !== -1) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        openCertAtIndex(activeCertModalIdx - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        openCertAtIndex(activeCertModalIdx + 1);
      }
    }
  });

  /* ------------------------------------------------------------------------
     Contact Section: Copy Email & Form Submission
  ------------------------------------------------------------------------ */
  const copyEmailBtn = $('#copy-email-btn');
  const contactForm = $('#contact-form');
  const formFeedback = $('#form-feedback');
  const mailtoFallbackBtn = $('#mailto-fallback-btn');
  const submitBtn = $('#contact-submit-btn');

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      copyToClipboard(CONTACT_RECIPIENT, 'Email address copied to clipboard');
    });
  }

  function buildMailtoHref(name, email, subject, message) {
    const bodyLines = [
      name ? `From: ${name}` : '',
      email ? `Reply-To: ${email}` : '',
      '',
      message || ''
    ]
      .filter((line, idx) => line !== '' || idx === 2)
      .join('\n');

    return `mailto:${CONTACT_RECIPIENT}?subject=${encodeURIComponent(
      subject || 'Portfolio Inquiry'
    )}&body=${encodeURIComponent(bodyLines)}`;
  }

  if (mailtoFallbackBtn) {
    mailtoFallbackBtn.addEventListener('click', () => {
      const name = $('#contact-name')?.value.trim() || '';
      const email = $('#contact-email')?.value.trim() || '';
      const subject = $('#contact-subject')?.value.trim() || '';
      const message = $('#contact-message')?.value.trim() || '';
      window.location.href = buildMailtoHref(name, email, subject, message);
    });
  }

  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      formFeedback.textContent = '';
      formFeedback.className = 'form-feedback';

      const nameInput = $('#contact-name');
      const emailInput = $('#contact-email');
      const subjectInput = $('#contact-subject');
      const messageInput = $('#contact-message');

      const fields = [nameInput, emailInput, subjectInput, messageInput];
      fields.forEach((f) => f?.classList.remove('is-invalid'));

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const subject = subjectInput.value.trim();
      const message = messageInput.value.trim();
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      let hasError = false;
      if (!name) {
        nameInput.classList.add('is-invalid');
        hasError = true;
      }
      if (!emailValid) {
        emailInput.classList.add('is-invalid');
        hasError = true;
      }
      if (!subject) {
        subjectInput.classList.add('is-invalid');
        hasError = true;
      }
      if (message.length < 6) {
        messageInput.classList.add('is-invalid');
        hasError = true;
      }

      if (hasError) {
        formFeedback.textContent = 'Please complete all fields with a valid email and message.';
        formFeedback.classList.add('is-error');
        return;
      }

      if (CONTACT_ENDPOINT) {
        try {
          if (submitBtn) submitBtn.disabled = true;
          formFeedback.textContent = 'Sending message...';

          const response = await fetch(CONTACT_ENDPOINT, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json'
            },
            body: JSON.stringify({ name, email, subject, message })
          });

          if (!response.ok) {
            throw new Error('Delivery endpoint returned an error');
          }

          formFeedback.textContent = 'Message sent successfully. Thank you for reaching out!';
          formFeedback.classList.add('is-success');
          contactForm.reset();
          showToast('Message delivered!');
        } catch {
          formFeedback.textContent =
            'Could not send via endpoint right now. Click "Open Email App" to email directly.';
          formFeedback.classList.add('is-error');
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      } else {
        formFeedback.textContent =
          'Form validated! Live delivery is in demo mode — click "Open Email App" or configure CONTACT_ENDPOINT in script.js.';
        formFeedback.classList.add('is-success');
        showToast('Ready to send via Email App');
      }
    });
  }

  /* ------------------------------------------------------------------------
     Interactive Three.js Blue-Violet Particle Effect + Silhouette Field
     (Automatically falls back to lightweight 2D Canvas if WebGL/CDN unavailable)
  ------------------------------------------------------------------------ */
  function initHeroParticles() {
    const canvas = $('#hero-particles');
    if (!canvas) return;

    const isMobileViewport = window.innerWidth < 768;

    if (typeof window.THREE === 'undefined') {
      initFallback2DParticles(canvas, isMobileViewport);
      return;
    }

    try {
      const THREE = window.THREE;
      const scene = new THREE.Scene();

      const width = canvas.clientWidth || window.innerWidth;
      const height = canvas.clientHeight || window.innerHeight;
      const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
      camera.position.z = isMobileViewport ? 310 : 250;

      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isMobileViewport,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.5 : 2));
      renderer.setSize(width, height, false);

      // Helper to generate soft glowing circular sprite texture
      function createGlowTexture() {
        const spriteCanvas = document.createElement('canvas');
        spriteCanvas.width = 64;
        spriteCanvas.height = 64;
        const ctx = spriteCanvas.getContext('2d');
        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.28, 'rgba(165, 180, 252, 0.85)');
        grad.addColorStop(0.65, 'rgba(99, 102, 241, 0.22)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(spriteCanvas);
      }

      const particleSprite = createGlowTexture();
      const palette = [
        new THREE.Color('#38bdf8'), // electric cyan
        new THREE.Color('#3b82f6'), // bright blue
        new THREE.Color('#2563eb'), // electric blue
        new THREE.Color('#60a5fa'), // sky blue
        new THREE.Color('#0ea5e9')  // cyan blue
      ];

      // Subtle, calm ambient starfield (replaces flashy particle cloud)
      const ambientCount = prefersReducedMotion ? 70 : isMobileViewport ? 85 : 160;
      const ambientGeo = new THREE.BufferGeometry();
      const ambientPos = new Float32Array(ambientCount * 3);
      const ambientCol = new Float32Array(ambientCount * 3);

      for (let i = 0; i < ambientCount; i++) {
        const i3 = i * 3;
        ambientPos[i3] = (Math.random() - 0.5) * 440;
        ambientPos[i3 + 1] = (Math.random() - 0.5) * 280;
        ambientPos[i3 + 2] = (Math.random() - 0.5) * 220;

        const c = palette[i % palette.length];
        ambientCol[i3] = c.r;
        ambientCol[i3 + 1] = c.g;
        ambientCol[i3 + 2] = c.b;
      }

      ambientGeo.setAttribute('position', new THREE.BufferAttribute(ambientPos, 3));
      ambientGeo.setAttribute('color', new THREE.BufferAttribute(ambientCol, 3));

      const ambientMat = new THREE.PointsMaterial({
        size: isMobileViewport ? 1.8 : 2.0,
        map: particleSprite,
        vertexColors: true,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });

      const ambientPoints = new THREE.Points(ambientGeo, ambientMat);
      scene.add(ambientPoints);

      let targetRotX = 0;
      let targetRotY = 0;

      if (isFinePointer && !prefersReducedMotion) {
        window.addEventListener(
          'mousemove',
          (e) => {
            const pointerX = (e.clientX / window.innerWidth) * 2 - 1;
            const pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
            targetRotY = pointerX * 0.08;
            targetRotX = pointerY * 0.05;
          },
          { passive: true }
        );
      }

      function handleResize() {
        const newW = canvas.clientWidth || window.innerWidth;
        const newH = canvas.clientHeight || window.innerHeight;
        camera.aspect = newW / newH;
        camera.updateProjectionMatrix();
        renderer.setSize(newW, newH, false);
      }

      window.addEventListener('resize', handleResize);

      if (prefersReducedMotion) {
        renderer.render(scene, camera);
        return;
      }

      let rafId = null;

      function animate() {
        ambientPoints.rotation.y += 0.00025;
        ambientPoints.rotation.x += (targetRotX - ambientPoints.rotation.x) * 0.02;
        ambientPoints.rotation.y += (targetRotY - ambientPoints.rotation.y) * 0.015;

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      }

      // Pause WebGL loop when tab is hidden to save battery
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!document.hidden && !rafId) {
          rafId = requestAnimationFrame(animate);
        }
      });

      rafId = requestAnimationFrame(animate);
    } catch {
      initFallback2DParticles(canvas, isMobileViewport);
    }
  }

  function initFallback2DParticles(canvas, isMobileViewport) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const count = prefersReducedMotion ? 40 : isMobileViewport ? 50 : 100;
    const colors = ['#38bdf8', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7'];
    let width = 0;
    let height = 0;

    function resize() {
      width = canvas.width = canvas.clientWidth || window.innerWidth;
      height = canvas.height = canvas.clientHeight || window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const dots = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: 1.2 + Math.random() * 2,
      color: colors[idx % colors.length]
    }));

    function draw() {
      ctx.clearRect(0, 0, width, height);
      dots.forEach((d) => {
        if (!prefersReducedMotion) {
          d.x = (d.x + d.vx + width) % width;
          d.y = (d.y + d.vy + height) % height;
        }
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = d.color;
        ctx.globalAlpha = 0.65;
        ctx.fill();
      });
      if (!prefersReducedMotion) {
        requestAnimationFrame(draw);
      }
    }
    draw();
  }

  /* ------------------------------------------------------------------------
     Interactive Technology Grid (My Tech Universe — #skills)
  ------------------------------------------------------------------------ */
  function initTechUniverseGrid() {
    const gridContainer = $('#tech-universe-grid');
    if (!gridContainer) return;

    const TECH_CATEGORIES = [
      {
        key: 'programming',
        title: 'Programming Languages',
        catLabel: 'PROGRAMMING LANGUAGES',
        colsClass: 'tech-matrix--cols-4',
        items: [
          {
            id: 'java',
            name: 'Java',
            short: 'Java',
            level: 'Practical',
            featured: true,
            desc: 'Practical experience building OOP components, applying DSA, and debugging backend logic during internship.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><path d="M12.5 22.8c-2.8.8 1.7 2.4 5.2.9m-4.3-2.5c-2.2.7 1.3 2 4.3.8m1.6-6.9c1 1.1-.3 2.1-.3 2.1s2.6-1.3 1.4-3c-1.1-1.6-2-2.4 2.7-5.1 0 0-7.4 1.8-3.8 6ZM14 7.2s2.2 2.2-2.1 5.6c-3.4 2.7-.8 4.2 0 6-2-1.8-3.5-3.4-2.5-4.9C10.9 11.7 15 10.6 14 7.2Z" stroke="#60a5fa" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 25.8c4.6.8 10.4.7 13.6-.3 1.4-.4.3-1.4-.9-1.1M22 17.5c1.7-.4 2.8.4 2.3 1.6-.4 1-1.9 1.6-3.2 1.7" stroke="#f97316" stroke-width="1.6" stroke-linecap="round"/></svg>'
          },
          {
            id: 'python',
            name: 'Python',
            short: 'Python',
            level: 'Practical',
            featured: true,
            desc: 'Practical use building Flask APIs, OpenCV image pipelines, and data analysis scripts.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><path d="M15.8 4.5c-4.8 0-4.5 2.1-4.5 2.1v2.2h4.6v.7H9.4s-3-.3-3 4.4c0 4.7 2.6 4.5 2.6 4.5h1.6v-2.2s-.1-2.6 2.5-2.6h4.4s2.5 0 2.5-2.4V7s.4-2.5-4.2-2.5Zm-2.5 1.5a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Z" fill="#38bdf8"/><path d="M16.2 27.5c4.8 0 4.5-2.1 4.5-2.1v-2.2h-4.6v-.7h6.5s3 .3 3-4.4c0-4.7-2.6-4.5-2.6-4.5h-1.6v2.2s.1 2.6-2.5 2.6h-4.4s-2.5 0-2.5 2.4V25s-.4 2.5 4.2 2.5Zm2.5-1.5a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z" fill="#facc15"/></svg>'
          },
          {
            id: 'javascript',
            name: 'JavaScript',
            short: 'JavaScript',
            level: 'Practical',
            featured: true,
            desc: 'Practical frontend development including DOM interactivity, REST API integration, and browser apps.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><rect x="4" y="4" width="24" height="24" rx="5" fill="#facc15"/><path d="M14.5 17.5v5.1c0 1.6-.9 2.4-2.3 2.4-1.1 0-1.8-.5-2.2-1.2l1.6-1c.2.4.5.7.9.7.5 0 .8-.2.8-1v-5h1.2Zm3.3 5.5c.4.8 1.2 1.3 2.3 1.3 1 0 1.7-.5 1.7-1.2 0-.7-.5-1-1.6-1.4l-.6-.2c-1.5-.6-2.4-1.4-2.4-2.9 0-1.4 1.1-2.4 2.8-2.4 1.2 0 2.1.4 2.7 1.5l-1.5 1c-.3-.6-.7-.8-1.2-.8-.6 0-.9.3-.9.8 0 .5.4.8 1.3 1.2l.6.2c1.8.7 2.7 1.5 2.7 3.1 0 1.7-1.4 2.7-3.3 2.7-1.9 0-3-.9-3.6-2.1l1.5-.8Z" fill="#090a10"/></svg>'
          },
          {
            id: 'sql',
            name: 'SQL',
            short: 'SQL',
            level: 'Practical',
            featured: false,
            desc: 'Practical writing of table schemas, CRUD queries, and relational joins for web backends.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><ellipse cx="16" cy="8.5" rx="9" ry="3.5" stroke="#38bdf8" stroke-width="1.8" fill="rgba(56,189,248,0.16)"/><path d="M7 8.5v7c0 1.9 4 3.5 9 3.5s9-1.6 9-3.5v-7" stroke="#38bdf8" stroke-width="1.8"/><path d="M7 15.5v7c0 1.9 4 3.5 9 3.5s9-1.6 9-3.5v-7" stroke="#60a5fa" stroke-width="1.8"/></svg>'
          }
        ]
      },
      {
        key: 'web',
        title: 'Web Technologies',
        catLabel: 'WEB TECHNOLOGIES',
        items: [
          {
            id: 'html5',
            name: 'HTML5',
            short: 'HTML5',
            level: 'Practical',
            featured: true,
            desc: 'Practical experience structuring accessible, semantic interfaces (Certiport IT Specialist certified).',
            svg: '<svg viewBox="0 0 32 32" fill="none"><path d="M6 4.5h20l-1.8 20.3L16 27.5l-8.2-2.7L6 4.5Z" fill="#f97316"/><path d="M16 6.4v19.1l6.6-2.1L24 6.4H16Z" fill="#fb923c"/><path d="M21 10.2H11l.3 3.4h9.4l-.8 7.5-3.9 1.1-3.9-1.1-.3-2.9h2.6l.1 1.4 1.5.4 1.5-.4.3-3.1H10.9l-.7-8.7h11.1l-.3 2.4Z" fill="#ffffff"/></svg>'
          },
          {
            id: 'css3',
            name: 'CSS3',
            short: 'CSS3',
            level: 'Practical',
            featured: false,
            desc: 'Practical styling with responsive CSS Grid, Flexbox, custom properties, and clean dark/light UI.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><path d="M6 4.5h20l-1.8 20.3L16 27.5l-8.2-2.7L6 4.5Z" fill="#2563eb"/><path d="M16 6.4v19.1l6.6-2.1L24 6.4H16Z" fill="#3b82f6"/><path d="M21.2 10.2H10.8l.3 2.6h7.2l-.3 2.6h-6.6l.3 2.6h6l-.4 3.1-1.3.4-1.4-.4-.1-1.3h-2.5l.3 3.3 3.7 1.1 3.7-1.1.8-8.7.5-4.2Z" fill="#ffffff"/></svg>'
          },
          {
            id: 'flask',
            name: 'Python Flask',
            short: 'Flask',
            level: 'Practical',
            featured: false,
            desc: 'Practical backend routing, file/text endpoints, and CORS-enabled JSON APIs in portfolio projects.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><path d="M13 6h6v4l5.2 10.6A3 3 0 0 1 21.5 25H10.5a3 3 0 0 1-2.7-4.4L13 10V6Z" stroke="#38bdf8" stroke-width="1.8" stroke-linejoin="round"/><path d="M11.5 6h9M9.8 18.5h12.4" stroke="#93c5fd" stroke-width="1.6" stroke-linecap="round"/></svg>'
          },
          {
            id: 'rest-apis',
            name: 'REST APIs',
            short: 'REST APIs',
            level: 'Practical',
            featured: false,
            desc: 'Practical consumption and design of JSON endpoints connecting frontends with backend services.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><rect x="4.5" y="10" width="8" height="12" rx="2.5" stroke="#38bdf8" stroke-width="1.8"/><rect x="19.5" y="10" width="8" height="12" rx="2.5" stroke="#8b5cf6" stroke-width="1.8"/><path d="M12.5 14h7M19.5 18h-7" stroke="#60a5fa" stroke-width="1.8" stroke-linecap="round"/></svg>'
          },
          {
            id: 'fullstack',
            name: 'Full Stack Web',
            short: 'Full Stack',
            level: 'Practical',
            featured: false,
            desc: 'Practical experience integrating responsive UIs with backend logic and persistent storage.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><path d="M16 5 5 10.5 16 16l11-5.5L16 5Z" stroke="#38bdf8" stroke-width="1.8" stroke-linejoin="round"/><path d="m5 16 11 5.5L27 16M5 21.5 16 27l11-5.5" stroke="#8b5cf6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
          }
        ]
      },
      {
        key: 'database',
        title: 'Database',
        catLabel: 'DATABASE',
        colsClass: 'tech-matrix--cols-2',
        items: [
          {
            id: 'mysql',
            name: 'MySQL',
            short: 'MySQL',
            level: 'Practical',
            featured: true,
            desc: 'Practical database setup, table creation, and record persistence in Flask and Java project backends.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><path d="M7.5 21.5c2.2-5 6.8-8.8 12-9.5 1.8-.2 3.2.4 4.2 1.5-1.2.4-2.1 1-2.6 2 1.6.1 2.9.8 3.9 2.2-1.8 0-3.4-.3-4.7-1.1-1.9 2.3-4.6 4-8.2 4.9h-4.6Z" stroke="#38bdf8" stroke-width="1.8" stroke-linejoin="round"/><text x="16" y="27" text-anchor="middle" fill="#fb923c" font-family="JetBrains Mono, monospace" font-size="6.5" font-weight="700">MySQL</text></svg>'
          },
          {
            id: 'db-design',
            name: 'Relational Schema Design',
            short: 'Schema Design',
            level: 'Foundational',
            featured: false,
            desc: 'Foundational coursework in entity-relationship modeling, normalization, and primary/foreign key constraints.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><rect x="5" y="6" width="9" height="7" rx="1.8" stroke="#a78bfa" stroke-width="1.7"/><rect x="18" y="6" width="9" height="7" rx="1.7" stroke="#38bdf8" stroke-width="1.7"/><rect x="11.5" y="19" width="9" height="7" rx="1.8" stroke="#60a5fa" stroke-width="1.7"/><path d="M9.5 13v3.5h6.5V19M22.5 13v3.5H16" stroke="#94a3b8" stroke-width="1.5"/></svg>'
          }
        ]
      },
      {
        key: 'tools',
        title: 'Development Tools',
        catLabel: 'DEVELOPMENT TOOLS',
        items: [
          {
            id: 'github',
            name: 'Git & GitHub',
            short: 'GitHub',
            level: 'Practical',
            featured: true,
            desc: 'Practical daily version control, repository organization, and collaborative code management.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><path fill="#f8fafc" d="M16 4.5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.55v-2.15c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.66.8.55A11.5 11.5 0 0 0 16 4.5Z"/></svg>'
          },
          {
            id: 'vscode',
            name: 'VS Code',
            short: 'VS Code',
            level: 'Practical',
            featured: false,
            desc: 'Practical primary editor for web development, Python debugging, and multi-file projects.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><path d="M22.8 4.8 12.2 14.5 7.4 10.8 5.2 12l4.8 4-4.8 4 2.2 1.2 4.8-3.7 10.6 9.7 4-1.9V6.7l-4-1.9Zm0 5.6v11.2l-6.4-5.6 6.4-5.6Z" fill="#38bdf8"/></svg>'
          },
          {
            id: 'eclipse',
            name: 'Eclipse IDE',
            short: 'Eclipse',
            level: 'Practical',
            featured: false,
            desc: 'Practical Java IDE used for writing, testing, and debugging object-oriented Java programs.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><circle cx="17.5" cy="16" r="9.5" fill="#6366f1"/><path d="M12.5 7.6A9.8 9.8 0 0 0 8 16a9.8 9.8 0 0 0 4.5 8.4A9.5 9.5 0 0 1 11 16c0-3.2.5-6.2 1.5-8.4Z" fill="#f97316"/><path d="M6.5 13h19.5M6.5 16h20.5M6.5 19h19.5" stroke="#e2e8f0" stroke-width="1.3" stroke-linecap="round"/></svg>'
          },
          {
            id: 'colab',
            name: 'Google Colab',
            short: 'Google Colab',
            level: 'Practical',
            featured: false,
            desc: 'Practical cloud Python notebook environment for training and testing vision/ML experiments.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><circle cx="11.5" cy="16" r="5.5" stroke="#f59e0b" stroke-width="3"/><circle cx="20.5" cy="16" r="5.5" stroke="#fbbf24" stroke-width="3"/><path d="M14.5 12.2a5.5 5.5 0 0 1 0 7.6" stroke="#f97316" stroke-width="3"/></svg>'
          },
          {
            id: 'jupyter',
            name: 'Jupyter Notebook',
            short: 'Jupyter',
            level: 'Practical',
            featured: false,
            desc: 'Practical interactive notebook workflows for data inspection and exploratory analysis.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><ellipse cx="16" cy="16" rx="10.5" ry="4.5" transform="rotate(-22 16 16)" stroke="#f97316" stroke-width="1.8"/><ellipse cx="16" cy="16" rx="10.5" ry="4.5" transform="rotate(22 16 16)" stroke="#fb923c" stroke-width="1.8"/><circle cx="9.5" cy="7.5" r="2.2" fill="#94a3b8"/><circle cx="23.5" cy="24" r="2.5" fill="#94a3b8"/><circle cx="24" cy="9" r="1.7" fill="#64748b"/></svg>'
          }
        ]
      },
      {
        key: 'ai',
        title: 'AI and Machine Learning',
        catLabel: 'AI & MACHINE LEARNING',
        items: [
          {
            id: 'opencv',
            name: 'OpenCV Vision',
            short: 'OpenCV',
            level: 'Practical',
            featured: false,
            desc: 'Practical preprocessing with CLAHE enhancement and adaptive intensity adjustment in image diagnostics.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="9" r="4" stroke="#ef4444" stroke-width="2.2"/><circle cx="9.5" cy="21" r="4" stroke="#22c55e" stroke-width="2.2"/><circle cx="22.5" cy="21" r="4" stroke="#3b82f6" stroke-width="2.2"/></svg>'
          },
          {
            id: 'ml',
            name: 'Machine Learning',
            short: 'Machine Learning',
            level: 'Foundational',
            featured: false,
            desc: 'Foundational understanding of classification pipelines, feature extraction, PCA, and SVM modeling.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><path d="M5 25h22M6 21c4-1 5-9 10-9s6 5 10-5" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="16" r="1.8" fill="#ec4899"/><circle cx="17" cy="11" r="1.8" fill="#a855f7"/><circle cx="22" cy="15" r="1.8" fill="#38bdf8"/></svg>'
          },
          {
            id: 'cnn',
            name: 'CNN & MobileNet',
            short: 'CNN / Vision',
            level: 'Foundational',
            featured: false,
            desc: 'Foundational coursework applying pre-trained MobileNet features and Grad-CAM heatmaps in student projects.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><rect x="9" y="9" width="14" height="14" rx="3" stroke="#38bdf8" stroke-width="1.8"/><circle cx="16" cy="16" r="2.5" fill="#a855f7"/><path d="M13 5v4M19 5v4M13 23v4M19 23v4M5 13h4M5 19h4M23 13h4M23 19h4" stroke="#60a5fa" stroke-width="1.6" stroke-linecap="round"/></svg>'
          },
          {
            id: 'genai',
            name: 'Generative AI & LLMs',
            short: 'GenAI & LLMs',
            level: 'Foundational',
            featured: true,
            desc: 'Foundational exploration of Gemini APIs, Google AI Studio, chunking, and document Q&A concepts.',
            svg: '<svg viewBox="0 0 32 32" fill="none"><path d="m16 5 2.4 7.6L26 15l-7.6 2.4L16 25l-2.4-7.6L6 15l7.6-2.4L16 5Z" stroke="#ec4899" stroke-width="1.8" fill="rgba(236,72,153,0.16)" stroke-linejoin="round"/><circle cx="25" cy="7" r="1.5" fill="#38bdf8"/></svg>'
          },
          {
            id: 'analytics',
            name: 'Data Analytics',
            short: 'Data Analytics',
            level: 'Foundational',
            featured: false,
            desc: 'Foundational training in Python data cleaning and exploratory analysis via IBM SkillsBuild (DA0101EN).',
            svg: '<svg viewBox="0 0 32 32" fill="none"><path d="M6 25h20" stroke="#64748b" stroke-width="1.8" stroke-linecap="round"/><rect x="7.5" y="16" width="3.5" height="6" rx="1" fill="#38bdf8"/><rect x="14.2" y="11" width="3.5" height="11" rx="1" fill="#8b5cf6"/><rect x="21" y="7" width="3.5" height="15" rx="1" fill="#ec4899"/></svg>'
          }
        ]
      }
    ];

    const allItems = TECH_CATEGORIES.flatMap((cat) =>
      cat.items.map((item) => ({ ...item, category: cat.key, catLabel: cat.catLabel }))
    );
    let activeFilter = 'all';
    let selectedId = allItems[0].id;

    function updateInspector(item) {
      if (!item) return;
      selectedId = item.id;
      const iconBox = $('#tech-inspector-icon');
      const catEl = $('#tech-inspector-cat');
      const levelEl = $('#tech-inspector-level');
      const nameEl = $('#tech-inspector-name');
      const descEl = $('#tech-inspector-desc');
      if (iconBox) iconBox.innerHTML = item.svg;
      if (catEl) catEl.textContent = item.catLabel;
      if (levelEl) {
        const isPractical = item.level === 'Practical';
        levelEl.textContent = item.level;
        levelEl.className = `tech-level-pill ${isPractical ? 'tech-level-pill--practical' : 'tech-level-pill--foundational'}`;
      }
      if (nameEl) nameEl.textContent = item.name;
      if (descEl) descEl.textContent = item.desc;

      $$('.tech-cell--active', gridContainer).forEach((cell) => {
        cell.classList.toggle('is-selected', cell.dataset.techId === item.id);
      });
    }

    function renderOrganizedGrid() {
      gridContainer.innerHTML = '';

      TECH_CATEGORIES.forEach((group) => {
        const groupEl = document.createElement('div');
        groupEl.className = 'tech-group';
        groupEl.dataset.techGroup = group.key;

        const headerEl = document.createElement('div');
        headerEl.className = 'tech-group__header';

        const titleEl = document.createElement('h3');
        titleEl.className = 'tech-group__title';
        titleEl.textContent = group.title;

        const tooltipEl = document.createElement('div');
        tooltipEl.className = 'tech-group__tooltip';
        tooltipEl.setAttribute('role', 'status');

        headerEl.append(titleEl, tooltipEl);

        const matrixEl = document.createElement('div');
        matrixEl.className = `tech-matrix${group.colsClass ? ` ${group.colsClass}` : ''}`;

        group.items.forEach((rawItem, idx) => {
          const item = { ...rawItem, category: group.key, catLabel: group.catLabel };
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'tech-cell tech-cell--active';
          if (item.featured) cell.classList.add('tech-cell--featured');
          if (item.id === selectedId) cell.classList.add('is-selected');
          cell.dataset.techId = item.id;
          cell.dataset.techCategory = group.key;
          cell.style.setProperty('--float-delay', `${(idx * 0.35).toFixed(2)}s`);
          cell.setAttribute('aria-label', `${item.name} (${item.level}): ${item.desc}`);

          const levelClass = item.level === 'Practical' ? 'tech-level-badge--practical' : 'tech-level-badge--foundational';
          cell.innerHTML = `
            <span class="tech-cell__icon" aria-hidden="true">${item.svg}</span>
            <span class="tech-cell__label">${item.short}</span>
            <span class="tech-level-badge ${levelClass}">${item.level}</span>
          `;

          const showTooltip = () => {
            tooltipEl.innerHTML = `<strong>${item.name}:</strong> ${item.desc}`;
            tooltipEl.classList.add('is-visible');
            updateInspector(item);
          };

          const hideTooltip = () => {
            tooltipEl.classList.remove('is-visible');
          };

          cell.addEventListener('mouseenter', showTooltip);
          cell.addEventListener('mouseleave', hideTooltip);
          cell.addEventListener('focus', showTooltip);
          cell.addEventListener('blur', hideTooltip);
          cell.addEventListener('click', showTooltip);

          matrixEl.appendChild(cell);
        });

        groupEl.append(headerEl, matrixEl);
        gridContainer.appendChild(groupEl);
      });
    }

    $$('.tech-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeFilter = tab.dataset.techFilter || 'all';
        $$('.tech-tab').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });

        let firstVisible = null;
        $$('.tech-group', gridContainer).forEach((grp) => {
          const match = activeFilter === 'all' || grp.dataset.techGroup === activeFilter;
          grp.classList.toggle('is-hidden', !match);
          if (match && !firstVisible) {
            const catObj = TECH_CATEGORIES.find((c) => c.key === grp.dataset.techGroup);
            if (catObj?.items[0]) {
              firstVisible = { ...catObj.items[0], category: catObj.key, catLabel: catObj.catLabel };
            }
          }
        });
        if (firstVisible) updateInspector(firstVisible);
      });
    });

    renderOrganizedGrid();
    updateInspector(allItems[0]);
  }

  window.addEventListener('DOMContentLoaded', () => {
    initHeroParticles();
    initTechUniverseGrid();
  });
})();
