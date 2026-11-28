// src/feature/qr/qr.js
import QRCode from 'qrcode';
import { savels, getls } from '@widev/storage.js';
import { wicopy } from '@widev/copy.js';
import { buildQrPayload, renderQrCanvas, QR_COLORS } from './lib/qrTemplates.js';

const LS_KEY = 'ng_qr_state_v2';

export function initQr() {
  const root = document.getElementById('dvQrView');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  const i18n = JSON.parse(root.dataset.i18nQr || '{}');
  const $ = (id) => document.getElementById(id);
  const canvas = $('qrCanvas');
  const payloadEl = $('qrPayloadPreview');

  const saved = getls(LS_KEY) || {};
  const state = {
    tipo: saved.tipo || 'web',
    modelo: saved.modelo || 'card',
    color: saved.color || 'verde',
    customColor: saved.customColor || '#059669',
    color2: saved.color2 || '#34d399',
    useGradient: Boolean(saved.useGradient),
    dots: saved.dots || 'square',
    eyes: saved.eyes || 'square',
    bgMode: saved.bgMode || 'light',
    logoUrl: saved.logoUrl || '',
    logoSize: saved.logoSize || 22,
    footer: saved.footer || i18n.defaultFooter || 'negocio.seowii.com',
    badge: saved.badge || '',
    scale: saved.scale || '1',
    url: saved.url || 'https://negocio.seowii.com',
    tel: saved.tel || '',
    msg: saved.msg || '',
    ssid: saved.ssid || '',
    pass: saved.pass || '',
    sec: saved.sec || 'WPA',
    texto: saved.texto || '',
    title: saved.title || i18n.defaultTitle || 'Mi Negocio',
    sub: saved.sub || i18n.defaultSub || 'Escanea con tu cámara',
    defaultTitle: i18n.defaultTitle,
    defaultSub: i18n.defaultSub,
    defaultFooter: i18n.defaultFooter
  };

  let logoImg = null;
  let currentPayload = '';

  const loadLogoSrc = (src) => {
    if (!src) {
      logoImg = null;
      render();
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      logoImg = img;
      render();
    };
    img.onerror = () => {
      logoImg = null;
      render();
    };
    img.src = src;
  };

  // Restaurar inputs
  if ($('qrUrl')) $('qrUrl').value = state.url;
  if ($('qrWaTel')) $('qrWaTel').value = state.tel;
  if ($('qrWaMsg')) $('qrWaMsg').value = state.msg;
  if ($('qrWifiSsid')) $('qrWifiSsid').value = state.ssid;
  if ($('qrWifiPass')) $('qrWifiPass').value = state.pass;
  if ($('qrWifiSec')) $('qrWifiSec').value = state.sec;
  if ($('qrMapsUrl')) $('qrMapsUrl').value = state.url;
  if ($('qrTexto')) $('qrTexto').value = state.texto;
  if ($('qrTitle')) $('qrTitle').value = state.title;
  if ($('qrSub')) $('qrSub').value = state.sub;
  if ($('qrCustomColor')) $('qrCustomColor').value = state.customColor;
  if ($('qrLogoUrl')) $('qrLogoUrl').value = state.logoUrl;
  if ($('qrLogoSize')) $('qrLogoSize').value = String(state.logoSize);
  if ($('qrLogoSizeVal')) $('qrLogoSizeVal').textContent = `${state.logoSize}%`;
  if ($('qrFooter')) $('qrFooter').value = state.footer;
  if ($('qrUseGrad')) $('qrUseGrad').checked = state.useGradient;
  if ($('qrColor2')) $('qrColor2').value = state.color2;
  if ($('qrScale')) $('qrScale').value = String(state.scale);
  if ($('qrBadge')) $('qrBadge').value = state.badge;

  const render = async () => {
    savels(LS_KEY, state);
    if (!canvas) return;
    try {
      currentPayload = await renderQrCanvas(canvas, QRCode, state, logoImg);
      if (payloadEl) payloadEl.textContent = currentPayload;
    } catch (err) {
      console.warn('[qr]', err);
    }
  };

  const setActive = (sel, attr, val) => {
    root.querySelectorAll(sel).forEach((el) => el.classList.toggle('is-active', el.dataset[attr] === val));
  };

  const setTipo = (tipo) => {
    state.tipo = tipo;
    setActive('[data-qr-type]', 'qrType', tipo);
    root.querySelectorAll('[data-qr-pane]').forEach((p) => {
      p.hidden = p.dataset.qrPane !== tipo;
    });
    render();
  };

  root.querySelectorAll('[data-qr-type]').forEach((b) =>
    b.addEventListener('click', () => setTipo(b.dataset.qrType))
  );
  root.querySelectorAll('[data-qr-preset]').forEach((b) =>
    b.addEventListener('click', () => {
      const pid = b.dataset.qrPreset;
      const pText = i18n.presets?.[pid] || {};
      const map = {
        carta: { tipo: 'web', modelo: 'poster', color: 'verde', dots: 'rounded', eyes: 'rounded', bgMode: 'light', useGradient: true, color2: '#34d399' },
        wifi: { tipo: 'wifi', modelo: 'card', color: 'azul', dots: 'square', eyes: 'rounded', bgMode: 'light', useGradient: false },
        wa: { tipo: 'wa', modelo: 'card', color: 'verde', dots: 'dots', eyes: 'circle', bgMode: 'light', useGradient: false },
        vip: { tipo: 'web', modelo: 'card', color: 'dorado', dots: 'dots', eyes: 'circle', bgMode: 'dark', useGradient: true, color2: '#fbbf24' },
        maps: { tipo: 'maps', modelo: 'poster', color: 'azul', dots: 'rounded', eyes: 'rounded', bgMode: 'light', useGradient: true, color2: '#38bdf8' },
        cupon: { tipo: 'texto', modelo: 'card', color: 'dorado', dots: 'rounded', eyes: 'circle', bgMode: 'light', useGradient: false },
        redes: { tipo: 'web', modelo: 'card', color: 'custom', customColor: '#e11d48', dots: 'dots', eyes: 'circle', bgMode: 'dark', useGradient: true, color2: '#fb7185' },
        a4: { tipo: 'web', modelo: 'a4', color: 'verde', dots: 'square', eyes: 'square', bgMode: 'light', useGradient: false },
        minimal: { tipo: 'web', modelo: 'minimal', color: 'negro', dots: 'square', eyes: 'square', bgMode: 'light', useGradient: false }
      }[pid];
      if (!map) return;
      setActive('[data-qr-preset]', 'qrPreset', pid);
      Object.assign(state, map, {
        title: pText.title || state.title,
        sub: pText.sub || state.sub,
        badge: pText.badge || ''
      });
      if ($('qrTitle')) $('qrTitle').value = state.title;
      if ($('qrSub')) $('qrSub').value = state.sub;
      if ($('qrBadge')) $('qrBadge').value = state.badge;
      if ($('qrUseGrad')) $('qrUseGrad').checked = state.useGradient;
      if ($('qrColor2') && map.color2) $('qrColor2').value = map.color2;
      setActive('[data-qr-model]', 'qrModel', state.modelo);
      setActive('[data-qr-color]', 'qrColor', state.color);
      setActive('[data-qr-dots]', 'qrDots', state.dots);
      setActive('[data-qr-bg]', 'qrBg', state.bgMode);
      setActive('[data-qr-eyes]', 'qrEyes', state.eyes);
      setTipo(state.tipo);
    })
  );
  root.querySelectorAll('[data-qr-model]').forEach((b) =>
    b.addEventListener('click', () => {
      state.modelo = b.dataset.qrModel;
      setActive('[data-qr-model]', 'qrModel', state.modelo);
      render();
    })
  );
  root.querySelectorAll('[data-qr-color]').forEach((b) =>
    b.addEventListener('click', () => {
      state.color = b.dataset.qrColor;
      setActive('[data-qr-color]', 'qrColor', state.color);
      render();
    })
  );
  root.querySelectorAll('[data-qr-dots]').forEach((b) =>
    b.addEventListener('click', () => {
      state.dots = b.dataset.qrDots;
      setActive('[data-qr-dots]', 'qrDots', state.dots);
      render();
    })
  );
  root.querySelectorAll('[data-qr-bg]').forEach((b) =>
    b.addEventListener('click', () => {
      state.bgMode = b.dataset.qrBg;
      setActive('[data-qr-bg]', 'qrBg', state.bgMode);
      render();
    })
  );
  root.querySelectorAll('[data-qr-eyes]').forEach((b) =>
    b.addEventListener('click', () => {
      state.eyes = b.dataset.qrEyes;
      setActive('[data-qr-eyes]', 'qrEyes', state.eyes);
      render();
    })
  );

  const bindVal = (id, key) => {
    $(id)?.addEventListener('input', (e) => {
      state[key] = e.target.value;
      render();
    });
  };
  bindVal('qrUrl', 'url');
  bindVal('qrMapsUrl', 'url');
  bindVal('qrWaTel', 'tel');
  bindVal('qrWaMsg', 'msg');
  bindVal('qrWifiSsid', 'ssid');
  bindVal('qrWifiPass', 'pass');
  $('qrWifiSec')?.addEventListener('change', (e) => { state.sec = e.target.value; render(); });
  bindVal('qrTexto', 'texto');
  bindVal('qrTitle', 'title');
  bindVal('qrSub', 'sub');
  bindVal('qrFooter', 'footer');
  bindVal('qrBadge', 'badge');

  $('qrCustomColor')?.addEventListener('input', (e) => {
    state.customColor = e.target.value;
    state.color = 'custom';
    setActive('[data-qr-color]', 'qrColor', 'custom');
    render();
  });

  $('qrLogoUrl')?.addEventListener('input', (e) => {
    state.logoUrl = e.target.value.trim();
    loadLogoSrc(state.logoUrl);
  });

  $('qrLogoPick')?.addEventListener('click', () => $('qrLogoFile')?.click());
  $('qrLogoFile')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.logoUrl = String(reader.result || '');
      if ($('qrLogoUrl')) $('qrLogoUrl').value = '';
      loadLogoSrc(state.logoUrl);
    };
    reader.readAsDataURL(file);
  });

  $('qrLogoClear')?.addEventListener('click', () => {
    state.logoUrl = '';
    if ($('qrLogoUrl')) $('qrLogoUrl').value = '';
    if ($('qrLogoFile')) $('qrLogoFile').value = '';
    loadLogoSrc('');
  });

  // Pegar imagen de logo con Ctrl + V
  document.addEventListener('paste', (e) => {
    if (!document.getElementById('dvQrView')) return;
    const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
    if (!item) return;
    const file = item.getAsFile();
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.logoUrl = String(reader.result || '');
      loadLogoSrc(state.logoUrl);
    };
    reader.readAsDataURL(file);
  });

  $('qrLogoSize')?.addEventListener('input', (e) => {
    state.logoSize = Number(e.target.value || 22);
    if ($('qrLogoSizeVal')) $('qrLogoSizeVal').textContent = `${state.logoSize}%`;
    render();
  });

  $('qrUseGrad')?.addEventListener('change', (e) => { state.useGradient = e.target.checked; render(); });
  $('qrColor2')?.addEventListener('input', (e) => { state.color2 = e.target.value; state.useGradient = true; if ($('qrUseGrad')) $('qrUseGrad').checked = true; render(); });
  root.querySelectorAll('[data-qr-scale]').forEach((b) =>
    b.addEventListener('click', () => {
      state.scale = b.dataset.qrScale;
      setActive('[data-qr-scale]', 'qrScale', state.scale);
      render();
    })
  );

  $('qrCopyBtn')?.addEventListener('click', (e) => {
    wicopy(currentPayload || buildQrPayload(state), e.currentTarget, i18n.copiedMsg || '¡Copiado!');
  });

  $('qrDlPng')?.addEventListener('click', () => {
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `qr-${state.tipo}-${state.modelo}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  $('qrDlSvg')?.addEventListener('click', async () => {
    const payload = currentPayload || buildQrPayload(state);
    const colorHex = state.color === 'custom' ? state.customColor : QR_COLORS[state.color] || QR_COLORS.verde;
    const svg = await QRCode.toString(payload, {
      type: 'svg',
      margin: 2,
      color: { dark: colorHex, light: state.bgMode === 'dark' ? '#0b1f16' : '#ffffff' }
    });
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `qr-${state.tipo}.svg`;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  });

  $('qrPrintBtn')?.addEventListener('click', () => window.print());

  setActive('[data-qr-model]', 'qrModel', state.modelo);
  setActive('[data-qr-color]', 'qrColor', state.color);
  setActive('[data-qr-dots]', 'qrDots', state.dots);
  setActive('[data-qr-bg]', 'qrBg', state.bgMode);
  setActive('[data-qr-eyes]', 'qrEyes', state.eyes);
  setTipo(state.tipo);
  if (state.logoUrl) loadLogoSrc(state.logoUrl);
}

initQr();
document.addEventListener('astro:page-load', initQr);
