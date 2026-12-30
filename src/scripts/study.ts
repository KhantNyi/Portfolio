import type { createStudio } from './studio';

export function mountStudy(article: HTMLElement) {
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => article.querySelector<T>(selector)!;
  const all = <T extends HTMLElement = HTMLElement>(selector: string) => [...article.querySelectorAll<T>(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 800px)');
  const device = find('.device');
  const beats = all('.beat');
  const chapters = all('[data-chapter]');
  const nav = all('.study-nav a');
  const label = find('[data-screen]');
  const photos = all<HTMLImageElement>('.snapshot img');
  const phone = find<HTMLCanvasElement>('.phone-canvas canvas');
  const scene = find<HTMLCanvasElement>('.miniature canvas');
  const bag = device.querySelector('[data-bag]');
  const labels = bag ? ['20 cm tall', '26 cm wide', '11 cm deep'] :
    phone ? ['Overview', 'Quick Add', 'Month ahead'] : ['Afternoon', 'Dusk', 'Night'];
  let studio: ReturnType<typeof createStudio>;
  let fallback: HTMLCanvasElement[] = [];
  let landscape: ((progress: number) => void) | undefined;
  let frame = 0, step = -1, active = -1, x = 0, y = 0, targetX = 0, targetY = 0;

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function draw() {
    frame = 0;
    const h = innerHeight;
    const current = chapters.reduce((index, chapter, i) => {
      const threshold = i === 1 && narrow.matches ? 0.58 : 0.42;
      return chapter.getBoundingClientRect().top < h * threshold ? i : index;
    }, 0);
    if (current !== active) {
      active = current;
      nav.forEach((link, i) => i === current ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
    }
    const box = device.getBoundingClientRect();
    if (box.bottom < 0 || box.top > h) return;
    const next = beats.reduce((index, beat, i) =>
      beat.getBoundingClientRect().top < h * (narrow.matches ? 0.69 : 0.48) ? i : index, 0);
    if (step !== next) {
      step = next;
      photos.forEach((image, i) => {
        image.classList.toggle('current', i === step);
        image.setAttribute('aria-hidden', String(i !== step));
      });
      label.textContent = photos.length ? photos[step].alt.split(' ')[1] : labels[step];
      fallback.forEach((screen, i) => { screen.hidden = step !== i; });
    }
    const start = beats[0].getBoundingClientRect().top;
    const end = beats[2].getBoundingClientRect().top;
    const progress = Math.max(0, Math.min(2, -2 * start / (end - start || 1)));
    landscape?.(reduced.matches ? step : progress);
    if (reduced.matches) return;
    x += (targetX - x) * 0.12;
    y += (targetY - y) * 0.12;
    if (photos.length) {
      device.style.setProperty('--turn', (-12 + progress * 8 + x * 5) + 'deg');
      device.style.setProperty('--tilt', (4 - 2 * progress - y * 4) + 'deg');
    }
    if (studio) {
      const bounds = phone.getBoundingClientRect();
      studio.draw([{ article: device, bounds, screen: step, progress: bag ? 0.2 - progress * 0.46 : -0.06 + progress * 0.24 }], x, y);
    }
    if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.005) requestDraw();
  }

  if (photos.length) {
    const dialog = find<HTMLDialogElement>('.lightbox');
    find('.snapshot').addEventListener('click', () => {
      const image = find<HTMLImageElement>('.lightbox img');
      image.src = photos[step].src;
      image.alt = photos[step].alt;
      dialog.showModal();
    });
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  }

  async function prepareDevice() {
    if (!phone) return;
    try {
      if (bag) {
        if (!reduced.matches && !studio) {
          const { createStudio } = await import('./studio');
          studio = createStudio(phone, requestDraw);
          studio?.prepare(device);
        }
        return;
      }
      if (!reduced.matches && !studio) {
        const [{ createStudio }, { phoneScreens }] = await Promise.all([import('./studio'), import('./phone-screens')]);
        studio = createStudio(phone, requestDraw);
        studio?.prepare(device, phoneScreens());
      }
      const flat = reduced.matches || !studio;
      if (flat && !fallback.length) {
        const [{ expenses }, { phoneScreens }] = await Promise.all([import('./product-screens'), import('./phone-screens')]);
        fallback = [expenses(), ...phoneScreens()];
        fallback.forEach((screen, i) => {
          screen.className = 'flat-phone';
          screen.hidden = i !== step;
          screen.setAttribute('aria-hidden', 'true');
          phone.after(screen);
        });
      }
      device.classList.toggle('flat-screen', flat);
      requestDraw();
    } catch {
      // Leave the illustrated cover in place without WebGL.
    }
  }
  void prepareDevice();
  if (scene) void import('./walk').then(({ createWalk }) => {
    landscape = createWalk(scene);
    requestDraw();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) device.classList.remove('has-model');
    void prepareDevice();
    requestDraw();
  });

  if (photos.length || phone) {
    device.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || reduced.matches) return;
      const rect = device.getBoundingClientRect();
      targetX = (e.clientX - rect.left) * 2 / rect.width - 1;
      targetY = (e.clientY - rect.top) * 2 / rect.height - 1;
      requestDraw();
    });
    device.addEventListener('pointerleave', () => { targetX = targetY = 0; requestDraw(); });
  }
  const buttons = all('.flow button');
  const panels = all('.node-copy');
  function showNode(index: number) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => showNode(i)));
  showNode(0);
  new ResizeObserver(requestDraw).observe(article);
  window.addEventListener('scroll', requestDraw, { passive: true });
  window.addEventListener('resize', requestDraw);
  window.addEventListener('pageshow', requestDraw);
  requestDraw();
}
