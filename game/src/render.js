// PASAR KEMBAR — Twin Market: drawing only. Two dense code-drawn twin panels (market stalls,
// harbour boats, tea bushes, a train, stilt houses, a town-square fountain), a giant
// FOUND counter, gold numbered markers on BOTH panels, a pulsing hint ring, wrong-click
// crosses, streak/score/timer HUD, and a six-card level strip with earned stars.
import { DISPLAY_FONT, FIELD, FONT, LEVEL_STRIP, MARKER, PALETTE, PANEL } from './config.js';
import { PHASE_TIME_UP, PHASE_WON } from './world.js';
import { SCENE_DEFINITIONS } from './scenes.js';
import { createRandom, randomRange } from './random.js';

export const HINT_BUTTON_RECT = { x: 1096, y: 72, width: 160, height: 38 };
export const WIN_BUTTON_RECT = { x: 520, y: 486, width: 240, height: 56 };

export function levelCardRect(index) {
  return {
    x: LEVEL_STRIP.leftX + index * (LEVEL_STRIP.cardWidth + LEVEL_STRIP.cardGap),
    y: LEVEL_STRIP.top,
    width: LEVEL_STRIP.cardWidth,
    height: LEVEL_STRIP.height,
  };
}

function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  // ---- small drawing primitives -------------------------------------------------
  function roundedRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
  }
  function fillRounded(x, y, width, height, radius, color) {
    roundedRect(x, y, width, height, radius);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function circle(x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function ellipse(x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function polygon(points, color) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function line(x1, y1, x2, y2, width, color) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  function text(value, x, y, size, color, align, display) {
    ctx.font = `${display ? '' : '700 '}${size}px ${display ? DISPLAY_FONT : FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(value, x, y);
  }
  function shadow(x, y, rx) {
    ellipse(x, y + 3, rx, Math.max(4, rx * 0.16), 'rgba(0,0,0,0.28)');
  }

  // ---- object painters (anchor: base centre, scale multiplies every size) -------
  function drawStall(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 52 * s);
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(x - 46 * s, y - 58 * s, 6 * s, 58 * s);
    ctx.fillRect(x + 40 * s, y - 58 * s, 6 * s, 58 * s);
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(x - 48 * s, y - 30 * s, 96 * s, 30 * s);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x - 48 * s, y - 12 * s, 96 * s, 12 * s);
    // goods on the counter: little coloured piles
    const goods = ['#e74c3c', '#f39c12', '#27ae60', '#f7dc6f', '#e67e22', '#9b59b6'];
    for (let i = 0; i < 6; i += 1) {
      const gx = x - 38 * s + i * 15 * s;
      circle(gx, y - 34 * s, 6.5 * s, goods[(i + o.variant * 2) % goods.length]);
      circle(gx + 4 * s, y - 38 * s, 5 * s, goods[(i + o.variant * 2 + 3) % goods.length]);
    }
    // striped awning with scalloped edge
    for (let i = 0; i < 6; i += 1) {
      const ax = x - 54 * s + i * 18 * s;
      polygon([[ax, y - 58 * s], [ax + 18 * s, y - 58 * s], [ax + 14 * s, y - 84 * s], [ax + 4 * s, y - 84 * s]],
        i % 2 === 0 ? o.color : o.accent);
      circle(ax + 9 * s, y - 58 * s, 8 * s, i % 2 === 0 ? o.color : o.accent);
    }
    if (o.label) {
      fillRounded(x - 34 * s, y - 26 * s, 68 * s, 17 * s, 4 * s, '#2b1a12');
      text(o.label, x, y - 17 * s, Math.max(9, 11.5 * s), '#ffe9a3', 'center');
    }
  }

  function drawPerson(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 15 * s);
    ctx.fillStyle = '#34495e';
    ctx.fillRect(x - 8 * s, y - 26 * s, 6.5 * s, 26 * s);
    ctx.fillRect(x + 2 * s, y - 26 * s, 6.5 * s, 26 * s);
    fillRounded(x - 11 * s, y - 52 * s, 22 * s, 30 * s, 7 * s, o.color);
    line(x - 11 * s, y - 46 * s, x - 18 * s, y - 28 * s, 6 * s, o.color);
    line(x + 11 * s, y - 46 * s, x + 18 * s, y - 30 * s, 6 * s, o.color);
    circle(x - 18 * s, y - 27 * s, 4 * s, o.accent);
    circle(x + 18 * s, y - 29 * s, 4 * s, o.accent);
    circle(x, y - 60 * s, 9.5 * s, o.accent);
    if (o.variant === 1) { // cap
      ctx.beginPath(); ctx.arc(x, y - 62 * s, 10 * s, Math.PI, 0); ctx.fillStyle = '#1b2631'; ctx.fill();
      ctx.fillRect(x + 2 * s, y - 64 * s, 14 * s, 3.5 * s);
    } else if (o.variant === 2) { // wide straw hat
      ellipse(x, y - 66 * s, 17 * s, 4.5 * s, '#e8c872');
      ctx.beginPath(); ctx.arc(x, y - 66 * s, 9 * s, Math.PI, 0); ctx.fillStyle = '#d9b45c'; ctx.fill();
    } else { // hair bun
      ctx.beginPath(); ctx.arc(x, y - 63 * s, 9.5 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fillStyle = '#2b1a12'; ctx.fill();
      circle(x + 8 * s, y - 70 * s, 4.5 * s, '#2b1a12');
    }
  }

  function drawLantern(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    line(x, y - 34 * s, x, y - 14 * s, 2, 'rgba(20,16,40,0.7)');
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 34 * s);
    glow.addColorStop(0, 'rgba(255,220,130,0.55)');
    glow.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, 34 * s, 0, Math.PI * 2); ctx.fill();
    ellipse(x, y, 14 * s, 17 * s, o.color);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1.6;
    for (const dx of [-8, -4, 0, 4, 8]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s * 0.55, y, Math.max(2, (14 - Math.abs(dx)) * s * 0.62), 17 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#7a4a12';
    ctx.fillRect(x - 6 * s, y - 20 * s, 12 * s, 4 * s);
    ctx.fillRect(x - 6 * s, y + 16 * s, 12 * s, 4 * s);
    line(x, y + 20 * s, x, y + 30 * s, 2.4, '#e63946');
    circle(x, y + 32 * s, 3 * s, '#e63946');
  }

  function drawTree(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 34 * s);
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(x - 5 * s, y - 52 * s, 10 * s, 52 * s);
    line(x, y - 44 * s, x - 26 * s, y - 74 * s, 7 * s, '#5d4037');
    line(x, y - 48 * s, x + 26 * s, y - 78 * s, 7 * s, '#5d4037');
    circle(x, y - 96 * s, 38 * s, o.color);
    circle(x - 32 * s, y - 76 * s, 27 * s, o.color);
    circle(x + 32 * s, y - 78 * s, 28 * s, o.color);
    circle(x - 14 * s, y - 108 * s, 24 * s, 'rgba(255,255,255,0.10)');
    const random = createRandom(Math.round(x * 7 + y));
    for (let i = 0; i < 9; i += 1) {
      circle(x + randomRange(random, -42, 42) * s, y + randomRange(random, -122, -66) * s, 3.4 * s, '#ffb703');
    }
  }

  function drawPine(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 22 * s);
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(x - 4 * s, y - 22 * s, 8 * s, 22 * s);
    for (let i = 0; i < 3; i += 1) {
      const w = (40 - i * 9) * s; const base = y - (18 + i * 30) * s;
      polygon([[x - w / 2, base], [x + w / 2, base], [x, base - 42 * s]], o.color);
    }
  }

  function drawPalm(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 26 * s);
    ctx.strokeStyle = '#7a5a3a';
    ctx.lineWidth = 8 * s;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 8 * s, y - 60 * s, x + 22 * s, y - 104 * s);
    ctx.stroke();
    const tx = x + 22 * s; const ty = y - 104 * s;
    for (let i = 0; i < 7; i += 1) {
      const angle = Math.PI * (0.08 + i * 0.14);
      const ex = tx + Math.cos(angle) * 52 * s * (i < 3.5 ? 1 : -1) * (i === 3 ? 0.25 : 1);
      ctx.strokeStyle = o.color;
      ctx.lineWidth = 5 * s;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + (ex - tx) * 0.55, ty - 22 * s, ex, ty + 12 * s);
      ctx.stroke();
    }
    circle(tx - 6 * s, ty + 6 * s, 6 * s, '#6e5100');
    circle(tx + 7 * s, ty + 7 * s, 6 * s, '#6e5100');
  }

  function drawCrate(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 24 * s);
    ctx.fillStyle = o.color;
    ctx.fillRect(x - 23 * s, y - 36 * s, 46 * s, 36 * s);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2.4 * s;
    ctx.strokeRect(x - 23 * s, y - 36 * s, 46 * s, 36 * s);
    line(x - 23 * s, y - 36 * s, x + 23 * s, y, 2.4 * s, 'rgba(0,0,0,0.3)');
    line(x + 23 * s, y - 36 * s, x - 23 * s, y, 2.4 * s, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(x - 23 * s, y - 36 * s, 46 * s, 7 * s);
  }

  function drawBarrel(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 19 * s);
    ctx.beginPath();
    ctx.moveTo(x - 16 * s, y);
    ctx.quadraticCurveTo(x - 21 * s, y - 24 * s, x - 15 * s, y - 46 * s);
    ctx.lineTo(x + 15 * s, y - 46 * s);
    ctx.quadraticCurveTo(x + 21 * s, y - 24 * s, x + 16 * s, y);
    ctx.closePath();
    ctx.fillStyle = o.color;
    ctx.fill();
    ellipse(x, y - 46 * s, 15 * s, 4.5 * s, 'rgba(255,255,255,0.28)');
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 3 * s;
    for (const dy of [-12, -34]) {
      ctx.beginPath(); ctx.moveTo(x - 19 * s, y + dy * s); ctx.lineTo(x + 19 * s, y + dy * s); ctx.stroke();
    }
  }

  function drawBasket(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 22 * s);
    polygon([[x - 24 * s, y - 26 * s], [x + 24 * s, y - 26 * s], [x + 17 * s, y], [x - 17 * s, y]], o.color);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2 * s;
    for (let i = -2; i <= 2; i += 1) line(x + i * 9 * s, y - 26 * s, x + i * 7 * s, y, 2 * s, 'rgba(0,0,0,0.28)');
    line(x - 22 * s, y - 13 * s, x + 22 * s, y - 13 * s, 2 * s, 'rgba(0,0,0,0.28)');
    for (let i = 0; i < 5; i += 1) circle(x - 16 * s + i * 8 * s, y - 30 * s - (i % 2) * 5 * s, 6.5 * s, o.accent);
    ctx.beginPath(); ctx.arc(x, y - 28 * s, 20 * s, Math.PI * 1.12, Math.PI * 1.88);
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 3.4 * s; ctx.stroke();
  }

  function drawSign(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    const width = Math.max(132, o.label.length * 15.8 + 26) * s;
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(x - width / 2 + 8 * s, y + 14 * s, 7 * s, 34 * s);
    ctx.fillRect(x + width / 2 - 15 * s, y + 14 * s, 7 * s, 34 * s);
    fillRounded(x - width / 2, y - 20 * s, width, 40 * s, 9 * s, o.color);
    ctx.strokeStyle = o.accent;
    ctx.lineWidth = 3 * s;
    roundedRect(x - width / 2 + 4 * s, y - 16 * s, width - 8 * s, 32 * s, 7 * s);
    ctx.stroke();
    circle(x - width / 2 + 11 * s, y, 3.6 * s, o.accent);
    circle(x + width / 2 - 11 * s, y, 3.6 * s, o.accent);
    text(o.label, x, y + 1, Math.min(24, 17 * s), o.accent, 'center', true);
  }

  function drawLamp(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 13 * s);
    ctx.fillStyle = o.color;
    ctx.fillRect(x - 3 * s, y - 78 * s, 6 * s, 78 * s);
    ctx.fillRect(x - 10 * s, y - 6 * s, 20 * s, 6 * s);
    const glow = ctx.createRadialGradient(x, y - 88 * s, 2, x, y - 88 * s, 40 * s);
    glow.addColorStop(0, 'rgba(255,233,163,0.6)');
    glow.addColorStop(1, 'rgba(255,233,163,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y - 88 * s, 40 * s, 0, Math.PI * 2); ctx.fill();
    polygon([[x - 12 * s, y - 78 * s], [x + 12 * s, y - 78 * s], [x + 8 * s, y - 98 * s], [x - 8 * s, y - 98 * s]], o.accent);
    polygon([[x - 14 * s, y - 98 * s], [x + 14 * s, y - 98 * s], [x, y - 110 * s]], o.color);
    circle(x, y - 88 * s, 6 * s, '#fff8dc');
  }

  function drawUmbrella(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 30 * s);
    line(x, y, x, y - 52 * s, 4 * s, '#5d4037');
    for (let i = 0; i < 6; i += 1) {
      const a1 = Math.PI + (i * Math.PI) / 6;
      const a2 = Math.PI + ((i + 1) * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(x, y - 52 * s);
      ctx.arc(x, y - 52 * s, 46 * s, a1, a2);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? o.color : o.accent;
      ctx.fill();
    }
    circle(x, y - 100 * s, 4 * s, o.color);
  }

  function drawCat(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 17 * s);
    ellipse(x, y - 11 * s, 16 * s, 11 * s, o.color);
    circle(x + 13 * s, y - 20 * s, 9 * s, o.color);
    polygon([[x + 6 * s, y - 26 * s], [x + 9 * s, y - 35 * s], [x + 13 * s, y - 27 * s]], o.color);
    polygon([[x + 14 * s, y - 27 * s], [x + 19 * s, y - 35 * s], [x + 21 * s, y - 25 * s]], o.color);
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 4.5 * s;
    ctx.beginPath();
    ctx.moveTo(x - 14 * s, y - 12 * s);
    ctx.quadraticCurveTo(x - 26 * s, y - 22 * s, x - 22 * s, y - 34 * s);
    ctx.stroke();
    circle(x + 16 * s, y - 21 * s, 1.8 * s, '#ffc93c');
    ctx.fillStyle = o.color;
    ctx.fillRect(x + 4 * s, y - 8 * s, 5 * s, 8 * s);
    ctx.fillRect(x - 10 * s, y - 8 * s, 5 * s, 8 * s);
  }

  function drawBicycle(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 34 * s);
    ctx.strokeStyle = '#263238';
    ctx.lineWidth = 3.4 * s;
    for (const dx of [-24, 24]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y - 15 * s, 15 * s, 0, Math.PI * 2); ctx.stroke();
      circle(x + dx * s, y - 15 * s, 3 * s, '#90a4ae');
    }
    line(x - 24 * s, y - 15 * s, x - 4 * s, y - 36 * s, 3.6 * s, o.color);
    line(x - 4 * s, y - 36 * s, x + 18 * s, y - 34 * s, 3.6 * s, o.color);
    line(x + 18 * s, y - 34 * s, x + 24 * s, y - 15 * s, 3.6 * s, o.color);
    line(x - 4 * s, y - 36 * s, x + 2 * s, y - 16 * s, 3.6 * s, o.color);
    line(x + 2 * s, y - 16 * s, x - 24 * s, y - 15 * s, 3.6 * s, o.color);
    line(x - 10 * s, y - 40 * s, x + 2 * s, y - 40 * s, 4.5 * s, '#4e342e');
    line(x + 18 * s, y - 34 * s, x + 22 * s, y - 44 * s, 3.4 * s, '#263238');
    line(x + 16 * s, y - 45 * s, x + 28 * s, y - 43 * s, 3.4 * s, '#263238');
  }

  function drawBoat(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    ellipse(x, y + 6 * s, 62 * s, 7 * s, 'rgba(255,255,255,0.20)');
    polygon([[x - 62 * s, y - 26 * s], [x + 62 * s, y - 26 * s], [x + 44 * s, y], [x - 44 * s, y]], o.color);
    ctx.fillStyle = o.accent;
    ctx.fillRect(x - 62 * s, y - 32 * s, 124 * s, 7 * s);
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(x - 26 * s, y - 52 * s, 44 * s, 21 * s);
    ctx.fillStyle = '#aed6f1';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(x - 21 * s + i * 14 * s, y - 47 * s, 9 * s, 9 * s);
    line(x + 30 * s, y - 30 * s, x + 30 * s, y - 92 * s, 4 * s, '#5d4037');
    if (o.variant === 0) {
      polygon([[x + 32 * s, y - 90 * s], [x + 32 * s, y - 40 * s], [x + 66 * s, y - 40 * s]], '#fdf6e3');
      polygon([[x + 28 * s, y - 84 * s], [x + 28 * s, y - 42 * s], [x + 2 * s, y - 42 * s]], o.accent);
    } else if (o.variant === 1) {
      polygon([[x + 32 * s, y - 88 * s], [x + 32 * s, y - 42 * s], [x + 58 * s, y - 42 * s]], o.accent);
    } else {
      ctx.fillStyle = o.accent;
      ctx.fillRect(x - 34 * s, y - 62 * s, 60 * s, 10 * s);
      line(x - 30 * s, y - 52 * s, x - 30 * s, y - 62 * s, 3 * s, '#5d4037');
      line(x + 22 * s, y - 52 * s, x + 22 * s, y - 62 * s, 3 * s, '#5d4037');
    }
    circle(x - 48 * s, y - 15 * s, 5 * s, '#fdfefe');
    circle(x + 48 * s, y - 15 * s, 5 * s, '#fdfefe');
    if (o.label) text(o.label, x - 6 * s, y - 13 * s, 11 * s, '#ffffff', 'center', true);
  }

  function drawHouse(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    ctx.fillStyle = '#5d4037';
    for (const dx of [-34, -12, 12, 34]) ctx.fillRect(x + dx * s - 3 * s, y - 34 * s, 6 * s, 34 * s);
    ctx.fillStyle = o.color;
    ctx.fillRect(x - 46 * s, y - 96 * s, 92 * s, 64 * s);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2 * s;
    for (let i = 1; i < 4; i += 1) line(x - 46 * s, y - (96 - i * 16) * s, x + 46 * s, y - (96 - i * 16) * s, 2 * s, 'rgba(0,0,0,0.22)');
    polygon([[x - 56 * s, y - 94 * s], [x + 56 * s, y - 94 * s], [x, y - 132 * s]], o.accent);
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(x - 11 * s, y - 68 * s, 22 * s, 36 * s);
    circle(x + 6 * s, y - 50 * s, 2.6 * s, '#ffc93c');
    ctx.fillStyle = '#ffe9a3';
    ctx.fillRect(x - 38 * s, y - 84 * s, 17 * s, 17 * s);
    ctx.fillRect(x + 21 * s, y - 84 * s, 17 * s, 17 * s);
    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 2 * s;
    ctx.strokeRect(x - 38 * s, y - 84 * s, 17 * s, 17 * s);
    ctx.strokeRect(x + 21 * s, y - 84 * s, 17 * s, 17 * s);
    if (o.variant === 1) {
      ctx.fillStyle = '#6d4c41';
      ctx.fillRect(x - 52 * s, y - 36 * s, 104 * s, 6 * s);
    }
  }

  function drawLighthouse(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 30 * s);
    for (let i = 0; i < 4; i += 1) {
      const wBottom = (30 - i * 3) * s; const wTop = (27 - i * 3) * s;
      const yBottom = y - i * 34 * s; const yTop = y - (i + 1) * 34 * s;
      polygon([[x - wBottom, yBottom], [x + wBottom, yBottom], [x + wTop, yTop], [x - wTop, yTop]],
        i % 2 === 0 ? o.color : o.accent);
    }
    ctx.fillStyle = '#263238';
    ctx.fillRect(x - 20 * s, y - 148 * s, 40 * s, 12 * s);
    const glow = ctx.createRadialGradient(x, y - 158 * s, 2, x, y - 158 * s, 52 * s);
    glow.addColorStop(0, 'rgba(255,240,170,0.75)');
    glow.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y - 158 * s, 52 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a3';
    ctx.fillRect(x - 13 * s, y - 168 * s, 26 * s, 20 * s);
    polygon([[x - 18 * s, y - 168 * s], [x + 18 * s, y - 168 * s], [x, y - 188 * s]], '#263238');
    ctx.fillStyle = '#263238';
    ctx.fillRect(x - 7 * s, y - 30 * s, 14 * s, 30 * s);
  }

  function drawTrain(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 78 * s);
    fillRounded(x - 82 * s, y - 66 * s, 164 * s, 48 * s, 8 * s, o.color);
    ctx.fillStyle = o.accent;
    ctx.fillRect(x - 82 * s, y - 34 * s, 164 * s, 9 * s);
    ctx.fillStyle = '#263238';
    ctx.fillRect(x - 86 * s, y - 74 * s, 172 * s, 10 * s);
    ctx.fillStyle = '#cfeef7';
    for (let i = 0; i < 5; i += 1) {
      fillRounded(x - 72 * s + i * 31 * s, y - 58 * s, 22 * s, 18 * s, 3 * s, '#cfeef7');
    }
    if (o.variant === 0) {
      ctx.fillStyle = '#263238';
      ctx.fillRect(x + 52 * s, y - 96 * s, 16 * s, 24 * s);
      circle(x + 60 * s, y - 104 * s, 10 * s, 'rgba(255,255,255,0.75)');
      circle(x + 76 * s, y - 116 * s, 13 * s, 'rgba(255,255,255,0.55)');
      circle(x + 96 * s, y - 126 * s, 16 * s, 'rgba(255,255,255,0.4)');
      circle(x + 80 * s, y - 44 * s, 7 * s, '#ffe9a3');
    }
    for (const dx of [-58, -24, 24, 58]) {
      circle(x + dx * s, y - 10 * s, 11 * s, '#263238');
      circle(x + dx * s, y - 10 * s, 4.5 * s, '#90a4ae');
    }
    if (o.label) text(o.label, x - 34 * s, y - 29 * s, 12 * s, '#ffffff', 'center', true);
  }

  function drawClockTower(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 30 * s);
    ctx.fillStyle = o.color;
    ctx.fillRect(x - 26 * s, y - 150 * s, 52 * s, 150 * s);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2 * s;
    for (let i = 1; i < 6; i += 1) line(x - 26 * s, y - i * 25 * s, x + 26 * s, y - i * 25 * s, 2 * s, 'rgba(0,0,0,0.2)');
    polygon([[x - 34 * s, y - 150 * s], [x + 34 * s, y - 150 * s], [x, y - 188 * s]], '#4e342e');
    circle(x, y - 122 * s, 21 * s, o.accent);
    ctx.beginPath(); ctx.arc(x, y - 122 * s, 21 * s, 0, Math.PI * 2);
    ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 3.4 * s; ctx.stroke();
    line(x, y - 122 * s, x, y - 136 * s, 3.4 * s, '#263238');
    line(x, y - 122 * s, x + 11 * s, y - 116 * s, 3.4 * s, '#263238');
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(x - 10 * s, y - 42 * s, 20 * s, 42 * s);
    ctx.fillStyle = '#ffe9a3';
    ctx.fillRect(x - 8 * s, y - 82 * s, 16 * s, 20 * s);
  }

  function drawFountain(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 74 * s);
    ellipse(x, y - 12 * s, 76 * s, 17 * s, '#7f8c9b');
    ellipse(x, y - 16 * s, 68 * s, 14 * s, o.color);
    ellipse(x - 20 * s, y - 19 * s, 24 * s, 5 * s, 'rgba(255,255,255,0.45)');
    ctx.fillStyle = '#95a5b5';
    ctx.fillRect(x - 9 * s, y - 66 * s, 18 * s, 52 * s);
    ellipse(x, y - 66 * s, 34 * s, 9 * s, '#7f8c9b');
    ellipse(x, y - 69 * s, 28 * s, 7 * s, o.accent);
    ctx.fillStyle = '#95a5b5';
    ctx.fillRect(x - 5 * s, y - 96 * s, 10 * s, 30 * s);
    circle(x, y - 102 * s, 9 * s, '#b7950b');
    ctx.strokeStyle = 'rgba(174,214,241,0.9)';
    ctx.lineWidth = 3.4 * s;
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x, y - 98 * s);
        ctx.quadraticCurveTo(x + dir * (22 + i * 12) * s, y - (108 - i * 6) * s, x + dir * (30 + i * 16) * s, y - 70 * s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y - 64 * s);
        ctx.quadraticCurveTo(x + dir * (36 + i * 10) * s, y - 78 * s, x + dir * (48 + i * 12) * s, y - 18 * s);
        ctx.stroke();
      }
    }
  }

  function drawMonument(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 30 * s);
    ctx.fillStyle = '#8d8d99';
    ctx.fillRect(x - 30 * s, y - 18 * s, 60 * s, 18 * s);
    ctx.fillRect(x - 20 * s, y - 34 * s, 40 * s, 16 * s);
    polygon([[x - 10 * s, y - 34 * s], [x + 10 * s, y - 34 * s], [x + 5 * s, y - 128 * s], [x - 5 * s, y - 128 * s]], '#a8a8b5');
    circle(x, y - 140 * s, 13 * s, o.color);
    ctx.beginPath(); ctx.arc(x, y - 140 * s, 13 * s, 0, Math.PI * 2);
    ctx.strokeStyle = o.accent; ctx.lineWidth = 3 * s; ctx.stroke();
    polygon([[x, y - 176 * s], [x + 6 * s, y - 152 * s], [x - 6 * s, y - 152 * s]], o.accent);
  }

  function drawCart(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 44 * s);
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(x - 44 * s, y - 44 * s, 88 * s, 34 * s);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(x - 44 * s, y - 20 * s, 88 * s, 10 * s);
    const goods = ['#e74c3c', '#f39c12', '#27ae60', '#f7dc6f'];
    for (let i = 0; i < 5; i += 1) circle(x - 32 * s + i * 16 * s, y - 50 * s, 8 * s, goods[i % goods.length]);
    for (let i = 0; i < 5; i += 1) {
      const ax = x - 50 * s + i * 20 * s;
      polygon([[ax, y - 62 * s], [ax + 20 * s, y - 62 * s], [ax + 16 * s, y - 82 * s], [ax + 4 * s, y - 82 * s]],
        i % 2 === 0 ? o.color : o.accent);
    }
    line(x - 40 * s, y - 44 * s, x - 40 * s, y - 64 * s, 4 * s, '#5d4037');
    line(x + 40 * s, y - 44 * s, x + 40 * s, y - 64 * s, 4 * s, '#5d4037');
    for (const dx of [-28, 28]) {
      circle(x + dx * s, y - 8 * s, 10 * s, '#263238');
      circle(x + dx * s, y - 8 * s, 4 * s, '#90a4ae');
    }
    line(x + 44 * s, y - 30 * s, x + 64 * s, y - 18 * s, 4 * s, '#5d4037');
  }

  function drawBench(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 40 * s);
    ctx.fillStyle = o.color;
    ctx.fillRect(x - 42 * s, y - 26 * s, 84 * s, 7 * s);
    ctx.fillRect(x - 42 * s, y - 44 * s, 84 * s, 6 * s);
    ctx.fillRect(x - 42 * s, y - 34 * s, 84 * s, 5 * s);
    ctx.fillStyle = '#263238';
    ctx.fillRect(x - 38 * s, y - 20 * s, 7 * s, 20 * s);
    ctx.fillRect(x + 31 * s, y - 20 * s, 7 * s, 20 * s);
    ctx.fillRect(x - 40 * s, y - 46 * s, 6 * s, 24 * s);
    ctx.fillRect(x + 34 * s, y - 46 * s, 6 * s, 24 * s);
  }

  function drawLuggage(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 24 * s);
    fillRounded(x - 24 * s, y - 36 * s, 48 * s, 36 * s, 6 * s, o.color);
    ctx.fillStyle = o.accent;
    ctx.fillRect(x - 24 * s, y - 24 * s, 48 * s, 6 * s);
    ctx.fillRect(x - 4 * s, y - 36 * s, 8 * s, 36 * s);
    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 3.4 * s;
    ctx.beginPath(); ctx.arc(x, y - 36 * s, 11 * s, Math.PI, 0); ctx.stroke();
    circle(x - 14 * s, y - 12 * s, 4.5 * s, '#fdfefe');
    circle(x + 15 * s, y - 30 * s, 4 * s, '#fdfefe');
  }

  function drawHut(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 48 * s);
    ctx.fillStyle = '#a1887f';
    ctx.fillRect(x - 42 * s, y - 62 * s, 84 * s, 62 * s);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2 * s;
    for (let i = 1; i < 4; i += 1) line(x - 42 * s, y - i * 16 * s, x + 42 * s, y - i * 16 * s, 2 * s, 'rgba(0,0,0,0.2)');
    polygon([[x - 54 * s, y - 60 * s], [x + 54 * s, y - 60 * s], [x, y - 102 * s]], o.accent);
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(x - 11 * s, y - 44 * s, 22 * s, 44 * s);
    ctx.fillStyle = '#ffe9a3';
    ctx.fillRect(x - 34 * s, y - 50 * s, 16 * s, 16 * s);
    ctx.fillRect(x + 18 * s, y - 50 * s, 16 * s, 16 * s);
    if (o.label) text(o.label, x, y - 70 * s, 11 * s, '#ffffff', 'center', true);
  }

  function drawBush(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 44 * s);
    circle(x - 30 * s, y - 20 * s, 24 * s, o.color);
    circle(x, y - 28 * s, 30 * s, o.color);
    circle(x + 30 * s, y - 20 * s, 24 * s, o.color);
    circle(x - 12 * s, y - 40 * s, 18 * s, 'rgba(255,255,255,0.13)');
    const random = createRandom(Math.round(x * 3 + y * 5));
    for (let i = 0; i < 14; i += 1) {
      ellipse(x + randomRange(random, -44, 44) * s, y + randomRange(random, -48, -12) * s, 5 * s, 2.6 * s, 'rgba(255,255,255,0.20)');
    }
  }

  function drawNetRack(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 42 * s);
    line(x - 40 * s, y, x - 40 * s, y - 72 * s, 5 * s, '#5d4037');
    line(x + 40 * s, y, x + 40 * s, y - 72 * s, 5 * s, '#5d4037');
    line(x - 44 * s, y - 72 * s, x + 44 * s, y - 72 * s, 5 * s, '#5d4037');
    ctx.strokeStyle = o.accent;
    ctx.lineWidth = 1.8 * s;
    for (let i = 0; i <= 6; i += 1) {
      const nx = x - 40 * s + i * (80 / 6) * s;
      ctx.beginPath();
      ctx.moveTo(nx, y - 72 * s);
      ctx.quadraticCurveTo(nx + 4 * s, y - 38 * s, nx, y - 8 * s);
      ctx.stroke();
    }
    for (let i = 0; i < 5; i += 1) {
      const ny = y - 64 * s + i * 14 * s;
      ctx.beginPath();
      ctx.moveTo(x - 40 * s, ny);
      ctx.quadraticCurveTo(x, ny + 9 * s, x + 40 * s, ny);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i += 1) circle(x - 30 * s + i * 20 * s, y - 66 * s, 4 * s, '#e67e22');
  }

  function drawFlagpole(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    line(x, y, x, y - 84 * s, 4.5 * s, o.color);
    circle(x, y - 88 * s, 5 * s, '#ffc93c');
    ctx.beginPath();
    ctx.moveTo(x, y - 84 * s);
    ctx.quadraticCurveTo(x + 20 * s, y - 90 * s, x + 38 * s, y - 80 * s);
    ctx.quadraticCurveTo(x + 20 * s, y - 72 * s, x, y - 64 * s);
    ctx.closePath();
    ctx.fillStyle = o.accent;
    ctx.fill();
    circle(x + 13 * s, y - 76 * s, 5 * s, 'rgba(255,255,255,0.85)');
  }

  function drawBuoy(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    ellipse(x, y + 2 * s, 22 * s, 5 * s, 'rgba(255,255,255,0.30)');
    polygon([[x - 16 * s, y], [x + 16 * s, y], [x + 9 * s, y - 26 * s], [x - 9 * s, y - 26 * s]], o.color);
    ctx.fillStyle = o.accent;
    ctx.fillRect(x - 13.5 * s, y - 16 * s, 27 * s, 7 * s);
    circle(x, y - 32 * s, 6 * s, o.color);
    circle(x, y - 32 * s, 2.6 * s, '#ffe9a3');
  }

  function drawAnchor(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 20 * s);
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.arc(x, y - 44 * s, 8 * s, 0, Math.PI * 2); ctx.stroke();
    line(x, y - 36 * s, x, y - 4 * s, 6 * s, o.color);
    line(x - 16 * s, y - 30 * s, x + 16 * s, y - 30 * s, 5 * s, o.color);
    ctx.beginPath();
    ctx.arc(x, y - 24 * s, 20 * s, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    polygon([[x - 26 * s, y - 18 * s], [x - 14 * s, y - 14 * s], [x - 20 * s, y - 4 * s]], o.color);
    polygon([[x + 26 * s, y - 18 * s], [x + 14 * s, y - 14 * s], [x + 20 * s, y - 4 * s]], o.color);
  }

  function drawBird(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    ellipse(x, y, 13 * s, 7 * s, o.color);
    circle(x + 12 * s, y - 5 * s, 6 * s, o.color);
    polygon([[x + 17 * s, y - 6 * s], [x + 26 * s, y - 3 * s], [x + 17 * s, y - 1 * s]], '#f39c12');
    ctx.beginPath();
    ctx.moveTo(x - 2 * s, y - 3 * s);
    ctx.quadraticCurveTo(x - 16 * s, y - 20 * s, x - 28 * s, y - 14 * s);
    ctx.quadraticCurveTo(x - 14 * s, y - 6 * s, x - 4 * s, y + 2 * s);
    ctx.closePath();
    ctx.fillStyle = 'rgba(190,205,220,0.95)';
    ctx.fill();
    polygon([[x - 12 * s, y], [x - 26 * s, y + 5 * s], [x - 12 * s, y + 6 * s]], o.color);
    circle(x + 13 * s, y - 6 * s, 1.7 * s, '#263238');
  }

  function drawMast(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    line(x, y, x, y - 150 * s, 7 * s, o.color);
    line(x, y - 146 * s, x + 96 * s, y - 118 * s, 6 * s, o.color);
    line(x, y - 110 * s, x + 62 * s, y - 128 * s, 3.4 * s, 'rgba(30,30,40,0.7)');
    line(x + 88 * s, y - 120 * s, x + 88 * s, y - 66 * s, 3 * s, 'rgba(30,30,40,0.8)');
    ctx.fillStyle = o.accent;
    ctx.fillRect(x + 70 * s, y - 66 * s, 36 * s, 30 * s);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2.4 * s;
    ctx.strokeRect(x + 70 * s, y - 66 * s, 36 * s, 30 * s);
    line(x, y, x - 44 * s, y - 60 * s, 4.5 * s, o.color);
    circle(x, y - 154 * s, 6 * s, '#e63946');
  }

  function drawPotPlant(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 16 * s);
    polygon([[x - 15 * s, y - 24 * s], [x + 15 * s, y - 24 * s], [x + 11 * s, y], [x - 11 * s, y]], o.color);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x - 16 * s, y - 28 * s, 32 * s, 6 * s);
    for (let i = 0; i < 6; i += 1) {
      const angle = -Math.PI / 2 + (i - 2.5) * 0.42;
      ellipse(x + Math.cos(angle) * 15 * s, y - 28 * s + Math.sin(angle) * 15 * s, 11 * s, 4.6 * s, o.accent);
    }
    circle(x, y - 40 * s, 5 * s, '#ef476f');
  }

  function drawDrum(o) {
    const s = o.scale; const x = o.x; const y = o.y;
    shadow(x, y, 20 * s);
    ctx.fillStyle = o.color;
    ctx.fillRect(x - 19 * s, y - 40 * s, 38 * s, 40 * s);
    ellipse(x, y - 40 * s, 19 * s, 6 * s, o.accent);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2.6 * s;
    for (const dy of [-14, -28]) line(x - 19 * s, y + dy * s, x + 19 * s, y + dy * s, 2.6 * s, 'rgba(0,0,0,0.35)');
    line(x - 14 * s, y - 46 * s, x - 4 * s, y - 58 * s, 3.4 * s, '#8d6e63');
    line(x + 14 * s, y - 46 * s, x + 6 * s, y - 58 * s, 3.4 * s, '#8d6e63');
  }

  const OBJECT_PAINTERS = {
    stall: drawStall, person: drawPerson, lantern: drawLantern, tree: drawTree, pine: drawPine,
    palm: drawPalm, crate: drawCrate, barrel: drawBarrel, basket: drawBasket, sign: drawSign,
    lamp: drawLamp, umbrella: drawUmbrella, cat: drawCat, bicycle: drawBicycle, boat: drawBoat,
    house: drawHouse, lighthouse: drawLighthouse, train: drawTrain, clocktower: drawClockTower,
    fountain: drawFountain, monument: drawMonument, cart: drawCart, bench: drawBench,
    luggage: drawLuggage, hut: drawHut, bush: drawBush, netrack: drawNetRack,
    flagpole: drawFlagpole, buoy: drawBuoy, anchor: drawAnchor, bird: drawBird, mast: drawMast,
    potplant: drawPotPlant, drum: drawDrum,
  };

  // ---- scene backdrops ------------------------------------------------------------
  function drawSkyAndGround(scene) {
    const sky = ctx.createLinearGradient(0, 0, 0, scene.horizon + 60);
    sky.addColorStop(0, scene.sky[0]);
    sky.addColorStop(0.55, scene.sky[1]);
    sky.addColorStop(1, scene.sky[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, PANEL.width, PANEL.height);
    // sun / low moon with halo
    const halo = ctx.createRadialGradient(scene.sun.x, scene.sun.y, 4, scene.sun.x, scene.sun.y, scene.sun.radius * 2.6);
    halo.addColorStop(0, 'rgba(255,230,170,0.65)');
    halo.addColorStop(1, 'rgba(255,230,170,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(scene.sun.x, scene.sun.y, scene.sun.radius * 2.6, 0, Math.PI * 2); ctx.fill();
    circle(scene.sun.x, scene.sun.y, scene.sun.radius, scene.sun.color);
    // seeded clouds, identical in both panels
    const random = createRandom(scene.seed);
    for (let i = 0; i < 7; i += 1) {
      const cx = randomRange(random, 30, PANEL.width - 30);
      const cy = randomRange(random, 26, 150);
      const w = randomRange(random, 34, 74);
      ctx.fillStyle = scene.theme === 'tea' ? 'rgba(255,255,255,0.85)' : 'rgba(255,235,220,0.35)';
      ellipse(cx, cy, w, w * 0.26, ctx.fillStyle);
      ellipse(cx - w * 0.45, cy + 5, w * 0.55, w * 0.2, ctx.fillStyle);
      ellipse(cx + w * 0.45, cy + 5, w * 0.55, w * 0.2, ctx.fillStyle);
    }
    if (scene.theme === 'market' || scene.theme === 'square' || scene.theme === 'station') {
      for (let i = 0; i < 46; i += 1) {
        circle(randomRange(random, 6, PANEL.width - 6), randomRange(random, 8, 190),
          randomRange(random, 0.9, 2.1), 'rgba(255,255,255,0.8)');
      }
    }
    // distant silhouettes per theme
    if (scene.theme === 'market' || scene.theme === 'square' || scene.theme === 'station') {
      ctx.fillStyle = 'rgba(24,16,52,0.55)';
      const heights = [86, 128, 70, 150, 96, 118, 78, 138, 90];
      let bx = -8;
      for (let i = 0; i < heights.length; i += 1) {
        const bw = 74;
        ctx.fillRect(bx, scene.horizon - heights[i], bw, heights[i]);
        polygon([[bx - 4, scene.horizon - heights[i]], [bx + bw + 4, scene.horizon - heights[i]],
          [bx + bw / 2, scene.horizon - heights[i] - 26]], 'rgba(24,16,52,0.55)');
        ctx.fillStyle = 'rgba(255,220,150,0.75)';
        for (let wnd = 0; wnd < 6; wnd += 1) {
          if ((i * 7 + wnd * 3) % 3 !== 0) ctx.fillRect(bx + 10 + (wnd % 3) * 22, scene.horizon - heights[i] + 16 + Math.floor(wnd / 3) * 30, 9, 12);
        }
        ctx.fillStyle = 'rgba(24,16,52,0.55)';
        bx += bw - 6;
      }
    } else if (scene.theme === 'tea') {
      polygon([[0, scene.horizon], [120, 168], [250, scene.horizon]], 'rgba(30,110,70,0.45)');
      polygon([[200, scene.horizon], [380, 140], [560, scene.horizon]], 'rgba(24,92,58,0.5)');
      polygon([[420, scene.horizon], [540, 190], [596, scene.horizon]], 'rgba(30,110,70,0.45)');
    } else if (scene.theme === 'harbor' || scene.theme === 'fishing') {
      polygon([[0, scene.horizon], [150, 218], [300, scene.horizon]], 'rgba(16,60,90,0.45)');
      polygon([[330, scene.horizon], [470, 232], [596, scene.horizon]], 'rgba(16,60,90,0.4)');
    }
    // ground / water
    const ground = ctx.createLinearGradient(0, scene.horizon, 0, PANEL.height);
    ground.addColorStop(0, scene.ground);
    ground.addColorStop(1, scene.groundDark);
    ctx.fillStyle = ground;
    ctx.fillRect(0, scene.horizon, PANEL.width, PANEL.height - scene.horizon);
    const groundRandom = createRandom(scene.seed + 77);
    if (scene.theme === 'harbor' || scene.theme === 'fishing') {
      // water band with wave sparkles, then the dock strip at the bottom
      ctx.fillStyle = 'rgba(70,170,205,0.35)';
      ctx.fillRect(0, scene.horizon, PANEL.width, 108);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 34; i += 1) {
        const wx = randomRange(groundRandom, 8, PANEL.width - 40);
        const wy = scene.horizon + randomRange(groundRandom, 10, 100);
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + 12, wy - 5, wx + 26, wy);
        ctx.stroke();
      }
      ctx.fillStyle = scene.theme === 'harbor' ? '#6b5636' : '#7a5f3d';
      ctx.fillRect(0, 440, PANEL.width, PANEL.height - 440);
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 2;
      for (let x = 0; x <= PANEL.width; x += 52) line(x, 440, x - 14, PANEL.height, 2, 'rgba(0,0,0,0.28)');
      line(0, 440, PANEL.width, 440, 4, 'rgba(0,0,0,0.35)');
    } else if (scene.theme === 'tea') {
      // curved tea rows sweeping down the hill
      for (let row = 0; row < 7; row += 1) {
        const ry = scene.horizon + 18 + row * 30;
        ctx.strokeStyle = row % 2 === 0 ? 'rgba(16,80,42,0.55)' : 'rgba(90,190,110,0.4)';
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.moveTo(-10, ry + 22);
        ctx.quadraticCurveTo(PANEL.width / 2, ry - 26, PANEL.width + 10, ry + 22);
        ctx.stroke();
      }
      polygon([[268, PANEL.height], [330, PANEL.height], [308, scene.horizon + 6], [290, scene.horizon + 6]], 'rgba(214,178,120,0.55)');
    } else if (scene.theme === 'station') {
      // platform slabs and twin rails with sleepers
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 2;
      for (let x = 0; x <= PANEL.width; x += 74) line(x, scene.horizon + 66, x - 22, PANEL.height, 2, 'rgba(0,0,0,0.28)');
      ctx.fillStyle = '#3c3c46';
      ctx.fillRect(0, scene.horizon + 8, PANEL.width, 52);
      for (let x = 6; x < PANEL.width; x += 34) {
        ctx.fillStyle = '#5d4037';
        ctx.fillRect(x, scene.horizon + 14, 20, 40);
      }
      ctx.fillStyle = '#b8c4cc';
      ctx.fillRect(0, scene.horizon + 20, PANEL.width, 5);
      ctx.fillRect(0, scene.horizon + 44, PANEL.width, 5);
      ctx.fillStyle = '#f7dc6f';
      ctx.fillRect(0, scene.horizon + 66, PANEL.width, 6);
    } else if (scene.theme === 'square') {
      // plaza paving rings around the fountain
      ctx.strokeStyle = 'rgba(255,230,200,0.20)';
      for (let r = 60; r <= 300; r += 48) {
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(298, 452, r, r * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 12; i += 1) {
        const angle = (i / 12) * Math.PI * 2;
        line(298 + Math.cos(angle) * 60, 452 + Math.sin(angle) * 20,
          298 + Math.cos(angle) * 300, 452 + Math.sin(angle) * 102, 2, 'rgba(255,230,200,0.14)');
      }
    } else {
      // market ground: warm paving speckle and a centre aisle
      polygon([[238, PANEL.height], [360, PANEL.height], [322, scene.horizon], [276, scene.horizon]], 'rgba(255,205,150,0.16)');
    }
    for (let i = 0; i < 90; i += 1) {
      ellipse(randomRange(groundRandom, 4, PANEL.width - 4),
        randomRange(groundRandom, scene.horizon + 8, PANEL.height - 4),
        randomRange(groundRandom, 3, 9), randomRange(groundRandom, 1.4, 3),
        'rgba(0,0,0,0.16)');
    }
    // festoon string lights for the evening scenes
    if (scene.theme === 'market' || scene.theme === 'square' || scene.theme === 'fishing') {
      const bulbColors = ['#ffc93c', '#ef476f', '#2ee6ff', '#3ddc84', '#ff8c42'];
      for (let strand = 0; strand < 3; strand += 1) {
        const y0 = 34 + strand * 42;
        ctx.strokeStyle = 'rgba(20,14,40,0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6, y0);
        ctx.quadraticCurveTo(PANEL.width / 2, y0 + 64, PANEL.width + 6, y0 - 8);
        ctx.stroke();
        for (let i = 0; i < 15; i += 1) {
          const t = (i + 0.5) / 15;
          const bx = -6 + t * (PANEL.width + 12);
          const by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 64) + t * t * (y0 - 8);
          circle(bx, by + 6, 4.6, bulbColors[(i + strand * 2) % bulbColors.length]);
          circle(bx, by + 6, 9, 'rgba(255,230,170,0.20)');
        }
      }
    }
  }

  function drawFoundMarker(diff, number, panelX) {
    const x = panelX + diff.markerX;
    const y = PANEL.top + diff.markerY;
    ctx.beginPath();
    ctx.arc(x, y, MARKER.radius + 3.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,10,40,0.85)';
    ctx.lineWidth = MARKER.lineWidth + 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, MARKER.radius, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = MARKER.lineWidth;
    ctx.stroke();
    const badgeX = x + MARKER.radius * 0.78;
    const badgeY = y - MARKER.radius * 0.78;
    circle(badgeX, badgeY, MARKER.badgeRadius + 2, 'rgba(20,10,40,0.9)');
    circle(badgeX, badgeY, MARKER.badgeRadius, PALETTE.gold);
    text(String(number), badgeX, badgeY + 1, 16, '#3a2403', 'center', true);
  }

  function drawHintRing(state, panelX) {
    const diff = state.scene.differences.find((entry) => entry.id === state.hintDifferenceId);
    if (!diff) return;
    const x = panelX + diff.markerX;
    const y = PANEL.top + diff.markerY;
    const pulse = 34 + Math.sin(state.hintPulseSeconds * 5.2) * 7;
    for (const [radius, width, alpha] of [[pulse, 6, 1], [pulse + 15, 4, 0.55], [pulse + 30, 3, 0.3]]) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(46,230,255,${alpha})`;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    fillRounded(x - 34, y - pulse - 34, 68, 26, 13, PALETTE.hint);
    text('HINT', x, y - pulse - 20, 17, '#04303a', 'center', true);
  }

  function drawPanel(state, side) {
    const panelX = side === 0 ? PANEL.leftX : PANEL.rightX;
    const shake = state.shakeSeconds > 0 ? Math.sin(state.shakeSeconds * 46) * 5 * state.shakeSeconds : 0;
    ctx.save();
    roundedRect(panelX - 5, PANEL.top - 5, PANEL.width + 10, PANEL.height + 10, PANEL.radius + 5);
    ctx.fillStyle = PALETTE.panelFrame;
    ctx.fill();
    roundedRect(panelX - 5, PANEL.top - 5, PANEL.width + 10, PANEL.height + 10, PANEL.radius + 5);
    ctx.strokeStyle = PALETTE.goldDeep;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    roundedRect(panelX, PANEL.top, PANEL.width, PANEL.height, PANEL.radius);
    ctx.clip();
    ctx.translate(panelX + shake, PANEL.top);
    drawSkyAndGround(state.scene);
    const objects = (side === 0 ? state.leftObjects : state.rightObjects)
      .slice()
      .sort((a, b) => a.y - b.y);
    for (const object of objects) {
      const painter = OBJECT_PAINTERS[object.type];
      if (painter) painter(object);
    }
    ctx.restore();
    // markers, hint and wrong-cross sit above the clip edge so numbers never get cut
    for (const diff of state.scene.differences) {
      const number = state.foundOrder.get(diff.id);
      if (number) drawFoundMarker(diff, number, panelX + shake);
    }
    if (state.hintDifferenceId) drawHintRing(state, panelX + shake);
    if (state.wrongMark && state.wrongMark.panel === side) {
      const x = panelX + state.wrongMark.x;
      const y = PANEL.top + state.wrongMark.y;
      circle(x, y, 24, 'rgba(255,71,87,0.25)');
      line(x - 15, y - 15, x + 15, y + 15, 8, PALETTE.wrong);
      line(x + 15, y - 15, x - 15, y + 15, 8, PALETTE.wrong);
      fillRounded(x - 30, y - 58, 60, 24, 12, PALETTE.wrong);
      text('-5s', x, y - 45, 16, '#ffffff', 'center', true);
    }
    if (state.aim.visible && state.aim.panel === side) {
      const x = panelX + state.aim.x;
      const y = PANEL.top + state.aim.y;
      ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.strokeStyle = PALETTE.goldDeep; ctx.lineWidth = 1.6; ctx.stroke();
      line(x - 28, y, x - 10, y, 3.4, '#ffffff');
      line(x + 10, y, x + 28, y, 3.4, '#ffffff');
      line(x, y - 28, x, y - 10, 3.4, '#ffffff');
      line(x, y + 10, x, y + 28, 3.4, '#ffffff');
      circle(x, y, 3.4, PALETTE.gold);
    }
    // panel label pill
    fillRounded(panelX + 12, PANEL.top + 12, 128, 30, 15, 'rgba(16,10,38,0.82)');
    text(side === 0 ? 'ORIGINAL' : 'TWIN', panelX + 76, PANEL.top + 28, 16, PALETTE.cream, 'center', true);
    fillRounded(panelX + PANEL.width - 140, PANEL.top + 12, 128, 30, 15, 'rgba(16,10,38,0.82)');
    text(`${state.scene.differences.length} TO FIND`, panelX + PANEL.width - 76, PANEL.top + 28, 15, PALETTE.gold, 'center', true);
  }

  // ---- HUD, level strip, overlays --------------------------------------------------
  function drawHud(state, game) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 118);
    gradient.addColorStop(0, PALETTE.hudTop);
    gradient.addColorStop(1, PALETTE.hudBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, 118);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(0, 116, FIELD.width, 3);
    text('PASAR KEMBAR', 24, 32, 31, PALETTE.gold, 'left', true);
    text('Twin Market · spot the difference', 26, 60, 16, PALETTE.muted, 'left');
    // the giant counter pill — readable even in a small contact sheet
    const found = state.foundIds.length;
    const total = state.scene.differences.length;
    const left = total - found;
    fillRounded(338, 10, 604, 62, 31, '#0d0a24');
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3.4;
    roundedRect(338, 10, 604, 62, 31);
    ctx.stroke();
    text(`FOUND ${found}/${total}  •  ${left} LEFT`, 640, 43, 46, left === 0 ? PALETTE.good : PALETTE.cream, 'center', true);
    // timer
    const urgent = state.secondsLeft <= 30 && state.phase === 'playing';
    text('TIME', 1188, 24, 15, PALETTE.muted, 'center', true);
    text(formatClock(state.secondsLeft), 1188, 56, 42, urgent ? PALETTE.wrong : PALETTE.cream, 'center', true);
    // second row: scene, score, streak, hints, hint button
    const sceneTitle = `SCENE ${state.sceneIndex + 1}/6 — ${state.scene.name.toUpperCase()}`;
    text(sceneTitle, 24, 94, 21, PALETTE.cream, 'left', true);
    const englishX = 24 + ctx.measureText(`${sceneTitle}  `).width;
    if (englishX + ctx.measureText(state.scene.english).width < 492) {
      text(state.scene.english, englishX, 94, 16, PALETTE.muted, 'left');
    }
    text(`SCORE ${state.score}`, 560, 94, 23, PALETTE.gold, 'center', true);
    const streakColor = state.streak >= 3 ? '#ff8c42' : PALETTE.muted;
    text(`STREAK ×${state.streak}`, 760, 94, 23, streakColor, 'center', true);
    text('HINTS', 896, 94, 18, PALETTE.muted, 'left', true);
    for (let i = 0; i < 3; i += 1) {
      circle(972 + i * 30, 94, 11, i < state.hintsLeft ? PALETTE.hint : 'rgba(255,255,255,0.16)');
      if (i < state.hintsLeft) text('?', 972 + i * 30, 95, 15, '#04303a', 'center', true);
    }
    const hintReady = state.hintsLeft > 0 && state.phase === 'playing';
    fillRounded(HINT_BUTTON_RECT.x, HINT_BUTTON_RECT.y, HINT_BUTTON_RECT.width, HINT_BUTTON_RECT.height, 19,
      hintReady ? PALETTE.hint : 'rgba(255,255,255,0.14)');
    text('HINT  [H]', HINT_BUTTON_RECT.x + HINT_BUTTON_RECT.width / 2, HINT_BUTTON_RECT.y + 20, 19,
      hintReady ? '#04303a' : PALETTE.muted, 'center', true);
    void game;
  }

  function drawStars(x, y, earned, size) {
    for (let i = 0; i < 3; i += 1) {
      text('★', x + i * (size + 5), y, size, i < earned ? PALETTE.gold : 'rgba(255,255,255,0.22)', 'center');
    }
  }

  function drawLevelStrip(state) {
    for (let i = 0; i < SCENE_DEFINITIONS.length; i += 1) {
      const rect = levelCardRect(i);
      const scene = SCENE_DEFINITIONS[i];
      const active = i === state.sceneIndex;
      fillRounded(rect.x, rect.y, rect.width, rect.height, 16, active ? PALETTE.cardActive : PALETTE.card);
      ctx.strokeStyle = active ? PALETTE.gold : 'rgba(255,255,255,0.14)';
      ctx.lineWidth = active ? 3.4 : 1.6;
      roundedRect(rect.x, rect.y, rect.width, rect.height, 16);
      ctx.stroke();
      circle(rect.x + 26, rect.y + 27, 17, active ? PALETTE.gold : 'rgba(255,255,255,0.16)');
      text(String(i + 1), rect.x + 26, rect.y + 28, 19, active ? '#3a2403' : PALETTE.cream, 'center', true);
      const nameWords = scene.name.toUpperCase().split(' ');
      if (nameWords.length > 1) {
        text(nameWords[0], rect.x + 50, rect.y + 19, 15.5, PALETTE.cream, 'left', true);
        text(nameWords.slice(1).join(' '), rect.x + 50, rect.y + 39, 15.5, PALETTE.cream, 'left', true);
      } else {
        text(nameWords[0], rect.x + 50, rect.y + 28, 15.5, PALETTE.cream, 'left', true);
      }
      text(`${scene.differences.length} differences`, rect.x + 16, rect.y + 70, 16, PALETTE.muted, 'left');
      drawStars(rect.x + 28, rect.y + 102, state.starsEarned[i], 24);
      if (active) text('PLAYING', rect.x + rect.width - 12, rect.y + 102, 13.5, PALETTE.gold, 'right', true);
      else if (state.starsEarned[i] > 0) text('CLEAR', rect.x + rect.width - 12, rect.y + 102, 13.5, PALETTE.good, 'right', true);
    }
    // how-to-play / message box
    const boxX = LEVEL_STRIP.leftX + 6 * (LEVEL_STRIP.cardWidth + LEVEL_STRIP.cardGap);
    const boxWidth = FIELD.width - 24 - boxX;
    fillRounded(boxX, LEVEL_STRIP.top, boxWidth, LEVEL_STRIP.height, 16, '#1d1642');
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.6;
    roundedRect(boxX, LEVEL_STRIP.top, boxWidth, LEVEL_STRIP.height, 16);
    ctx.stroke();
    text('HOW TO PLAY', boxX + 16, LEVEL_STRIP.top + 24, 16, PALETTE.gold, 'left', true);
    const lines = [
      'Click a difference in',
      'EITHER panel. Wrong: −5s',
      'H hint · R restart · 1–6',
      'Arrows aim · Enter clicks',
      '6 scenes · 72 diffs · ★18',
    ];
    lines.forEach((lineText, index) => {
      text(lineText, boxX + 16, LEVEL_STRIP.top + 50 + index * 19, 15, PALETTE.cream, 'left');
    });
  }

  function drawMessageBar(state) {
    if (!state.message) return;
    ctx.font = `700 16px ${FONT}`;
    const width = Math.min(720, ctx.measureText(state.message).width + 40);
    fillRounded(640 - width / 2, 608, width, 30, 15, 'rgba(13,10,36,0.88)');
    ctx.strokeStyle = 'rgba(255,201,60,0.55)';
    ctx.lineWidth = 1.8;
    roundedRect(640 - width / 2, 608, width, 30, 15);
    ctx.stroke();
    text(state.message, 640, 624, 16, PALETTE.cream, 'center');
  }

  function drawEndOverlay(state) {
    if (state.phase !== PHASE_WON && state.phase !== PHASE_TIME_UP) return;
    ctx.fillStyle = 'rgba(10,6,28,0.62)';
    ctx.fillRect(0, 118, FIELD.width, 534);
    const cardX = 390; const cardY = 208; const cardW = 500; const cardH = 352;
    fillRounded(cardX, cardY, cardW, cardH, 26, '#241b4d');
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3.6;
    roundedRect(cardX, cardY, cardW, cardH, 26);
    ctx.stroke();
    if (state.phase === PHASE_WON && state.lastWin) {
      const win = state.lastWin;
      text('SCENE CLEAR!', 640, cardY + 52, 44, PALETTE.gold, 'center', true);
      text(`${win.sceneName} — all differences found`, 640, cardY + 92, 19, PALETTE.cream, 'center');
      drawStars(640 - 52, cardY + 140, win.stars, 52);
      text(`Scene score ${win.sceneScore}   ·   time bonus +${win.timeBonus}`, 640, cardY + 192, 20, PALETTE.cream, 'center');
      text(`Wrong clicks ${win.wrongClicks}   ·   ${win.secondsLeft}s left   ·   stars ${win.totalStars}/18`, 640, cardY + 224, 18, PALETTE.muted, 'center');
      fillRounded(WIN_BUTTON_RECT.x, WIN_BUTTON_RECT.y, WIN_BUTTON_RECT.width, WIN_BUTTON_RECT.height, 28, PALETTE.gold);
      text(win.isLastScene ? 'PLAY AGAIN' : 'NEXT SCENE →', 640, WIN_BUTTON_RECT.y + 29, 24, '#3a2403', 'center', true);
    } else {
      text('TIME UP!', 640, cardY + 60, 46, PALETTE.wrong, 'center', true);
      text(state.message, 640, cardY + 112, 20, PALETTE.cream, 'center');
      text(`Found ${state.foundIds.length}/${state.scene.differences.length} — the twin keeps its secrets… for now.`,
        640, cardY + 152, 18, PALETTE.muted, 'center');
      fillRounded(WIN_BUTTON_RECT.x, WIN_BUTTON_RECT.y, WIN_BUTTON_RECT.width, WIN_BUTTON_RECT.height, 28, PALETTE.gold);
      text('TRY AGAIN', 640, WIN_BUTTON_RECT.y + 29, 24, '#3a2403', 'center', true);
    }
  }

  function draw(state, game) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawPanel(state, 0);
    drawPanel(state, 1);
    // centre "=" badge between the twins
    circle(640, PANEL.top + PANEL.height / 2, 27, PALETTE.gold);
    ctx.beginPath(); ctx.arc(640, PANEL.top + PANEL.height / 2, 27, 0, Math.PI * 2);
    ctx.strokeStyle = '#3a2403'; ctx.lineWidth = 3; ctx.stroke();
    text('≈', 640, PANEL.top + PANEL.height / 2 + 2, 34, '#3a2403', 'center', true);
    drawMessageBar(state);
    drawHud(state, game);
    drawLevelStrip(state);
    drawEndOverlay(state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, view };
}
