// src/feature/general/general.js
import { savels, getls } from '@widev/storage.js';
import { wicopy } from '@widev/copy.js';

const LS_TASA = 'ng_tasa_usd';
const LS_SUMA = 'ng_suma_text';

export function initGeneral() {
  const root = document.getElementById('dvGeneralView');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  const i18n = JSON.parse(root.dataset.i18nGen || '{}');
  const $ = (id) => document.getElementById(id);
  const num = (id, def = 0) => Number($(id)?.value ?? def) || 0;

  // 1. Descuentos, Precio Objetivo & IGV
  const syncCalc1 = () => {
    const b1 = num('d1Base'), p1 = num('d1Pct');
    const a1 = b1 * (p1 / 100);
    $('d1Out').textContent = Math.max(0, b1 - a1).toFixed(2);
    $('d1Sub').textContent = `${i18n.saves1 || 'Ahorras'} ${a1.toFixed(2)}`;

    const b2 = num('d2Base'), m2 = num('d2Meta');
    const pct = b2 > 0 ? Math.max(0, ((b2 - m2) / b2) * 100) : 0;
    $('d2Out').textContent = `${pct.toFixed(2)}%`;
    $('d2Sub').textContent = `${i18n.saves2 || 'Ahorras'} ${Math.max(0, b2 - m2).toFixed(2)}`;

    const b3 = num('d3Base'), c3 = Math.max(1, num('d3Cant', 1));
    const sub3 = b3 * c3, igv3 = sub3 * 0.18;
    $('d3Out').textContent = (sub3 + igv3).toFixed(2);
    $('d3Sub').textContent = `${i18n.igvLbl || 'IGV'} ${igv3.toFixed(2)}`;
  };
  ['d1Base', 'd1Pct', 'd2Base', 'd2Meta', 'd3Base', 'd3Cant'].forEach((id) => $(id)?.addEventListener('input', syncCalc1));
  syncCalc1();

  // 2. Conversor USD · PEN · EUR + POS
  const savedTasa = getls(LS_TASA);
  if (savedTasa && $('mTasa')) $('mTasa').value = savedTasa;
  const syncCalc2 = () => {
    const tasa = Math.max(0.1, num('mTasa', 3.72));
    savels(LS_TASA, String(tasa));
    $('mModeBadge').textContent = `${i18n.tasaPrefix || 'TASA'} ${tasa.toFixed(2)}`;
    if ($('mTasaRef')) $('mTasaRef').value = tasa.toFixed(2);

    const u1 = num('m1Usd');
    $('m1Out').textContent = `S/ ${(u1 * tasa).toFixed(2)}`;
    $('m1Sub').textContent = `€ ${(u1 / 1.08).toFixed(2)} EUR`;

    const s2 = num('m2Pen'), u2 = s2 / tasa;
    $('m2Out').textContent = `$ ${u2.toFixed(2)}`;
    $('m2Sub').textContent = `€ ${(u2 / 1.08).toFixed(2)} EUR`;

    const n3 = num('m3Neto'), com3 = num('m3Com') / 100;
    const u3 = n3 / Math.max(0.1, 1 - com3);
    $('m3Out').textContent = `$ ${u3.toFixed(2)}`;
    $('m3Sub').textContent = `S/ ${(u3 * tasa).toFixed(2)}`;
  };
  ['m1Usd', 'mTasa', 'm2Pen', 'm3Neto', 'm3Com'].forEach((id) => $(id)?.addEventListener('input', syncCalc2));
  syncCalc2();

  // 3. Suma Smart
  const smIn = $('smIn');
  const savedSuma = getls(LS_SUMA);
  if (typeof savedSuma === 'string' && savedSuma && smIn) smIn.value = savedSuma;
  const parseNums = (txt) =>
    (String(txt || '').match(/-?\d+(?:[.,]\d+)?/g) || [])
      .map((x) => Number(x.replace(',', '.')))
      .filter((n) => !Number.isNaN(n));

  const syncSuma = () => {
    if (!smIn) return;
    savels(LS_SUMA, smIn.value);
    const nums = parseNums(smIn.value);
    let sum = 0, plus = 0, minus = 0;
    nums.forEach((n) => { sum += n; if (n >= 0) plus += n; else minus += n; });
    const avg = nums.length ? sum / nums.length : 0;
    $('smCountBadge').textContent = `${nums.length} ${i18n.countSuffix || 'NÚMEROS'}`;
    $('smTotal').textContent = sum.toFixed(2);
    $('smPlus').textContent = `+${plus.toFixed(2)}`;
    $('smMinus').textContent = minus.toFixed(2);
    $('smAvg').textContent = avg.toFixed(2);
    $('smIgv').textContent = (sum * 1.18).toFixed(2);
    $('smDto10').textContent = (sum * 0.9).toFixed(2);
  };
  smIn?.addEventListener('input', syncSuma);
  syncSuma();

  $('smSample')?.addEventListener('click', () => { smIn.value = i18n.sampleSuma || '120.50\n85\n43\n-25\n19.90'; syncSuma(); });
  $('smPos')?.addEventListener('click', () => { smIn.value = parseNums(smIn.value).filter((n) => n >= 0).join('\n'); syncSuma(); });
  $('smSort')?.addEventListener('click', () => { smIn.value = parseNums(smIn.value).sort((a, b) => b - a).join('\n'); syncSuma(); });
  $('smClear')?.addEventListener('click', () => { smIn.value = ''; syncSuma(); });
  $('smCopy')?.addEventListener('click', (e) => {
    const summary = (i18n.copyTpl || 'Suma Neta: {total} | +IGV: {igv}')
      .replace('{total}', $('smTotal').textContent)
      .replace('{plus}', $('smPlus').textContent)
      .replace('{minus}', $('smMinus').textContent)
      .replace('{igv}', $('smIgv').textContent);
    wicopy(summary, e.currentTarget, i18n.copiedMsg || '¡Copiado!');
  });

  // 4. Precios Psicológicos
  const syncPsico = () => {
    const b = num('psBase');
    $('ps90').textContent = `S/ ${(Math.max(1, Math.floor(b)) - 0.1).toFixed(2)}`;
    $('ps99').textContent = `S/ ${(Math.max(1, Math.floor(b)) - 0.01).toFixed(2)}`;
    $('psAncla').textContent = `S/ ${(b * 1.25).toFixed(2)}`;
    $('psPack').textContent = `S/ ${(b * 3 * 0.9).toFixed(2)}`;
  };
  $('psBase')?.addEventListener('input', syncPsico);
  syncPsico();
}

initGeneral();
document.addEventListener('astro:page-load', initGeneral);
