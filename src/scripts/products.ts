import {
  BoxGeometry, CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, NearestFilter, Shape, ShapeGeometry, SRGBColorSpace, Texture, TextureLoader,
  TorusGeometry, type BufferGeometry, type Material,
} from 'three';
import { expenses, matchTicket } from './product-screens';

export interface Product {
  object: Group;
  width: number;
  height: number;
  pose: (turn: number, x: number, y: number) => void;
  screen?: (index: number) => void;
}

const finish = (color: number, metalness = 0.6, roughness = 0.26) =>
  new MeshStandardMaterial({ color, metalness, roughness });
const black = finish(0x131317, 0.26);
const glass = finish(0x060609, 0.35, 0.14);
const silver = finish(0xb2b1b5, 0.93, 0.22);

function place(parent: Group, geometry: BufferGeometry, material: Material, x: number, y: number, z: number) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function rect(w: number, h: number, r: number) {
  const a = w / 2, b = h / 2, shape = new Shape();
  shape.moveTo(-a + r, -b);
  shape.lineTo(a - r, -b);
  shape.absarc(a - r, -b + r, r, -Math.PI / 2, 0, false);
  shape.absarc(a - r, b - r, r, 0, Math.PI / 2, false);
  shape.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI, false);
  shape.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}

// Dimensions include the edge bevel, so the screen and its surround sit flush.
function shell(parent: Group, mat: Material, w: number, h: number, depth: number, r: number, z: number, edge = 0.02) {
  const geo = new ExtrudeGeometry(rect(w - edge * 2, h - edge * 2, r - edge), {
    depth: depth - 2 * edge, bevelSize: edge, bevelThickness: edge, bevelSegments: 4, curveSegments: 10,
  });
  geo.center();
  return place(parent, geo, mat, 0, 0, z);
}

function display(parent: Group, image: Texture | HTMLCanvasElement, w: number, h: number, r: number, z: number) {
  const map = image instanceof Texture ? image : new CanvasTexture(image);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const face = new ShapeGeometry(rect(w, h, r), 12);
  const { uv, position } = face.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  }
  const material = new MeshBasicMaterial({ map });
  place(parent, face, material, 0, 0, z);
  return material;
}

function token(parent: Group, material: Material, x: number, y: number, z: number, size: number) {
  const coin = new Group();
  parent.add(coin);
  coin.position.set(x, y, z);
  coin.scale.setScalar(size);
  place(coin, new CylinderGeometry(0.5, 0.5, 0.13, 72), material, 0, 0, 0).rotation.x = Math.PI / 2;
  const stamp = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, r = i % 2 ? 0.15 : 0.31;
    const px = Math.sin(a) * r, py = Math.cos(a) * r;
    if (i === 0) stamp.moveTo(px, py);
    else stamp.lineTo(px, py);
  }
  stamp.closePath();
  for (const side of [-1, 1]) {
    place(coin, new TorusGeometry(0.447, 0.033, 8, 56), material, 0, 0, side * 0.062);
    place(coin, new ExtrudeGeometry(stamp, {
      depth: 0.026, bevelSegments: 2, bevelSize: 0.013, bevelThickness: 0.01,
    }), material, 0, 0, side * 0.062).rotation.y = side === 1 ? 0 : Math.PI;
  }
  return coin;
}

