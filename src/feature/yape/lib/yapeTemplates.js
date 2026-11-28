// src/feature/yape/lib/yapeTemplates.js
// Renderizado Canvas HD para carteles y tarjetas de cobro Yape / Plin

export const WALLETS = {
  yape: {
    name: 'Yape',
    primary: '#742284',
    secondary: '#00d2b8',
    soft: 'rgba(116, 34, 132, 0.12)',
    gradA: '#742284',
    gradB: '#51145e'
  },
  plin: {
    name: 'Plin',
    primary: '#00a9b7',
    secondary: '#1d4ed8',
    soft: 'rgba(0, 169, 183, 0.12)',
    gradA: '#00b7b8',
    gradB: '#0284c7'
  },
  dual: {
    name: 'Yape · Plin',
    primary: '#742284',
    secondary: '#00b7b8',
    soft: 'rgba(116, 34, 132, 0.12)',
    gradA: '#742284',
    gradB: '#00a9b7'
  },
  negocio: {
    name: 'Pago QR',
    primary: '#059669',
    secondary: '#10b981',
    soft: 'rgba(5, 150, 105, 0.12)',
    gradA: '#059669',
    gradB: '#047857'
  }
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawQrImageOrSample(ctx, QRCode, qrImg, sampleCanvas, x, y, size, zoom, accent) {
  ctx.save();
  roundRect(ctx, x, y, size, size, 18);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = accent;
  ctx.stroke();
  ctx.clip();

  const pad = size * 0.06;
  const inner = size - pad * 2;
  if (qrImg) {
    const z = Math.max(1, Number(zoom || 100) / 100);
    const minSide = Math.min(qrImg.naturalWidth || qrImg.width, qrImg.naturalHeight || qrImg.height);
    const crop = minSide / z;
    const sx = ((qrImg.naturalWidth || qrImg.width) - crop) / 2;
    const sy = ((qrImg.naturalHeight || qrImg.height) - crop) / 2;
    ctx.drawImage(qrImg, sx, sy, crop, crop, x + pad, y + pad, inner, inner);
  } else if (sampleCanvas) {
    ctx.drawImage(sampleCanvas, x + pad, y + pad, inner, inner);
  }
  ctx.restore();
}

function drawWalletPills(ctx, walletKey, cx, y, isDarkBg) {
  const drawChip = (label, bg, fg, x, w) => {
    ctx.save();
    roundRect(ctx, x, y, w, 34, 17);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.font = '700 17px Poppins, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + 18);
    ctx.restore();
  };

  if (walletKey === 'dual') {
    drawChip('Yape', isDarkBg ? '#ffffff' : '#742284', isDarkBg ? '#742284' : '#ffffff', cx - 104, 96);
    drawChip('Plin', '#00b7b8', '#ffffff', cx + 8, 96);
  } else {
    const w = WALLETS[walletKey] || WALLETS.yape;
    drawChip(w.name, isDarkBg ? '#ffffff' : w.primary, isDarkBg ? w.primary : '#ffffff', cx - 64, 128);
  }
}

function drawPosterOrCard(ctx, state, qrImg, sampleCanvas, W, H, model) {
  const w = WALLETS[state.wallet] || WALLETS.yape;
  const isBrand = state.bgMode === 'brand';
  const isDark = state.bgMode === 'dark';

  // Fondo principal
  if (isBrand) {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, w.gradA);
    grad.addColorStop(1, w.gradB);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  } else if (isDark) {
    ctx.fillStyle = '#0b1512';
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
  }

  // Borde decorativo
  ctx.strokeStyle = isBrand ? 'rgba(255,255,255,0.22)' : w.primary;
  ctx.lineWidth = model === 'card' ? 8 : 6;
  roundRect(ctx, 16, 16, W - 32, H - 32, 28);
  ctx.stroke();

  if (model === 'delivery') {
    // Diseño horizontal compacto para delivery / mesa
    const qrSize = H - 120;
    const qrX = 48;
    const qrY = 60;
    drawQrImageOrSample(ctx, null, qrImg, sampleCanvas, qrX, qrY, qrSize, state.zoom, w.secondary);

    const rx = qrX + qrSize + 40;
    const rw = W - rx - 44;
    const rcx = rx + rw / 2;

    drawWalletPills(ctx, state.wallet, rcx, 54, isBrand || isDark);

    const txMain = isBrand || isDark ? '#ffffff' : '#0f172a';
    const txSub = isBrand ? 'rgba(255,255,255,0.88)' : isDark ? '#94a3b8' : '#475569';

    ctx.textAlign = 'center';
    if (state.badge) {
      ctx.fillStyle = isBrand ? w.secondary : w.primary;
      ctx.font = '700 18px Poppins, system-ui, sans-serif';
      ctx.fillText(state.badge.toUpperCase().slice(0, 26), rcx, 122);
    }

    ctx.fillStyle = txMain;
    ctx.font = '700 32px Poppins, system-ui, sans-serif';
    ctx.fillText((state.owner || 'Mi Negocio').slice(0, 24), rcx, 174);

    if (state.showPhone && state.phone) {
      roundRect(ctx, rx + 12, 202, rw - 24, 52, 14);
      ctx.fillStyle = isBrand ? 'rgba(255,255,255,0.16)' : w.soft;
      ctx.fill();
      ctx.fillStyle = isBrand ? '#ffffff' : isDark ? w.secondary : w.primary;
      ctx.font = '700 26px Poppins, system-ui, sans-serif';
      ctx.fillText(state.phone.slice(0, 18), rcx, 237);
    }

    if (state.amount) {
      ctx.fillStyle = isBrand ? '#fde047' : w.primary;
      ctx.font = '700 26px Poppins, system-ui, sans-serif';
      ctx.fillText(`S/ ${state.amount}`, rcx, 294);
    }

    ctx.fillStyle = txSub;
    ctx.font = '500 18px Poppins, system-ui, sans-serif';
    ctx.fillText((state.msg || '').slice(0, 34), rcx, H - 54);
    return;
  }

  // Cartel vertical (poster o card)
  const cx = W / 2;
  const headerH = model === 'poster' ? 168 : 122;

  if (!isBrand) {
    const hGrad = ctx.createLinearGradient(0, 0, W, headerH);
    hGrad.addColorStop(0, w.gradA);
    hGrad.addColorStop(1, w.gradB);
    ctx.save();
    roundRect(ctx, 16, 16, W - 32, headerH, [24, 24, 0, 0]);
    ctx.fillStyle = hGrad;
    ctx.fill();
    ctx.restore();
  }

  drawWalletPills(ctx, state.wallet, cx, model === 'poster' ? 38 : 34, true);

  if (state.badge) {
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '700 22px Poppins, system-ui, sans-serif';
    ctx.fillText(state.badge.toUpperCase().slice(0, 28), cx, model === 'poster' ? 114 : 96);
  }

  if (model === 'poster') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.textAlign = 'center';
    ctx.font = '500 18px Poppins, system-ui, sans-serif';
    ctx.fillText((state.owner || '').slice(0, 30), cx, 152);
  }

  const qrSize = model === 'poster' ? 390 : 410;
  const qrY = model === 'poster' ? 204 : 162;
  drawQrImageOrSample(ctx, null, qrImg, sampleCanvas, cx - qrSize / 2, qrY, qrSize, state.zoom, w.secondary);

  const txMain = isBrand || isDark ? '#ffffff' : '#0f172a';
  const txSub = isBrand ? 'rgba(255,255,255,0.88)' : isDark ? '#94a3b8' : '#475569';

  let cursorY = qrY + qrSize + 44;
  ctx.textAlign = 'center';

  if (model === 'card') {
    ctx.fillStyle = txMain;
    ctx.font = '700 30px Poppins, system-ui, sans-serif';
    ctx.fillText((state.owner || 'Mi Negocio').slice(0, 26), cx, cursorY);
    cursorY += 42;
  }

  if (state.amount) {
    roundRect(ctx, cx - 110, cursorY - 26, 220, 40, 20);
    ctx.fillStyle = isBrand ? 'rgba(255,255,255,0.2)' : w.soft;
    ctx.fill();
    ctx.fillStyle = isBrand ? '#fde047' : isDark ? w.secondary : w.primary;
    ctx.font = '700 22px Poppins, system-ui, sans-serif';
    ctx.fillText(`Monto: S/ ${state.amount}`, cx, cursorY + 1);
    cursorY += 44;
  }

  if (state.showPhone && state.phone) {
    roundRect(ctx, cx - 160, cursorY - 24, 320, 48, 16);
    ctx.fillStyle = isBrand ? 'rgba(255,255,255,0.16)' : w.soft;
    ctx.fill();
    ctx.fillStyle = isBrand ? '#ffffff' : isDark ? w.secondary : w.primary;
    ctx.font = '700 26px Poppins, system-ui, sans-serif';
    ctx.fillText(state.phone.slice(0, 20), cx, cursorY + 9);
    cursorY += 54;
  }

  if (model === 'poster' && state.showSteps && Array.isArray(state.steps)) {
    const stepW = (W - 96) / 3;
    state.steps.slice(0, 3).forEach((st, i) => {
      const sx = 48 + i * stepW;
      roundRect(ctx, sx + 4, cursorY - 12, stepW - 8, 42, 12);
      ctx.fillStyle = isBrand ? 'rgba(255,255,255,0.14)' : isDark ? 'rgba(255,255,255,0.06)' : '#f8fafc';
      ctx.fill();
      ctx.fillStyle = txMain;
      ctx.font = '600 14px Poppins, system-ui, sans-serif';
      ctx.fillText(st, sx + stepW / 2, cursorY + 14);
    });
    cursorY += 54;
  }

  if (state.msg) {
    ctx.fillStyle = txSub;
    ctx.font = '500 18px Poppins, system-ui, sans-serif';
    ctx.fillText(state.msg.slice(0, 38), cx, Math.min(H - 36, cursorY + 8));
  }
}

