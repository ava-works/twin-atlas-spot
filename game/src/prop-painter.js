// Every prop in every world is drawn here, in code, from a small record:
// kind, place, size, colours, variant. The twin panel repaints the same
// records with a handful mutated, which is what makes a difference fair.

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function triangle(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

function strokeLine(ctx, x1, y1, x2, y2, width, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function shadeColour(hex, amount) {
  const value = parseInt(hex.slice(1), 16);
  const clamp255 = (n) => Math.max(0, Math.min(255, n));
  const r = clamp255((value >> 16) + amount);
  const g = clamp255(((value >> 8) & 255) + amount);
  const b = clamp255((value & 255) + amount);
  return `rgb(${r},${g},${b})`;
}

function paintWindows(ctx, obj, left, top, width, height, lit) {
  const cols = obj.windows;
  const rows = Math.max(1, Math.round(height / 34));
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const wx = left + 8 + col * ((width - 16) / Math.max(1, cols));
      const wy = top + 10 + row * ((height - 18) / rows);
      const warm = (row * 3 + col + obj.variant) % 3 !== 0;
      rect(ctx, wx, wy, 11, 14, warm ? lit : '#33424e');
      rect(ctx, wx, wy, 11, 3, 'rgba(255,255,255,0.35)');
    }
  }
}

function paintHouse(ctx, obj, world) {
  const w = obj.s * 1.15;
  const h = obj.s * 0.95;
  const left = obj.x - w / 2;
  const top = obj.y - h;
  rect(ctx, left, top + h * 0.32, w, h * 0.68, obj.color2);
  triangle(ctx, left - 6, top + h * 0.36, obj.x, top, left + w + 6, top + h * 0.36, obj.color);
  rect(ctx, obj.x + w * 0.22, top + h * 0.08, 10, h * 0.24, '#8a6a52');
  paintWindows(ctx, obj, left + 4, top + h * 0.36, w - 8, h * 0.34, '#ffd98a');
  roundRect(ctx, obj.x - 9, obj.y - h * 0.34, 18, h * 0.34, 8, shadeColour(obj.color, -28));
  circle(ctx, obj.x + 5, obj.y - h * 0.17, 2.4, '#ffd98a');
  if (obj.variant % 2 === 0) {
    for (let i = 0; i < 5; i += 1) circle(ctx, left + 8 + i * (w - 16) / 4, obj.y - 3, 4.5, world.accents[(i + obj.variant) % world.accents.length]);
  }
}

function paintCottage(ctx, obj, world) {
  const w = obj.s * 1.05;
  const h = obj.s;
  const left = obj.x - w / 2;
  const top = obj.y - h;
  rect(ctx, left, top + h * 0.4, w, h * 0.6, obj.color2);
  for (let i = 0; i < 4; i += 1) rect(ctx, left, top + h * (0.52 + i * 0.13), w, 2, 'rgba(90,60,35,0.35)');
  triangle(ctx, left - 9, top + h * 0.44, obj.x, top, left + w + 9, top + h * 0.44, obj.color);
  triangle(ctx, left - 9, top + h * 0.44, obj.x, top + h * 0.1, left + w + 9, top + h * 0.44, 'rgba(255,255,255,0.16)');
  paintWindows(ctx, obj, left + 4, top + h * 0.44, w - 8, h * 0.3, '#ffe2a0');
  roundRect(ctx, obj.x - 8, obj.y - h * 0.32, 16, h * 0.32, 7, '#6d4a2e');
  circle(ctx, obj.x - w * 0.32, top + h * 0.3, 6, world.accents[obj.variant % world.accents.length]);
  circle(ctx, obj.x + w * 0.32, top + h * 0.3, 6, world.accents[(obj.variant + 2) % world.accents.length]);
}

function paintBarn(ctx, obj) {
  const w = obj.s * 1.25;
  const h = obj.s;
  const left = obj.x - w / 2;
  const top = obj.y - h;
  rect(ctx, left, top + h * 0.3, w, h * 0.7, obj.color);
  triangle(ctx, left - 5, top + h * 0.34, left + w * 0.24, top, left + w * 0.5, top + h * 0.34, shadeColour(obj.color, -34));
  triangle(ctx, left + w * 0.5, top + h * 0.34, left + w * 0.76, top, left + w + 5, top + h * 0.34, shadeColour(obj.color, -34));
  rect(ctx, obj.x - w * 0.18, obj.y - h * 0.46, w * 0.36, h * 0.46, '#f6ead2');
  strokeLine(ctx, obj.x - w * 0.18, obj.y - h * 0.46, obj.x + w * 0.18, obj.y, 4, obj.color);
  strokeLine(ctx, obj.x + w * 0.18, obj.y - h * 0.46, obj.x - w * 0.18, obj.y, 4, obj.color);
  circle(ctx, obj.x, top + h * 0.42, 9, '#ffd98a');
  circle(ctx, obj.x, top + h * 0.42, 5, obj.color2);
}