function phone(screens: HTMLCanvasElement[] = []): Product {
  const object = new Group(), handset = new Group();
  object.add(handset);
  const titanium = finish(0xf0ad86, 0.92, 0.23);
  const gold = finish(0xffb22f, 0.8, 0.21);
  shell(handset, titanium, 2.87, 5.86, 0.34, 0.47, 0, 0.065);
  shell(handset, glass, 2.806, 5.796, 0.07, 0.45, 0.16);
  const face = display(handset, expenses(), 2.65, 5.62, 0.38, 0.197);
  const maps = [face.map!, ...screens.map(screen => {
    const texture = new CanvasTexture(screen);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  })];
  for (const [x, y, h] of [[-1.44, 1.24, 0.48], [-1.44, 0.58, 0.48], [1.44, 0.77, 0.88]]) {
    const key = shell(handset, titanium, 0.055, h, 0.14, 0.023, 0, 0.012);
    key.position.set(x, y, 0);
  }
  const coins = [
    token(object, gold, -2.38, 1.57, 0.4, 0.94),
    token(object, gold, 2.28, -1.35, 0.95, 1.32),
    token(object, gold, 2.53, 1.65, -0.65, 0.57),
  ];
  return {
    object, width: 7.2, height: 7.3,
    screen(index) { face.map = maps[index] ?? maps[0]; },
    pose(t, x, y) {
      handset.rotation.set(0.08 + y * 0.12 + t * 0.15, -0.34 + x * 0.29 + t * 1.28, -0.2 + t * 0.28);
      coins.forEach((coin, i) => {
        coin.rotation.set(0.34 - i * 0.3 + y * 0.34, (i === 1 ? -0.48 : 0.57) + t * 4.2 + x * 0.48, i - t);
        coin.position.y = [1.57, -1.35, 1.65][i] + (i === 1 ? -1 : 1) * (t * 1.1 + y * 0.23);
      });
    },
  };
}

function laptop(screen: Texture): Product {
  const object = new Group(), base = new Group(), hinge = new Group();
  object.add(base, hinge);
  base.rotation.x = -Math.PI / 2;
  base.position.set(0, -1.68, 1);
  shell(base, silver, 7.45, 4.68, 0.19, 0.18, 0, 0.055);
  shell(base, finish(0x717884), 2.96, 1.62, 0.022, 0.1, 0.09, 0.007).position.y = -1.25;
  const keycap = finish(0x17171a, 0.06, 0.68);
  const keys = new BoxGeometry(0.416, 0.363, 0.079);
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 15; col++) {
      if (row === 0 && col > 4 && col < 10) continue;
      const key = place(base, keys, keycap, (col - 7) * 0.456, -0.16 + row * 0.404, 0.106);
      if (!row && col === 4) { key.scale.x = 6.4; key.position.x = -0.23; }
    }
  }
  hinge.position.set(0, -1.61, -1.26);
  const lid = new Group();
  hinge.add(lid);
  lid.position.y = 2.15;
  shell(lid, silver, 7.42, 4.35, 0.126, 0.19, 0, 0.032);
  shell(lid, glass, 7.365, 4.3, 0.026, 0.161, 0.061, 0.006);
  display(lid, screen, 7.14, 4.016, 0.075, 0.077);
  return {
    object, width: 10.7, height: 7.7,
    pose(t, x, y) {
      object.rotation.set(0.25 + y * 0.1, 0.34 + x * 0.22 - t * 0.74, 0.015 - 0.05 * t);
      hinge.rotation.x = -0.14 + Math.max(0, -t - 0.12) * 1.65;
    },
  };
}

function tickets(): Product {
  const object = new Group(), front = new Group(), back = new Group();
  object.add(back, front);
  const emerald = finish(0x1dc481, 0.83, 0.19);
  const chrome = finish(0x7affc4, 0.91, 0.23);
  for (const card of [front, back]) {
    shell(card, card === front ? chrome : emerald, 6.26, 3.7, 0.175, 0.34, 0, 0.054);
    display(card, matchTicket(card === back), 6.16, 3.61, 0.305, 0.089);
  }
  const a = token(object, emerald, 2.88, 1.52, 2.95, 1.26);
  const b = token(object, chrome, -2.82, -1.34, 2.78, 1.09);
  return {
    object, width: 9.6, height: 7.1,
    pose(t, x, y) {
      front.rotation.set(-0.16 + y * 0.21, -0.34 + x * 0.21 + t * 0.98, -0.14 + t * 0.25);
      front.position.set(0.11 - t * 0.8, -0.28 + t * 0.26, 0.42);
      back.rotation.set(0.06 - y * 0.07, -0.38 + x * 0.16 + t * 0.55, 0.18 - t * 0.27);
      back.position.set(-0.55 + t, 0.74 - 0.63 * t, -1.98 - Math.abs(t) * 1.2);
      a.rotation.set(-0.38, 0.57 + t * 4.5 + x * 0.44, -0.48);
      b.rotation.set(0.19, -0.46 + t * 3.6 + x * 0.65, 0.34);
    },
  };
}

