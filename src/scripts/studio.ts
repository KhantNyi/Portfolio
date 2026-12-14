import {
  AmbientLight, DirectionalLight, PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createProduct, type Product } from './products';

export interface Shot {
  article: HTMLElement;
  bounds: DOMRect;
  progress: number;
  screen?: number;
}

// All four products share one transparent drawing surface and one lighting rig.
export function createStudio(canvas: HTMLCanvasElement, invalidate: () => void) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  renderer.autoClear = false;
  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 0.1, 100);
  const room = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(room, 0.035).texture;
  scene.environmentIntensity = 1.25;
  pmrem.dispose();
  room.dispose();
  const key = new DirectionalLight(0xfff4ed, 2.1);
  key.position.set(-4, 6, 5);
  const rim = new DirectionalLight(0xffedd7, 3.3);
  rim.position.set(5, 4, -3);
  scene.add(key, rim, new AmbientLight(0xffffff, 0.35));

  const products = new Map<HTMLElement, Product | undefined>();
  let width = 0, height = 0;
  canvas.addEventListener('webglcontextlost', () => {
    products.forEach((_, article) => article.classList.remove('has-model'));
  });
  canvas.addEventListener('webglcontextrestored', invalidate);

  function prepare(article: HTMLElement, screens?: HTMLCanvasElement[]) {
    if (products.has(article)) return;
    products.set(article, undefined);
    createProduct(article, screens).then(model => {
      if (!model) return;
      products.set(article, model);
      invalidate();
    }).catch(() => {
      // Keep the original poster visible if a texture couldn't be decoded.
      products.delete(article);
    });
  }

  function draw(shots: Shot[], x: number, y: number) {
    if (context!.isContextLost()) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width !== width || rect.height !== height) {
      width = rect.width;
      height = rect.height;
      renderer.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(3200000 / (width * height))));
      renderer.setSize(width, height, false);
    }
    renderer.clear();
    for (const { article, bounds, progress, screen } of shots) {
      const model = products.get(article);
      if (!model) continue;
      const unit = Math.min(bounds.width / model.width, bounds.height / model.height);
      const side = Math.ceil(unit * Math.max(model.height, model.width) * 1.35);
      const cx = bounds.left - rect.left + bounds.width / 2;
      const cy = bounds.top - rect.top + bounds.height / 2;
      const travel = progress * Math.abs(progress);
      // A virtual square viewport follows each DOM placeholder, even as two chapters pass.
      renderer.setViewport(cx - side / 2, height - cy - side / 2 + travel * unit * 0.7, side, side);
      camera.position.z = side / (2 * unit * Math.tan(camera.fov * Math.PI / 360));
      model.pose(progress, x, y);
      model.screen?.(screen ?? 0);
      model.object.scale.setScalar(1 - Math.abs(travel) * 0.18);
      scene.add(model.object);
      renderer.clearDepth();
      renderer.render(scene, camera);
      scene.remove(model.object);
      article.classList.add('has-model');
    }
  }

  return { prepare, draw };
}
