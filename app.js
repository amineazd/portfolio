/* ═══════════════════════════════════════════════════════════
   MAIN SCRIPT — preloader, animations, interactions
   ═══════════════════════════════════════════════════════════ */
    /**
     * ═══════════════════════════════════════════════════════════
     * PRELOADER — Logo animation → dot zoom-out → reveal
     * 0.0s–0.85s: dot + letters animate in
     * 1.4s: logo fades, zoom dot starts expanding
     * 2.2s: zoom dot fades, preloader removed, site visible
     * ═══════════════════════════════════════════════════════════
     */
    window.addEventListener('load', () => {
      const preloader = document.getElementById('preloader');
      const zoomDot = document.getElementById('preloaderZoomDot');

      // Step 1: After letters finish, fade out the logo text
      setTimeout(() => {
        preloader.classList.add('zoom-out');
      }, 1400);

      // Step 2: Start the dot zoom-out expansion
      setTimeout(() => {
        zoomDot.style.opacity = '1';
        zoomDot.style.transform = 'translate(-50%, -50%) scale(1)';
        zoomDot.classList.add('expand');
      }, 1500);

      // Step 3: Remove preloader, show site
      setTimeout(() => {
        preloader.style.display = 'none';
        zoomDot.style.display = 'none';
        document.body.classList.remove('loading');
      }, 2300);
    });

    /**
     * ═══════════════════════════════════════════════════════════
     * CURSOR GLOW — Follows the mouse with a soft radial light
     * Uses requestAnimationFrame for smooth 60fps tracking
     * ═══════════════════════════════════════════════════════════
     */
    const cursorGlow = document.getElementById('cursorGlow');
    let mouseX = 0, mouseY = 0;
    let glowX = 0, glowY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function animateGlow() {
      // Smooth interpolation (lerp) for fluid following
      glowX += (mouseX - glowX) * 0.08;
      glowY += (mouseY - glowY) * 0.08;
      cursorGlow.style.left = glowX + 'px';
      cursorGlow.style.top = glowY + 'px';
      requestAnimationFrame(animateGlow);
    }
    animateGlow();

    // Hide cursor glow on mobile / touch devices
    if ('ontouchstart' in window) {
      cursorGlow.style.display = 'none';
    }

    /**
     * ═══════════════════════════════════════════════════════════
     * NAVBAR — Frosted glass effect on scroll
     * ═══════════════════════════════════════════════════════════
     */
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });

    /**
     * ═══════════════════════════════════════════════════════════
     * MOBILE NAV TOGGLE
     * ═══════════════════════════════════════════════════════════
     */
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');

    hamburger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(open));
    });

    // Close nav on link click (mobile)
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    /**
     * ═══════════════════════════════════════════════════════════
     * SCROLL REVEAL — IntersectionObserver-based animations
     * Elements with .reveal or .stagger classes animate in
     * when they enter the viewport
     * ═══════════════════════════════════════════════════════════
     */
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Unobserve after revealing (one-time animation)
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -60px 0px'
    });

    // Observe all reveal and stagger elements
    document.querySelectorAll('.reveal, .stagger').forEach(el => {
      revealObserver.observe(el);
    });

    /**
     * ═══════════════════════════════════════════════════════════
     * COUNTER ANIMATION — Number → "+" reveal → context typewriter
     *
     * Choreography per stat:
     *   0.0s  → number starts counting from 0
     *   0.0s–2.0s → number eases up to target (easeOutQuart)
     *   2.0s  → number lands; "+" suffix springs in
     *   2.2s  → context line types in char by char
     *
     * The "+" used to render alongside the count from the start, which
     * spoiled the reveal. Now it appears only after the number lands.
     * The context line gives each stat a quiet narrative beat without
     * competing with the number itself.
     * ═══════════════════════════════════════════════════════════
     */
    function animateCounter(numEl) {
      const target = parseInt(numEl.dataset.count, 10);
      const duration = 2000;
      const startTime = performance.now();

      const valueEl = numEl.querySelector('.stat-num-value');
      const plusEl  = numEl.querySelector('.stat-plus');

      // Real values ship in the HTML; only animate when motion is welcome.
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      numEl.classList.add('is-counting');

      // Find the sibling context element (same parent .stat)
      const statEl    = numEl.closest('.stat');
      const contextEl = statEl ? statEl.querySelector('.stat-context') : null;

      function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // easeOutQuart for natural deceleration
        const eased = 1 - Math.pow(1 - progress, 4);
        const current = Math.round(eased * target);

        if (valueEl) {
          valueEl.textContent = current;
        } else {
          // Defensive fallback if the markup ever loses the inner span
          numEl.textContent = current + '+';
        }

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          // Number finished landing — reveal the "+" with a slight beat
          if (plusEl) {
            setTimeout(() => {
              plusEl.classList.add('is-visible');
              numEl.classList.remove('is-counting');
            }, 80);
          }
          // Then type the context label after the "+" has appeared
          if (contextEl) {
            setTimeout(() => typewriteContext(contextEl), 280);
          }
        }
      }

      requestAnimationFrame(update);
    }

    /**
     * Types the data-context string into the element one character at a
     * time. Spaces become non-breaking inline blocks so the inline-block
     * char spans don't collapse whitespace. Idempotent — safe to call
     * twice (it bails if already populated).
     */
    function typewriteContext(el) {
      const text = el.dataset.context || '';
      if (!text || el.dataset.typed === 'true') return;
      el.dataset.typed = 'true';
      el.textContent = '';

      // Build the DOM once with all chars hidden
      const frag = document.createDocumentFragment();
      const chars = [];
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        const span = document.createElement('span');
        if (c === ' ') {
          span.className = 'ctx-space';
        } else {
          span.className = 'ctx-char';
          span.textContent = c;
        }
        frag.appendChild(span);
        chars.push(span);
      }
      el.appendChild(frag);

      // Reveal each char with a small stagger (~30ms per char)
      chars.forEach((span, i) => {
        if (span.classList.contains('ctx-char')) {
          setTimeout(() => span.classList.add('is-visible'), i * 30);
        }
      });
    }

    // Trigger counter animation when hero stats come into view
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('[data-count]').forEach(animateCounter);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    const heroStats = document.querySelector('.hero-stats');
    if (heroStats) counterObserver.observe(heroStats);

    /**
     * ═══════════════════════════════════════════════════════════
     * SMOOTH SCROLL — for anchor links
     * ═══════════════════════════════════════════════════════════
     */
    /**
     * ═══════════════════════════════════════════════════════════
     * STICKY PROCESS CARDS — Highlight active card on scroll
     * Uses IntersectionObserver to detect which card is most
     * centered in the viewport and applies the .active class
     * ═══════════════════════════════════════════════════════════
     */
    const processCards = document.querySelectorAll('.process-card');

    if (processCards.length) {
      const processObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
            processCards.forEach(c => c.classList.remove('active'));
            entry.target.classList.add('active');
          }
        });
      }, {
        threshold: [0.6],
        rootMargin: '-20% 0px -40% 0px'
      });

      processCards.forEach(card => processObserver.observe(card));
    }

    /**
     * ═══════════════════════════════════════════════════════════
     * ORB LIGHTING — Specular highlight + shadow follow cursor
     * Light source position and shadow direction update per orb
     * based on mouse position relative to each orb's center
     * ═══════════════════════════════════════════════════════════
     */
    const radarOrbs = document.querySelectorAll('.radar-orb');

    if (!('ontouchstart' in window)) {
      document.addEventListener('mousemove', (e) => {
        radarOrbs.forEach(orb => {
          const rect = orb.getBoundingClientRect();
          const orbCenterX = rect.left + rect.width / 2;
          const orbCenterY = rect.top + rect.height / 2;

          // Normalize cursor position relative to orb center (-1 to 1)
          const dx = (e.clientX - orbCenterX) / (window.innerWidth / 2);
          const dy = (e.clientY - orbCenterY) / (window.innerHeight / 2);

          // Clamp values
          const clampedDx = Math.max(-1, Math.min(1, dx));
          const clampedDy = Math.max(-1, Math.min(1, dy));

          // Light position: highlight moves toward cursor (20-80% range)
          const lightX = 50 + clampedDx * 30;
          const lightY = 50 + clampedDy * 30;

          // Shadow: cast opposite to light source
          const shadowX = clampedDx * -12;
          const shadowY = clampedDy * -12 + 6;

          orb.style.setProperty('--light-x', lightX + '%');
          orb.style.setProperty('--light-y', lightY + '%');
          orb.style.setProperty('--shadow-x', shadowX + 'px');
          orb.style.setProperty('--shadow-y', shadowY + 'px');
        });
      });
    }

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    /* ═══════════════════════════════════════════════════════════
       LAUGON-STYLE HERO — Subtle portrait parallax
       Only translates the bottom image layer. The text-clipped
       photo layer uses background-attachment: fixed so it stays
       perfectly aligned to the viewport — letters always show the
       SAME spot of the image, never sliding crops.
    ═══════════════════════════════════════════════════════════ */
    (function initLhHeroParallax() {
      const heroEl = document.getElementById('lhHero');
      const img = document.getElementById('lhHeroImage');
      if (!heroEl || !img) return;
      if ('ontouchstart' in window) return;

      const MAX_SHIFT = 12;
      let rafId = null;
      let pendingX = 0, pendingY = 0;

      heroEl.addEventListener('mousemove', (e) => {
        const r = heroEl.getBoundingClientRect();
        const xRatio = ((e.clientX - r.left) / r.width - 0.5) * 2;
        const yRatio = ((e.clientY - r.top) / r.height - 0.5) * 2;
        pendingX = -xRatio * MAX_SHIFT;
        pendingY = -yRatio * MAX_SHIFT;
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            img.style.transform =
              `translate3d(${pendingX}px, ${pendingY}px, 0)`;
            rafId = null;
          });
        }
      });

      heroEl.addEventListener('mouseleave', () => {
        img.style.transform = 'translate3d(0, 0, 0)';
      });
    })();

    /* ═══════════════════════════════════════════════════════════
       HERO NEGATIVE LENS
       The portrait is kept dark. A difference-blend disc trails the
       cursor: a small dot over the background, a full lens when it
       reaches the face, so the face is only revealed in negative.
       Face position is mapped from image coords through the cover
       crop, so it stays right at any viewport size.
    ═══════════════════════════════════════════════════════════ */
    (function initLhHeroLens() {
      const heroEl = document.getElementById('lhHero');
      const lens = document.getElementById('lhHeroLens');
      if (!heroEl || !lens || typeof gsap === 'undefined') return;
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

      const IMG_W = 1672, IMG_H = 941;          // assets/hero_portrait.png
      const FACE = { x: 0.53, y: 0.40, r: 0.20 }; // face centre + reach, image units
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const dur = reduce ? 0 : 0.5;

      gsap.set(lens, { x: -400, y: -400, scale: 0 });
      const xTo = gsap.quickTo(lens, 'x', { duration: reduce ? 0 : 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(lens, 'y', { duration: reduce ? 0 : 0.35, ease: 'power3.out' });

      let face = { x: 0, y: 0, r: 0 };
      function measure() {
        const w = heroEl.clientWidth, h = heroEl.clientHeight;
        const s = Math.max(w / IMG_W, h / IMG_H);
        const ox = (w - IMG_W * s) / 2, oy = (h - IMG_H * s) / 2;
        face = { x: ox + FACE.x * IMG_W * s, y: oy + FACE.y * IMG_H * s, r: FACE.r * IMG_H * s };
      }
      measure();
      window.addEventListener('resize', measure);

      let open = null;
      function setOpen(v) {
        if (v === open) return;
        open = v;
        gsap.to(lens, { scale: v ? 1 : 0.06, duration: dur, ease: v ? 'expo.out' : 'power3.out', overwrite: 'auto' });
      }

      heroEl.addEventListener('mousemove', (e) => {
        const r = heroEl.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        xTo(x); yTo(y);
        setOpen(Math.hypot(x - face.x, y - face.y) < face.r);
      });
      heroEl.addEventListener('mouseenter', (e) => {
        const r = heroEl.getBoundingClientRect();
        gsap.set(lens, { x: e.clientX - r.left, y: e.clientY - r.top });
      });
      heroEl.addEventListener('mouseleave', () => {
        open = null;
        gsap.to(lens, { scale: 0, duration: dur, ease: 'power2.out', overwrite: 'auto' });
      });
    })();

    /* ═══════════════════════════════════════════════════════════
       FREESTYLE SERVICES SECTION — GSAP + ScrollTrigger
       Bulletproof version: waits for window.load (preloader done),
       sets initial states via gsap.set() ONLY (never CSS), wraps
       everything in try/catch with a clearProps failsafe so a JS
       error can never leave the section invisible.
    ═══════════════════════════════════════════════════════════ */
    function initServicesFreestyle() {
      if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
        console.warn('[services] GSAP or ScrollTrigger not loaded');
        return;
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.registerPlugin(ScrollTrigger);

      const section = document.querySelector('.services');
      if (!section) return;

      const headingWords = section.querySelectorAll('.services-heading .word');
      const cards = gsap.utils.toArray(section.querySelectorAll('.service-card'));
      if (!cards.length) return;

      const allInner = section.querySelectorAll(
        '.service-number, .service-icon, .service-title, .service-description, .service-tag'
      );

      try {
        // Heading words: rise + scale into place
        if (headingWords.length) {
          gsap.set(headingWords, { y: 40, opacity: 0, scale: 0.7 });
          gsap.to(headingWords, {
            y: 0, opacity: 1, scale: 1,
            duration: 0.9, stagger: 0.1,
            ease: 'back.out(1.4)',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          });
        }

        // Cards: fan out from a stacked center
        const stackOffsets = [
          { x:  120, rotate: -6 },
          { x:    0, rotate:  0 },
          { x: -120, rotate:  6 },
        ];
        cards.forEach((card, i) => {
          const o = stackOffsets[i] || { x: 0, rotate: 0 };
          gsap.set(card, {
            x: o.x, rotate: o.rotate, scale: 0.9, y: 40, opacity: 0,
            transformOrigin: 'center bottom',
          });
        });
        gsap.to(cards, {
          x: 0, y: 0, rotate: 0, scale: 1, opacity: 1,
          duration: 1, ease: 'power3.out',
          stagger: { each: 0.12, from: 'center' },
          scrollTrigger: {
            trigger: '.services-grid',
            start: 'top 75%',
            toggleActions: 'play none none none',
          },
        });

        // Per-card content cascade
        cards.forEach((card) => {
          const num   = card.querySelector('.service-number');
          const icon  = card.querySelector('.service-icon');
          const title = card.querySelector('.service-title');
          const desc  = card.querySelector('.service-description');
          const tags  = card.querySelectorAll('.service-tag');

          if (num)   gsap.set(num,   { x: -40, opacity: 0 });
          if (icon)  gsap.set(icon,  { scale: 0.5, opacity: 0 });
          if (title) gsap.set(title, { y: 16, opacity: 0 });
          if (desc)  gsap.set(desc,  { y: 16, opacity: 0 });
          if (tags.length) gsap.set(tags, { y: 12, opacity: 0 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: card,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          });
          if (num)   tl.to(num,   { x: 0, opacity: 1, duration: 0.6, ease: 'back.out(2)' });
          if (icon)  tl.to(icon,  { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2.2)' }, '-=0.35');
          if (title) tl.to(title, { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }, '-=0.25');
          if (desc)  tl.to(desc,  { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }, '-=0.3');
          if (tags.length) tl.to(tags, { y: 0, opacity: 1, duration: 0.35, stagger: 0.04, ease: 'power2.out' }, '-=0.25');
        });

        ScrollTrigger.refresh();
      } catch (err) {
        console.error('[services] Animation init failed, restoring visibility:', err);
        // Failsafe: clear all props so nothing stays invisible
        gsap.set([...headingWords, ...cards, ...allInner], { clearProps: 'all' });
      }
    }

    /* ═══════════════════════════════════════════════════════════
       SPLITTEXT — Section heading reveals
       Animates .split-heading elements (about, work, process,
       tools, radar, contact) with a per-letter build on scroll.

       Skips: .hero-headline (custom CSS animation), .services-heading
       (already animated by initServicesFreestyle), .lh-hero__name
       (marquee).

       Bulletproof pattern: gsap.set for initial state, autoSplit for
       responsive re-splitting on resize, try/catch + clearProps
       failsafe so a failure never leaves a heading invisible.
    ═══════════════════════════════════════════════════════════ */
    function initSplitHeadings() {
      if (typeof gsap === 'undefined' || typeof SplitText === 'undefined' || typeof ScrollTrigger === 'undefined') {
        console.warn('[splittext] GSAP / SplitText / ScrollTrigger not loaded');
        return;
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.registerPlugin(SplitText, ScrollTrigger);

      const headings = document.querySelectorAll('.split-heading');
      if (!headings.length) return;

      // Wait for fonts so line breaks don't reflow after the split
      const start = document.fonts && document.fonts.ready
        ? document.fonts.ready
        : Promise.resolve();

      start.then(() => {
        headings.forEach((heading) => {
          try {
            // Cutline-style letter build: each character rises in from
            // below-right out of a soft blur, one after another. Words
            // stay whole so lines never break mid-word.
            SplitText.create(heading, {
              type: 'words, chars',
              wordsClass: 'split-word',
              charsClass: 'split-char',
              autoSplit: true,
              onSplit(self) {
                // Set initial state via GSAP (never CSS) so a failure
                // can never leave the heading invisible
                // Blur is a paint-heavy filter: desktop only, never on phones
                const blur = window.matchMedia('(min-width: 1024px) and (hover: hover)').matches;
                gsap.set(self.chars, blur
                  ? { yPercent: 70, xPercent: 35, opacity: 0, filter: 'blur(6px)' }
                  : { yPercent: 70, xPercent: 35, opacity: 0 });

                // On light sections .accent is a lime highlighter: swipe it
                // in once its letters have landed instead of showing it early
                const marks = heading.closest('.is-light') ? heading.querySelectorAll('.accent') : [];
                if (marks.length) gsap.set(marks, { backgroundRepeat: 'no-repeat', backgroundSize: '0% 100%' });

                const tl = gsap.timeline({
                  scrollTrigger: {
                    trigger: heading,
                    start: 'top 85%',
                    toggleActions: 'play none none none',
                  },
                });
                tl.to(self.chars, {
                  yPercent: 0,
                  xPercent: 0,
                  opacity: 1,
                  ...(blur ? { filter: 'blur(0px)' } : {}),
                  duration: 0.8,
                  ease: 'power3.out',
                  stagger: Math.min(0.035, 1.1 / self.chars.length),
                  clearProps: 'filter',
                });
                if (marks.length) tl.to(marks, { backgroundSize: '100% 100%', duration: 0.6, ease: 'power2.inOut' }, '-=0.35');
                return tl;
              },
            });
          } catch (err) {
            console.warn('[splittext] split failed for heading, leaving as-is:', err, heading);
            // Failsafe — if split throws, the heading still renders normally
          }
        });

        ScrollTrigger.refresh();
      });
    }

    // Wait for full load (preloader done + layout stable) before measuring
    if (document.readyState === 'complete') {
      initServicesFreestyle();
      initSplitHeadings();
    } else {
      window.addEventListener('load', () => {
        initServicesFreestyle();
        initSplitHeadings();
      });
    }

/* ═══════════════════════════════════════════════════════════
   LUCIDE ICONS — initialize after CDN load
   ═══════════════════════════════════════════════════════════ */
    // Guard against lucide load failure (ad blocker / network issue)
    try {
      if (typeof lucide !== 'undefined' && lucide.createIcons) {
        lucide.createIcons();
      }
    } catch (err) {
      console.warn('[lucide] createIcons skipped:', err);
    }

/* ═══════════════════════════════════════════════════════════
   TOOLKIT — spotlight cursor tracking on category cards
   ═══════════════════════════════════════════════════════════ */
    (function(){
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      document.querySelectorAll('.tool-category').forEach(function(card){
        card.addEventListener('mousemove', function(e){
          var r = card.getBoundingClientRect();
          card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
          card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
        });
      });
    })();

/* ═══════════════════════════════════════════════════════════
   SELECTED WORK — pinned showcase (desktop, motion allowed)
   The five .case-card links stay in the HTML as the source of
   truth (and the mobile / no-JS / reduced-motion layout). On
   wide screens we build a pinned "index + stage" from them:
   left = counter, details and project index; right = a stage
   where each project's media wipes in as you scroll.
   ═══════════════════════════════════════════════════════════ */
    (function () {
      function initWorkShowcase() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
        var cases = document.querySelector('#work .cases');
        if (!cases) return;
        var cards = Array.prototype.slice.call(cases.querySelectorAll('.case-card'));
        if (cards.length < 2) return;
        gsap.registerPlugin(ScrollTrigger);

        var mm = gsap.matchMedia();
        mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', function () {
          var total = cards.length;
          var pad = function (n) { return (n < 10 ? '0' : '') + n; };

          var sc = document.createElement('div');
          sc.className = 'showcase';
          sc.innerHTML =
            '<div class="sc-left">' +
              '<div class="sc-count"><span class="sc-count-now">01</span><span class="sc-count-sep">/</span><span>' + pad(total) + '</span>' +
                '<div class="sc-progress"><span class="sc-progress-bar"></span></div></div>' +
              '<div class="sc-details"></div>' +
              '<ol class="sc-index"></ol>' +
            '</div>' +
            '<a class="sc-stage" href="' + cards[0].getAttribute('href') + '" aria-label="Open case study">' +
              '<span class="sc-cursor" aria-hidden="true">View<br>case</span>' +
            '</a>';

          var details = sc.querySelector('.sc-details');
          var index = sc.querySelector('.sc-index');
          var stage = sc.querySelector('.sc-stage');
          var cursor = sc.querySelector('.sc-cursor');
          var nowEl = sc.querySelector('.sc-count-now');
          var bar = sc.querySelector('.sc-progress-bar');

          var layers = [], panes = [], rows = [];
          cards.forEach(function (card, i) {
            var href = card.getAttribute('href');
            var glow = card.style.getPropertyValue('--case-glow') || 'transparent';

            // Stage layer: a clone of the card's media
            var media = card.querySelector('.case-media').cloneNode(true);
            var layer = document.createElement('div');
            layer.className = 'sc-layer';
            layer.style.setProperty('--case-glow', glow);
            layer.appendChild(media);
            var big = document.createElement('span');
            big.className = 'sc-bignum';
            big.setAttribute('aria-hidden', 'true');
            big.textContent = pad(i + 1);
            layer.insertBefore(big, media);
            stage.insertBefore(layer, cursor);
            layers.push(layer);

            // Detail pane: meta, title, role, P/D/R, link
            var pane = document.createElement('div');
            pane.className = 'sc-pane';
            var meta = card.querySelector('.case-meta').cloneNode(true);
            var title = card.querySelector('.case-title').cloneNode(true);
            var role = card.querySelector('.case-role').cloneNode(true);
            var pdr = card.querySelector('.case-pdr').cloneNode(true);
            var link = document.createElement('a');
            link.className = 'sc-link';
            link.href = href;
            link.innerHTML = 'Read the case study <span class="sc-link-arrow">→</span>';
            [meta, title, role, pdr, link].forEach(function (el) { pane.appendChild(el); });
            if (i !== 0) pane.setAttribute('aria-hidden', 'true');
            details.appendChild(pane);
            panes.push(pane);

            // Index row
            var li = document.createElement('li');
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = pad(i + 1);
            btn.setAttribute('aria-label', 'Show ' + title.textContent.trim());
            li.appendChild(btn);
            index.appendChild(li);
            rows.push(li);
          });

          cases.parentNode.insertBefore(sc, cases);
          cases.style.display = 'none';

          // Initial states (set with GSAP, never CSS opacity)
          gsap.set(layers, { clipPath: 'inset(100% 0% 0% 0%)' });
          gsap.set(layers[0], { clipPath: 'inset(0% 0% 0% 0%)' });
          gsap.set(panes, { autoAlpha: 0 });
          gsap.set(panes[0], { autoAlpha: 1 });

          var active = 0;
          function setActive(i) {
            if (i === active) return;
            var dir = i > active ? 1 : -1;
            var out = panes[active], inn = panes[i];
            gsap.to(out.children, { y: -24 * dir, autoAlpha: 0, duration: 0.35, stagger: 0.03, ease: 'power2.in', overwrite: true });
            gsap.set(out, { autoAlpha: 0, delay: 0.35 });
            out.setAttribute('aria-hidden', 'true');
            gsap.set(inn, { autoAlpha: 1 });
            gsap.fromTo(inn.children, { y: 32 * dir, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.06, ease: 'power3.out', delay: 0.15, overwrite: true });
            inn.removeAttribute('aria-hidden');
            rows[active].classList.remove('is-active');
            rows[i].classList.add('is-active');
            nowEl.textContent = pad(i + 1);
            gsap.fromTo(nowEl, { yPercent: 60 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power3.out' });
            stage.setAttribute('href', cards[i].getAttribute('href'));
            layers[active].classList.remove('is-active');
            layers[i].classList.add('is-active');
            active = i;
          }
          rows[0].classList.add('is-active');
          layers[0].classList.add('is-active');

          // Scroll timeline: each step wipes the next media up over the last
          var tl = gsap.timeline({ defaults: { ease: 'none' } });
          tl.addLabel('s0', 0);
          var stops = [0];
          for (var i = 1; i < total; i++) {
            var prev = layers[i - 1], next = layers[i];
            var at = tl.duration() + (i > 1 ? 0.5 : 0);   // short hold on each project
            tl.to(next, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power2.inOut' }, at)
              .fromTo(next.querySelector('.case-media'), { scale: 1.25, yPercent: 8 }, { scale: 1, yPercent: 0, duration: 1, ease: 'power2.out' }, at)
              .to(prev.querySelector('.case-media'), { scale: 0.88, yPercent: -6, opacity: 0.35, duration: 1, ease: 'power2.inOut' }, at)
              .fromTo(next.querySelector('.sc-bignum'), { yPercent: 40 }, { yPercent: 0, duration: 1 }, at)
              .addLabel('s' + i, at + 1);
            stops.push(at + 1);
          }

          var st = ScrollTrigger.create({
            trigger: sc,
            start: 'top top',
            end: function () { return '+=' + (window.innerHeight * 0.9 * (total - 1)); },
            pin: true,
            scrub: 0.8,
            animation: tl,
            refreshPriority: 1,
            invalidateOnRefresh: true,
            snap: {
              snapTo: 'labelsDirectional',
              duration: { min: 0.25, max: 0.7 },
              delay: 0.08,
              ease: 'power2.inOut',
            },
            onUpdate: function (self) {
              bar.style.transform = 'scaleX(' + Math.max(0.0001, self.progress) + ')';
              var t = tl.time(), best = 0;
              for (var k = 1; k < stops.length; k++) if (Math.abs(stops[k] - t) < Math.abs(stops[best] - t)) best = k;
              setActive(best);
            },
          });

          // Index rows scroll to their project
          rows.forEach(function (li, i) {
            li.querySelector('button').addEventListener('click', function () {
              var y = st.start + (st.end - st.start) * (stops[i] / tl.duration());
              window.scrollTo({ top: y, behavior: 'smooth' });
            });
          });

          // "View case" cursor that trails the pointer over the stage
          var xTo = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3.out' });
          var yTo = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3.out' });
          function onMove(e) {
            var r = stage.getBoundingClientRect();
            xTo(e.clientX - r.left); yTo(e.clientY - r.top);
          }
          function onEnter() { gsap.to(cursor, { scale: 1, autoAlpha: 1, duration: 0.35, ease: 'back.out(2)' }); }
          function onLeave() { gsap.to(cursor, { scale: 0.3, autoAlpha: 0, duration: 0.25 }); }
          gsap.set(cursor, { scale: 0.3, autoAlpha: 0, xPercent: -50, yPercent: -50 });
          stage.addEventListener('mousemove', onMove);
          stage.addEventListener('mouseenter', onEnter);
          stage.addEventListener('mouseleave', onLeave);

          ScrollTrigger.refresh();

          return function () {
            stage.removeEventListener('mousemove', onMove);
            stage.removeEventListener('mouseenter', onEnter);
            stage.removeEventListener('mouseleave', onLeave);
            sc.remove();
            cases.style.display = '';
          };
        });
      }

      if (document.readyState === 'complete') initWorkShowcase();
      else window.addEventListener('load', initWorkShowcase);
    })();

/* ═══════════════════════════════════════════════════════════
   NAVBAR THEME — switch to the light variant while a .is-light
   section sits under the bar
   ═══════════════════════════════════════════════════════════ */
    (function () {
      var nav = document.getElementById('navbar');
      var lights = document.querySelectorAll('.is-light');
      if (!nav || !lights.length || !('IntersectionObserver' in window)) return;
      var under = new Set();
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) under.add(e.target); else under.delete(e.target); });
        nav.classList.toggle('on-light', under.size > 0);
      }, { rootMargin: '0px 0px -94% 0px' });
      lights.forEach(function (el) { io.observe(el); });
    })();

