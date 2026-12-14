// Illustrative app screens rendered at double resolution for the 3D surfaces.
export function display(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);

  function panel(x: number, y: number, w: number, h: number, radius: number, color: string | CanvasGradient) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  }
  function text(value: string, x: number, y: number, size: number, weight = 500, color = '#211c18', align: CanvasTextAlign = 'left') {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.font = weight + ' ' + size + 'px "Geist Variable", sans-serif';
    ctx.fillText(value, x, y);
  }
  return { canvas, ctx, panel, text };
}

export function expenses() {
  const { canvas, ctx, panel, text } = display(360, 760);
  const orange = '#f46536';
  const grey = '#827870';
  panel(0, 0, 360, 760, 0, '#fff8f1');
  text('9:41', 40, 31, 14, 680);
  panel(126, 12, 108, 30, 15, '#100f0e');
  panel(208, 22, 10, 10, 5, '#21212e');
  for (let i = 0; i < 4; i++) panel(266 + i * 5, 29 - i * 3, 3.5, 4 + i * 3, 1, '#211c18');
  panel(293, 21, 24, 12, 3, '#211c18');
  panel(318, 24, 2, 6, 1, '#211c18');
  text('Athone Sayate', 22, 96, 29, 740);
  panel(292, 62, 44, 44, 22, '#ffd7b9');
  text('K', 314, 91, 18, 700, '#983817', 'center');
  panel(18, 130, 324, 256, 25, '#ffffff');
  text('Spent this month', 38, 169, 17, 550, grey);
  text('฿12,840', 36, 219, 42, 700);
  text('THB', 319, 214, 15, 600, grey, 'right');
  ctx.save();
  ctx.translate(38, 242);
  for (let y = 0; y < 109; y += 34) panel(0, y, 283, 1, 0, '#f0e9e4');
  const chart = 'M0 87 Q14 88 28 71 T59 67 T95 64 T132 44 T164 40 T197 30 T230 26 T277 0';
  const wash = ctx.createLinearGradient(0, 0, 0, 105);
  wash.addColorStop(0, '#ff946aab');
  wash.addColorStop(1, '#ff946a00');
  ctx.fillStyle = wash;
  ctx.fill(new Path2D(chart + 'V108H0Z'));
  ctx.lineWidth = 4;
  ctx.strokeStyle = orange;
  ctx.stroke(new Path2D(chart));
  panel(271, -6, 12, 12, 6, orange);
  ['1','5','10','15','20','25','30'].forEach((s, i) => text(s, 46 * i, 124, 12, 500, grey, 'center'));
  ctx.restore();

  text('Recent expenses', 24, 435, 21, 680);
  text('See all', 334, 434, 14, 600, orange, 'right');
  const items = [
    ['Coffee', 'Today', '85', '#ffe2c6', '#ae542b', 'M-10-5H7V0A8.5 8.5 0 0 1-10 0ZM7-4H9Q16 0 7 3M-6-9V-12M0-9V-12'],
    ['Transport', 'Today', '42', '#cfe9da', '#28744d', 'M-8-10H8V6H-8ZM-8-1H8M-5 6L-9 11M5 6L9 11M-5 3H-3M3 3H5'],
    ['Lunch', 'Yesterday', '120', '#ffe7b6', '#a16b18', 'M-6-11V11M-10-11V-4Q-6 2-2-4V-11M7 11V-11Q1-6 2 1H7'],
  ];
  items.forEach(([name, date, amount, bg, fg, icon], i) => {
    const y = 483 + i * 68;
    panel(22, y - 24, 48, 48, 23, bg);
    ctx.save();
    ctx.translate(46, y);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 2;
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.stroke(new Path2D(icon));
    ctx.restore();
    text(name, 84, y - 1, 17, 620);
    text(date, 84, y + 18, 13, 450, grey);
    text('−฿' + amount, 333, y + 6, 17, 650, '#211c18', 'right');
  });
  panel(24, 664, 312, 54, 27, orange);
  text('＋  Add expense', 180, 698, 18, 650, '#fff', 'center');
  panel(120, 746, 120, 5, 3, '#211c18');
  return canvas;
}

export function matchTicket(back = false) {
  const { canvas, ctx, panel, text } = display(580, 340);
  const mint = '#64ffb2';
  const dark = '#091b18';
  const wash = ctx.createLinearGradient(0, 0, 580, 340);
  wash.addColorStop(0, back ? '#0e805b' : '#153c33');
  wash.addColorStop(1, '#060f0f');
  panel(0, 0, 580, 340, 0, wash);
  // Use the site's own wordmark on the match screen.
  const mark = document.querySelectorAll<SVGPathElement>('.dotesy-letter');
  ctx.save();
  ctx.fillStyle = mint;
  ctx.translate(17, 14);
  ctx.scale(0.275, 0.275);
  ctx.translate(-470, -375);
  mark.forEach(letter => ctx.fill(new Path2D(letter.getAttribute('d')!), 'evenodd'));
  ctx.restore();
  text('ESPORTS   /   BO3', 549, 50, 16, 600, mint, 'right');
  panel(30, 77, 520, 1, 0, '#ffffff35');
  text('VS', 290, 172, 31, 800, '#688982', 'center');
  const teams = [
    ['Apex', '#55ffc0', 'M0-38 37 27H15L0-2-15 27H-37ZM0 10 10 28H-10Z'],
    ['Nova', '#bd9bff', 'M-34-25H4L-5-3 35-35 15 0 34 26H-3L5 4-34 34-15 0Z'],
  ];
  teams.forEach(([name, color, icon], i) => {
    const x = 153 + 274 * i;
    ctx.save();
    ctx.translate(x, 148);
    ctx.fillStyle = color;
    ctx.fill(new Path2D(icon));
    ctx.restore();
    text(name, x, 222, 23, 660, '#ffffff', 'center');
    panel(x - 123, 249, 246, 63, 15, i ? '#ffffff1c' : mint);
    text(i ? '2.15×' : '1.72×', x, 291, 28, 730, i ? '#fff' : dark, 'center');
  });
  return canvas;
}
