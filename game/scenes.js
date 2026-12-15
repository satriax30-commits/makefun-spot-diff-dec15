// The Clockmaker's Attic — three hand-drawn attic scenes, all vector art on canvas.
// Every scene is drawn twice: the left panel with no differences applied, the right
// panel with all seven applied. `changed` is the set of difference indexes to apply.
// Each difference is a fair, findable change: a hand moved, an object swapped, a light
// out, a colour changed — never a pixel of noise. Difficulty rises per scene.

export const PANEL_W = 600;
export const PANEL_H = 440;

/* ---------- tiny canvas helpers ---------- */

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function ring(ctx, x, y, r, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function label(ctx, text, x, y, size, color, align) {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function gear(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-3, -r - 7, 6, 9);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1e0e';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function clockHand(ctx, cx, cy, degrees, len, color, width) {
  const a = ((degrees - 90) * Math.PI) / 180;
  line(ctx, cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len, color, width);
}

function drawBookRow(ctx, x, y, books) {
  // books: array of [width, height, color]
  let bx = x;
  for (const [w, h, color] of books) {
    rect(ctx, bx, y - h, w, h, color);
    rect(ctx, bx + 2, y - h + 4, w - 4, 3, 'rgba(255,255,255,0.25)');
    bx += w + 2;
  }
}

/* ================= SCENE 1 — Workbench ================= */

function drawWorkbench(ctx, ch) {
  // Room: warm plaster wall, oak floorboards.
  rect(ctx, 0, 0, PANEL_W, 340, '#7a5a38');
  rect(ctx, 0, 0, PANEL_W, 340, '#7a5a38');
  rect(ctx, 0, 340, PANEL_W, 100, '#5d4126');
  for (let i = 0; i < 5; i += 1) line(ctx, 0, 360 + i * 20, PANEL_W, 360 + i * 20, '#4a3319', 2);
  // Wall planks.
  for (let i = 0; i < 6; i += 1) line(ctx, i * 100, 0, i * 100, 340, 'rgba(0,0,0,0.12)', 2);

  // Difference 1 (extra gear): a small brass gear high on the left wall.
  gear(ctx, 92, 92, 26, '#b08a3e');
  gear(ctx, 142, 142, 18, '#c9a24a');
  if (ch.has(1)) gear(ctx, 118, 58, 12, '#d4af5a');

  // Wall clock — difference 0 is its hands: 3:00, or 4:30 when changed.
  circle(ctx, 300, 92, 58, '#3a2a16');
  circle(ctx, 300, 92, 50, '#f3e7cf');
  for (let i = 0; i < 12; i += 1) {
    const a = (i * 30 * Math.PI) / 180;
    circle(ctx, 300 + Math.sin(a) * 42, 92 - Math.cos(a) * 42, i % 3 === 0 ? 3 : 1.5, '#3a2a16');
  }
  if (ch.has(0)) {
    clockHand(ctx, 300, 92, 135, 26, '#2a1e0e', 5);
    clockHand(ctx, 300, 92, 180, 40, '#2a1e0e', 3);
  } else {
    clockHand(ctx, 300, 92, 90, 26, '#2a1e0e', 5);
    clockHand(ctx, 300, 92, 0, 40, '#2a1e0e', 3);
  }
  circle(ctx, 300, 92, 5, '#8a6420');

  // Picture frame — difference 6: a moonlit night, or a sunny day when changed.
  rect(ctx, 424, 44, 96, 76, '#3a2a16');
  if (ch.has(6)) {
    rect(ctx, 430, 50, 84, 64, '#ffd98a');
    circle(ctx, 486, 72, 14, '#ff9d00');
    poly(ctx, [[430, 114], [460, 84], [490, 114]], '#7fb069');
    poly(ctx, [[462, 114], [492, 92], [514, 114]], '#5d8a4a');
  } else {
    rect(ctx, 430, 50, 84, 64, '#1d2b4a');
    circle(ctx, 486, 72, 14, '#f3e7cf');
    circle(ctx, 470, 62, 3, '#fff');
    circle(ctx, 500, 58, 2, '#fff');
    poly(ctx, [[430, 114], [460, 84], [490, 114]], '#2c4a2e');
    poly(ctx, [[462, 114], [492, 92], [514, 114]], '#243d26');
  }

  // Workbench: oak top and legs.
  rect(ctx, 40, 300, 520, 18, '#8a6420');
  rect(ctx, 40, 300, 520, 5, '#a97c2f');
  rect(ctx, 60, 318, 16, 92, '#6b4f22');
  rect(ctx, 524, 318, 16, 92, '#6b4f22');
  rect(ctx, 76, 360, 448, 10, '#6b4f22');

  // Books stacked on the right end of the bench.
  rect(ctx, 500, 272, 58, 10, '#7a3b2e');
  rect(ctx, 504, 262, 50, 10, '#2e5a7a');
  rect(ctx, 498, 252, 62, 10, '#4a7a3b');

  // Difference 4 (lamp): lit with a warm glow, or dark when changed.
  line(ctx, 122, 300, 122, 252, '#2a1e0e', 4);
  if (!ch.has(4)) {
    circle(ctx, 122, 238, 34, 'rgba(255, 214, 130, 0.28)');
    circle(ctx, 122, 238, 20, 'rgba(255, 214, 130, 0.35)');
  }
  poly(ctx, [[104, 252], [140, 252], [132, 228], [112, 228]], ch.has(4) ? '#5d4a2e' : '#e8b64c');
  circle(ctx, 122, 240, 7, ch.has(4) ? '#3a2a16' : '#fff3c4');

  // Difference 3 (teacup): blue, or red when changed.
  const cupColor = ch.has(3) ? '#a83a2e' : '#2e6a8a';
  if (!ch.has(4)) {
    line(ctx, 206, 282, 202, 268, 'rgba(255,255,255,0.5)', 2);
    line(ctx, 214, 282, 216, 266, 'rgba(255,255,255,0.5)', 2);
  }
  roundRect(ctx, 196, 282, 34, 16, 4, cupColor);
  ellipse(ctx, 213, 282, 17, 4, cupColor);
  ring(ctx, 232, 290, 6, cupColor, 3);

  // Difference 5 (tool): a hammer, or a wrench when changed.
  if (ch.has(5)) {
    // Wrench: open jaw on a steel handle.
    line(ctx, 292, 296, 316, 272, '#c9c9c9', 6);
    circle(ctx, 318, 268, 9, '#c9c9c9');
    circle(ctx, 318, 268, 5, '#7a5a38');
    circle(ctx, 290, 298, 5, '#8a8a8a');
  } else {
    // Hammer: wooden handle, steel head.
    line(ctx, 288, 298, 312, 274, '#8a6420', 6);
    roundRect(ctx, 300, 262, 28, 14, 3, '#9a9a9a');
  }

  // Pocket watch hanging from a nail, with its chain.
  line(ctx, 380, 300, 380, 268, '#d4af5a', 2);
  circle(ctx, 380, 282, 14, '#d4af5a');
  circle(ctx, 380, 282, 10, '#f3e7cf');
  clockHand(ctx, 380, 282, 300, 6, '#2a1e0e', 2);
  clockHand(ctx, 380, 282, 60, 8, '#2a1e0e', 1.5);

  // Difference 2 (cat): asleep on the bench, curled around its tail — or gone.
  if (!ch.has(2)) {
    ellipse(ctx, 432, 290, 34, 14, '#c97e3e');
    circle(ctx, 462, 282, 12, '#c97e3e');
    poly(ctx, [[454, 274], [458, 264], [464, 273]], '#c97e3e');
    poly(ctx, [[466, 273], [472, 264], [474, 274]], '#c97e3e');
    ctx.strokeStyle = '#8a5a26';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(404, 292, 12, Math.PI * 0.4, Math.PI * 1.6);
    ctx.stroke();
    line(ctx, 456, 282, 462, 282, '#2a1e0e', 1.5);
    line(ctx, 468, 282, 472, 282, '#2a1e0e', 1.5);
  }

  // A few spare screws and a cog scattered on the bench.
  circle(ctx, 250, 296, 3, '#c9c9c9');
  circle(ctx, 262, 298, 3, '#c9c9c9');
  gear(ctx, 340, 294, 8, '#b08a3e');
}

/* ================= SCENE 2 — Window at Dusk ================= */

function drawWindowDusk(ctx, ch) {
  // Room wall and floor.
  rect(ctx, 0, 0, PANEL_W, 440, '#2e2438');
  rect(ctx, 0, 380, PANEL_W, 60, '#4a3319');
  for (let i = 0; i < 3; i += 1) line(ctx, 0, 400 + i * 20, PANEL_W, 400 + i * 20, '#3a2812', 2);

  // The great arched window.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(170, 350);
  ctx.lineTo(170, 130);
  ctx.arc(300, 130, 130, Math.PI, 0);
  ctx.lineTo(430, 350);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 20, 0, 350);
  sky.addColorStop(0, '#2c2a5e');
  sky.addColorStop(0.55, '#7a4a7a');
  sky.addColorStop(0.8, '#e07a4a');
  sky.addColorStop(1, '#f2a65a');
  ctx.fillStyle = sky;
  ctx.fillRect(160, 10, 280, 350);

  // Difference 0 (moon): full, or a crescent when changed.
  circle(ctx, 352, 108, 26, '#f7ead0');
  if (ch.has(0)) circle(ctx, 342, 102, 23, '#5a4a72');
  circle(ctx, 344, 100, 4, 'rgba(0,0,0,0.12)');
  circle(ctx, 360, 116, 3, 'rgba(0,0,0,0.12)');

  // Stars, one of them (difference 5) only in the changed panel.
  const stars = [[220, 70], [268, 56], [330, 48], [396, 66], [410, 120], [200, 120], [248, 96]];
  for (const [sx, sy] of stars) {
    circle(ctx, sx, sy, 2, '#fff');
    line(ctx, sx - 5, sy, sx + 5, sy, 'rgba(255,255,255,0.6)', 1);
    line(ctx, sx, sy - 5, sx, sy + 5, 'rgba(255,255,255,0.6)', 1);
  }
  if (ch.has(5)) {
    circle(ctx, 300, 82, 2.5, '#fff');
    line(ctx, 295, 82, 305, 82, 'rgba(255,255,255,0.6)', 1);
    line(ctx, 300, 77, 300, 87, 'rgba(255,255,255,0.6)', 1);
  }

  // Birds crossing the dusk — difference 1 removes the middle bird.
  function bird(bx, by) {
    ctx.strokeStyle = '#241a2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(bx - 7, by, 7, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx + 7, by, 7, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  bird(225, 150);
  if (!ch.has(1)) bird(255, 138);
  bird(290, 162);

  // Rooftops below, with a chimney — difference 6 is its smoke.
  poly(ctx, [[170, 350], [170, 300], [240, 262], [310, 300], [310, 350]], '#241a2e');
  poly(ctx, [[300, 350], [300, 312], [380, 268], [430, 306], [430, 350]], '#1d1626');
  rect(ctx, 398, 232, 20, 66, '#2a1e2e');
  rect(ctx, 394, 226, 28, 8, '#2a1e2e');
  if (!ch.has(6)) {
    circle(ctx, 404, 210, 10, 'rgba(240,230,220,0.75)');
    circle(ctx, 410, 192, 13, 'rgba(240,230,220,0.6)');
    circle(ctx, 416, 174, 15, 'rgba(240,230,220,0.45)');
  }
  // Tiny lit windows on the rooftops.
  rect(ctx, 210, 306, 10, 12, '#ffd98a');
  rect(ctx, 246, 312, 10, 12, '#ffd98a');
  rect(ctx, 352, 318, 10, 12, '#ffd98a');
  ctx.restore();

  // Window frame and mullions.
  ctx.strokeStyle = '#1c1206';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(170, 350);
  ctx.lineTo(170, 130);
  ctx.arc(300, 130, 130, Math.PI, 0);
  ctx.lineTo(430, 350);
  ctx.stroke();
  line(ctx, 300, 10, 300, 350, '#1c1206', 8);
  line(ctx, 170, 210, 430, 210, '#1c1206', 8);
  // Sill.
  rect(ctx, 150, 350, 300, 14, '#6b4f22');
  rect(ctx, 150, 350, 300, 4, '#a97c2f');

  // Curtains — difference 4: the right curtain hangs loose, or is tied back when changed.
  poly(ctx, [[150, 20], [196, 20], [186, 350], [150, 350]], '#7a2e3a');
  poly(ctx, [[158, 20], [188, 20], [180, 350], [158, 350]], '#8a3542');
  if (ch.has(4)) {
    poly(ctx, [[404, 20], [450, 20], [428, 200], [404, 200]], '#7a2e3a');
    poly(ctx, [[404, 20], [450, 20], [450, 200], [428, 200]], '#8a3542');
    circle(ctx, 416, 200, 8, '#c99a3f');
    poly(ctx, [[404, 200], [428, 200], [416, 350]], '#7a2e3a');
  } else {
    poly(ctx, [[404, 20], [450, 20], [450, 350], [414, 350]], '#7a2e3a');
    poly(ctx, [[414, 20], [442, 20], [442, 350], [414, 350]], '#8a3542');
  }
  // Curtain rods.
  line(ctx, 140, 18, 460, 18, '#3a2a16', 6);
  circle(ctx, 140, 18, 6, '#c99a3f');
  circle(ctx, 460, 18, 6, '#c99a3f');

  // Difference 2 (plant): a potted plant on the sill, blooming — or bare.
  rect(ctx, 138, 330, 30, 22, '#a83a2e');
  poly(ctx, [[138, 330], [168, 330], [164, 352], [142, 352]], '#8a2e24');
  line(ctx, 153, 330, 153, 306, '#3b7a3b', 3);
  ellipse(ctx, 143, 314, 10, 5, '#4a8a3b');
  ellipse(ctx, 163, 318, 10, 5, '#4a8a3b');
  if (!ch.has(2)) {
    circle(ctx, 153, 298, 8, '#e87aa0');
    circle(ctx, 153, 298, 3, '#ffd98a');
  }

  // Difference 3 (lantern): lit with a warm glow, or dark when changed.
  if (!ch.has(3)) {
    circle(ctx, 452, 318, 30, 'rgba(255, 214, 130, 0.25)');
    circle(ctx, 452, 318, 18, 'rgba(255, 214, 130, 0.35)');
  }
  roundRect(ctx, 440, 300, 24, 34, 6, '#2a1e0e');
  rect(ctx, 444, 306, 16, 22, ch.has(3) ? '#3a2a16' : '#ffd98a');
  line(ctx, 452, 300, 452, 292, '#c99a3f', 3);
  ring(ctx, 452, 290, 4, '#c99a3f', 2);

  // A small stack of letters and a key on the sill.
  rect(ctx, 330, 344, 34, 8, '#f3e7cf');
  rect(ctx, 334, 338, 30, 6, '#e8d5a8');
  circle(ctx, 392, 346, 4, '#c99a3f');
  line(ctx, 392, 346, 404, 346, '#c99a3f', 3);
}

/* ================= SCENE 3 — Bookshelf ================= */

function drawBookshelf(ctx, ch) {
  // Room: deep green wall, rug on the floor.
  rect(ctx, 0, 0, PANEL_W, 440, '#2e4636');
  rect(ctx, 0, 0, PANEL_W, 440, '#2e4636');
  rect(ctx, 0, 380, PANEL_W, 60, '#4a3319');
  // Difference 6 (rug): a striped rug, or plain when changed.
  roundRect(ctx, 180, 392, 240, 40, 8, '#7a3b2e');
  if (!ch.has(6)) {
    rect(ctx, 200, 392, 10, 40, '#e8b64c');
    rect(ctx, 240, 392, 10, 40, '#e8b64c');
    rect(ctx, 280, 392, 10, 40, '#e8b64c');
    rect(ctx, 320, 392, 10, 40, '#e8b64c');
    rect(ctx, 360, 392, 10, 40, '#e8b64c');
  }
  roundRect(ctx, 196, 400, 208, 24, 6, '#8a4536');

  // Bookshelf frame.
  rect(ctx, 60, 30, 480, 360, '#5d4126');
  rect(ctx, 70, 40, 460, 340, '#3a2a16');

  // Top shelf: globe and a row of tall books.
  // Difference 1 (globe): the green continent sits on the left, or on the right when changed.
  circle(ctx, 468, 108, 34, '#2e6a8a');
  ellipse(ctx, ch.has(1) ? 482 : 454, 100, 12, 16, '#4a8a3b');
  ellipse(ctx, ch.has(1) ? 452 : 484, 120, 8, 6, '#4a8a3b');
  ring(ctx, 468, 108, 34, '#c99a3f', 3);
  line(ctx, 468, 142, 468, 158, '#8a6420', 5);
  line(ctx, 448, 158, 488, 158, '#8a6420', 5);
  drawBookRow(ctx, 84, 158, [[22, 108, '#7a3b2e'], [18, 96, '#2e5a7a'], [24, 112, '#4a7a3b'], [16, 88, '#8a6420'], [20, 104, '#5a3b7a']]);

  // Middle shelf: hourglass and books.
  rect(ctx, 70, 158, 460, 10, '#5d4126');
  // Difference 2 (book spine): one spine red, or green when changed.
  drawBookRow(ctx, 84, 268, [
    [20, 100, '#7a3b2e'],
    [18, 92, ch.has(2) ? '#4a7a3b' : '#a83a2e'],
    [22, 104, '#2e5a7a'],
    [16, 88, '#8a6420'],
    [20, 96, '#5a3b7a'],
    [18, 90, '#7a6a2e'],
  ]);
  // Difference 5 (thin book): an extra slim volume appears when changed.
  if (ch.has(5)) rect(ctx, 252, 186, 7, 82, '#c9a24a');

  // Difference 0 (hourglass): sand in the top bulb, or drained to the bottom when changed.
  line(ctx, 302, 168, 302, 268, '#8a6420', 4);
  rect(ctx, 282, 166, 40, 6, '#8a6420');
  rect(ctx, 282, 264, 40, 6, '#8a6420');
  ctx.fillStyle = 'rgba(200, 220, 240, 0.35)';
  ctx.beginPath();
  ctx.moveTo(286, 172);
  ctx.lineTo(318, 172);
  ctx.lineTo(302, 216);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(286, 264);
  ctx.lineTo(318, 264);
  ctx.lineTo(302, 220);
  ctx.closePath();
  ctx.fill();
  if (ch.has(0)) {
    poly(ctx, [[292, 258], [312, 258], [302, 226]], '#e8d5a8');
    line(ctx, 302, 214, 302, 226, '#e8d5a8', 2);
  } else {
    poly(ctx, [[292, 178], [312, 178], [302, 210]], '#e8d5a8');
    line(ctx, 302, 210, 302, 222, '#e8d5a8', 2);
  }

  // Bottom shelf: candle, owl figurine, more books.
  rect(ctx, 70, 268, 460, 10, '#5d4126');
  drawBookRow(ctx, 320, 378, [[22, 100, '#2e5a7a'], [18, 90, '#7a3b2e'], [24, 104, '#4a7a3b'], [16, 86, '#8a6420'], [20, 96, '#5a3b7a'], [18, 88, '#7a6a2e'], [22, 100, '#a83a2e']]);
  // Difference 4 (candle): flame burning, or blown out when changed.
  rect(ctx, 84, 330, 16, 48, '#f3e7cf');
  if (!ch.has(4)) {
    circle(ctx, 92, 318, 12, 'rgba(255, 180, 80, 0.35)');
    ellipse(ctx, 92, 312, 5, 9, '#ff9d00');
    ellipse(ctx, 92, 314, 2.5, 5, '#fff3c4');
  }
  line(ctx, 92, 330, 92, 324, '#2a1e0e', 2);
  // Difference 3 (owl): eyes open, or closed when changed.
  ellipse(ctx, 520, 248, 20, 26, '#8a7a5a');
  poly(ctx, [[506, 228], [512, 214], [520, 226]], '#8a7a5a');
  poly(ctx, [[534, 228], [528, 214], [520, 226]], '#8a7a5a');
  if (ch.has(3)) {
    line(ctx, 512, 240, 520, 240, '#2a1e0e', 2);
    line(ctx, 528, 240, 536, 240, '#2a1e0e', 2);
  } else {
    circle(ctx, 516, 240, 5, '#fff');
    circle(ctx, 532, 240, 5, '#fff');
    circle(ctx, 516, 240, 2.5, '#2a1e0e');
    circle(ctx, 532, 240, 2.5, '#2a1e0e');
  }
  ellipse(ctx, 520, 258, 6, 8, '#c9a24a');
  line(ctx, 512, 266, 528, 266, '#6b5a3a', 2);
  // A small framed map leaning on the shelf.
  rect(ctx, 190, 330, 56, 44, '#8a6420');
  rect(ctx, 195, 335, 46, 34, '#e8d5a8');
  line(ctx, 200, 352, 236, 352, '#2e5a7a', 2);
  circle(ctx, 218, 348, 4, '#a83a2e');
  circle(ctx, 232, 360, 3, '#2e5a7a');
}

/* ================= Scene table ================= */

export const SCENES = [
  {
    name: 'Workbench',
    subtitle: 'The clockmaker\u2019s bench, where every gear has its place',
    timeLimit: 120,
    draw: drawWorkbench,
    differences: [
      { x: 300, y: 92, r: 42, label: 'the clock hands moved' },
      { x: 118, y: 58, r: 20, label: 'a small gear appeared' },
      { x: 432, y: 288, r: 38, label: 'the sleeping cat vanished' },
      { x: 212, y: 288, r: 24, label: 'the teacup changed colour' },
      { x: 122, y: 238, r: 30, label: 'the lamp went out' },
      { x: 302, y: 292, r: 26, label: 'the hammer became a wrench' },
      { x: 472, y: 82, r: 36, label: 'night became day in the picture' },
    ],
  },
  {
    name: 'Window at Dusk',
    subtitle: 'Evening over the rooftops, through the attic window',
    timeLimit: 150,
    draw: drawWindowDusk,
    differences: [
      { x: 352, y: 108, r: 32, label: 'the moon waned to a crescent' },
      { x: 255, y: 138, r: 16, label: 'a bird flew away' },
      { x: 153, y: 298, r: 18, label: 'the plant lost its bloom' },
      { x: 452, y: 318, r: 26, label: 'the lantern went dark' },
      { x: 428, y: 180, r: 30, label: 'the curtain was tied back' },
      { x: 300, y: 82, r: 12, label: 'a new star appeared' },
      { x: 408, y: 200, r: 26, label: 'the chimney smoke cleared' },
    ],
  },
  {
    name: 'Bookshelf',
    subtitle: 'Shelves of old books, an hourglass and a wise old owl',
    timeLimit: 180,
    draw: drawBookshelf,
    differences: [
      { x: 302, y: 196, r: 30, label: 'the hourglass sand ran down' },
      { x: 468, y: 108, r: 36, label: 'the globe turned' },
      { x: 150, y: 176, r: 18, label: 'a book spine changed colour' },
      { x: 520, y: 228, r: 20, label: 'the owl closed its eyes' },
      { x: 92, y: 296, r: 16, label: 'the candle flame went out' },
      { x: 256, y: 268, r: 14, label: 'a slim book appeared' },
      { x: 300, y: 398, r: 26, label: 'the rug lost its stripes' },
    ],
  },
];

export const DIFFERENCES_PER_SCENE = 7;
export const TOTAL_DIFFERENCES = 21;
