// src/feature/qr/lib/qrTemplates.js
// Generación de payload y renderizado avanzado Normal / Pro / VIP en Canvas HD

export const QR_COLORS = {
  negro: '#0f172a',
  verde: '#059669',
  azul: '#0284c7',
  dorado: '#b45309'
};

export function buildQrPayload(state) {
  const tipo = state.tipo || 'web';
  if (tipo === 'web' || tipo === 'maps') {
    return (state.url || '').trim() || 'https://negocio.seowii.com';
  }
  if (tipo === 'wa') {
    const tel = String(state.tel || '').replace(/\D/g, '') || '51999888777';
    const msg = (state.msg || '').trim();
    return msg ? `https://wa.me/${tel}?text=${encodeURIComponent(msg)}` : `https://wa.me/${tel}`;
  }
  if (tipo === 'wifi') {
    const escWifi = (s = '') => String(s).replace(/([\\;,:"])/g, '\\$1');
    const ssid = escWifi(state.ssid || 'WiFi_Negocio');
    const pass = escWifi(state.pass || '');
    const sec = state.sec || 'WPA';
    return sec === 'nopass'
      ? `WIFI:T:nopass;S:${ssid};;`
      : `WIFI:T:${sec};S:${ssid};P:${pass};;`;
  }
  return (state.texto || '').trim() || 'negocio.seowii.com';
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function isFinderModule(r, c, count) {
  return (r < 7 && c < 7) || (r < 7 && c >= count - 7) || (r >= count - 7 && c < 7);
}

function drawFinderEye(ctx, ox, oy, modSize, eyeStyle, fg, bg) {
  const s7 = modSize * 7;
  const s5 = modSize * 5;
  const s3 = modSize * 3;
  const rOut = eyeStyle === 'circle' ? s7 / 2 : eyeStyle === 'rounded' ? modSize * 1.8 : 0;
  const rMid = eyeStyle === 'circle' ? s5 / 2 : eyeStyle === 'rounded' ? modSize * 1.2 : 0;
  const rIn = eyeStyle === 'circle' ? s3 / 2 : eyeStyle === 'rounded' ? modSize * 0.9 : 0;

  ctx.fillStyle = fg;
  drawRoundedRect(ctx, ox, oy, s7, s7, rOut);
  ctx.fill();

  ctx.fillStyle = bg;
  drawRoundedRect(ctx, ox + modSize, oy + modSize, s5, s5, rMid);
  ctx.fill();

  ctx.fillStyle = fg;
  drawRoundedRect(ctx, ox + modSize * 2, oy + modSize * 2, s3, s3, rIn);
  ctx.fill();
}

function buildStyledQrCanvas(QRCode, payload, opts) {
  const { color1, color2, useGradient, dots, eyes, bgColor, logoImg, logoSize } = opts;
  const qr = QRCode.create(payload, { errorCorrectionLevel: logoImg ? 'H' : 'M' });
  const count = qr.modules.size;
  const data = qr.modules.data;
  const size = 640;
  const margin = 2;
  const modSize = size / (count + margin * 2);
  const offset = margin * modSize;

  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');

  if (bgColor !== 'transparent') {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, size, size);
  }

  let fgFill = color1;
  if (useGradient) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, color1);
    grad.addColorStop(1, color2 || '#34d399');
    fgFill = grad;
  }

  ctx.fillStyle = fgFill;
  const logoRadius = logoImg ? (size * (logoSize / 100)) / 2 + modSize * 0.8 : 0;
  const center = size / 2;

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!data[r * count + c] || isFinderModule(r, c, count)) continue;
      const x = offset + c * modSize;
      const y = offset + r * modSize;

      // Dejar hueco limpio bajo el logo si está activo
      if (logoImg) {
        const dx = x + modSize / 2 - center;
        const dy = y + modSize / 2 - center;
        if (Math.hypot(dx, dy) < logoRadius) continue;
      }

      if (dots === 'dots') {
        ctx.beginPath();
        ctx.arc(x + modSize / 2, y + modSize / 2, modSize * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else if (dots === 'rounded') {
        drawRoundedRect(ctx, x + modSize * 0.06, y + modSize * 0.06, modSize * 0.88, modSize * 0.88, modSize * 0.28);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, modSize + 0.3, modSize + 0.3);
      }
    }
  }

  const eyeBg = bgColor === 'transparent' ? '#ffffff' : bgColor;
  drawFinderEye(ctx, offset, offset, modSize, eyes, fgFill, eyeBg);
  drawFinderEye(ctx, offset + (count - 7) * modSize, offset, modSize, eyes, fgFill, eyeBg);
  drawFinderEye(ctx, offset, offset + (count - 7) * modSize, modSize, eyes, fgFill, eyeBg);

  if (logoImg) {
    const lSize = size * (logoSize / 100);
    const lx = (size - lSize) / 2;
    const ly = (size - lSize) / 2;
    const pad = lSize * 0.12;
    ctx.save();
    ctx.fillStyle = eyeBg;
    drawRoundedRect(ctx, lx - pad, ly - pad, lSize + pad * 2, lSize + pad * 2, lSize * 0.22);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(lx, ly, lSize, lSize, lSize * 0.16);
    ctx.clip();
    ctx.drawImage(logoImg, lx, ly, lSize, lSize);
    ctx.restore();
  }

  return off;
}

