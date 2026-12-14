// A tilted field of dots orbiting the portrait. Project into screen space so the
// introduction doesn't depend on WebGL or the heavier product renderer.
export function animateHero(stage: HTMLElement) {
  const canvas = stage.querySelector('canvas')!;
  const context = canvas.getContext('2d');
  const portrait = stage.querySelector<SVGSVGElement>('.portrait')!;
  const title = stage.querySelector<HTMLElement>('.hero-title')!;
  const sun = stage.querySelector<SVGGElement>('.portrait-sun')!;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (!context || !motion.matches) return;
  const ctx = context;
  let width = 0, height = 0, center = 0, radius = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  let visible = false, frame = 0, previous = 0;

  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    radius = portrait.clientWidth * 0.41;
    center = (height - stage.clientHeight) / 2 + portrait.clientHeight * 0.495;
  }).observe(stage);

  function draw(now: number) {
    if (!visible || !motion.matches) return;
    frame = requestAnimationFrame(draw);
    if (now - previous < 1000 / 36 || !width) return;
    previous = now;
    x += (targetX - x) * 0.14;
    y += (targetY - y) * 0.14;
    const p = Math.min(1, Math.max(0, scrollY / (stage.clientHeight + 70)));
    stage.style.setProperty('--travel', String(p));
    title.style.setProperty('--lean', x * 1.9 + 'deg');
    sun.setAttribute('transform', 'translate(' + (x * 12) + ' ' + (y * 9) + ')');
    ctx.clearRect(0, 0, width, height);
    const time = now / 1000;
    const turn = -0.16 + x * 0.13 + p * 0.68 + 0.04 * Math.sin(time * 0.48);
    const depth = 0.33 + y * 0.13 + p * 0.36;
    const count = width < 700 ? 84 : 156;
    ctx.save();
    ctx.translate(width / 2 - x * 9, center - y * 7 + p * radius * 0.5);
    ctx.rotate(turn);
    ctx.fillStyle = '#ff7238';
    // Concentric ripples run at different speeds. The near side has larger,
    // brighter points, and the far edge dissolves into the background.
    for (let band = 0; band < 25; band++) {
      const f = band / 24;
      const r = radius * (1.08 + f * (width < 700 ? 1.5 : 3.25)) * (1 + p * 0.65);
      const phase = f * 6 - time * 0.45;
      for (let i = 0; i < count; i++) {
        const angle = i * Math.PI * 2 / count + time * 0.035 + p * 0.95 + f * 0.16;
        const u = Math.cos(angle), v = Math.sin(angle);
        const z = 1 / (1.08 - v * 0.19);
        const wave = radius * (0.24 + 0.4 * f) * Math.sin(3 * angle + phase);
        const size = (0.96 + 0.41 * v + 0.4 * p) * Math.min(1.5, width / 1050 + 0.55);
        ctx.globalAlpha = (0.26 + 0.11 * v) * (1 - f * 0.8) * (1 + p * 0.7);
        ctx.fillRect(u * r * z, (v * r * depth + wave) * z, size, size);
      }
    }
    ctx.restore();
  }

  stage.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const box = stage.getBoundingClientRect();
    targetX = ((event.clientX - box.left) / box.width - 0.5) * 2;
    targetY = ((event.clientY - box.top) / box.height - 0.5) * 2;
  });
  stage.addEventListener('pointerleave', () => { targetX = targetY = 0; });

  function sync() {
    cancelAnimationFrame(frame);
    if (visible && motion.matches) frame = requestAnimationFrame(draw);
    else if (!motion.matches) {
      stage.style.removeProperty('--travel');
      title.style.removeProperty('--lean');
      sun.removeAttribute('transform');
      ctx.clearRect(0, 0, width, height);
    }
  }
  motion.addEventListener('change', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(stage);
}
