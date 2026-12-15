// Twin Tides scene painters. Each level paints the same picture twice; when
// `alt` is true the right-hand twin applies that level's differences, whose
// hit circles are listed beside the painter.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function grad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, color, r = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

function stroke(ctx, points, color, width, cap = "round") {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.stroke();
}

function cloud(ctx, x, y, scale, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 22], [24, -7, 27], [52, 0, 21], [26, 7, 24]]) {
    ctx.beginPath();
    ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  rect(ctx, x - 18 * scale, y - 2 * scale, 92 * scale, 18 * scale, color, 9 * scale);
}

function gull(ctx, x, y, scale, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x - 9 * scale, y, 9 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * scale, y, 9 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
}

function pine(ctx, x, y, h, trunk, greens, snow = null) {
  rect(ctx, x - 4, y - h * 0.16, 8, h * 0.18, trunk, 2);
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const w = h * (0.52 - i * 0.1);
    const top = y - h + i * h * 0.19;
    const base = top + h * 0.34;
    poly(ctx, [[x - w / 2, base], [x + w / 2, base], [x, top]], greens[i % greens.length]);
    if (snow) {
      poly(ctx, [[x - w * 0.22, top + h * 0.15], [x + w * 0.22, top + h * 0.15], [x, top]], snow);
    }
  }
}

function windowPane(ctx, x, y, w, h, lit, frame = "#5b4232") {
  rect(ctx, x - 2, y - 2, w + 4, h + 4, frame, 2);
  rect(ctx, x, y, w, h, lit ? "#ffd76e" : "#33506b", 1);
  stroke(ctx, [[x + w / 2, y], [x + w / 2, y + h]], frame, 2);
  stroke(ctx, [[x, y + h / 2], [x + w, y + h / 2]], frame, 2);
  if (lit) {
    ctx.fillStyle = "rgba(255, 205, 92, 0.22)";
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, w * 0.95, 0, Math.PI * 2);
    ctx.fill();
  }
}

function house(ctx, x, y, w, h, wall, roof, litWindows) {
  rect(ctx, x, y, w, h, wall, 3);
  poly(ctx, [[x - 7, y + 2], [x + w + 7, y + 2], [x + w / 2, y - h * 0.48]], roof);
  rect(ctx, x + w * 0.4, y + h * 0.52, w * 0.2, h * 0.48, "#6b4630", 3);
  circle(ctx, x + w * 0.55, y + h * 0.76, 2.2, "#ffd76e");
  windowPane(ctx, x + w * 0.12, y + h * 0.22, w * 0.2, h * 0.3, litWindows[0]);
  windowPane(ctx, x + w * 0.68, y + h * 0.22, w * 0.2, h * 0.3, litWindows[1]);
}

