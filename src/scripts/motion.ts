import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

const clock = document.querySelector<HTMLTimeElement>('[data-bangkok]');
if (clock) {
  const format = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', timeStyle: 'medium' });
  const tick = () => { clock.textContent = format.format(new Date()); };
  tick();
  setInterval(tick, 1000);
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
  gsap.registerPlugin(ScrollTrigger);
  init();
}

function init() {
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
  const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
    Array.from(root.querySelectorAll<T>(sel));

  // ----- Smooth scroll -----
  // Keep fragment navigation native so the browser owns focus and scroll position.
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // ----- Nav hides on the way down, returns on the way up -----
  const nav = $('.nav');
  lenis.on('scroll', ({ scroll, direction }: { scroll: number; direction: number }) => {
    nav?.classList.toggle('is-hidden', direction === 1 && scroll > 200);
  });

  // ----- Page intro: headline slides up, supporting details fade in -----
  const intro = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: 0.15 });
  const introLines = $$('[data-intro] .line-inner');
  const introFades = $$('[data-hero-fade]');
  if (introLines.length) intro.to(introLines, { y: 0, duration: 1.5, stagger: 0.14 });
  if (introFades.length) intro.to(introFades, { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, introLines.length ? '-=0.9' : 0);

  const stage = $('.hero-main');
  if (stage) void import('./hero').then(({ animateHero }) => animateHero(stage));

  // ----- About: words light up as you read -----
  if ($('.statement')) {
    gsap.to('.statement .w', {
      opacity: 1,
      ease: 'none',
      stagger: 0.1,
      scrollTrigger: { trigger: '.statement', start: 'top 80%', end: 'bottom 50%', scrub: true },
    });
  }

  // ----- Generic fade-up reveals -----
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.08 }),
  });

  // ----- Line reveals further down the page -----
  $$('[data-lines]:not([data-intro])').forEach((el) => {
    gsap.to(el.querySelectorAll('.line-inner'), {
      y: 0,
      duration: 1.4,
      ease: 'power4.out',
      stagger: 0.12,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  const headshot = $('.about-portrait .cover-img');
  if (headshot) {
    gsap.from(headshot, {
      scale: 1.12,
      ease: 'none',
      scrollTrigger: { trigger: headshot, start: 'top bottom', end: 'center center', scrub: true },
    });
  }

  const projects = $('.projects');
  if (projects) {
    // Switching gallery layout moves the About and Contact sections.
    new ResizeObserver(() => ScrollTrigger.refresh()).observe(projects);
  }

  // ----- Su Bu watches the pointer -----
  const pots = $$<SVGSVGElement>('.subu');
  if (pots.length && finePointer) {
    const trackers = pots.map((pot) => {
      const pupils = $<SVGGElement>('.subu-pupils', pot)!;
      return {
        pot,
        x: gsap.quickTo(pupils, 'x', { duration: 0.4, ease: 'power3.out' }),
        y: gsap.quickTo(pupils, 'y', { duration: 0.4, ease: 'power3.out' }),
      };
    });
    addEventListener('pointermove', (e) => {
      trackers.forEach(({ pot, x, y }) => {
        const r = pot.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.55);
        const dist = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, dist / 260) * 3;
        x((dx / dist) * reach);
        y((dy / dist) * reach);
      });
    });
  }

  // ----- Cards play their drawings once they are properly on screen -----
  const seen = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        seen.unobserve(entry.target);
      });
    },
    { threshold: 0.45 },
  );
  $$('.card').forEach((card) => seen.observe(card));

  // ----- Reading progress along the top edge -----
  const progress = $('.progress');
  if (progress) {
    const setProgress = gsap.quickSetter(progress, 'scaleX');
    lenis.on('scroll', ({ progress: p }: { progress: number }) => setProgress(p));
  }

  // Layout shifts once the web fonts arrive, so re-measure.
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