function paintTower(ctx, obj, world) {
  const w = obj.s * 0.62;
  const h = obj.s * 1.5;
  const left = obj.x - w / 2;
  const top = obj.y - h;
  rect(ctx, left, top + h * 0.18, w, h * 0.82, obj.color2);
  for (let i = 0; i < 5; i += 1) rect(ctx, left, top + h * (0.3 + i * 0.15), w, 2, 'rgba(60,45,30,0.3)');
  triangle(ctx, left - 7, top + h * 0.2, obj.x, top, left + w + 7, top + h * 0.2, obj.color);
  circle(ctx, obj.x, top + h * 0.34, w * 0.3, '#fff6e0');
  circle(ctx, obj.x, top + h * 0.34, w * 0.3 - 3, 'rgba(0,0,0,0)');
  strokeLine(ctx, obj.x, top + h * 0.34, obj.x + w * 0.16, top + h * 0.34 - w * 0.12, 3, '#22303a');
  strokeLine(ctx, obj.x, top + h * 0.34, obj.x - w * 0.08, top + h * 0.34 - w * 0.2, 3, '#22303a');
  paintWindows(ctx, { ...obj, windows: 1 }, left + w * 0.28, top + h * 0.48, w * 0.44, h * 0.4, '#ffd98a');
  triangle(ctx, obj.x, top - 2, obj.x + 18, top + 5, obj.x, top + 12, world.accents[obj.variant % world.accents.length]);
}

function paintPagoda(ctx, obj) {
  const tiers = 3;
  for (let tier = 0; tier < tiers; tier += 1) {
    const w = obj.s * (1.05 - tier * 0.24);
    const baseY = obj.y - tier * obj.s * 0.42;
    rect(ctx, obj.x - w * 0.32, baseY - obj.s * 0.34, w * 0.64, obj.s * 0.34, obj.color2);
    triangle(ctx, obj.x - w / 2, baseY - obj.s * 0.32, obj.x, baseY - obj.s * 0.58, obj.x + w / 2, baseY - obj.s * 0.32, obj.color);
    rect(ctx, obj.x - 6, baseY - obj.s * 0.26, 12, obj.s * 0.26, '#ffd98a');
  }
  strokeLine(ctx, obj.x, obj.y - obj.s * 1.42, obj.x, obj.y - obj.s * 1.62, 3, '#8a6a52');
  circle(ctx, obj.x, obj.y - obj.s * 1.66, 5, '#d9a441');
}

function paintLighthouse(ctx, obj, world) {
  const w = obj.s * 0.44;
  const h = obj.s * 1.55;
  const top = obj.y - h;
  for (let i = 0; i < 5; i += 1) {
    const bandW = w * (1 - i * 0.07);
    rect(ctx, obj.x - bandW / 2, obj.y - (i + 1) * h * 0.17, bandW, h * 0.17, i % 2 ? '#f8f2e2' : obj.color);
  }
  rect(ctx, obj.x - w * 0.42, top + h * 0.1, w * 0.84, h * 0.15, '#22303a');
  circle(ctx, obj.x, top + h * 0.175, w * 0.26, '#ffe9a8');
  triangle(ctx, obj.x - w * 0.55, top + h * 0.11, obj.x, top, obj.x + w * 0.55, top + h * 0.11, '#22303a');
  triangle(ctx, obj.x + w * 0.3, top + h * 0.16, obj.x + obj.s * 1.1, top + h * 0.02, obj.x + obj.s * 1.1, top + h * 0.3, 'rgba(255,233,168,0.35)');
  roundRect(ctx, obj.x - 7, obj.y - h * 0.2, 14, h * 0.2, 6, '#22303a');
  circle(ctx, obj.x - w, obj.y - 4, 7, world.foliage[0]);
  circle(ctx, obj.x + w, obj.y - 4, 6, world.foliage[1]);
}

function paintStall(ctx, obj, world) {
  const w = obj.s * 1.3;
  const h = obj.s;
  const left = obj.x - w / 2;
  rect(ctx, left + 6, obj.y - h * 0.52, w - 12, h * 0.52, '#8a6a52');
  for (let i = 0; i < 6; i += 1) {
    const stripe = i % 2 ? '#fff6e0' : obj.color;
    triangle(ctx, left + i * w / 6, obj.y - h * 0.56, left + (i + 0.5) * w / 6, obj.y - h, left + (i + 1) * w / 6, obj.y - h * 0.56, stripe);
  }
  for (let i = 0; i < 7; i += 1) {
    circle(ctx, left + 12 + i * (w - 24) / 6, obj.y - h * 0.44, 7, world.accents[(i + obj.variant) % world.accents.length]);
    circle(ctx, left + 16 + i * (w - 24) / 6, obj.y - h * 0.3, 6, world.accents[(i + obj.variant + 2) % world.accents.length]);
  }
  rect(ctx, left + 2, obj.y - h * 0.56, 5, h * 0.56, '#6d4a2e');
  rect(ctx, left + w - 7, obj.y - h * 0.56, 5, h * 0.56, '#6d4a2e');
}

function paintArch(ctx, obj) {
  const w = obj.s * 1.1;
  const h = obj.s * 1.15;
  rect(ctx, obj.x - w / 2, obj.y - h, 12, h, obj.color);
  rect(ctx, obj.x + w / 2 - 12, obj.y - h, 12, h, obj.color);
  rect(ctx, obj.x - w / 2 - 8, obj.y - h - 10, w + 16, 14, shadeColour(obj.color, -24));
  rect(ctx, obj.x - w / 2 - 2, obj.y - h * 0.78, w + 4, 8, obj.color2);
  circle(ctx, obj.x, obj.y - h - 3, 7, '#d9a441');
}

