/* TarikTech - motion-plus.js : point violet animé partout, sans image, sans librairie */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const live = root.hasAttribute('data-8b-live'); // animations liées au scroll gérées par le CSS (Chrome/Edge)
  root.classList.add('tt-js');

  /* 1. Préchargement : Azul + compteur, une fois par session */
  const pl = $('.tt-pl');
  if (pl) {
    let seen = false;
    try { seen = !!sessionStorage.getItem('tt-pl'); } catch (e) {}
    if (seen || calm) pl.remove();
    else {
      const n = $('.tt-pl__n', pl), t0 = performance.now(), dur = 1500;
      const tick = now => {
        const p = Math.min((now - t0) / dur, 1);
        n.textContent = Math.round(p * p * (3 - 2 * p) * 100);
        if (p < 1) return requestAnimationFrame(tick);
        pl.classList.add('is-out');
        try { sessionStorage.setItem('tt-pl', '1'); } catch (e) {}
        setTimeout(() => pl.remove(), 900);
      };
      requestAnimationFrame(tick);
    }
  }

  /* 2. Points violets */
  const dots = $$('.m-dot');
  const ap = $('#hero .hero__aperture'), target = $('.statement__dot'), hero = $('#hero');
  const scrub = !calm && !live && ap && target && hero;
  if (!calm) {
    dots.forEach(dot => {
      const host = dot.closest('a,h1,h2,h3,p,label') || dot.parentElement;
      host.addEventListener('pointerenter', () => dot.animate(
        [{ transform: 'none' }, { transform: 'translateY(-.32em) scale(1.2,.88)' }, { transform: 'translateY(0) scale(.92,1.1)' }, { transform: 'none' }],
        { duration: 560, easing: 'cubic-bezier(.3,1.3,.5,1)' }));
    });
    if (!live) {
      root.classList.add('tt-pop');
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        e.target.classList.add('tt-in');
        e.target.animate([{ transform: 'translateY(-260%) scale(0)' }, { transform: 'translateY(0) scale(1.2)', offset: .6 }, { transform: 'none' }],
          { duration: 750, easing: 'cubic-bezier(.3,1.2,.5,1)' });
      }), { threshold: 1 });
      dots.forEach(dot => { if (!(scrub && dot === target)) io.observe(dot); });
    }
  }

  /* 3. Navigateurs sans animations liées au scroll (Firefox, Safari) :
        le grand point voyage jusqu'au petit point de la phrase, en JS */
  let draw = null;
  if (scrub) {
    let dx = 0, dy = 0, s = 1, span = 1;
    draw = () => {
      const p = Math.min(Math.max(scrollY / span, 0), 1), e = p * p * (3 - 2 * p);
      ap.style.translate = `${dx * e}px ${dy * e}px`;
      ap.style.scale = 1 + (s - 1) * e;
      target.classList.toggle('tt-in', p > .98);
    };
    const measure = () => {
      ap.style.translate = ap.style.scale = '';
      const a = ap.getBoundingClientRect(), t = target.getBoundingClientRect();
      dx = t.left + t.width / 2 - a.left - a.width / 2;
      dy = t.top + t.height / 2 - a.top - a.height / 2;
      s = t.width / a.width;
      span = Math.max(hero.offsetHeight * .75, 1);
      draw();
    };
    let rz;
    addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(measure, 150); });
    addEventListener('load', () => setTimeout(measure, 1400)); // après l'entrée du hero
  }

  /* 3b. Pied de page : le point gonfle en grand rond en entrant à l'écran (sans scroll-timeline) */
  const fap = $('#footer .footer__aperture'), fper = $('#footer .footer__period'), fbye = $('#footer .footer__bye');
  const fdraw = !calm && !live && fap && fper && fbye ? () => {
    const r = fbye.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight - r.top) / (innerHeight * .65), 0), 1), e = p * p * (3 - 2 * p);
    const dot = fper.offsetWidth / fap.offsetWidth;
    fap.style.scale = dot + (1 - dot) * e;
  } : null;
  if (fdraw) addEventListener('resize', fdraw);

  /* 4. Barre de progression + état "scrollé" */
  const bar = d.createElement('div');
  bar.className = 'tt-bar';
  d.body.append(bar);
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = root.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      root.classList.toggle('tt-scrolled', scrollY > 40);
      if (draw) draw();
      if (fdraw) fdraw();
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 5. Point qui suit la souris + boutons magnétiques (souris uniquement) */
  if (fine && !calm) {
    const c = d.createElement('div');
    c.className = 'tt-cur';
    d.body.append(c);
    let x = 0, y = 0, cx = 0, cy = 0, run = false;
    const loop = () => {
      cx += (x - cx) * .18; cy += (y - cy) * .18;
      c.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      run = Math.abs(x - cx) + Math.abs(y - cy) > .1;
      if (run) requestAnimationFrame(loop);
    };
    addEventListener('pointermove', e => {
      if (!c.classList.contains('is-on')) { cx = e.clientX; cy = e.clientY; c.classList.add('is-on'); }
      x = e.clientX; y = e.clientY;
      if (!run) { run = true; requestAnimationFrame(loop); }
    }, { passive: true });
    d.addEventListener('pointerover', e => c.classList.toggle('is-link', !!e.target.closest('a,button,summary,input,textarea,select,label,[role=button]')));
    root.addEventListener('mouseleave', () => c.classList.remove('is-on'));

    $$('.m-btn,.nav__cta,.wa-float').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${(e.clientX - r.left - r.width / 2) * .28}px ${(e.clientY - r.top - r.height / 2) * .38}px`;
      });
      el.addEventListener('pointerleave', () => {
        el.animate([{ translate: el.style.translate || '0 0' }, { translate: '0 0' }], { duration: 550, easing: 'cubic-bezier(.3,1.5,.5,1)' });
        el.style.translate = '';
      });
    });
  }

  /* 6. Heure de Tizi Ouzou dans le pied de page */
  const legal = $$('.footer__legal p').pop();
  if (legal && /Tizi Ouzou/.test(legal.textContent)) {
    const t = d.createElement('span');
    legal.append(' · ', t);
    const fmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Algiers' });
    const up = () => { t.textContent = fmt.format(new Date()); };
    up();
    setInterval(up, 15000);
  }
  /* Diagnostic : ouvrir le site avec ?debug à la fin de l'adresse */
  if (/[?&]debug/.test(location.search)) {
    const b = d.createElement('div');
    b.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;max-width:92vw;padding:8px 10px;border-radius:8px;background:#000c;color:#fff;font:12px/1.4 monospace;white-space:pre-wrap;pointer-events:none';
    d.body.append(b);
    const show = () => {
      const hs = getComputedStyle(hero || root);
      b.textContent = `motion-plus OK | live:${live} calm:${calm} scrub:${!!scrub} timeline:${CSS.supports('animation-timeline: view()')}\n` +
        `dx:${hs.getPropertyValue('--hero-dx') || '-'} s:${hs.getPropertyValue('--hero-s') || '-'}\n` +
        `scroll:${Math.round(scrollY)} largeur:${innerWidth}\n${navigator.userAgent.slice(-70)}`;
    };
    show();
    addEventListener('scroll', show, { passive: true });
    setInterval(show, 1000);
  }
})();