/* ═══════════════════════════════════════════════════════════
   CUTLINE MOTION — scroll reveals that fire section by section
   [data-cut="scrub"]  words go from faint to full as you scroll
                       (scrubbed), inline .cut-pill images pop in
   [data-cut="blur"]   words rise and fade in, one by one
   [data-cut="rise"]   children rise in sequence
   .footer-mark        giant wordmark built letter by letter
   .case-window-view   screens rise + fade in (stacked/mobile Work layout)
   Initial states are set with gsap.set (never CSS), so if GSAP
   fails everything stays readable. Reduced motion: nothing runs.
   ═══════════════════════════════════════════════════════════ */
    (function () {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      // CSS blur repaints every frame it changes, so it is kept to a few
      // large letters on desktop. Phones get transform + opacity only,
      // which stay on the compositor.
      var BLUR = window.matchMedia('(min-width: 1024px) and (hover: hover)').matches;

      function init() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined' || typeof SplitText === 'undefined') return;
        gsap.registerPlugin(SplitText, ScrollTrigger);
        var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
        fonts.then(function () {
          [scrubWords, blurWords, riseGroups, footerMark, maskScreens].forEach(function (fn) {
            try { fn(); } catch (err) { console.warn('[cutline] ' + fn.name + ' skipped:', err); }
          });
          ScrollTrigger.refresh();
        });
      }

      function scrubWords() {
        document.querySelectorAll('[data-cut="scrub"]').forEach(function (block) {
          SplitText.create(block, { type: 'words', wordsClass: 'cut-word' });
          var items = block.querySelectorAll('.cut-word, .cut-pill');
          var pills = block.querySelectorAll('.cut-pill');
          gsap.set(items, { opacity: 0.16 });
          if (pills.length) gsap.set(pills, { scale: 0.4 });
          gsap.timeline({
            scrollTrigger: { trigger: block, start: 'top 82%', end: 'bottom 50%', scrub: 0.6 },
          })
            .to(items, { opacity: 1, ease: 'none', duration: 0.4, stagger: 0.1 }, 0);
          pills.forEach(function (pill) {
            gsap.to(pill, {
              scale: 1, ease: 'back.out(2)',
              scrollTrigger: { trigger: pill, start: 'top 78%', end: 'top 62%', scrub: 0.6 },
            });
          });
        });
      }

      function blurWords() {
        document.querySelectorAll('[data-cut="blur"]').forEach(function (block) {
          var split = SplitText.create(block, { type: 'words', wordsClass: 'cut-word' });
          gsap.set(split.words, { opacity: 0, y: 12 });
          gsap.to(split.words, {
            opacity: 1, y: 0,
            duration: 0.9, ease: 'power2.out',
            stagger: Math.min(0.06, 1.4 / split.words.length),
            clearProps: 'transform',
            scrollTrigger: { trigger: block, start: 'top 88%', toggleActions: 'play none none none' },
          });
        });
      }

      function riseGroups() {
        document.querySelectorAll('[data-cut="rise"]').forEach(function (group) {
          // Hand the group over from the CSS observer to GSAP
          group.classList.remove('stagger', 'reveal');
          var kids = Array.prototype.slice.call(group.children);
          if (!kids.length) return;
          gsap.set(kids, { opacity: 0.08, y: 70 });
          gsap.to(kids, {
            opacity: 1, y: 0,
            duration: 1.1, ease: 'expo.out', stagger: 0.14,
            clearProps: 'opacity,transform',
            scrollTrigger: { trigger: group, start: 'top 85%', toggleActions: 'play none none none' },
          });
        });
      }

      function footerMark() {
        var mark = document.querySelector('.footer-mark');
        if (!mark) return;
        var split = SplitText.create(mark, { type: 'chars', charsClass: 'footer-mark-char' });
        gsap.set(split.chars, BLUR ? { yPercent: 105, opacity: 0, filter: 'blur(8px)' } : { yPercent: 105, opacity: 0 });
        var to = { yPercent: 0, opacity: 1 };
        if (BLUR) to.filter = 'blur(0px)';
        gsap.to(split.chars, Object.assign(to, {
          duration: 1, ease: 'expo.out', stagger: 0.07,
          clearProps: 'filter',
          scrollTrigger: { trigger: mark, start: 'top 98%', toggleActions: 'play none none none' },
        }));
      }

      function maskScreens() {
        // Stacked Work layout: screens rise and fade in as they scroll up.
        // (An animated mask-image looked softer but repainted the full
        // screenshot every frame, which made phones stutter.)
        var mm = gsap.matchMedia();
        mm.add('(max-width: 1023px)', function () {
          document.querySelectorAll('.case-window-view').forEach(function (view) {
            gsap.fromTo(view, { yPercent: 8, opacity: 0.2 }, {
              yPercent: 0, opacity: 1, ease: 'none',
              scrollTrigger: { trigger: view, start: 'top 95%', end: 'top 60%', scrub: 0.5 },
            });
          });
        });
      }

      if (document.readyState === 'complete') init();
      else window.addEventListener('load', init);
    })();

/* ═══════════════════════════════════════════════════════════
   DEEP LINKS — land on index.html#section from other pages
   The browser jumps to the hash before the preloader, fonts and
   ScrollTrigger pins have settled, so the section ends up far
   from where it was. Jump again once layout is final (still
   under the preloader, so the visitor never sees it).
   ═══════════════════════════════════════════════════════════ */
    (function () {
      if (!location.hash || location.hash.length < 2) return;
      function land() {
        var target;
        try { target = document.querySelector(location.hash); } catch (e) { return; }
        if (!target) return;
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
      function schedule() {
        var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
        fonts.then(function () { setTimeout(land, 500); });
      }
      if (document.readyState === 'complete') schedule();
      else window.addEventListener('load', schedule);
    })();