function paintBridge(ctx, obj) {
  const w = obj.s * 1.9;
  ctx.strokeStyle = obj.color;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(obj.x, obj.y + obj.s * 0.25, w / 2, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(obj.x, obj.y + obj.s * 0.25, w / 2, Math.PI * 1.12, Math.PI * 1.88);
  ctx.strokeStyle = obj.color2;
  ctx.stroke();
  for (let i = 0; i < 7; i += 1) {
    const bx = obj.x - w / 2 + 8 + i * (w - 16) / 6;
    const by = obj.y - Math.sin((i / 6) * Math.PI) * obj.s * 0.34;
    rect(ctx, bx - 2, by - 16, 4, 18, obj.color);
    circle(ctx, bx, by - 19, 4, '#d9a441');
  }
}

function paintChimney(ctx, obj) {
  const w = obj.s * 0.42;
  const h = obj.s * 1.3;
  rect(ctx, obj.x - w / 2, obj.y - h, w, h, obj.color2);
  rect(ctx, obj.x - w / 2 - 4, obj.y - h - 8, w + 8, 10, obj.color);
  for (let i = 0; i < 4; i += 1) rect(ctx, obj.x - w / 2, obj.y - h + 16 + i * h * 0.22, w, 3, 'rgba(60,45,30,0.35)');
  circle(ctx, obj.x + 6, obj.y - h - 22, 10, 'rgba(250,246,238,0.85)');
  circle(ctx, obj.x + 20, obj.y - h - 36, 13, 'rgba(250,246,238,0.7)');
  circle(ctx, obj.x + 38, obj.y - h - 48, 16, 'rgba(250,246,238,0.5)');
}

function paintGear(ctx, obj) {
  const r = obj.s * 0.5;
  const cy = obj.y - r;
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2 + obj.variant * 0.2;
    rect(ctx, obj.x + Math.cos(angle) * r - 6, cy + Math.sin(angle) * r - 6, 12, 12, obj.color);
  }
  circle(ctx, obj.x, cy, r, obj.color);
  circle(ctx, obj.x, cy, r * 0.62, shadeColour(obj.color, -36));
  circle(ctx, obj.x, cy, r * 0.3, obj.color2);
  for (let i = 0; i < 5; i += 1) {
    const angle = (i / 5) * Math.PI * 2;
    circle(ctx, obj.x + Math.cos(angle) * r * 0.46, cy + Math.sin(angle) * r * 0.46, r * 0.12, obj.color);
  }
}

function paintTree(ctx, obj, world) {
  const h = obj.s * 1.25;
  rect(ctx, obj.x - 5, obj.y - h * 0.42, 10, h * 0.42, '#6d4a2e');
  strokeLine(ctx, obj.x, obj.y - h * 0.4, obj.x - obj.s * 0.3, obj.y - h * 0.62, 6, '#6d4a2e');
  strokeLine(ctx, obj.x, obj.y - h * 0.44, obj.x + obj.s * 0.32, obj.y - h * 0.66, 6, '#6d4a2e');
  const blobs = [[0, -0.78, 0.46], [-0.34, -0.62, 0.34], [0.34, -0.64, 0.36], [-0.16, -0.92, 0.32], [0.2, -0.94, 0.3]];
  blobs.forEach(([dx, dy, r], i) => {
    circle(ctx, obj.x + dx * obj.s, obj.y + dy * h, r * obj.s, i % 2 ? obj.color : shadeColour(obj.color, 18));
  });
  for (let i = 0; i < 6; i += 1) {
    const fx = obj.x + Math.sin(i * 2.4 + obj.variant) * obj.s * 0.36;
    const fy = obj.y - h * (0.58 + (i % 3) * 0.14);
    circle(ctx, fx, fy, 4.5, world.accents[(i + obj.variant) % world.accents.length]);
  }
}

function paintPine(ctx, obj) {
  const h = obj.s * 1.45;
  rect(ctx, obj.x - 4, obj.y - h * 0.16, 8, h * 0.16, '#5d4028');
  for (let tier = 0; tier < 4; tier += 1) {
    const w = obj.s * (0.95 - tier * 0.19);
    const baseY = obj.y - h * (0.14 + tier * 0.21);
    triangle(ctx, obj.x - w / 2, baseY, obj.x, baseY - h * 0.34, obj.x + w / 2, baseY, tier % 2 ? obj.color : shadeColour(obj.color, 16));
  }
  circle(ctx, obj.x, obj.y - h - 2, 4, '#d9a441');
}

function paintCactus(ctx, obj) {
  const h = obj.s * 1.15;
  roundRect(ctx, obj.x - 10, obj.y - h, 20, h, 10, obj.color);
  roundRect(ctx, obj.x - 30, obj.y - h * 0.72, 14, h * 0.34, 7, obj.color);
  rect(ctx, obj.x - 30, obj.y - h * 0.46, 22, 12, obj.color);
  roundRect(ctx, obj.x + 17, obj.y - h * 0.86, 14, h * 0.4, 7, shadeColour(obj.color, 14));
  rect(ctx, obj.x + 8, obj.y - h * 0.56, 22, 12, shadeColour(obj.color, 14));
  for (let i = 0; i < 5; i += 1) circle(ctx, obj.x, obj.y - h + 12 + i * h * 0.18, 2, 'rgba(255,255,255,0.7)');
  circle(ctx, obj.x, obj.y - h - 4, 7, obj.color2);
  circle(ctx, obj.x, obj.y - h - 4, 3.5, '#ffd98a');
}