function lampPost(ctx, x, y, h, lit) {
  stroke(ctx, [[x, y], [x, y - h]], "#2c3e50", 5);
  stroke(ctx, [[x, y - h], [x + 16, y - h - 4]], "#2c3e50", 4);
  if (lit) {
    const g = ctx.createRadialGradient(x + 20, y - h - 2, 2, x + 20, y - h - 2, 30);
    g.addColorStop(0, "rgba(255, 214, 110, 0.85)");
    g.addColorStop(1, "rgba(255, 214, 110, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x + 20, y - h - 2, 30, 0, Math.PI * 2);
    ctx.fill();
  }
  circle(ctx, x + 20, y - h - 2, 7, lit ? "#ffe29a" : "#8fa3b5");
  poly(ctx, [[x + 10, y - h - 8], [x + 30, y - h - 8], [x + 20, y - h - 17]], "#2c3e50");
}

/* ---------------- Level 1: Harbor at Dawn ---------------- */

function paintHarbor(ctx, alt) {
  ctx.fillStyle = grad(ctx, 0, 420, [[0, "#8ec9e8"], [0.42, "#f7d9a8"], [0.62, "#f6b98a"], [1, "#f6b98a"]]);
  ctx.fillRect(0, 0, 560, 262);

  // Sun (difference 0: smaller and rose in the twin)
  const sunX = 452, sunY = 70;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 86);
  glow.addColorStop(0, alt ? "rgba(255,143,163,0.75)" : "rgba(255,205,92,0.85)");
  glow.addColorStop(1, "rgba(255,205,92,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(sunX, sunY, 86, 0, Math.PI * 2); ctx.fill();
  circle(ctx, sunX, sunY, alt ? 21 : 31, alt ? "#ff8fa3" : "#ffcf5c");
  circle(ctx, sunX, sunY, alt ? 15 : 24, alt ? "#ffb3c1" : "#ffe29a");

  cloud(ctx, 96, 52, 0.85, "rgba(255,248,235,0.92)");
  cloud(ctx, 262, 38, 0.62, "rgba(255,240,220,0.85)");
  cloud(ctx, 392, 118, 0.55, "rgba(255,244,226,0.8)");
  cloud(ctx, 40, 128, 0.5, "rgba(255,244,226,0.75)");

  // Gulls (difference 4: the middle gull is gone in the twin)
  gull(ctx, 318, 74, 1, "#40566e");
  if (!alt) gull(ctx, 368, 92, 1.25, "#33475e");
  gull(ctx, 408, 66, 0.85, "#40566e");
  gull(ctx, 196, 96, 0.8, "#5a718c");

  // Distant hills
  poly(ctx, [[0, 238], [90, 196], [180, 226], [280, 188], [390, 224], [480, 198], [560, 230], [560, 262], [0, 262]], "#7d9bb3");
  poly(ctx, [[0, 252], [120, 222], [260, 246], [400, 220], [560, 248], [560, 262], [0, 262]], "#5f829c");

  // Lighthouse (difference 1: stripe colour)
  const stripe = alt ? "#0e7c86" : "#ef6f5c";
  poly(ctx, [[58, 262], [102, 262], [94, 132], [66, 132]], "#fdf6e9");
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(58, 262); ctx.lineTo(102, 262); ctx.lineTo(94, 132); ctx.lineTo(66, 132);
  ctx.closePath(); ctx.clip();
  rect(ctx, 52, 150, 56, 24, stripe);
  rect(ctx, 52, 198, 56, 24, stripe);
  rect(ctx, 52, 246, 56, 18, stripe);
  ctx.restore();
  rect(ctx, 60, 122, 40, 12, "#33475e", 3);
  rect(ctx, 68, 100, 24, 24, "#ffe29a", 3);
  stroke(ctx, [[80, 100], [80, 124]], "#33475e", 3);
  poly(ctx, [[62, 100], [98, 100], [80, 80]], "#33475e");
  windowPane(ctx, 74, 228, 12, 16, true, "#33475e");
  poly(ctx, [[38, 262], [122, 262], [104, 246], [56, 246]], "#6e6259");

  // Waterfront houses (difference 2: one window dark in the twin)
  house(ctx, 126, 206, 62, 56, "#f4e3c2", "#b5563c", [true, true]);
  house(ctx, 196, 196, 66, 66, "#dcebe4", "#0e7c86", [!alt, true]);
  house(ctx, 270, 210, 58, 52, "#f7dcc4", "#8c5a8e", [true, false]);
  house(ctx, 336, 200, 64, 62, "#fbeecb", "#c96f3b", [false, true]);
  house(ctx, 408, 208, 58, 54, "#e3eef7", "#4a6fa5", [true, true]);
  house(ctx, 474, 198, 64, 64, "#f6e7d8", "#a34a4a", [true, false]);
  rect(ctx, 118, 258, 442, 8, "#7a6a58");

  // Sea
  ctx.fillStyle = grad(ctx, 262, 420, [[0, "#3d8fa8"], [0.5, "#2a7391"], [1, "#1d5a78"]]);
  ctx.fillRect(0, 262, 560, 158);
  const rnd = seeded(41);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 560, y = 270 + rnd() * 142, w = 12 + rnd() * 34;
    ctx.strokeStyle = `rgba(255,255,255,${0.1 + rnd() * 0.22})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 3, x + w, y);
    ctx.stroke();
  }
  // Sun reflection
  for (let i = 0; i < 16; i++) {
    const y = 272 + i * 9;
    const w = 14 + rnd() * 44;
    stroke(ctx, [[452 - w / 2 + (rnd() - 0.5) * 16, y], [452 + w / 2, y]], "rgba(255,205,92,0.5)", 3);
  }

  // Main sailboat (difference 3: flag colour; 5: sail stripe)
  stroke(ctx, [[305, 318], [305, 216]], "#5b4232", 5);
  poly(ctx, [[309, 224], [309, 310], [362, 310]], "#fdf6e9");
  poly(ctx, [[301, 232], [301, 310], [256, 310]], "#f7e8cf");
  if (!alt) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(309, 224); ctx.lineTo(309, 310); ctx.lineTo(362, 310);
    ctx.closePath(); ctx.clip();
    rect(ctx, 306, 272, 60, 13, "#ef6f5c");
    ctx.restore();
  }
  poly(ctx, [[305, 216], [305, 232], [330, 224]], alt ? "#0e7c86" : "#ef6f5c");
  poly(ctx, [[248, 318], [372, 318], [352, 344], [268, 344]], "#8c4a32");
  rect(ctx, 248, 312, 124, 9, "#6e3826", 3);
  circle(ctx, 292, 330, 6, "#ffd76e");
  circle(ctx, 318, 330, 6, "#ffd76e");
  ellipse(ctx, 310, 350, 62, 6, "rgba(255,255,255,0.28)");

  // Small boat left
  stroke(ctx, [[168, 330], [168, 272]], "#5b4232", 4);
  poly(ctx, [[172, 278], [172, 326], [206, 326]], "#dcebe4");
  poly(ctx, [[164, 284], [164, 326], [136, 326]], "#fdf6e9");
  poly(ctx, [[128, 330], [214, 330], [200, 350], [142, 350]], "#0e7c86");
  ellipse(ctx, 170, 355, 46, 5, "rgba(255,255,255,0.25)");

  // Buoy (difference 6: colour)
  poly(ctx, [[424, 366], [452, 366], [444, 338], [432, 338]], alt ? "#f2b33d" : "#ef6f5c");
  rect(ctx, 428, 350, 20, 7, "#fdf6e9");
  circle(ctx, 438, 334, 5, alt ? "#f2b33d" : "#ef6f5c");
  ellipse(ctx, 438, 370, 26, 5, "rgba(255,255,255,0.3)");

  // Pier with crates (difference 7: an extra crate in the twin)
  poly(ctx, [[452, 420], [560, 420], [560, 384], [486, 372]], "#8a6f52");
  for (let i = 0; i < 6; i++) {
    stroke(ctx, [[470 + i * 4, 420], [500 + i * 12, 378]], "rgba(70,50,32,0.45)", 2.5);
  }
  rect(ctx, 478, 338, 38, 34, "#b5854d", 3);
  stroke(ctx, [[478, 338], [516, 372]], "#8a6238", 3);
  stroke(ctx, [[516, 338], [478, 372]], "#8a6238", 3);
  rect(ctx, 514, 348, 34, 30, "#c99a5b", 3);
  stroke(ctx, [[514, 348], [548, 378]], "#9c743f", 3);
  stroke(ctx, [[548, 348], [514, 378]], "#9c743f", 3);
  if (alt) {
    rect(ctx, 490, 308, 34, 30, "#a8743f", 3);
    stroke(ctx, [[490, 308], [524, 338]], "#7d5627", 3);
    stroke(ctx, [[524, 308], [490, 338]], "#7d5627", 3);
  }
  ellipse(ctx, 462, 392, 15, 20, "#7d5627");
  rect(ctx, 448, 380, 28, 6, "#5f421f", 2);
  lampPost(ctx, 128, 420, 74, true);
}

/* ---------------- Level 2: Alpine Village ---------------- */

function paintAlpine(ctx, alt) {
  ctx.fillStyle = grad(ctx, 0, 420, [[0, "#a8d4f0"], [0.55, "#dceefb"], [1, "#eef6fd"]]);
  ctx.fillRect(0, 0, 560, 420);
  circle(ctx, 492, 56, 24, "#fff3c4");
  circle(ctx, 492, 56, 17, "#ffe89a");
  cloud(ctx, 60, 44, 0.7, "rgba(255,255,255,0.95)");
  cloud(ctx, 300, 34, 0.55, "rgba(255,255,255,0.9)");

  // Mountains
  const peaks = [[-20, 250, 110, 78], [90, 250, 230, 58], [210, 250, 340, 92], [330, 250, 452, 64], [440, 250, 580, 104]];
  for (const [x0, y0, x1, y1] of peaks) {
    poly(ctx, [[x0, y0], [x1, y0], [(x0 + x1) / 2, y1]], "#8fb3cc");
    const cx = (x0 + x1) / 2;
    poly(ctx, [[cx - 30, y1 + 42], [cx + 30, y1 + 42], [cx, y1]], "#ffffff");
    poly(ctx, [[cx - 30, y1 + 42], [cx - 8, y1 + 30], [cx + 4, y1 + 44], [cx + 18, y1 + 30], [cx + 30, y1 + 42]], "#ffffff");
  }
  rect(ctx, 0, 246, 560, 174, "#f4f9fd");
  ellipse(ctx, 120, 268, 190, 30, "#e8f2fa");
  ellipse(ctx, 470, 262, 170, 26, "#eaf4fb");

  // Church with clock tower (difference 0: clock hands)
  rect(ctx, 118, 196, 86, 78, "#f7ead2", 3);
  poly(ctx, [[110, 198], [212, 198], [161, 158]], "#8c4a32");
  rect(ctx, 138, 108, 46, 96, "#fdf3dd", 3);
  poly(ctx, [[132, 110], [190, 110], [161, 66]], "#5a7d9c");
  stroke(ctx, [[161, 66], [161, 50]], "#5a7d9c", 4);
  stroke(ctx, [[152, 56], [170, 56]], "#5a7d9c", 4);
  circle(ctx, 161, 140, 17, "#ffffff");
  ctx.strokeStyle = "#5b4232"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(161, 140, 17, 0, Math.PI * 2); ctx.stroke();
  if (alt) {
    stroke(ctx, [[161, 140], [161, 128]], "#33475e", 3.5);
    stroke(ctx, [[161, 140], [172, 146]], "#33475e", 3.5);
  } else {
    stroke(ctx, [[161, 140], [152, 132]], "#33475e", 3.5);
    stroke(ctx, [[161, 140], [161, 152]], "#33475e", 3.5);
  }
  windowPane(ctx, 150, 222, 22, 34, true, "#5b4232");
  windowPane(ctx, 128, 216, 14, 20, true);
  windowPane(ctx, 182, 216, 14, 20, false);

  // Chalets (difference 2: roof colour; 5: window; 1: chimney smoke)
  house(ctx, 226, 216, 76, 58, "#e8cfa8", "#7d4a2d", [true, !alt]);
  rect(ctx, 282, 196, 12, 22, "#9c8a7a");
  if (!alt) {
    for (let i = 0; i < 4; i++) {
      circle(ctx, 288 + i * 7, 186 - i * 13, 7 + i * 2.4, `rgba(255,255,255,${0.85 - i * 0.16})`);
    }
  }
  house(ctx, 366, 208, 84, 66, "#f3dfc0", alt ? "#0e7c86" : "#a34a4a", [true, true]);
  house(ctx, 466, 224, 70, 52, "#e5d3e8", "#5a4a7d", [false, true]);
  house(ctx, 24, 228, 66, 50, "#dcebe4", "#4a6fa5", [true, false]);

  // Pines (difference 3: star on the tall pine)
  pine(ctx, 84, 306, 128, "#6b4630", ["#2e6b4f", "#35795a", "#2e6b4f", "#3d8a66"], "#ffffff");
  if (!alt) {
    ctx.fillStyle = "#f2b33d";
    ctx.save();
    ctx.translate(84, 168);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 5 : 12;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  for (const [x, y, r] of [[66, 238, "#ef6f5c"], [100, 252, "#f2b33d"], [74, 272, "#7fc8e8"], [96, 288, "#ef6f5c"]]) {
    circle(ctx, x, y, 4.5, r);
  }
  pine(ctx, 330, 292, 92, "#6b4630", ["#2e6b4f", "#35795a"], "#ffffff");
  pine(ctx, 356, 300, 70, "#6b4630", ["#35795a", "#2e6b4f"], "#ffffff");
  pine(ctx, 536, 300, 104, "#6b4630", ["#2e6b4f", "#3d8a66"], "#ffffff");
  pine(ctx, 214, 292, 64, "#6b4630", ["#35795a", "#2e6b4f"], "#ffffff");

  // String lights between chalets
  ctx.strokeStyle = "rgba(51,71,94,0.6)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(302, 224);
  ctx.quadraticCurveTo(334, 244, 366, 222);
  ctx.stroke();
  const bulbColors = ["#ef6f5c", "#f2b33d", "#7fc8e8", "#8fd694", "#f2b33d", "#ef6f5c"];
  bulbColors.forEach((c, i) => {
    const t = (i + 0.5) / bulbColors.length;
    const x = 302 + (366 - 302) * t;
    const y = 224 + (222 - 224) * t + Math.sin(t * Math.PI) * 13;
    circle(ctx, x, y + 5, 4, c);
  });

  // Fence with a bird (difference 8)
  for (let x = 470; x <= 548; x += 16) rect(ctx, x, 306, 6, 34, "#8a6f52", 2);
  rect(ctx, 466, 314, 92, 5, "#a07c58", 2);
  rect(ctx, 466, 328, 92, 5, "#a07c58", 2);
  if (!alt) {
    ellipse(ctx, 512, 302, 10, 7, "#4a6fa5", -0.3);
    circle(ctx, 521, 296, 5.5, "#5d84b8");
    poly(ctx, [[526, 296], [534, 298], [526, 301]], "#f2b33d");
    poly(ctx, [[503, 304], [492, 312], [505, 310]], "#3a5a85");
    circle(ctx, 522, 295, 1.6, "#17233b");
  }

  // Frozen pond and skater (difference 7)
  ellipse(ctx, 268, 372, 168, 40, "#bfe0f2");
  ellipse(ctx, 268, 368, 150, 33, "#d6ecfa");
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 2;
  for (const [x, y, w] of [[170, 366, 60], [300, 384, 80], [210, 390, 50]]) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y - 4); ctx.stroke();
  }
  if (!alt) {
    const sx = 330, sy = 356;
    circle(ctx, sx, sy - 26, 7, "#f2c49b");
    poly(ctx, [[sx - 8, sy - 20], [sx + 8, sy - 20], [sx + 13, sy + 2], [sx - 13, sy + 2]], "#c2432f");
    stroke(ctx, [[sx - 4, sy + 2], [sx - 12, sy + 18]], "#33475e", 5);
    stroke(ctx, [[sx + 5, sy + 2], [sx + 16, sy + 14]], "#33475e", 5);
    stroke(ctx, [[sx - 18, sy + 20], [sx - 4, sy + 20]], "#8fa3b5", 2.5);
    stroke(ctx, [[sx + 10, sy + 17], [sx + 24, sy + 17]], "#8fa3b5", 2.5);
    stroke(ctx, [[sx - 6, sy - 14], [sx - 20, sy - 22]], "#c2432f", 5);
    stroke(ctx, [[sx + 6, sy - 14], [sx + 19, sy - 6]], "#c2432f", 5);
    rect(ctx, sx - 8, sy - 34, 16, 7, "#f2b33d", 3);
  }

  // Sled (difference 6: colour)
  const sled = alt ? "#0e7c86" : "#c2432f";
  rect(ctx, 118, 344, 64, 9, sled, 4);
  rect(ctx, 126, 330, 8, 16, sled, 2);
  rect(ctx, 162, 330, 8, 16, sled, 2);
  stroke(ctx, [[112, 362], [190, 362]], "#8a6f52", 4);
  stroke(ctx, [[190, 362], [198, 352]], "#8a6f52", 4);
  circle(ctx, 146, 326, 11, "#f2c49b");
  rect(ctx, 134, 312, 24, 9, "#4a6fa5", 4);
  poly(ctx, [[134, 334], [160, 334], [164, 346], [130, 346]], "#4a6fa5");

  // Snowman (difference 4: scarf colour)
  circle(ctx, 474, 344, 30, "#ffffff");
  circle(ctx, 474, 300, 21, "#ffffff");
  circle(ctx, 474, 268, 15, "#ffffff");
  ctx.strokeStyle = "rgba(143,179,204,0.7)"; ctx.lineWidth = 2;
  for (const [y, r] of [[344, 30], [300, 21], [268, 15]]) {
    ctx.beginPath(); ctx.arc(474, y, r, 0, Math.PI * 2); ctx.stroke();
  }
  circle(ctx, 468, 264, 2.4, "#17233b");
  circle(ctx, 480, 264, 2.4, "#17233b");
  poly(ctx, [[474, 268], [494, 272], [474, 274]], "#f28c3c");
  rect(ctx, 458, 282, 32, 9, alt ? "#8c5a8e" : "#c2432f", 4);
  rect(ctx, 482, 288, 9, 24, alt ? "#8c5a8e" : "#c2432f", 3);
  circle(ctx, 474, 306, 3, "#17233b");
  circle(ctx, 474, 320, 3, "#17233b");
  stroke(ctx, [[456, 298], [430, 278]], "#6b4630", 4);
  stroke(ctx, [[492, 298], [516, 282]], "#6b4630", 4);
  rect(ctx, 458, 246, 32, 7, "#33475e", 3);
  rect(ctx, 464, 228, 20, 20, "#33475e", 3);

  // Falling snow
  const rnd = seeded(7);
  for (let i = 0; i < 70; i++) {
    circle(ctx, rnd() * 560, rnd() * 420, 1.4 + rnd() * 2.2, "rgba(255,255,255,0.85)");
  }
  lampPost(ctx, 40, 404, 66, true);
}

/* ---------------- Level 3: Oasis Market ---------------- */

function palm(ctx, x, y, h, lean, withFruit) {
  ctx.strokeStyle = "#8a6238";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * 0.4, y - h * 0.6, x + lean, y - h);
  ctx.stroke();
  ctx.strokeStyle = "rgba(95,66,31,0.55)";
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    const px = x + lean * t * t;
    const py = y - h * t;
    ctx.beginPath(); ctx.moveTo(px - 6, py); ctx.lineTo(px + 6, py - 3); ctx.stroke();
  }
  const tx = x + lean, ty = y - h;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.35;
    const ex = tx + Math.cos(a) * 62;
    const ey = ty + Math.sin(a) * 26 + 22;
    ctx.strokeStyle = i % 2 ? "#2e7d52" : "#35915f";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * 36, ty + Math.sin(a) * 20 - 16, ex, ey);
    ctx.stroke();
  }
  if (withFruit) {
    circle(ctx, tx - 9, ty + 10, 7, "#c97b2d");
    circle(ctx, tx + 8, ty + 12, 7, "#b56a24");
    circle(ctx, tx, ty + 18, 7, "#d98c3a");
  }
}

function jar(ctx, x, y, s, body, band) {
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(x - 9 * s, y - 34 * s);
  ctx.quadraticCurveTo(x - 20 * s, y - 16 * s, x - 15 * s, y);
  ctx.lineTo(x + 15 * s, y);
  ctx.quadraticCurveTo(x + 20 * s, y - 16 * s, x + 9 * s, y - 34 * s);
  ctx.closePath(); ctx.fill();
  rect(ctx, x - 11 * s, y - 40 * s, 22 * s, 8 * s, band, 2);
  ctx.strokeStyle = band;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(x - 17 * s, y - 14 * s);
  ctx.quadraticCurveTo(x, y - 8 * s, x + 17 * s, y - 14 * s);
  ctx.stroke();
}

function paintOasis(ctx, alt) {
  ctx.fillStyle = grad(ctx, 0, 420, [[0, "#f9d976"], [0.45, "#f7bd72"], [1, "#f2a65e"]]);
  ctx.fillRect(0, 0, 560, 420);

  // Sun (difference 0: rays missing in the twin)
  if (!alt) {
    ctx.strokeStyle = "rgba(255,236,170,0.9)";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(84 + Math.cos(a) * 42, 70 + Math.sin(a) * 42);
      ctx.lineTo(84 + Math.cos(a) * 58, 70 + Math.sin(a) * 58);
      ctx.stroke();
    }
  }
  circle(ctx, 84, 70, 34, "#ffdf8a");
  circle(ctx, 84, 70, 26, "#ffedb5");
  cloud(ctx, 330, 52, 0.6, "rgba(255,244,214,0.85)");
  cloud(ctx, 470, 96, 0.5, "rgba(255,244,214,0.75)");

  // Birds (difference 8: one missing)
  gull(ctx, 300, 96, 0.9, "#7d4a2d");
  if (!alt) gull(ctx, 356, 84, 1.1, "#6e3f24");
  gull(ctx, 404, 104, 0.8, "#7d4a2d");

  // Dunes
  poly(ctx, [[0, 252], [140, 206], [300, 244], [440, 202], [560, 240], [560, 420], [0, 420]], "#eebd7e");
  poly(ctx, [[0, 300], [170, 258], [360, 296], [560, 262], [560, 420], [0, 420]], "#e5a95e");
  ctx.strokeStyle = "rgba(180,110,50,0.4)";
  ctx.lineWidth = 2.5;
  for (const [x, y, w] of [[40, 330, 90], [220, 356, 110], [420, 330, 80], [90, 388, 120], [360, 392, 130]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 9, x + w, y);
    ctx.stroke();
  }

  // Oasis pool
  ellipse(ctx, 96, 386, 92, 26, "#3d9db8");
  ellipse(ctx, 96, 382, 76, 20, "#5cb8cf");
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 2;
  for (const [x, y, w] of [[52, 380, 44], [96, 392, 52]]) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }

  // Palms (difference 1: coconuts missing in the twin)
  palm(ctx, 128, 372, 238, 34, !alt);
  palm(ctx, 508, 356, 208, -30, true);
  palm(ctx, 40, 330, 150, 22, true);

  // Big tent (difference 2: stripe colour)
  poly(ctx, [[196, 300], [262, 168], [328, 300]], "#fdf0d8");
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(196, 300); ctx.lineTo(262, 168); ctx.lineTo(328, 300);
  ctx.closePath(); ctx.clip();
  for (let i = 0; i < 5; i++) {
    rect(ctx, 196 + i * 27, 160, 13, 150, i % 2 ? (alt ? "#0e7c86" : "#c2432f") : "rgba(0,0,0,0)");
  }
  ctx.restore();
  poly(ctx, [[240, 300], [262, 238], [284, 300]], "#5f3a24");
  stroke(ctx, [[262, 168], [262, 146]], "#5f3a24", 4);
  poly(ctx, [[262, 146], [262, 160], [284, 153]], "#f2b33d");

  // Market stall (difference 3: awning colour)
  rect(ctx, 368, 244, 96, 58, "#a8743f", 3);
  rect(ctx, 368, 244, 96, 12, "#8a5a30", 3);
  for (const px of [376, 452]) rect(ctx, px, 206, 7, 44, "#6e4a28");
  const awning = alt ? "#5a4a7d" : "#c2432f";
  for (let i = 0; i < 6; i++) {
    poly(ctx, [[362 + i * 18, 210], [380 + i * 18, 210], [374 + i * 18, 188], [368 + i * 18, 188]],
      i % 2 ? "#fdf0d8" : awning);
  }
  // Goods on the stall
  const goods = ["#ef6f5c", "#f2b33d", "#8fd694", "#ef6f5c", "#f28c3c", "#8fd694"];
  goods.forEach((c, i) => circle(ctx, 384 + i * 14, 238, 7, c));
  jar(ctx, 388, 300, 0.8, "#0e7c86", "#f2b33d");
  jar(ctx, 446, 302, 0.65, "#c96f3b", "#5f3a24");

  // Second stall, left
  rect(ctx, 36, 268, 74, 44, "#96683a", 3);
  for (let i = 0; i < 5; i++) {
    poly(ctx, [[30 + i * 17, 240], [47 + i * 17, 240], [42 + i * 17, 220], [36 + i * 17, 220]],
      i % 2 ? "#fdf0d8" : "#0e7c86");
  }
  for (let i = 0; i < 5; i++) circle(ctx, 48 + i * 14, 262, 6, ["#f2b33d", "#ef6f5c", "#8fd694"][i % 3]);

  // Camel (difference 4: saddle blanket colour)
  const camel = "#c98d54", camelDark = "#a8743f";
  ellipse(ctx, 330, 292, 52, 26, camel);
  circle(ctx, 312, 268, 19, camel);
  circle(ctx, 348, 266, 17, camel);
  ctx.strokeStyle = camel;
  ctx.lineWidth = 15;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(374, 282);
  ctx.quadraticCurveTo(398, 258, 396, 232);
  ctx.stroke();
  ellipse(ctx, 402, 228, 15, 10, camel, 0.4);
  circle(ctx, 408, 224, 2.4, "#3a2a18");
  poly(ctx, [[392, 216], [398, 204], [404, 216]], camelDark);
  for (const lx of [296, 318, 348, 366]) {
    stroke(ctx, [[lx, 310], [lx - 3, 352]], camelDark, 9);
    stroke(ctx, [[lx - 8, 354], [lx + 4, 354]], camelDark, 5);
  }
  stroke(ctx, [[280, 284], [266, 316]], camelDark, 6);
  circle(ctx, 265, 320, 6, "#6e4a28");
  rect(ctx, 306, 252, 48, 26, alt ? "#0e7c86" : "#c2432f", 5);
  rect(ctx, 306, 252, 48, 7, "#f2b33d", 3);
  for (let i = 0; i < 4; i++) circle(ctx, 316 + i * 10, 266, 3, "#fdf0d8");

  // Jars foreground (difference 5: jar colour)
  jar(ctx, 112, 344, 1.05, alt ? "#5a4a7d" : "#b5563c", "#f2b33d");
  jar(ctx, 152, 350, 0.8, "#0e7c86", "#fdf0d8");
  jar(ctx, 196, 346, 0.9, "#c98d54", "#8a5a30");

  // Rug (difference 6: centre diamond missing in the twin)
  poly(ctx, [[404, 368], [500, 368], [516, 398], [388, 398]], "#8c3b4a");
  poly(ctx, [[414, 374], [490, 374], [500, 392], [404, 392]], "#a34a5a");
  if (!alt) {
    poly(ctx, [[452, 376], [468, 384], [452, 392], [436, 384]], "#f2b33d");
    circle(ctx, 452, 384, 3.5, "#0e7c86");
  }
  for (const fx of [424, 480]) {
    poly(ctx, [[fx, 379], [fx + 7, 384], [fx, 389], [fx - 7, 384]], "#fdf0d8");
  }

  // Hanging lanterns (difference 7: one unlit in the twin)
  ctx.strokeStyle = "rgba(95,58,36,0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(330, 128);
  ctx.quadraticCurveTo(430, 168, 540, 122);
  ctx.stroke();
  const lanterns = [[368, 142, true], [430, 152, true], [492, 140, true], [532, 126, true]];
  lanterns.forEach(([x, y], i) => {
    const lit = !(alt && i === 2);
    stroke(ctx, [[x, y - 12], [x, y]], "#5f3a24", 2);
    if (lit) {
      const g = ctx.createRadialGradient(x, y + 10, 2, x, y + 10, 30);
      g.addColorStop(0, "rgba(255,214,110,0.8)");
      g.addColorStop(1, "rgba(255,214,110,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y + 10, 30, 0, Math.PI * 2); ctx.fill();
    }
    poly(ctx, [[x - 9, y], [x + 9, y], [x + 6, y + 20], [x - 6, y + 20]], lit ? "#ffd76e" : "#9c8a7a");
    rect(ctx, x - 10, y - 4, 20, 5, "#5f3a24", 2);
    rect(ctx, x - 7, y + 20, 14, 4, "#5f3a24", 2);
  });
}

/* ---------------- Level 4: Conservatory Night ---------------- */

function bigLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(len - 6, 0); ctx.stroke();
  ctx.restore();
}

function paintConservatory(ctx, alt) {
  ctx.fillStyle = grad(ctx, 0, 420, [[0, "#12283e"], [0.6, "#173a4a"], [1, "#1d4a44"]]);
  ctx.fillRect(0, 0, 560, 420);

  // Stars (difference 0: the bright star by the moon)
  const rnd = seeded(99);
  for (let i = 0; i < 110; i++) {
    const x = rnd() * 560, y = rnd() * 240;
    circle(ctx, x, y, 0.8 + rnd() * 1.6, `rgba(255,246,214,${0.35 + rnd() * 0.6})`);
  }
  if (!alt) {
    ctx.fillStyle = "#ffe89a";
    ctx.save();
    ctx.translate(414, 62);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 4 : 13;
      const a = (i / 8) * Math.PI * 2;
      ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Moon
  circle(ctx, 476, 66, 27, "#fdf3d0");
  circle(ctx, 462, 56, 23, "#142c42");
  circle(ctx, 486, 78, 4, "rgba(210,190,140,0.6)");
  circle(ctx, 494, 60, 3, "rgba(210,190,140,0.6)");

  // Glass dome
  ctx.strokeStyle = "rgba(170,220,230,0.4)";
  ctx.lineWidth = 3;
  for (const r of [120, 190, 262]) {
    ctx.beginPath();
    ctx.arc(280, 430, r + 130, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(280 + Math.cos(a) * 250, 430 + Math.sin(a) * 250);
    ctx.lineTo(280 + Math.cos(a) * 392, 430 + Math.sin(a) * 392);
    ctx.stroke();
  }
  rect(ctx, 0, 344, 560, 76, "#14332e");
  ellipse(ctx, 280, 392, 300, 42, "#1a4238");

  // Hanging lanterns (difference 1: one unlit)
  const hangs = [[120, 96], [210, 66], [350, 66], [452, 110]];
  hangs.forEach(([x, y], i) => {
    const lit = !(alt && i === 0);
    stroke(ctx, [[x, 0], [x, y]], "rgba(170,220,230,0.5)", 2);
    if (lit) {
      const g = ctx.createRadialGradient(x, y + 14, 2, x, y + 14, 44);
      g.addColorStop(0, "rgba(255,214,110,0.75)");
      g.addColorStop(1, "rgba(255,214,110,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y + 14, 44, 0, Math.PI * 2); ctx.fill();
    }
    poly(ctx, [[x - 12, y], [x + 12, y], [x + 8, y + 28], [x - 8, y + 28]], lit ? "#ffd76e" : "#5d6b7a");
    rect(ctx, x - 13, y - 5, 26, 6, "#2c3e50", 2);
    rect(ctx, x - 9, y + 28, 18, 5, "#2c3e50", 2);
  });

  // Plants (difference 6: a big leaf missing in the twin)
  const leafColors = ["#2e7d52", "#35915f", "#276b47"];
  for (let i = 0; i < 7; i++) {
    bigLeaf(ctx, 52, 348, 92 - i * 6, -1.25 + i * 0.32, leafColors[i % 3]);
  }
  if (!alt) bigLeaf(ctx, 70, 300, 104, -0.62, "#3da36b");
  for (let i = 0; i < 6; i++) {
    bigLeaf(ctx, 514, 352, 86 - i * 5, Math.PI + 1.15 - i * 0.3, leafColors[(i + 1) % 3]);
  }
  for (const [x, y] of [[150, 356], [410, 360]]) {
    for (let i = 0; i < 5; i++) {
      bigLeaf(ctx, x, y, 52, -1.4 + i * 0.42, leafColors[i % 3]);
    }
    poly(ctx, [[x - 18, y], [x + 18, y], [x + 13, y + 26], [x - 13, y + 26]], "#a34a3a");
    rect(ctx, x - 20, y - 6, 40, 9, "#8c3b2e", 3);
  }

  // Fountain (difference 2: orb colour)
  ellipse(ctx, 280, 356, 96, 24, "#2a5a66");
  ellipse(ctx, 280, 350, 88, 20, "#3d8fa8");
  ctx.strokeStyle = "rgba(190,235,245,0.85)";
  ctx.lineWidth = 2.5;
  for (const dx of [-52, -30, 30, 52]) {
    ctx.beginPath();
    ctx.moveTo(280, 252);
    ctx.quadraticCurveTo(280 + dx * 0.7, 292, 280 + dx, 344);
    ctx.stroke();
  }
  rect(ctx, 270, 262, 20, 84, "#7d9bb3", 4);
  ellipse(ctx, 280, 266, 44, 12, "#8fb3cc");
  ellipse(ctx, 280, 262, 38, 10, "#5cb8cf");
  rect(ctx, 275, 228, 10, 36, "#7d9bb3", 3);
  circle(ctx, 280, 218, 15, alt ? "#ef6f5c" : "#7fc8e8");
  circle(ctx, 274, 212, 5, "rgba(255,255,255,0.75)");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 280 + Math.cos(a) * 26, 238 + Math.sin(a) * 12, 2.2, "rgba(190,235,245,0.9)");
  }

  // Bench with cushion and cat (differences 8 and 3)
  rect(ctx, 96, 330, 128, 10, "#6e4a28", 3);
  rect(ctx, 96, 306, 128, 8, "#7d5633", 3);
  for (const bx of [104, 206]) rect(ctx, bx, 340, 9, 34, "#5f3a24", 2);
  for (const bx of [104, 206]) rect(ctx, bx, 306, 8, 30, "#5f3a24", 2);
  rect(ctx, 178, 316, 40, 15, alt ? "#8c5a8e" : "#c96f3b", 6);
  if (!alt) {
    ellipse(ctx, 138, 322, 26, 11, "#3a3f4a");
    circle(ctx, 162, 314, 10, "#3a3f4a");
    poly(ctx, [[155, 308], [157, 298], [163, 306]], "#3a3f4a");
    poly(ctx, [[164, 306], [169, 297], [172, 307]], "#3a3f4a");
    ctx.strokeStyle = "#3a3f4a";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(114, 324);
    ctx.quadraticCurveTo(100, 312, 106, 298);
    ctx.stroke();
    circle(ctx, 165, 313, 1.8, "#ffd76e");
    circle(ctx, 158, 313, 1.8, "#ffd76e");
  }

  // Telescope (difference 5: lens glint)
  ctx.save();
  ctx.translate(478, 252);
  ctx.rotate(-0.62);
  rect(ctx, -46, -11, 92, 22, "#b5854d", 9);
  rect(ctx, 30, -13, 20, 26, "#8a6238", 5);
  rect(ctx, -56, -7, 14, 14, "#5f421f", 4);
  ctx.restore();
  stroke(ctx, [[478, 262], [452, 330]], "#5f421f", 6);
  stroke(ctx, [[478, 262], [504, 330]], "#5f421f", 6);
  stroke(ctx, [[478, 262], [478, 332]], "#5f421f", 6);
  if (!alt) {
    ctx.fillStyle = "#ffe89a";
    ctx.save();
    ctx.translate(512, 224);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 3 : 11;
      const a = (i / 8) * Math.PI * 2;
      ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // Flower bed (difference 4: flower colour)
  const flower = alt ? "#b388e8" : "#f28bb4";
  const bed = seeded(5);
  for (let i = 0; i < 26; i++) {
    const x = 404 + bed() * 104;
    const y = 352 + bed() * 40;
    stroke(ctx, [[x, y + 12], [x, y]], "#2e7d52", 2.5);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4.4, i % 3 ? flower : "#ffd76e");
    }
    circle(ctx, x, y, 3, "#fff3c4");
  }
  for (let i = 0; i < 14; i++) {
    const x = 24 + bed() * 80;
    const y = 366 + bed() * 34;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 4.4, y + Math.sin(a) * 4.4, 3.8, i % 2 ? "#7fc8e8" : "#f28bb4");
    }
    circle(ctx, x, y, 2.6, "#fff3c4");
  }

  // Watering can (difference 9: missing in the twin)
  if (!alt) {
    const x = 386, y = 372;
    rect(ctx, x - 20, y - 24, 40, 30, "#0e7c86", 5);
    poly(ctx, [[x - 20, y - 16], [x - 44, y - 30], [x - 40, y - 20], [x - 20, y - 6]], "#0a5a63");
    circle(ctx, x - 44, y - 27, 6, "#0a5a63");
    ctx.strokeStyle = "#0a5a63";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x + 24, y - 12, 13, -1.2, 1.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y - 24, 15, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  // Fireflies (difference 7: a cluster missing in the twin)
  const flies = seeded(31);
  for (let i = 0; i < 22; i++) {
    const x = 60 + flies() * 440;
    const y = 150 + flies() * 190;
    circle(ctx, x, y, 2.4, "rgba(255,232,154,0.9)");
    circle(ctx, x, y, 5.5, "rgba(255,232,154,0.22)");
  }
  if (!alt) {
    for (const [x, y] of [[344, 142], [362, 158], [330, 164], [372, 138]]) {
      circle(ctx, x, y, 3.2, "#ffe89a");
      circle(ctx, x, y, 8, "rgba(255,232,154,0.3)");
    }
  }
}

const LEVELS = [
  {
    name: "Harbor at Dawn",
    sub: "Sails, gulls and one very smug lighthouse. Eight things disagree.",
    paint: paintHarbor,
    diffs: [
      { x: 452, y: 70, r: 40, label: "the sun" },
      { x: 80, y: 168, r: 36, label: "the lighthouse stripes" },
      { x: 206, y: 206, r: 30, label: "a lit window" },
      { x: 316, y: 224, r: 28, label: "the boat flag" },
      { x: 368, y: 92, r: 30, label: "a missing gull" },
      { x: 332, y: 278, r: 36, label: "the sail stripe" },
      { x: 438, y: 352, r: 32, label: "the buoy" },
      { x: 507, y: 330, r: 38, label: "the crates" },
    ],
  },
  {
    name: "Alpine Village",
    sub: "Snow, church bells and a runaway skater. Nine things disagree.",
    paint: paintAlpine,
    diffs: [
      { x: 161, y: 140, r: 30, label: "the clock hands" },
      { x: 298, y: 164, r: 40, label: "the chimney smoke" },
      { x: 408, y: 196, r: 40, label: "a chalet roof" },
      { x: 84, y: 172, r: 30, label: "the pine star" },
      { x: 474, y: 290, r: 36, label: "the snowman's scarf" },
      { x: 286, y: 238, r: 30, label: "a chalet window" },
      { x: 150, y: 344, r: 38, label: "the sled" },
      { x: 330, y: 344, r: 40, label: "the skater" },
      { x: 512, y: 300, r: 30, label: "the fence bird" },
    ],
  },
  {
    name: "Oasis Market",
    sub: "Dates, rugs and a camel with opinions. Nine things disagree.",
    paint: paintOasis,
    diffs: [
      { x: 84, y: 70, r: 52, label: "the sun's rays" },
      { x: 162, y: 148, r: 34, label: "the coconuts" },
      { x: 262, y: 230, r: 44, label: "the tent stripes" },
      { x: 416, y: 200, r: 42, label: "the stall awning" },
      { x: 330, y: 264, r: 38, label: "the camel blanket" },
      { x: 112, y: 322, r: 36, label: "a clay jar" },
      { x: 452, y: 384, r: 36, label: "the rug diamond" },
      { x: 492, y: 150, r: 32, label: "a hanging lantern" },
      { x: 356, y: 84, r: 30, label: "a missing bird" },
    ],
  },
  {
    name: "Conservatory Night",
    sub: "Moonlight, fireflies and a cat who was never there. Ten things disagree.",
    paint: paintConservatory,
    diffs: [
      { x: 414, y: 62, r: 30, label: "the bright star" },
      { x: 120, y: 110, r: 34, label: "a hanging lantern" },
      { x: 280, y: 218, r: 32, label: "the fountain orb" },
      { x: 140, y: 316, r: 40, label: "the bench cat" },
      { x: 456, y: 372, r: 44, label: "the flower bed" },
      { x: 508, y: 228, r: 32, label: "the telescope glint" },
      { x: 112, y: 272, r: 42, label: "a giant leaf" },
      { x: 352, y: 150, r: 38, label: "the fireflies" },
      { x: 198, y: 322, r: 32, label: "the bench cushion" },
      { x: 378, y: 360, r: 40, label: "the watering can" },
    ],
  },
];