function handheld(screen: Texture): Product {
  const object = new Group(), body = new Group();
  object.add(body);
  screen.magFilter = NearestFilter;
  const lilac = finish(0xb6a0ec, 0.25, 0.35);
  const trim = finish(0x695787, 0.45);
  const pink = finish(0xff7cb8, 0.28, 0.2);
  shell(body, trim, 8.36, 3.98, 0.56, 0.68, -0.13, 0.13);
  shell(body, lilac, 8.4, 4, 0.43, 0.69, 0.17, 0.13);
  shell(body, glass, 5.57, 3.52, 0.095, 0.26, 0.38, 0.034);
  display(body, screen, 5.18, 2.914, 0.044, 0.43);
  for (const side of [-1, 1]) {
    shell(body, trim, 1.37, 0.18, 0.38, 0.08, -0.06).position.set(side * 2.97, 1.97, -0.06);
    for (let i = -2; i <= 2; i++) {
      shell(body, trim, 0.068, 0.34, 0.03, 0.033, 0.383, 0.009).position.set(side * 3.47 + i * 0.118, -1.22, 0.383);
    }
  }
  const cross = new Shape();
  const path = [[-1,-3],[1,-3],[1,-1],[3,-1],[3,1],[1,1],[1,3],[-1,3],[-1,1],[-3,1],[-3,-1],[-1,-1]];
  path.forEach(([x,y], i) => i ? cross.lineTo(x * 0.153, y * 0.153) : cross.moveTo(x * 0.153, y * 0.153));
  cross.closePath();
  place(body, new ExtrudeGeometry(cross, {depth: 0.13, bevelSize: 0.04, bevelThickness: 0.035, bevelSegments: 3}), black, -3.45, 0.34, 0.4);
  for (const i of [-1, 1]) {
    const x = 3.44 + i * 0.262, y = 0.31 + i * 0.208;
    place(body, new CylinderGeometry(0.286, 0.286, 0.08, 48), trim, x, y, 0.38).rotation.x = Math.PI / 2;
    place(body, new CylinderGeometry(0.225, 0.242, 0.164, 48), i > 0 ? pink : black, x, y, 0.47).rotation.x = Math.PI / 2;
  }
  const pixel = new BoxGeometry(0.19, 0.19, 0.19);
  const hearts = [-1, 1].map(side => {
    const heart = new Group();
    object.add(heart);
    ['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row, i) => {
      row.split('').forEach((bit, j) => {
        if (bit === '1') place(heart, pixel, pink, (j - 3) * 0.19, (2.5 - i) * 0.19, 0);
      });
    });
    heart.scale.setScalar(side < 0 ? 0.83 : 0.58);
    heart.position.set(side * 3.46, -side * 2.89, 0.7);
    return heart;
  });
  return {
    object, width: 10.4, height: 7.5,
    pose(t, x, y) {
      body.rotation.set(0.12 + y * 0.24 + t * 0.66, 0.32 + x * 0.28 + t * 0.98, -0.13 + t * 0.29);
      hearts.forEach((heart, i) => heart.rotation.set(0.08 + y * 0.2, t * 2.8 + x * 0.28 - 0.3, 0.26 - i * 0.5));
    },
  };
}

export async function createProduct(article: HTMLElement, screens?: HTMLCanvasElement[]): Promise<Product | undefined> {
  switch (article.id) {
    case 'spbag': {
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const { scene: bag } = await new GLTFLoader().loadAsync('/projects/spbag.glb');
      // The sample is in metres, with its origin at the base.
      bag.scale.setScalar(30);
      bag.position.y = -3.15;
      const object = new Group();
      object.add(bag);
      return {
        object, width: 10, height: 8.6,
        pose(t, x, y) {
          object.rotation.set(0.16 + y * 0.28, -0.32 + x * 0.6 + t * 1.35, -0.06);
        },
      };
    }
    case 'athone-sayate': return phone(screens);
    case 'dotesy': return tickets();
    case 'saferide':
    case 'tabi': {
      const source = article.querySelector<HTMLImageElement>('.cover-img')!;
      const image = await new TextureLoader().loadAsync(source.src);
      return article.id === 'saferide' ? laptop(image) : handheld(image);
    }
  }
}