function paintKelp(ctx, obj) {
  const h = obj.s * 1.5;
  for (let strand = -1; strand <= 1; strand += 1) {
    ctx.strokeStyle = strand === 0 ? obj.color : shadeColour(obj.color, 20);
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(obj.x + strand * 12, obj.y);
    ctx.bezierCurveTo(
      obj.x + strand * 12 - 16, obj.y - h * 0.35,
      obj.x + strand * 12 + 16, obj.y - h * 0.65,
      obj.x + strand * 10, obj.y - h,
    );
    ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      ellipse(ctx, obj.x + strand * 12 + (i % 2 ? 11 : -11), obj.y - h * (0.25 + i * 0.2), 9, 5, shadeColour(obj.color, 34));
    }
  }
}

function paintCoral(ctx, obj) {
  const h = obj.s;
  const branches = [[0, 1], [-0.35, 0.75], [0.35, 0.8], [-0.18, 0.55], [0.2, 0.6]];
  branches.forEach(([dx, reach]) => {
    strokeLine(ctx, obj.x, obj.y, obj.x + dx * obj.s, obj.y - h * reach, 11, obj.color);
    circle(ctx, obj.x + dx * obj.s, obj.y - h * reach, 8, shadeColour(obj.color, 30));
  });
  circle(ctx, obj.x - obj.s * 0.3, obj.y - 6, 9, obj.color2);
  circle(ctx, obj.x + obj.s * 0.34, obj.y - 5, 7, obj.color2);
}

function paintBoat(ctx, obj, world) {
  const w = obj.s * 1.35;
  const hullY = obj.y;
  triangle(ctx, obj.x - w / 2, hullY - obj.s * 0.34, obj.x + w / 2, hullY - obj.s * 0.34, obj.x + w * 0.32, hullY, obj.color);
  triangle(ctx, obj.x - w / 2, hullY - obj.s * 0.34, obj.x - w * 0.32, hullY, obj.x + w * 0.32, hullY, shadeColour(obj.color, -20));
  rect(ctx, obj.x - 2.5, hullY - obj.s * 1.25, 5, obj.s * 0.95, '#6d4a2e');
  triangle(ctx, obj.x + 5, hullY - obj.s * 1.22, obj.x + 5, hullY - obj.s * 0.42, obj.x + w * 0.42, hullY - obj.s * 0.42, '#fff6e0');
  triangle(ctx, obj.x - 5, hullY - obj.s * 1.1, obj.x - 5, hullY - obj.s * 0.42, obj.x - w * 0.34, hullY - obj.s * 0.42, obj.color2);
  triangle(ctx, obj.x, hullY - obj.s * 1.28, obj.x + 20, hullY - obj.s * 1.2, obj.x, hullY - obj.s * 1.12, world.accents[obj.variant % world.accents.length]);
  for (let i = 0; i < 3; i += 1) circle(ctx, obj.x - w * 0.24 + i * w * 0.24, hullY - obj.s * 0.2, 5, '#fff6e0');
}

function paintFish(ctx, obj) {
  const w = obj.s * 1.1;
  const cy = obj.y - obj.s * 0.5;
  ellipse(ctx, obj.x, cy, w / 2, obj.s * 0.3, obj.color);
  triangle(ctx, obj.x - w / 2 + 4, cy, obj.x - w / 2 - obj.s * 0.34, cy - obj.s * 0.3, obj.x - w / 2 - obj.s * 0.34, cy + obj.s * 0.3, obj.color2);
  triangle(ctx, obj.x, cy - obj.s * 0.26, obj.x + obj.s * 0.18, cy - obj.s * 0.52, obj.x + obj.s * 0.3, cy - obj.s * 0.2, obj.color2);
  for (let i = 0; i < 3; i += 1) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(obj.x - obj.s * 0.1 + i * obj.s * 0.18, cy, obj.s * 0.24, -1.1, 1.1);
    ctx.stroke();
  }
  circle(ctx, obj.x + w * 0.32, cy - 4, 5, '#22303a');
  circle(ctx, obj.x + w * 0.32 + 1.5, cy - 5.5, 1.8, '#ffffff');
  circle(ctx, obj.x + w * 0.55, cy - obj.s * 0.3, 4, 'rgba(255,255,255,0.75)');
  circle(ctx, obj.x + w * 0.66, cy - obj.s * 0.52, 6, 'rgba(255,255,255,0.55)');
}

function paintTurtle(ctx, obj) {
  const cy = obj.y - obj.s * 0.42;
  ellipse(ctx, obj.x, cy, obj.s * 0.55, obj.s * 0.36, obj.color);
  ellipse(ctx, obj.x, cy - 4, obj.s * 0.42, obj.s * 0.27, shadeColour(obj.color, 26));
  for (let i = 0; i < 3; i += 1) circle(ctx, obj.x - obj.s * 0.24 + i * obj.s * 0.24, cy - 6, obj.s * 0.11, shadeColour(obj.color, -24));
  circle(ctx, obj.x + obj.s * 0.62, cy - 2, obj.s * 0.17, obj.color2);
  circle(ctx, obj.x + obj.s * 0.66, cy - 6, 3, '#22303a');
  ellipse(ctx, obj.x - obj.s * 0.34, cy + obj.s * 0.34, obj.s * 0.2, obj.s * 0.1, obj.color2);
  ellipse(ctx, obj.x + obj.s * 0.36, cy + obj.s * 0.34, obj.s * 0.2, obj.s * 0.1, obj.color2);
}

