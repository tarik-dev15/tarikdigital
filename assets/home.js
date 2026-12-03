
(() => {
  const hero = document.getElementById('hero');
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entry]) => hero.classList.toggle('is-offscreen', !entry.isIntersecting)).observe(hero);
})();


motionKit.scene('hero', () => {
  const hero = document.getElementById('hero');
  const aperture = hero.querySelector('.hero__aperture');
  const sections = () => [...document.querySelectorAll('[data-8b-section]')].filter(section => section.getAttribute('data-8b-section') !== 'navigation');
  motionKit.measure(() => {
    const order = sections();
    const next = order[order.indexOf(hero) + 1];
    const target = next && next.id === 'statement' ? next.querySelector('.statement__dot') : null;
    if (!target) { motionKit.set(hero, { '--hero-dx': '0px', '--hero-dy': '0px', '--hero-s': '1' }); return; }
    const from = motionKit.box(aperture), to = motionKit.box(target);
    motionKit.set(hero, {
      '--hero-dx': `${(to.x + to.w / 2 - from.x - from.w / 2).toFixed(2)}px`,
      '--hero-dy': `${(to.y + to.h / 2 - from.y - from.h / 2).toFixed(2)}px`,
      '--hero-s': (to.w / from.w).toFixed(4)
    });
  });
});


motionKit.scene('work', () => {
  const work = document.getElementById('work');
  const stage = work.querySelector('.work__stage');
  const frame = work.querySelector('.work__window');
  const track = work.querySelector('.work__track');
  const left = element => { let x = 0; for (let node = element; node; node = node.offsetParent) x += node.offsetLeft; return x; };
  motionKit.measure(() => {
    const run = Math.max(0, track.offsetWidth - (work.clientWidth - 2 * parseFloat(getComputedStyle(stage).paddingLeft)));
    motionKit.set(work, { '--run': `${Math.round(run)}px`, '--work-run': `${run.toFixed(2)}px` });
    const radius = innerWidth < 700 ? innerWidth * 2.1 : innerWidth * 0.95;
    const origin = left(frame);
    track.querySelectorAll('.case').forEach(card => {
      const offset = origin + card.offsetLeft + card.offsetWidth / 2 - run - innerWidth / 2;
      const angle = offset / radius;
      motionKit.set(card, {
        '--work-x': `${(radius * Math.sin(angle) - offset).toFixed(2)}px`,
        '--work-y': `${(radius * (1 - Math.cos(angle))).toFixed(2)}px`,
        '--work-r': `${(angle * 180 / Math.PI).toFixed(3)}deg`
      });
    });
  });
});
