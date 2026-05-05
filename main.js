/* ============================================================
   EL JUICIO A LA IA — main.js
   GSAP 3 + ScrollTrigger + ScrollToPlugin
   SplitText fallback custom (plugin oficial es de pago)
   ============================================================ */

(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
  }

  /* ----------------------------------------------------------
     SplitText fallback — divide texto en chars envueltos en spans
     ---------------------------------------------------------- */
  function splitChars(el) {
    if (!el || el.dataset.splitDone) return [];
    const text = el.textContent;
    el.textContent = '';
    const chars = [];
    const words = text.split(/(\s+)/);
    words.forEach(word => {
      if (!word) return;
      if (/^\s+$/.test(word)) {
        el.appendChild(document.createTextNode(' '));
        return;
      }
      const wWrap = document.createElement('span');
      wWrap.className = 'split-word';
      for (const ch of word) {
        const c = document.createElement('span');
        c.className = 'split-char';
        c.textContent = ch;
        wWrap.appendChild(c);
        chars.push(c);
      }
      el.appendChild(wWrap);
    });
    el.dataset.splitDone = '1';
    return chars;
  }

  /* ----------------------------------------------------------
     1 · COVER — books cloud + title split + stamp
     ---------------------------------------------------------- */
  function buildBooksCloud() {
    const cloud = document.getElementById('booksCloud');
    if (!cloud || reduce) return;
    const titles = [
      '1984', 'Dune', 'Sapiens', 'It', 'Carrie',
      'Beloved', 'Ulises', 'Hamlet', 'Lolita', 'Rayuela',
      'Crónica', 'Inferno', '2666', 'Pedro Páramo', 'Fahrenheit',
      'The Firm', 'Game of Thrones', 'Origin', 'Misery', 'Cien Años',
      'Drácula', 'Frankenstein', 'Moby Dick', 'Ítaca', 'Proceso'
    ];
    const frag = document.createDocumentFragment();
    titles.forEach((t, i) => {
      const b = document.createElement('div');
      b.className = 'book';
      b.dataset.t = t;
      b.style.left = (Math.random() * 100) + '%';
      b.style.top = (Math.random() * 100) + '%';
      b.style.transform = `rotate(${(Math.random() * 30 - 15).toFixed(1)}deg) scale(${(0.6 + Math.random() * 0.7).toFixed(2)})`;
      b.style.zIndex = i;
      frag.appendChild(b);
    });
    cloud.appendChild(frag);

    // parallax + drift
    gsap.to('.books-cloud .book', {
      y: () => gsap.utils.random(-40, 40),
      x: () => gsap.utils.random(-30, 30),
      rotation: () => gsap.utils.random(-25, 25),
      duration: () => gsap.utils.random(8, 16),
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      stagger: { amount: 4, from: 'random' }
    });

    gsap.to('.books-cloud', {
      yPercent: 25,
      ease: 'none',
      scrollTrigger: {
        trigger: '#s1',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }

  function bindCoverParallax() {
    if (reduce || window.innerWidth < 900) return;
    const stamp = document.getElementById('coverStamp');
    const cloud = document.getElementById('booksCloud');
    if (!stamp) return;
    const setStampX = gsap.quickTo(stamp, 'x', { duration: .8, ease: 'power3.out' });
    const setStampY = gsap.quickTo(stamp, 'y', { duration: .8, ease: 'power3.out' });
    const setCloudX = cloud ? gsap.quickTo(cloud, 'x', { duration: 1.2, ease: 'power3.out' }) : null;
    const setCloudY = cloud ? gsap.quickTo(cloud, 'y', { duration: 1.2, ease: 'power3.out' }) : null;

    document.getElementById('s1').addEventListener('mousemove', e => {
      const r = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      setStampX(x * 30);
      setStampY(y * 30);
      if (setCloudX) { setCloudX(-x * 40); setCloudY(-y * 25); }
    });
  }

  function animateCover() {
    const title = document.getElementById('coverTitle');
    const chars = splitChars(title);

    const tl = gsap.timeline();

    if (!reduce) {
      tl.from('.cover__meta', { y: -30, opacity: 0, duration: .8, ease: 'power3.out' })
        .from(chars, {
          y: 80,
          opacity: 0,
          rotation: 6,
          duration: .9,
          ease: 'power4.out',
          stagger: 0.03
        }, '-=.4')
        .from('.cover__sub-line', { y: 30, opacity: 0, duration: .7, stagger: .15, ease: 'power2.out' }, '-=.6')
        .from('.cover__byline', { opacity: 0, duration: .8 }, '-=.3')
        .from('#coverStamp', {
          scale: 3,
          opacity: 0,
          rotation: 60,
          duration: .9,
          ease: 'back.out(2.4)'
        }, '-=.4')
        .to('#coverStamp', {
          scale: 1.08,
          duration: .15,
          yoyo: true,
          repeat: 1,
          ease: 'power2.inOut'
        });
    } else {
      gsap.set([chars, '.cover__sub-line', '.cover__byline', '#coverStamp'], { opacity: 1, y: 0 });
    }
  }

  /* ----------------------------------------------------------
     2 · CONTEXT — pipeline reveal
     ---------------------------------------------------------- */
  function animatePipeline() {
    const nodes = gsap.utils.toArray('.pipeline__node');
    const arrows = gsap.utils.toArray('.pipeline__arrow span');

    nodes.forEach((node, i) => {
      gsap.from(node, {
        y: 50,
        opacity: 0,
        duration: .7,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#s2',
          start: 'top 60%',
          toggleActions: 'play none none reverse'
        },
        delay: i * 0.18
      });
    });

    arrows.forEach((arrow, i) => {
      gsap.fromTo(arrow,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: .5,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: '#s2',
            start: 'top 60%',
            toggleActions: 'play none none reverse'
          },
          delay: 0.2 + i * 0.18
        }
      );
    });
  }

  /* ----------------------------------------------------------
     3 · IMPACT — pin + count up
     ---------------------------------------------------------- */
  function animateImpact() {
    const cells = gsap.utils.toArray('.impact__cell');

    cells.forEach((cell, i) => {
      const numEl = cell.querySelector('.impact__num');
      const target = parseInt(numEl.dataset.count, 10);
      const prefix = numEl.dataset.prefix || '';
      const suffix = numEl.dataset.suffix || '';

      // resetea a 0 antes de animar (HTML guarda el valor final para print mode)
      numEl.textContent = prefix + '0' + suffix;

      gsap.from(cell, {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        delay: i * 0.25,
        scrollTrigger: {
          trigger: '#s3',
          start: 'top 70%',
          toggleActions: 'play none none reverse'
        }
      });

      // scramble: digitos random parpadean antes de aterrizar en el real
      const scramble = { v: 0 };
      let scrambleTl;
      ScrollTrigger.create({
        trigger: '#s3',
        start: 'top 70%',
        once: true,
        onEnter: () => {
          scrambleTl = gsap.timeline({ delay: 0.3 + i * 0.25 });
          const digits = String(target).length;
          scrambleTl.to(scramble, {
            v: target,
            duration: 2.4 + i * .3,
            ease: 'power4.out',
            onUpdate: () => {
              const progress = scrambleTl.progress();
              if (progress < 0.85) {
                // random shuffle look
                let s = '';
                for (let d = 0; d < digits; d++) s += Math.floor(Math.random() * 10);
                numEl.textContent = prefix + parseInt(s, 10).toLocaleString('es-ES') + suffix;
              } else {
                numEl.textContent = prefix + Math.round(scramble.v).toLocaleString('es-ES') + suffix;
              }
            }
          });
        }
      });
    });
  }

  /* ----------------------------------------------------------
     4 · CARDS — stagger reveal
     ---------------------------------------------------------- */
  function animateCards() {
    gsap.from('.card', {
      y: 80,
      opacity: 0,
      duration: .8,
      ease: 'power3.out',
      stagger: 0.1,
      scrollTrigger: {
        trigger: '#s4',
        start: 'top 60%',
        toggleActions: 'play none none reverse'
      }
    });

  }

  /* ----------------------------------------------------------
     5 · TIMELINE — horizontal pin scroll
     ---------------------------------------------------------- */
  function animateTimeline() {
    const wrap = document.getElementById('timelineWrap');
    const track = document.getElementById('timeline');
    if (!wrap || !track) return;

    if (reduce || window.innerWidth < 900) return;

    const scrollDist = () => track.scrollWidth - window.innerWidth + 200;

    gsap.to(track, {
      x: () => -scrollDist(),
      ease: 'none',
      scrollTrigger: {
        trigger: '#s5',
        pin: true,
        scrub: 0.6,
        start: 'top top',
        end: () => '+=' + scrollDist(),
        invalidateOnRefresh: true
      }
    });

    // highlight milestone cuando cruza el centro
    const milestones = gsap.utils.toArray('.milestone');
    milestones.forEach(m => {
      ScrollTrigger.create({
        trigger: m,
        containerAnimation: ScrollTrigger.getAll().find(st => st.vars.trigger === document.querySelector('#s5')),
        start: 'left center',
        end: 'right center',
        toggleClass: { targets: m, className: 'is-active' }
      });
    });
  }

  /* ----------------------------------------------------------
     6 · QUOTE — typewriter línea por línea
     ---------------------------------------------------------- */
  function animateQuote() {
    const lines = gsap.utils.toArray('.quote__line');
    if (!lines.length) return;

    // medir width original
    lines.forEach(l => {
      const w = l.offsetWidth;
      l.dataset.fullW = w;
      l.style.width = '0px';
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#s6',
        start: 'top 60%',
        toggleActions: 'play none none reset'
      }
    });

    lines.forEach((line, i) => {
      tl.call(() => line.classList.add('typing'))
        .to(line, {
          width: () => line.dataset.fullW + 'px',
          duration: 1.4,
          ease: 'steps(' + line.textContent.length + ')'
        })
        .call(() => line.classList.remove('typing'));
    });

    gsap.from('.quote__open', {
      scale: 0,
      rotation: -30,
      opacity: 0,
      duration: 1.2,
      ease: 'back.out(1.6)',
      scrollTrigger: { trigger: '#s6', start: 'top 70%', toggleActions: 'play none none reverse' }
    });
    gsap.from('.quote__close', {
      scale: 0,
      rotation: 30,
      opacity: 0,
      duration: 1.2,
      ease: 'back.out(1.6)',
      scrollTrigger: { trigger: '#s6', start: 'top 40%', toggleActions: 'play none none reverse' }
    });
    gsap.from('.quote cite', {
      y: 20, opacity: 0, duration: .8, delay: .5,
      scrollTrigger: { trigger: '#s6', start: 'top 30%', toggleActions: 'play none none reverse' }
    });
  }

  /* ----------------------------------------------------------
     7 · DEFENSE — alternating reveal
     ---------------------------------------------------------- */
  function animateDefense() {
    gsap.from('.defense__col--left', {
      x: -80, opacity: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '#s7', start: 'top 60%', toggleActions: 'play none none reverse' }
    });
    gsap.from('.defense__col--right', {
      x: 80, opacity: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '#s7', start: 'top 60%', toggleActions: 'play none none reverse' }
    });
    gsap.from('.defense__list li', {
      y: 20, opacity: 0, duration: .5, stagger: .12,
      scrollTrigger: { trigger: '#s7', start: 'top 50%', toggleActions: 'play none none reverse' }
    });
    gsap.from('.defense__vs', {
      scale: 0, rotation: 180, duration: .8, ease: 'back.out(1.8)',
      scrollTrigger: { trigger: '#s7', start: 'top 50%', toggleActions: 'play none none reverse' }
    });
  }

  /* ----------------------------------------------------------
     8 · ETHICS — columns rise + draw stroke
     ---------------------------------------------------------- */
  function animateEthics() {
    const cols = gsap.utils.toArray('.ethic');
    cols.forEach((col, i) => {
      gsap.from(col, {
        y: 120,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        delay: i * 0.12,
        scrollTrigger: {
          trigger: '#s8',
          start: 'top 60%',
          toggleActions: 'play none none reverse'
        }
      });

      const draws = col.querySelectorAll('.draw');
      draws.forEach(d => {
        gsap.fromTo(d,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            duration: 1.6,
            ease: 'power2.inOut',
            delay: 0.3 + i * 0.12,
            scrollTrigger: {
              trigger: '#s8',
              start: 'top 60%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      });
    });

    // tarjetas pie (IEEE / AI Act / pregunta)
    gsap.from('.ethics-foot__card', {
      y: 60,
      opacity: 0,
      duration: .9,
      ease: 'power3.out',
      stagger: .15,
      scrollTrigger: {
        trigger: '.ethics-foot',
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      }
    });
  }

  /* ----------------------------------------------------------
     9 · VERDICT — gavel drop
     ---------------------------------------------------------- */
  function animateVerdict() {
    const titleEl = document.querySelector('#s9 .verdict__title');
    const titleChars = splitChars(titleEl);

    gsap.from(titleChars, {
      y: 60,
      opacity: 0,
      rotationX: -90,
      duration: .9,
      ease: 'power4.out',
      stagger: 0.03,
      scrollTrigger: { trigger: '#s9', start: 'top 70%', toggleActions: 'play none none reverse' }
    });

    gsap.from('.verdict__questions li', {
      x: -40, opacity: 0, duration: .7, stagger: .15,
      scrollTrigger: { trigger: '.verdict__questions', start: 'top 80%', toggleActions: 'play none none reverse' }
    });

    gsap.from('.verdict__bottom > *', {
      y: 30, opacity: 0, duration: .8, stagger: .15,
      scrollTrigger: { trigger: '.verdict__bottom', start: 'top 85%', toggleActions: 'play none none reverse' }
    });

    // gavel SVG: lazy-load al entrar para que la animación CSS arranque fresca cada vez
    const gavel = document.getElementById('gavel');
    if (gavel) {
      const realSrc = gavel.dataset.src || 'assets/gavel_animation.svg';

      const fireFlash = () => {
        const flash = document.createElement('div');
        flash.style.position = 'fixed';
        flash.style.top = '0';
        flash.style.left = '0';
        flash.style.right = '0';
        flash.style.bottom = '0';
        flash.style.width = '100vw';
        flash.style.height = '100vh';
        flash.style.minWidth = '100vw';
        flash.style.minHeight = '100vh';
        flash.style.background = '#c1121f';
        flash.style.zIndex = '999999';
        flash.style.pointerEvents = 'none';
        flash.style.opacity = '0';
        flash.style.willChange = 'opacity';
        document.body.appendChild(flash);
        // forzar reflow antes de animar para garantizar transición
        void flash.offsetWidth;
        gsap.timeline()
          .to(flash, { opacity: .9, duration: .07, ease: 'power2.in' })
          .to(flash, { opacity: 0, duration: .65, ease: 'power3.out', onComplete: () => flash.remove() });
        // shake en la sección, NO en html (transform en html clipea position:fixed)
        gsap.fromTo('#s9', { x: 0 }, { x: 12, duration: .05, yoyo: true, repeat: 7, ease: 'power2.inOut', onComplete: () => gsap.set('#s9', { clearProps: 'transform' }) });
        playSound('audioGavel');
      };

      const triggerGavel = () => {
        gavel.classList.add('is-visible');
        gavel.addEventListener('load', () => {
          if (reduce) return;
          setTimeout(fireFlash, 700);
        }, { once: true });
        gavel.src = realSrc + '?t=' + Date.now();
      };

      ScrollTrigger.create({
        trigger: '#s9',
        start: 'top 60%',
        onEnter: triggerGavel,
        onEnterBack: triggerGavel
      });
    }
  }

  /* ----------------------------------------------------------
     PROGRESS HUD + nav
     ---------------------------------------------------------- */
  function buildProgress() {
    const sections = gsap.utils.toArray('.section');
    const dots = document.getElementById('progressDots');
    const bar = document.getElementById('progressBar');
    const hud = document.getElementById('hudSection');

    sections.forEach((s, i) => {
      const li = document.createElement('li');
      const num = String(i + 1).padStart(2, '0');
      li.textContent = num + ' · ' + (s.dataset.title || '');
      li.dataset.target = s.id;
      li.style.pointerEvents = 'auto';
      li.style.cursor = 'none';
      li.addEventListener('click', () => goTo(i));
      dots.appendChild(li);
    });

    const total = sections.length;

    function update() {
      const scrollY = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = Math.max(0, Math.min(1, scrollY / docH));
      bar.style.height = (pct * 100) + '%';

      // active section
      let active = 0;
      sections.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        if (r.top <= window.innerHeight * 0.4 && r.bottom > window.innerHeight * 0.4) active = i;
      });
      [...dots.children].forEach((d, i) => d.classList.toggle('is-active', i === active));
      hud.textContent = String(active + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  }

  function goTo(idx) {
    const sections = gsap.utils.toArray('.section');
    const target = sections[Math.max(0, Math.min(sections.length - 1, idx))];
    if (!target) return;
    gsap.to(window, {
      duration: reduce ? 0 : 1,
      scrollTo: { y: target, autoKill: false },
      ease: 'power2.inOut'
    });
  }

  function bindKeys() {
    let lastNav = 0;
    function currentIdx() {
      const sections = gsap.utils.toArray('.section');
      let idx = 0;
      sections.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        if (r.top <= window.innerHeight * 0.5) idx = i;
      });
      return idx;
    }
    window.addEventListener('keydown', e => {
      if (Date.now() - lastNav < 700) return;
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        goTo(currentIdx() + 1);
        lastNav = Date.now();
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        goTo(currentIdx() - 1);
        lastNav = Date.now();
      } else if (e.key === 'Home') {
        e.preventDefault(); goTo(0); lastNav = Date.now();
      } else if (e.key === 'End') {
        e.preventDefault(); goTo(99); lastNav = Date.now();
      }
    });
  }

  /* ----------------------------------------------------------
     CURSOR
     ---------------------------------------------------------- */
  function bindCursor() {
    if (window.innerWidth < 900) return;
    const c = document.getElementById('cursor');
    if (!c) return;
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let cx = mx, cy = my;
    window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
    gsap.ticker.add(() => {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      c.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    });

    const hoverables = 'a, button, .card, .progress__dots li, .milestone';
    document.querySelectorAll(hoverables).forEach(el => {
      el.addEventListener('mouseenter', () => c.classList.add('cursor--hover'));
      el.addEventListener('mouseleave', () => c.classList.remove('cursor--hover'));
    });
  }

  /* ----------------------------------------------------------
     SOUND
     ---------------------------------------------------------- */
  let soundOn = false;
  function playSound(id) {
    if (!soundOn) return;
    const a = document.getElementById(id);
    if (a) { a.currentTime = 0; a.play().catch(() => {}); }
  }
  function bindSound() {
    const btn = document.getElementById('soundToggle');
    btn.addEventListener('click', () => {
      soundOn = !soundOn;
      btn.setAttribute('aria-pressed', String(soundOn));
      btn.querySelector('.sound-toggle__label').textContent = soundOn ? 'SONIDO ON' : 'SONIDO';
    });
  }

  /* ----------------------------------------------------------
     SECTION TITLES — auto split
     ---------------------------------------------------------- */
  function splitTitles() {
    if (reduce) return;
    document.querySelectorAll('[data-split]').forEach(el => {
      if (el.id === 'coverTitle') return; // ya hecho
      if (el.classList.contains('verdict__title')) return; // se hace en verdict
      const chars = splitChars(el);
      gsap.from(chars, {
        y: 50,
        opacity: 0,
        rotationX: -45,
        duration: .8,
        ease: 'power3.out',
        stagger: 0.03,
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          toggleActions: 'play none none reverse'
        }
      });
    });
  }

  /* ----------------------------------------------------------
     INIT
     ---------------------------------------------------------- */
  function init() {
    buildBooksCloud();
    animateCover();
    bindCoverParallax();
    splitTitles();
    animatePipeline();
    animateImpact();
    animateCards();
    animateTimeline();
    animateQuote();
    animateDefense();
    animateEthics();
    animateVerdict();

    buildProgress();
    bindKeys();
    bindCursor();
    bindSound();

    // refresh ScrollTrigger tras carga de fonts
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  }

  // bail si modo print: no arrancar GSAP, dejar HTML estático
  const isPrint = /[?&](print|pdf)(=1)?(&|$)/.test(location.search);
  if (isPrint) {
    document.documentElement.classList.add('is-print');
    return;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