function paintAnchor(ctx, obj) {
  const h = obj.s * 1.1;
  strokeLine(ctx, obj.x, obj.y - h, obj.x, obj.y - 6, 8, obj.color);
  strokeLine(ctx, obj.x - obj.s * 0.34, obj.y - h * 0.82, obj.x + obj.s * 0.34, obj.y - h * 0.82, 7, obj.color);
  ctx.strokeStyle = obj.color;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(obj.x, obj.y - h * 0.34, obj.s * 0.42, Math.PI * 0.08, Math.PI * 0.92);
  ctx.stroke();
  triangle(ctx, obj.x - obj.s * 0.42, obj.y - h * 0.3, obj.x - obj.s * 0.58, obj.y - h * 0.52, obj.x - obj.s * 0.24, obj.y - h * 0.5, obj.color);
  triangle(ctx, obj.x + obj.s * 0.42, obj.y - h * 0.3, obj.x + obj.s * 0.58, obj.y - h * 0.52, obj.x + obj.s * 0.24, obj.y - h * 0.5, obj.color);
  ctx.strokeStyle = obj.color2;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(obj.x, obj.y - h - 8, 9, 0, Math.PI * 2);
  ctx.stroke();
}

function paintChest(ctx, obj) {
  const w = obj.s * 1.15;
  const h = obj.s * 0.72;
  roundRect(ctx, obj.x - w / 2, obj.y - h, w, h, 8, '#7a5230');
  ctx.fillStyle = '#8f6238';
  ctx.beginPath();
  ctx.ellipse(obj.x, obj.y - h, w / 2, h * 0.42, 0, Math.PI, 0);
  ctx.fill();
  rect(ctx, obj.x - w / 2, obj.y - h - 3, w, 7, '#5d4028');
  rect(ctx, obj.x - 7, obj.y - h - h * 0.3, 14, h * 0.72, '#d9a441');
  circle(ctx, obj.x, obj.y - h * 0.62, 9, '#ffcf4a');
  circle(ctx, obj.x, obj.y - h * 0.62, 4, '#8a6a1e');
  for (let i = 0; i < 5; i += 1) circle(ctx, obj.x - w * 0.36 + i * w * 0.18, obj.y - h - h * 0.3 - (i % 2) * 5, 6, '#ffcf4a');
}

function paintRock(ctx, obj) {
  const w = obj.s * 1.15;
  const h = obj.s * 0.72;
  ctx.fillStyle = obj.color;
  ctx.beginPath();
  ctx.moveTo(obj.x - w / 2, obj.y);
  ctx.lineTo(obj.x - w * 0.3, obj.y - h * 0.78);
  ctx.lineTo(obj.x + w * 0.08, obj.y - h);
  ctx.lineTo(obj.x + w * 0.42, obj.y - h * 0.55);
  ctx.lineTo(obj.x + w / 2, obj.y);
  ctx.closePath();
  ctx.fill();
  triangle(ctx, obj.x - w * 0.3, obj.y - h * 0.78, obj.x + w * 0.08, obj.y - h, obj.x, obj.y - h * 0.3, 'rgba(255,255,255,0.22)');
  circle(ctx, obj.x + w * 0.3, obj.y - 5, 6, obj.color2);
}

function paintLamp(ctx, obj, world) {
  const h = obj.s * 1.35;
  rect(ctx, obj.x - 3, obj.y - h, 6, h, '#33424e');
  rect(ctx, obj.x - 12, obj.y - 6, 24, 6, '#33424e');
  circle(ctx, obj.x, obj.y - h - 8, obj.s * 0.3, 'rgba(255,217,138,0.35)');
  roundRect(ctx, obj.x - 10, obj.y - h - 20, 20, 24, 6, '#ffd98a');
  triangle(ctx, obj.x - 14, obj.y - h - 19, obj.x, obj.y - h - 34, obj.x + 14, obj.y - h - 19, obj.color);
  circle(ctx, obj.x, obj.y - h - 8, 5, world.accents[obj.variant % world.accents.length]);
}

