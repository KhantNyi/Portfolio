import type { createStudio, Shot } from './studio';

export function setupShowcase(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const links = root.querySelectorAll<HTMLAnchorElement>('.chapter-nav a');
  const chapters = [...root.querySelectorAll<HTMLElement>('.project')].map(article => ({
    article,
    visual: article.querySelector<HTMLElement>('.project-visual')!,
    info: article.querySelector<HTMLElement>('.project-info')!,
  }));
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const finePointer = matchMedia('(pointer: fine)');
  let studio: ReturnType<typeof createStudio>;
  let enabled = false, nearby = false;
  let status: 'idle' | 'loading' | 'ready' | 'unavailable' = 'idle';
  let active = -1, frame = 0;
  let x = 0, y = 0, goalX = 0, goalY = 0;
  let drag: { id: number; startX: number; startY: number; width: number } | null = null;

  function requestDraw() {
    if (!enabled || !nearby || frame) return;
    frame = requestAnimationFrame(draw);
  }

  async function load() {
    status = 'loading';
    try {
      const { createStudio } = await import('./studio');
      if (!enabled || !motion.matches) { status = 'idle'; return; }
      studio = createStudio(canvas, requestDraw);
    } catch {
      // The static poster layout is complete without WebGL.
    }
    status = studio ? 'ready' : 'unavailable';
    if (!studio) root.classList.remove('enhanced');
    requestDraw();
  }

  function draw() {
    frame = 0;
    if (!enabled || !nearby) return;
    if (status === 'idle' && motion.matches) void load();
    const shots: Shot[] = [];
    const h = innerHeight;
    root.classList.toggle('before-chapters', root.getBoundingClientRect().top > h * 0.075);
    let nearest = Infinity, index = 0;
    for (const [i, { article, visual, info }] of chapters.entries()) {
      const box = article.getBoundingClientRect();
      const center = h / 2 - (box.top + box.height / 2);
      if (Math.abs(center) < nearest) { nearest = Math.abs(center); index = i; }
      if (!motion.matches || !studio || box.top > h * 1.5 || box.bottom < -h * 0.5) continue;
      studio?.prepare(article);
      const progress = Math.max(-1, Math.min(1, center / (box.height * 0.72)));
      const drift = Math.max(0, Math.abs(progress) - 0.23) * Math.sign(progress);
      info.style.setProperty('--drift', String(drift));
      const bounds = visual.getBoundingClientRect();
      if (bounds.bottom > -90 && bounds.top < h + 90) shots.push({ article, bounds, progress });
    }

    if (index !== active) {
      active = index;
      links.forEach((link, i) => {
        if (i === active) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
      });
    }
    if (!motion.matches || !studio) return;
    const response = drag ? 0.32 : 0.12;
    x += (goalX - x) * response;
    y += (goalY - y) * response;
    studio.draw(shots, x, y);
    if (Math.abs(goalX - x) + Math.abs(goalY - y) > 0.002) requestDraw();
  }

  // Capture only on the model. Native vertical panning still scrolls the page.
  for (const { article, visual } of chapters) {
    visual.addEventListener('pointerdown', e => {
      if (!article.classList.contains('has-model') || !e.isPrimary || e.button !== 0) return;
      drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, width: visual.clientWidth };
      visual.setPointerCapture(e.pointerId);
    });
    visual.addEventListener('lostpointercapture', e => {
      if (drag?.id !== e.pointerId) return;
      drag = null;
      goalX = goalY = 0;
      requestDraw();
    });
  }

  root.addEventListener('pointermove', e => {
    if (!enabled || !motion.matches) return;
    if (drag && drag.id === e.pointerId) {
      if (Math.abs(e.clientX - drag.startX) > 8) root.classList.add('has-dragged');
      goalX = Math.max(-2.6, Math.min(2.6, (e.clientX - drag.startX) * 7 / drag.width));
      goalY = Math.max(-1.4, Math.min(1.4, (e.clientY - drag.startY) * 5 / drag.width));
      requestDraw();
      return;
    }
    if (!finePointer.matches || e.pointerType === 'touch') return;
    goalX = (e.clientX / innerWidth - 0.5) * 2;
    goalY = (e.clientY / innerHeight - 0.5) * 2;
    requestDraw();
  });
  root.addEventListener('pointerleave', () => {
    goalX = goalY = 0;
    requestDraw();
  });

  new IntersectionObserver(([entry]) => {
    nearby = entry.isIntersecting;
    requestDraw();
  }, { rootMargin: '0px 0px -80px 0px' }).observe(root);

  function setEnabled(showcase: boolean) {
    enabled = showcase;
    root.classList.toggle('enhanced', enabled && motion.matches && status !== 'unavailable');
    if (enabled) root.classList.toggle('before-chapters', root.getBoundingClientRect().top > innerHeight * 0.075);
    if (!enabled || !motion.matches) {
      chapters.forEach(({article, info}) => {
        article.classList.remove('has-model');
        info.style.removeProperty('--drift');
      });
    }
    requestDraw();
  }
  motion.addEventListener('change', () => setEnabled(enabled));
  window.addEventListener('scroll', requestDraw, { passive: true });
  window.addEventListener('resize', requestDraw);
  window.addEventListener('pageshow', requestDraw);
  new ResizeObserver(requestDraw).observe(root);
  return setEnabled;
}
