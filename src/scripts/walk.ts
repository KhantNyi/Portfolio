// An original, self-contained postcard for the case study. No game save or network.
export function createWalk(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const parent = canvas.parentElement!;
  const status = parent.querySelector<HTMLElement>('[data-stamps]')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stamps = [63, 164, 305];
  const collected = new Set<number>();
  const key = '#231933';
  let progress = 0, x = 115, goal = x, face = 1, t = 0, previous = 0, frame = 0, visible = false;
  function rect(a: number, b: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(a), Math.round(b), w, h);
  }
  function circle(a: number, b: number, r: number, color: string) {
    for (let i = -r; i <= r; i++) {
      const w = Math.round(Math.sqrt(r*r - i*i));
      rect(a-w, b+i, w*2+1, 1, color);
    }
  }
  const noise = (i: number) => Math.abs(Math.sin(i*137.6 + 7.3)*837.1) % 1;
  const line = (ax: number, ay: number, bx: number, by: number, width: number, color: string) => {
    const steps = Math.ceil(Math.hypot(bx-ax, by-ay));
    for (let i = 0; i <= steps; i++) rect(ax+(bx-ax)*i/steps, ay+(by-ay)*i/steps, width, width, color);
  };

  function paint() {
    const depth = (180-x)/180 - progress*0.36;
    const night = Math.max(0, progress-0.9)/1.1;
    const sky = ctx.createLinearGradient(0, 0, 0, 143);
    sky.addColorStop(0, '#544a99');
    sky.addColorStop(0.52, '#f38ca7');
    sky.addColorStop(1, '#ffcb90');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,360,246);
    ctx.globalAlpha = night * 0.88;
    rect(0,0,360,246,'#18234f');
    ctx.globalAlpha = 1;
    for (let i=0; i<78; i++) rect(noise(i)*360, noise(i+107)*94, 1, 1, '#ffe2ca');
    circle(226+depth*4, 58+progress*31, 26, '#ffe7ac');
    for (let i=0; i<11; i++) {
      const a = (i*106+t*2+depth*12+415)%415-55, b = 25+noise(i)*76;
      rect(a,b,55,2,'#ffd7b761');
      rect(a+10,b-2,31,3,'#ffebd05e');
    }
    // Snow and shadow are stepped rows to keep the ridge on the pixel grid.
    for (let i=0; i<74; i++) {
      const w = Math.round(9+i*0.7+i*i*0.012);
      const mid = 121+depth*6;
      rect(mid-w,62+i,2*w,1,'#6662a1');
      rect(mid-w,62+i,w+Math.floor(i*0.36),1,'#8976b3');
      if (i<17) rect(mid-w,62+i,2*w,1,'#fff0eb');
      if (i<24) rect(mid+i*0.42,62+i,Math.ceil(w*0.56),1,'#ebc9ed');
      if (i<29) rect(mid-i*.64,62+i,Math.ceil((29-i)*.34),1,'#fff0eb');
    }
    for (let i=0; i<43; i++) {
      const a = i*10-20+depth*16, b = 112+noise(i)*25;
      rect(a,b,11,36, i%3 ? '#574a85' : '#514574');
      for (let j=0; j<6; j++) rect(a+2+(j%2)*5, b+3+Math.floor(j/2)*6, 2, 3, noise(i+j)>.6 ? '#ffc490' : '#78649d');
    }
    const tower = 280+depth*17;
    line(tower,67,tower-13,139,2,'#dc4d57');
    line(tower,67,tower+13,139,2,'#ef5c5b');
    for (let i=1; i<8; i++) rect(tower-1.4*i,67+8*i,3*i+1,2,i%3?'#ff976c':'#fff0de');
    rect(tower,49,2,28,'#ffefdd');
    rect(tower,47,2,5,'#ff5b58');
    rect(tower-6,80,14,5,'#df565c');
    rect(tower-5,82,12,2,'#ffeba9');
    rect(0,138,360,52,'#726fa9');
    for (let i=0; i<120; i++) {
      const a = noise(i)*360;
      rect(a+Math.cos(t+i)*2,139+noise(i+12)*46, Math.ceil(noise(i+3)*17),1, a>195 && a<255 ? '#ffb193' : '#9d90c0');
    }
    // Railway viaduct and passing local train.
    for (let i=-1;i<10;i++) rect(i*47+depth*22,154,5,21,'#413556');
    rect(0,149,360,7,'#372945');
    rect(0,149,360,1,'#a47894');
    for (let i=0; i<5; i++) {
      const a = 395-((t*25 + 164)%700)+i*54+depth*22;
      rect(a,134,53,14,'#f0ded8');
      rect(a+7,132,27,2,'#a598b2');
      rect(a,144,53,2,'#df485c');
      for (let j=0; j<6; j++) rect(a+2+j*9,136,6,5,j%2?'#fff0af':'#59467c');
    }
    ctx.globalAlpha = night * 0.32;
    rect(0,59,360,129,'#221844');
    ctx.globalAlpha = 1;

    rect(0,181,360,65,'#8c637f');
    for (let i=0; i<8; i++) {
      for (let j=-1; j<18; j++) rect(j*22+(i%2)*11,181+i*9,21,8,noise(i*j)>.5?'#a17990':'#b78492');
    }
    rect(0,175,360,8,'#392a47');
    rect(0,175,360,2,'#eb9e91');
    for (let i=0;i<25;i++) rect(i*15,164,2,15,key);
    rect(0,164,360,2,'#4b365c');

    // Shrine gate.
    for (const a of [36,86]) {
      rect(a,119,7,74,'#bd364b');
      rect(a+4,119,2,72,'#fe7660');
      rect(a-1,181,9,12,key);
    }
    rect(23,115,83,6,'#cf4452');
    rect(30,132,70,4,'#eb584e');
    rect(61,117,7,18,'#c94650');
    rect(21,111,87,5,key);
    rect(17,108,16,6,key);
    rect(96,108,16,6,key);
    rect(59,120,10,11,'#ffd990');
    rect(61,121,6,9,key);

    // A small, warmly lit shop and lantern.
    rect(263,121,106,75,key);
    rect(270,141,90,50,'#d9625c');
    rect(274,148,47,36,'#ffce7e');
    rect(326,145,23,49,'#583048');
    rect(330,149,15,27,'#ffd58d');
    for (let i=0; i<6; i++) rect(274+i*9,148,2,37,'#8a454c');
    rect(272,167,50,3,'#a75050');
    rect(270,184,54,6,'#793643');
    for (let i=0; i<17; i++) rect(272-i,114+i,94+i,2,i%4?'#452f54':'#725074');
    rect(256,131,104,5,key);
    for (let i=0; i<5; i++) {
      rect(272+10*i,136,9,15,'#cc3458');
      rect(275+10*i,139,3,7,'#ffd99a');
    }
    rect(253,134,2,13,key);
    circle(254,151,7,'#ff674d');
    rect(250,148,8,7,'#ffbd65');
    rect(251,158,7,2,key);
    for (const a of [5,351]) {
      rect(a,45,6,154,key);
      const dx = a < 10 ? 1 : -1;
      for (let i=0; i<8; i++) {
        const cx = a+dx*(i*12-15), cy = 32+Math.round(noise(i+a)*40)-i*3;
        line(a,115,cx,cy,4,key);
        for (let j=0; j<20; j++) {
          circle(cx+noise(i*3+j)*38-19,cy+noise(i*7+j+3)*34-18,Math.floor(noise(j)*8)+3,['#783e72','#cd5d88','#f58da5','#ffb7bc'][j%4]);
        }
      }
    }
    for (let i=0; i<38; i++) {
      rect((noise(i)*360+t*4+6*Math.sin(i+t))%360,(noise(i+8)*232+t*9)%231,3,2,'#ffd0d5');
    }
    stamps.forEach((a, i) => {
      if (collected.has(i)) return;
      const y = 195+Math.round(Math.sin(t*3+i)*2);
      rect(a-6,y-7,13,15,key);
      rect(a-5,y-6,11,13,'#ffcb64');
      rect(a-3,y-4,7,9,'#e55e5e');
      rect(a-1,y-2,3,5,'#fff2b2');
    });
    rect(x-10,217,21,3,'#69435c');
    const stride = x === goal ? 0 : Math.round(Math.sin(x/2)*2);
    rect(x-5-stride,212,4,6,key);
    rect(x+2+stride,212,4,6,key);
    rect(x-6,200,13,14,'#263f66');
    rect(x-4,201,9,9,'#496897');
    rect(x-face*6-3,200,7,12,'#eb754b');
    rect(x-7,187,15,13,key);
    rect(x-4+face*2,190,10,9,'#ffd198');
    rect(x+face*5,193,2,3,key);
    rect(x-8,184,17,6,'#eb4b57');
    rect(x-9+face*2,188,19,3,'#ff7c62');
  }

  function draw(now: number) {
    frame = 0;
    const dt = Math.min(0.06, (now-previous)/1000);
    if (dt < 0.03 && !reduced.matches) return schedule();
    previous = now;
    if (!reduced.matches) t += dt;
    if (x !== goal) {
      const old = x;
      face = Math.sign(goal-x);
      x += face * Math.min(Math.abs(goal-x), reduced.matches ? 360 : dt*98);
      const count = collected.size;
      stamps.forEach(a => { if (a >= Math.min(old,x)-9 && a <= Math.max(old,x)+9) collected.add(a); });
      if (count !== collected.size) status.textContent = collected.size === 3 ? 'All 3 stamps collected!' : 'Stamps · ' + collected.size + ' / 3';
    }
    paint();
    if (!reduced.matches || goal !== x) schedule();
  }
  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }
  function walk(to: number) {
    goal = Math.max(14, Math.min(346, to));
    schedule();
  }
  canvas.addEventListener('click', e => walk((e.clientX-canvas.getBoundingClientRect().left)*360/canvas.clientWidth));
  canvas.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    walk(goal + (e.key === 'ArrowLeft' ? -32 : 32));
  });
  parent.querySelectorAll<HTMLButtonElement>('[data-walk]').forEach(button =>
    button.addEventListener('click', () => walk(goal + Number(button.dataset.walk)*57)));
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(canvas);
  reduced.addEventListener('change', schedule);
  return (value: number) => { progress = value; schedule(); };
}