function paintLantern(ctx, obj) {
  const h = obj.s * 1.2;
  rect(ctx, obj.x - 3, obj.y - h * 0.55, 6, h * 0.55, '#5d4a3a');
  ellipse(ctx, obj.x, obj.y - h * 0.82, obj.s * 0.34, obj.s * 0.44, obj.color);
  ellipse(ctx, obj.x, obj.y - h * 0.82, obj.s * 0.2, obj.s * 0.44, 'rgba(255,255,255,0.28)');
  for (let i = -1; i <= 1; i += 1) {
    ctx.strokeStyle = 'rgba(90,40,30,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(obj.x, obj.y - h * 0.82, Math.abs(i) * obj.s * 0.16 + 3, obj.s * 0.44, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, obj.x - 9, obj.y - h * 0.82 - obj.s * 0.48, 18, 6, '#5d4a3a');
  strokeLine(ctx, obj.x, obj.y - h * 0.82 + obj.s * 0.44, obj.x, obj.y - h * 0.82 + obj.s * 0.44 + 14, 3, '#d9a441');
  circle(ctx, obj.x, obj.y - h * 0.82, 5, '#fff0c0');
}

const GLYPHS = ['★', '●', '▲', '◆', '✿', '☾', '♥', '✚'];

function paintSign(ctx, obj) {
  const h = obj.s * 1.15;
  rect(ctx, obj.x - 3.5, obj.y - h * 0.62, 7, h * 0.62, '#6d4a2e');
  roundRect(ctx, obj.x - obj.s * 0.52, obj.y - h, obj.s * 1.04, obj.s * 0.62, 8, obj.color);
  roundRect(ctx, obj.x - obj.s * 0.52 + 5, obj.y - h + 5, obj.s * 1.04 - 10, obj.s * 0.62 - 10, 6, obj.color2);
  ctx.fillStyle = obj.color;
  ctx.font = `700 ${Math.round(obj.s * 0.4)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(GLYPHS[obj.glyph % GLYPHS.length], obj.x, obj.y - h + obj.s * 0.33);
}

function paintBench(ctx, obj) {
  const w = obj.s * 1.35;
  rect(ctx, obj.x - w / 2, obj.y - obj.s * 0.52, w, 7, obj.color);
  rect(ctx, obj.x - w / 2, obj.y - obj.s * 0.72, w, 6, shadeColour(obj.color, 16));
  rect(ctx, obj.x - w / 2, obj.y - obj.s * 0.36, w, 8, shadeColour(obj.color, -14));
  rect(ctx, obj.x - w / 2 + 6, obj.y - obj.s * 0.36, 7, obj.s * 0.36, '#33424e');
  rect(ctx, obj.x + w / 2 - 13, obj.y - obj.s * 0.36, 7, obj.s * 0.36, '#33424e');
  rect(ctx, obj.x - w / 2 + 6, obj.y - obj.s * 0.72, 6, obj.s * 0.4, '#33424e');
  rect(ctx, obj.x + w / 2 - 12, obj.y - obj.s * 0.72, 6, obj.s * 0.4, '#33424e');
}

function paintFence(ctx, obj) {
  const w = obj.s * 1.7;
  rect(ctx, obj.x - w / 2, obj.y - obj.s * 0.52, w, 6, obj.color);
  rect(ctx, obj.x - w / 2, obj.y - obj.s * 0.28, w, 6, shadeColour(obj.color, -16));
  for (let i = 0; i < 6; i += 1) {
    const px = obj.x - w / 2 + 4 + i * (w - 12) / 5;
    rect(ctx, px, obj.y - obj.s * 0.68, 8, obj.s * 0.68, i % 2 ? obj.color : shadeColour(obj.color, 14));
    triangle(ctx, px, obj.y - obj.s * 0.68, px + 4, obj.y - obj.s * 0.8, px + 8, obj.y - obj.s * 0.68, obj.color);
  }
}

function paintBarrel(ctx, obj) {
  const w = obj.s * 0.72;
  const h = obj.s * 0.9;
  ellipse(ctx, obj.x, obj.y - h / 2, w / 2, h / 2, obj.color);
  ellipse(ctx, obj.x, obj.y - h + 4, w / 2 - 3, 8, shadeColour(obj.color, 26));
  rect(ctx, obj.x - w / 2, obj.y - h * 0.78, w, 6, '#4a3a2a');
  rect(ctx, obj.x - w / 2, obj.y - h * 0.3, w, 6, '#4a3a2a');
  strokeLine(ctx, obj.x - w * 0.2, obj.y - h + 6, obj.x - w * 0.2, obj.y - 6, 3, 'rgba(70,45,25,0.5)');
  strokeLine(ctx, obj.x + w * 0.2, obj.y - h + 6, obj.x + w * 0.2, obj.y - 6, 3, 'rgba(70,45,25,0.5)');
}

function paintSnowman(ctx, obj) {
  circle(ctx, obj.x, obj.y - obj.s * 0.3, obj.s * 0.36, '#ffffff');
  circle(ctx, obj.x, obj.y - obj.s * 0.82, obj.s * 0.26, '#ffffff');
  circle(ctx, obj.x - obj.s * 0.09, obj.y - obj.s * 0.88, 3, '#22303a');
  circle(ctx, obj.x + obj.s * 0.09, obj.y - obj.s * 0.88, 3, '#22303a');
  triangle(ctx, obj.x, obj.y - obj.s * 0.82, obj.x + obj.s * 0.3, obj.y - obj.s * 0.78, obj.x, obj.y - obj.s * 0.74, '#e4572e');
  rect(ctx, obj.x - obj.s * 0.2, obj.y - obj.s * 0.62, obj.s * 0.4, 9, obj.color);
  rect(ctx, obj.x + obj.s * 0.08, obj.y - obj.s * 0.58, 9, obj.s * 0.3, shadeColour(obj.color, -20));
  strokeLine(ctx, obj.x - obj.s * 0.3, obj.y - obj.s * 0.5, obj.x - obj.s * 0.62, obj.y - obj.s * 0.78, 5, '#6d4a2e');
  strokeLine(ctx, obj.x + obj.s * 0.3, obj.y - obj.s * 0.5, obj.x + obj.s * 0.62, obj.y - obj.s * 0.7, 5, '#6d4a2e');
  circle(ctx, obj.x, obj.y - obj.s * 0.42, 3.5, '#22303a');
  circle(ctx, obj.x, obj.y - obj.s * 0.28, 3.5, '#22303a');
}

function paintPumpkin(ctx, obj) {
  ellipse(ctx, obj.x, obj.y - obj.s * 0.32, obj.s * 0.48, obj.s * 0.36, obj.color);
  ellipse(ctx, obj.x, obj.y - obj.s * 0.32, obj.s * 0.3, obj.s * 0.36, shadeColour(obj.color, 18));
  ellipse(ctx, obj.x, obj.y - obj.s * 0.32, obj.s * 0.14, obj.s * 0.36, shadeColour(obj.color, 34));
  rect(ctx, obj.x - 4, obj.y - obj.s * 0.82, 8, obj.s * 0.2, '#3e6d42');
  ellipse(ctx, obj.x + obj.s * 0.4, obj.y - obj.s * 0.14, obj.s * 0.26, obj.s * 0.2, shadeColour(obj.color, -18));
}

function paintMushroom(ctx, obj) {
  rect(ctx, obj.x - obj.s * 0.14, obj.y - obj.s * 0.44, obj.s * 0.28, obj.s * 0.44, '#f6ead2');
  ctx.fillStyle = obj.color;
  ctx.beginPath();
  ctx.ellipse(obj.x, obj.y - obj.s * 0.42, obj.s * 0.52, obj.s * 0.36, 0, Math.PI, 0);
  ctx.fill();
  circle(ctx, obj.x - obj.s * 0.24, obj.y - obj.s * 0.58, 5, '#fff6e0');
  circle(ctx, obj.x + obj.s * 0.14, obj.y - obj.s * 0.68, 6, '#fff6e0');
  circle(ctx, obj.x + obj.s * 0.34, obj.y - obj.s * 0.5, 4, '#fff6e0');
  ellipse(ctx, obj.x + obj.s * 0.48, obj.y - obj.s * 0.12, obj.s * 0.24, obj.s * 0.16, shadeColour(obj.color, 22));
}

function paintBird(ctx, obj) {
  const cy = obj.y - obj.s * 0.5;
  ellipse(ctx, obj.x, cy, obj.s * 0.42, obj.s * 0.3, obj.color);
  circle(ctx, obj.x + obj.s * 0.38, cy - obj.s * 0.24, obj.s * 0.22, shadeColour(obj.color, 18));
  triangle(ctx, obj.x + obj.s * 0.56, cy - obj.s * 0.24, obj.x + obj.s * 0.82, cy - obj.s * 0.16, obj.x + obj.s * 0.56, cy - obj.s * 0.1, '#d9a441');
  circle(ctx, obj.x + obj.s * 0.42, cy - obj.s * 0.28, 3, '#22303a');
  ellipse(ctx, obj.x - obj.s * 0.05, cy - obj.s * 0.05, obj.s * 0.28, obj.s * 0.16, obj.color2);
  triangle(ctx, obj.x - obj.s * 0.38, cy, obj.x - obj.s * 0.78, cy - obj.s * 0.22, obj.x - obj.s * 0.72, cy + obj.s * 0.14, shadeColour(obj.color, -26));
  strokeLine(ctx, obj.x - 4, cy + obj.s * 0.28, obj.x - 4, obj.y, 3, '#8a6a1e');
  strokeLine(ctx, obj.x + 7, cy + obj.s * 0.28, obj.x + 7, obj.y, 3, '#8a6a1e');
}

function paintCloud(ctx, obj) {
  const cy = obj.y;
  ellipse(ctx, obj.x, cy, obj.s * 0.62, obj.s * 0.3, obj.color);
  circle(ctx, obj.x - obj.s * 0.34, cy - obj.s * 0.14, obj.s * 0.3, obj.color);
  circle(ctx, obj.x + obj.s * 0.08, cy - obj.s * 0.3, obj.s * 0.38, obj.color);
  circle(ctx, obj.x + obj.s * 0.42, cy - obj.s * 0.12, obj.s * 0.28, obj.color);
  ellipse(ctx, obj.x, cy + obj.s * 0.12, obj.s * 0.55, obj.s * 0.18, shadeColour(obj.color, -14));
}

function paintFlower(ctx, obj) {
  strokeLine(ctx, obj.x, obj.y, obj.x, obj.y - obj.s * 0.7, 3.5, '#3e7d4e');
  ellipse(ctx, obj.x - 7, obj.y - obj.s * 0.34, 8, 4, '#57a05e');
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    circle(ctx, obj.x + Math.cos(angle) * obj.s * 0.2, obj.y - obj.s * 0.82 + Math.sin(angle) * obj.s * 0.2, obj.s * 0.17, obj.color);
  }
  circle(ctx, obj.x, obj.y - obj.s * 0.82, obj.s * 0.15, '#ffcf4a');
}

function paintStone(ctx, obj) {
  ellipse(ctx, obj.x, obj.y - obj.s * 0.2, obj.s * 0.5, obj.s * 0.28, obj.color);
  ellipse(ctx, obj.x - obj.s * 0.14, obj.y - obj.s * 0.34, obj.s * 0.26, obj.s * 0.15, shadeColour(obj.color, 24));
  ellipse(ctx, obj.x + obj.s * 0.42, obj.y - obj.s * 0.12, obj.s * 0.26, obj.s * 0.16, shadeColour(obj.color, -18));
}

function paintGrass(ctx, obj) {
  for (let i = -2; i <= 2; i += 1) {
    ctx.strokeStyle = i % 2 ? obj.color : shadeColour(obj.color, 24);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(obj.x + i * 6, obj.y);
    ctx.quadraticCurveTo(obj.x + i * 8, obj.y - obj.s * 0.5, obj.x + i * 11, obj.y - obj.s * (0.75 + Math.abs(i) * -0.08));
    ctx.stroke();
  }
}

function paintBuoy(ctx, obj) {
  circle(ctx, obj.x, obj.y - obj.s * 0.4, obj.s * 0.4, obj.color);
  rect(ctx, obj.x - obj.s * 0.4, obj.y - obj.s * 0.48, obj.s * 0.8, obj.s * 0.17, '#fff6e0');
  circle(ctx, obj.x, obj.y - obj.s * 0.86, 5, '#d9a441');
  ellipse(ctx, obj.x, obj.y - 2, obj.s * 0.55, 5, 'rgba(255,255,255,0.4)');
}

function paintShell(ctx, obj) {
  ctx.fillStyle = obj.color;
  ctx.beginPath();
  ctx.ellipse(obj.x, obj.y - obj.s * 0.2, obj.s * 0.46, obj.s * 0.38, 0, Math.PI, 0);
  ctx.fill();
  for (let i = -2; i <= 2; i += 1) {
    strokeLine(ctx, obj.x, obj.y - obj.s * 0.18, obj.x + i * obj.s * 0.2, obj.y - obj.s * 0.56 + Math.abs(i) * 3, 2.5, shadeColour(obj.color, -30));
  }
  ellipse(ctx, obj.x, obj.y - obj.s * 0.16, obj.s * 0.46, 5, shadeColour(obj.color, -18));
}

function paintPot(ctx, obj) {
  triangle(ctx, obj.x - obj.s * 0.4, obj.y - obj.s * 0.72, obj.x + obj.s * 0.4, obj.y - obj.s * 0.72, obj.x + obj.s * 0.28, obj.y, obj.color);
  triangle(ctx, obj.x - obj.s * 0.4, obj.y - obj.s * 0.72, obj.x - obj.s * 0.28, obj.y, obj.x + obj.s * 0.28, obj.y, shadeColour(obj.color, -16));
  rect(ctx, obj.x - obj.s * 0.46, obj.y - obj.s * 0.86, obj.s * 0.92, obj.s * 0.16, shadeColour(obj.color, 20));
  circle(ctx, obj.x - 8, obj.y - obj.s * 1.02, 8, obj.color2);
  circle(ctx, obj.x + 8, obj.y - obj.s * 1.06, 9, obj.color2);
  circle(ctx, obj.x, obj.y - obj.s * 1.16, 8, shadeColour(obj.color2, 20));
}

function paintAcorn(ctx, obj) {
  ellipse(ctx, obj.x, obj.y - obj.s * 0.34, obj.s * 0.3, obj.s * 0.4, obj.color);
  ctx.fillStyle = '#6d4a2e';
  ctx.beginPath();
  ctx.ellipse(obj.x, obj.y - obj.s * 0.62, obj.s * 0.36, obj.s * 0.22, 0, Math.PI, 0);
  ctx.fill();
  strokeLine(ctx, obj.x, obj.y - obj.s * 0.8, obj.x + 6, obj.y - obj.s * 1.02, 3.5, '#6d4a2e');
  ellipse(ctx, obj.x + obj.s * 0.44, obj.y - obj.s * 0.16, obj.s * 0.22, obj.s * 0.3, shadeColour(obj.color, 22));
}

const PAINTERS = {
  house: paintHouse,
  cottage: paintCottage,
  barn: paintBarn,
  tower: paintTower,
  pagoda: paintPagoda,
  lighthouse: paintLighthouse,
  stall: paintStall,
  arch: paintArch,
  bridge: paintBridge,
  chimney: paintChimney,
  gear: paintGear,
  tree: paintTree,
  pine: paintPine,
  cactus: paintCactus,
  kelp: paintKelp,
  coral: paintCoral,
  boat: paintBoat,
  fish: paintFish,
  turtle: paintTurtle,
  anchor: paintAnchor,
  chest: paintChest,
  rock: paintRock,
  lamp: paintLamp,
  lantern: paintLantern,
  sign: paintSign,
  bench: paintBench,
  fence: paintFence,
  barrel: paintBarrel,
  snowman: paintSnowman,
  pumpkin: paintPumpkin,
  mushroom: paintMushroom,
  bird: paintBird,
  cloud: paintCloud,
  flower: paintFlower,
  stone: paintStone,
  grass: paintGrass,
  buoy: paintBuoy,
  shell: paintShell,
  pot: paintPot,
  acorn: paintAcorn,
};

export const PROP_KINDS = Object.keys(PAINTERS);

export function paintProp(ctx, obj, world) {
  if (obj.hidden) return;
  const painter = PAINTERS[obj.kind];
  if (!painter) return;
  ctx.save();
  ctx.translate(obj.x, obj.y);
  if (obj.angle) ctx.rotate(obj.angle);
  if (obj.flip) ctx.scale(-1, 1);
  ctx.translate(-obj.x, -obj.y);
  const shown = obj.shade
    ? { ...obj, color: shadeColour(obj.color, obj.shade), color2: shadeColour(obj.color2, obj.shade) }
    : obj;
  painter(ctx, shown, world);
  if (obj.mark === 'stripe') {
    rect(ctx, obj.x - obj.s * 0.4, obj.y - obj.s * 0.62, obj.s * 0.8, Math.max(5, obj.s * 0.13), '#ffcf4a');
    rect(ctx, obj.x - obj.s * 0.4, obj.y - obj.s * 0.62, obj.s * 0.8, 2.5, 'rgba(34,48,58,0.5)');
  }
  if (obj.mark === 'dots') {
    circle(ctx, obj.x - obj.s * 0.22, obj.y - obj.s * 0.55, 6, '#ffffff');
    circle(ctx, obj.x + obj.s * 0.18, obj.y - obj.s * 0.38, 6, '#ffffff');
    circle(ctx, obj.x, obj.y - obj.s * 0.72, 5, '#ffcf4a');
  }
  if (obj.mark === 'ring') {
    ctx.strokeStyle = '#ffcf4a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(obj.x, obj.y - obj.s * 0.5, obj.s * 0.34, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function propRadius(obj) {
  return Math.max(20, obj.s * 0.72);
}

export function propCentre(obj) {
  return { x: obj.x, y: obj.y - obj.s * 0.48 };
}
