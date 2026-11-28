// src/feature/yape/yape.js
import QRCode from 'qrcode';
import { savels, getls } from '@widev/storage.js';
import { wicopy } from '@widev/copy.js';
import { renderYapeCanvas } from './lib/yapeTemplates.js';

const LS_KEY = 'ng_yape_state_v1';

export function initYape() {
  const root = document.getElementById('dvYapeView');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  const i18n = JSON.parse(root.dataset.i18nYp || '{}');
  const $ = (id) => document.getElementById(id);
  const canvas = $('ypCanvas');

  const saved = getls(LS_KEY) || {};
  const state = {
    wallet: saved.wallet || 'yape',
    modelo: saved.modelo || 'poster',
    bgMode: saved.bgMode || 'light',
    scale: saved.scale || '1',
    qrUrl: saved.qrUrl || '',
    zoom: saved.zoom || 100,
    owner: saved.owner || i18n.defaultOwner || 'Mi Negocio Perú',
    phone: saved.phone || i18n.defaultPhone || '999 888 777',
    badge: saved.badge ?? (i18n.defaultBadge || 'YAPEA AQUÍ'),
    amount: saved.amount || '',
    msg: saved.msg || i18n.defaultMsg || 'Muestra tu constancia al pagar',
    showPhone: saved.showPhone !== undefined ? Boolean(saved.showPhone) : true,
    showSteps: saved.showSteps !== undefined ? Boolean(saved.showSteps) : true,
    steps: i18n.steps || ['1. Abre tu app', '2. Escanea el QR', '3. Confirma el pago']
  };

  let qrImg = null;

  const setActive = (sel, attr, val) => {
    root.querySelectorAll(sel).forEach((el) => el.classList.toggle('is-active', el.dataset[attr] === val));
  };

  const render = async () => {
    savels(LS_KEY, state);
    if (!canvas) return;
    try {
      await renderYapeCanvas(canvas, QRCode, state, qrImg);
    } catch (err) {
      console.warn('[yape]', err);
    }
  };

  const loadQrSrc = (src) => {
    if (!src) {
      qrImg = null;
      render();
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      qrImg = img;
      render();
    };
    img.onerror = () => {
      qrImg = null;
      render();
    };
    img.src = src;
  };

  // Restaurar valores
  if ($('ypQrUrl') && !String(state.qrUrl).startsWith('data:')) $('ypQrUrl').value = state.qrUrl;
  if ($('ypZoom')) $('ypZoom').value = String(state.zoom);
  if ($('ypZoomVal')) $('ypZoomVal').textContent = `${state.zoom}%`;
  if ($('ypOwner')) $('ypOwner').value = state.owner;
  if ($('ypPhone')) $('ypPhone').value = state.phone;
  if ($('ypBadge')) $('ypBadge').value = state.badge;
  if ($('ypAmount')) $('ypAmount').value = state.amount;
  if ($('ypMsg')) $('ypMsg').value = state.msg;
  if ($('ypShowPhone')) $('ypShowPhone').checked = state.showPhone;
  if ($('ypShowSteps')) $('ypShowSteps').checked = state.showSteps;

  root.querySelectorAll('[data-yp-wallet]').forEach((b) =>
    b.addEventListener('click', () => {
      state.wallet = b.dataset.ypWallet;
      setActive('[data-yp-wallet]', 'ypWallet', state.wallet);
      render();
    })
  );

  root.querySelectorAll('[data-yp-model]').forEach((b) =>
    b.addEventListener('click', () => {
      state.modelo = b.dataset.ypModel;
      setActive('[data-yp-model]', 'ypModel', state.modelo);
      render();
    })
  );

  root.querySelectorAll('[data-yp-bg]').forEach((b) =>
    b.addEventListener('click', () => {
      state.bgMode = b.dataset.ypBg;
      setActive('[data-yp-bg]', 'ypBg', state.bgMode);
      render();
    })
  );

  root.querySelectorAll('[data-yp-scale]').forEach((b) =>
    b.addEventListener('click', () => {
      state.scale = b.dataset.ypScale;
      setActive('[data-yp-scale]', 'ypScale', state.scale);
      render();
    })
  );

  root.querySelectorAll('[data-yp-preset]').forEach((b) =>
    b.addEventListener('click', () => {
      const pid = b.dataset.ypPreset;
      const pText = i18n.presets?.[pid] || {};
      const map = {
        yape: { wallet: 'yape', modelo: 'card', bgMode: 'light', amount: '' },
        plin: { wallet: 'plin', modelo: 'card', bgMode: 'light', amount: '' },
        dual: { wallet: 'dual', modelo: 'poster', bgMode: 'light', amount: '' },
        poster: { wallet: 'yape', modelo: 'poster', bgMode: 'brand', amount: '' },
        delivery: { wallet: 'yape', modelo: 'delivery', bgMode: 'light', showPhone: true },
        a4: { wallet: 'dual', modelo: 'a4', bgMode: 'light' },
        vip: { wallet: 'yape', modelo: 'card', bgMode: 'dark' },
        promo: { wallet: 'yape', modelo: 'card', bgMode: 'brand', amount: state.amount || '25.00' },
        negocio: { wallet: 'negocio', modelo: 'poster', bgMode: 'light' }
      }[pid];
      if (!map) return;
      Object.assign(state, map, {
        badge: pText.badge ?? state.badge,
        msg: pText.msg ?? state.msg
      });
      if ($('ypBadge')) $('ypBadge').value = state.badge;
      if ($('ypMsg')) $('ypMsg').value = state.msg;
      if ($('ypAmount')) $('ypAmount').value = state.amount;
      if ($('ypShowPhone')) $('ypShowPhone').checked = state.showPhone;
      setActive('[data-yp-preset]', 'ypPreset', pid);
      setActive('[data-yp-wallet]', 'ypWallet', state.wallet);
      setActive('[data-yp-model]', 'ypModel', state.modelo);
      setActive('[data-yp-bg]', 'ypBg', state.bgMode);
      render();
    })
  );

  const bindVal = (id, key) => {
    $(id)?.addEventListener('input', (e) => {
      state[key] = e.target.value;
      render();
    });
  };
  bindVal('ypOwner', 'owner');
  bindVal('ypPhone', 'phone');
  bindVal('ypBadge', 'badge');
  bindVal('ypAmount', 'amount');
  bindVal('ypMsg', 'msg');

  $('ypShowPhone')?.addEventListener('change', (e) => { state.showPhone = e.target.checked; render(); });
  $('ypShowSteps')?.addEventListener('change', (e) => { state.showSteps = e.target.checked; render(); });

  $('ypZoom')?.addEventListener('input', (e) => {
    state.zoom = Number(e.target.value || 100);
    if ($('ypZoomVal')) $('ypZoomVal').textContent = `${state.zoom}%`;
    render();
  });

  $('ypQrUrl')?.addEventListener('input', (e) => {
    state.qrUrl = e.target.value.trim();
    loadQrSrc(state.qrUrl);
  });

  $('ypQrPick')?.addEventListener('click', () => $('ypQrFile')?.click());
  $('ypQrFile')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.qrUrl = String(reader.result || '');
      if ($('ypQrUrl')) $('ypQrUrl').value = '';
      loadQrSrc(state.qrUrl);
    };
    reader.readAsDataURL(file);
  });

  $('ypQrClear')?.addEventListener('click', () => {
    state.qrUrl = '';
    if ($('ypQrUrl')) $('ypQrUrl').value = '';
    if ($('ypQrFile')) $('ypQrFile').value = '';
    loadQrSrc('');
  });

  // Pegar captura de Yape/Plin con Ctrl + V
  document.addEventListener('paste', (e) => {
    if (!document.getElementById('dvYapeView')) return;
    const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
    if (!item) return;
    const file = item.getAsFile();
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.qrUrl = String(reader.result || '');
      loadQrSrc(state.qrUrl);
    };
    reader.readAsDataURL(file);
  });

  $('ypCopyBtn')?.addEventListener('click', (e) => {
    const summary = `${state.owner} · ${state.phone}${state.amount ? ` · S/ ${state.amount}` : ''}`;
    wicopy(summary, e.currentTarget, i18n.copiedMsg || '¡Copiado!');
  });

  $('ypDlPng')?.addEventListener('click', () => {
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `cartel-${state.wallet}-${state.modelo}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  $('ypPrintBtn')?.addEventListener('click', () => window.print());

  setActive('[data-yp-wallet]', 'ypWallet', state.wallet);
  setActive('[data-yp-model]', 'ypModel', state.modelo);
  setActive('[data-yp-bg]', 'ypBg', state.bgMode);
  setActive('[data-yp-scale]', 'ypScale', state.scale);

  if (state.qrUrl) loadQrSrc(state.qrUrl);
  else render();
}

initYape();