function drawSingleCard(ctx, qrCanvas, x, y, w, h, cfg) {
  const { modelo, color1, title, sub, footer, badge, bgMode } = cfg;
  const isDark = bgMode === 'dark';
  const isTrans = bgMode === 'transparent';
  const cardBg = isDark ? '#0b1f16' : '#ffffff';
  const txColor = isTrans ? color1 : isDark ? '#f0fdf4' : '#0f172a';
  const subTx = isTrans ? color1 : isDark ? '#86efac' : '#64748b';

  ctx.save();
  if (!isTrans) {
    ctx.fillStyle = cardBg;
    drawRoundedRect(ctx, x, y, w, h, w * 0.045);
    ctx.fill();
  }

  if (modelo === 'minimal') {
    const pad = w * 0.08;
    const size = Math.min(w, h) - pad * 2;
    ctx.drawImage(qrCanvas, x + (w - size) / 2, y + (h - size) / 2, size, size);
    ctx.restore();
    return;
  }

  ctx.strokeStyle = isDark ? `${color1}66` : `${color1}33`;
  ctx.lineWidth = Math.max(2, w * 0.005);
  drawRoundedRect(ctx, x, y, w, h, w * 0.045);
  ctx.stroke();

  if (modelo === 'card') {
    ctx.fillStyle = color1;
    drawRoundedRect(ctx, x, y, w, h * 0.035, [w * 0.045, w * 0.045, 0, 0]);
    ctx.fill();

    let titleY = y + h * 0.14;
    if (badge) {
      ctx.fillStyle = `${color1}22`;
      const bw = w * 0.44;
      const bh = h * 0.05;
      drawRoundedRect(ctx, x + (w - bw) / 2, y + h * 0.06, bw, bh, bh / 2);
      ctx.fill();
      ctx.fillStyle = color1;
      ctx.textAlign = 'center';
      ctx.font = `700 ${Math.round(w * 0.032)}px Poppins, system-ui, sans-serif`;
      ctx.fillText(badge.slice(0, 22), x + w / 2, y + h * 0.095, bw * 0.9);
      titleY = y + h * 0.175;
    }

    ctx.fillStyle = txColor;
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.round(w * 0.066)}px Poppins, system-ui, sans-serif`;
    ctx.fillText(title.slice(0, 28), x + w / 2, titleY, w * 0.86);

    const qrSize = w * 0.6;
    ctx.drawImage(qrCanvas, x + (w - qrSize) / 2, y + h * 0.22, qrSize, qrSize);

    const pillW = w * 0.72;
    const pillH = h * 0.095;
    const pillX = x + (w - pillW) / 2;
    const pillY = y + h * 0.825;
    ctx.fillStyle = `${color1}20`;
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.fillStyle = color1;
    ctx.font = `600 ${Math.round(w * 0.043)}px Poppins, system-ui, sans-serif`;
    ctx.fillText(sub.slice(0, 32), x + w / 2, pillY + pillH * 0.64, pillW * 0.9);
  } else {
    const headH = h * 0.22;
    ctx.fillStyle = color1;
    drawRoundedRect(ctx, x, y, w, headH, [w * 0.045, w * 0.045, 0, 0]);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.round(w * 0.068)}px Poppins, system-ui, sans-serif`;
    ctx.fillText(title.slice(0, 26), x + w / 2, y + headH * 0.52, w * 0.86);

    ctx.font = `500 ${Math.round(w * 0.039)}px Poppins, system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText(sub.slice(0, 34), x + w / 2, y + headH * 0.78, w * 0.86);

    const qrSize = w * 0.6;
    const qrX = x + (w - qrSize) / 2;
    const qrY = y + headH + (h - headH - qrSize) * 0.42;
    ctx.strokeStyle = `${color1}44`;
    ctx.lineWidth = Math.max(2, w * 0.006);
    drawRoundedRect(ctx, qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 14);
    ctx.stroke();
    ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

    ctx.fillStyle = subTx;
    ctx.font = `600 ${Math.round(w * 0.035)}px Poppins, system-ui, sans-serif`;
    ctx.fillText((footer || 'negocio.seowii.com').slice(0, 36), x + w / 2, y + h * 0.945);
  }
  ctx.restore();
}

export async function renderQrCanvas(targetCanvas, QRCode, state, logoImg = null) {
  const payload = buildQrPayload(state);
  const color1 = state.color === 'custom' ? state.customColor || '#059669' : QR_COLORS[state.color] || QR_COLORS.verde;
  const bgColor = state.bgMode === 'dark' ? '#0b1f16' : state.bgMode === 'transparent' ? 'transparent' : '#ffffff';
  const scale = Math.max(1, Math.min(3, Number(state.scale || 1)));

  const qrOff = buildStyledQrCanvas(QRCode, payload, {
    color1,
    color2: state.color2 || '#34d399',
    useGradient: Boolean(state.useGradient),
    dots: state.dots || 'square',
    eyes: state.eyes || 'square',
    bgColor,
    logoImg,
    logoSize: Number(state.logoSize || 22)
  });

  const cfg = {
    modelo: state.modelo || 'card',
    color1,
    title: (state.title || state.defaultTitle || 'Mi Negocio').trim(),
    sub: (state.sub || state.defaultSub || 'Escanea con tu cámara').trim(),
    footer: (state.footer || state.defaultFooter || 'negocio.seowii.com').trim(),
    badge: (state.badge || '').trim(),
    bgMode: state.bgMode || 'light'
  };

  const ctx = targetCanvas.getContext('2d');
  if (cfg.modelo === 'a4') {
    const W = 1240;
    const H = 1754;
    targetCanvas.width = W;
    targetCanvas.height = H;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(W / 2, 30);
    ctx.lineTo(W / 2, H - 30);
    ctx.moveTo(30, H / 2);
    ctx.lineTo(W - 30, H / 2);
    ctx.stroke();
    ctx.restore();

    const cw = 540;
    const ch = 780;
    [
      [40, 48],
      [W / 2 + 40, 48],
      [40, H / 2 + 48],
      [W / 2 + 40, H / 2 + 48]
    ].forEach(([px, py]) => drawSingleCard(ctx, qrOff, px, py, cw, ch, { ...cfg, modelo: 'poster' }));
    return payload;
  }

  const baseW = cfg.modelo === 'minimal' ? 700 : 760;
  const baseH = cfg.modelo === 'minimal' ? 700 : 940;
  targetCanvas.width = baseW * scale;
  targetCanvas.height = baseH * scale;
  ctx.save();
  ctx.scale(scale, scale);
  ctx.clearRect(0, 0, baseW, baseH);
  drawSingleCard(ctx, qrOff, 0, 0, baseW, baseH, cfg);
  ctx.restore();
  return payload;
}