export async function renderYapeCanvas(canvas, QRCode, state, qrImg) {
  const w = WALLETS[state.wallet] || WALLETS.yape;
  const scale = Number(state.scale || 1);

  // QR de muestra si aún no sube imagen real
  let sampleCanvas = null;
  if (!qrImg) {
    sampleCanvas = document.createElement('canvas');
    const demoText = `YAPE/PLIN:${(state.phone || '999888777').replace(/\s+/g, '')}|${state.owner || 'Mi Negocio'}`;
    await QRCode.toCanvas(sampleCanvas, demoText, {
      width: 480,
      margin: 1,
      color: { dark: w.primary, light: '#ffffff' }
    });
  }

  const baseW = state.modelo === 'a4' ? 960 : state.modelo === 'delivery' ? 880 : 680;
  const baseH = state.modelo === 'a4' ? 1280 : state.modelo === 'delivery' ? 420 : state.modelo === 'poster' ? 880 : 780;

  canvas.width = baseW * scale;
  canvas.height = baseH * scale;

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(scale, scale);

  if (state.modelo === 'a4') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, baseW, baseH);
    const pad = 28;
    const cw = (baseW - pad * 3) / 2;
    const ch = (baseH - pad * 3) / 2;
    const positions = [
      [pad, pad],
      [pad * 2 + cw, pad],
      [pad, pad * 2 + ch],
      [pad * 2 + cw, pad * 2 + ch]
    ];
    for (const [px, py] of positions) {
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(cw / 680, ch / 780);
      drawPosterOrCard(ctx, state, qrImg, sampleCanvas, 680, 780, 'card');
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  drawPosterOrCard(ctx, state, qrImg, sampleCanvas, baseW, baseH, state.modelo);
  ctx.restore();
}
