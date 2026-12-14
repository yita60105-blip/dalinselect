const messages = {
  checking: '正在確認商品供應狀況…',
  sold_out: '此商品目前無法供應，請重新選擇其他規格',
  unknown: '目前無法確認商品供應狀況，請稍後再試',
};
const locks = new WeakMap();
let requestSequence = 0;

export async function checkStockBeforePurchase({ endpoint, variantId, signal }) {
  const requestId = ++requestSequence;
  const controller = new AbortController();
  let timer;
  let cancel;
  const cancelled = new Promise(resolve => {
    cancel = () => { controller.abort(); resolve({ status: 'cancelled', requestId }); };
    signal?.addEventListener('abort', cancel, { once: true });
    if (signal?.aborted) cancel();
  });
  try {
    if (new URL(endpoint).protocol !== 'https:' || !/^[1-9]\d*$/.test(String(variantId))) throw new Error();
    return await Promise.race([
      cancelled,
      new Promise((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(new Error()); }, 7500); }),
      (async () => {
        const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' },
          credentials: 'omit', cache: 'no-store', signal: controller.signal,
          body: JSON.stringify({ variantId: String(variantId) }) });
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (!result || !['available', 'sold_out', 'unknown'].includes(result.status)
            || typeof result.checkedAt !== 'string' || Number.isNaN(Date.parse(result.checkedAt))) throw new Error();
        return { status: result.status, checkedAt: result.checkedAt, requestId };
      })(),
    ]);
  } catch { return { status: signal?.aborted ? 'cancelled' : 'unknown', requestId }; }
  finally { clearTimeout(timer); signal?.removeEventListener('abort', cancel); controller.abort(); }
}

export function stockMessage(state) { return messages[state] || ''; }

function config(host) {
  const script = host.querySelector('[data-dalin-source-stock]');
  if (!script) return null;
  return JSON.parse(script.textContent);
}

export function hasSourceStock(host) {
  try {
    const data = config(host);
    return Boolean(data && Array.isArray(data.checkVariantIds) && data.checkVariantIds.length);
  } catch { return true; }
}

/** Checks a Dawn product form using its live variant ID and Liquid-rendered public variant IDs. */
export async function checkMappedSourceStock(host, variantId, signal) {
  try {
    const data = config(host);
    if (!data || !Array.isArray(data.variants)) return { status: 'available' };
    const mappings = data.variants.filter(item => item.id === String(variantId));
    if (mappings.length !== 1) {
      return data.checkVariantIds?.length ? { status: 'unknown' } : { status: 'available' };
    }
    if (!data.checkVariantIds?.includes(String(variantId))) return { status: 'available' };
    return await checkStockBeforePurchase({ endpoint: data.endpoint, variantId, signal });
  } catch { return { status: 'unknown' }; }
}

export function sourceStockBusy(host) { return locks.has(host); }

export function cancelSourceStockCheck(host) {
  const attempt = locks.get(host);
  // Once cart submission starts, retain its duplicate-submit lock until it finishes.
  if (attempt && !attempt.approved) attempt.release();
  show(host, '');
}

function show(host, state) {
  const message = host.querySelector('[data-dalin-stock-message]');
  if (!message) return;
  message.dataset.state = state;
  message.textContent = messages[state] || '';
  message.hidden = !messages[state];
}

export function showSourceStockUnknown(host) { show(host, 'unknown'); }

export function waitForSourceVariant(host) {
  const states = buttons(host).map(button => ({ button, disabled: button.disabled, ariaBusy: button.getAttribute('aria-busy') }));
  for (const { button } of states) { button.disabled = true; button.setAttribute('aria-busy', 'true'); }
  show(host, 'checking');
  let released = false;
  return (restoreDisabled = true) => {
    if (released) return;
    released = true;
    for (const { button, disabled, ariaBusy } of states) {
      if (!button.isConnected) continue;
      if (restoreDisabled) button.disabled = disabled;
      ariaBusy === null ? button.removeAttribute('aria-busy') : button.setAttribute('aria-busy', ariaBusy);
    }
    show(host, '');
  };
}

function buttons(host) {
  const local = [...host.querySelectorAll('[ref="addToCartButton"]')];
  const section = host.closest('.shopify-section');
  if (section) local.push(...section.querySelectorAll(`sticky-add-to-cart[data-product-id="${host.dataset.productId}"] [ref="addToCartButton"]`));
  return [...new Set(local)];
}

function fingerprint(formData) {
  return JSON.stringify([...formData.entries()].filter(([key]) => key !== 'sections').map(([key,value]) =>
    [key, typeof value === 'string' ? value : `${value.name}:${value.size}:${value.lastModified}`]));
}

export async function startSourceStockCheck(host, formData, isCurrent = () => true) {
  if (locks.has(host)) return { allowed: false, release() {} };
  const ordinary = { allowed: true, release() {} };
  let data, variant;
  try {
    data = config(host);
    if (!data) return ordinary;
    if (String(data.productId) !== host.dataset.productId || !Array.isArray(data.variants)) throw new Error();
    const matches = data.variants.filter(v => v.id === formData.get('id'));
    if (matches.length !== 1) {
      if (!hasSourceStock(host)) return ordinary;
      throw new Error();
    }
    variant = matches[0];
    if (!data.checkVariantIds?.includes(String(variant.id))) return ordinary;
    const endpoint = new URL(data.endpoint);
    if (endpoint.protocol !== 'https:') throw new Error();
  } catch {
    show(host, 'unknown');
    return { allowed: false, release() {} };
  }

  const selectedId = formData.get('id');
  const snapshot = fingerprint(formData);
  const productId = host.dataset.productId;
  const states = buttons(host).map(button => ({ button, disabled: button.disabled,
    ariaBusy: button.getAttribute('aria-busy') }));
  const hostBusy = host.getAttribute('aria-busy');
  const controller = new AbortController();
  const attempt = { controller, approved: false, release: () => {} };
  locks.set(host, attempt);
  host.dataset.dalinStockBusy = 'true';
  host.setAttribute('aria-busy', 'true');
  for (const {button} of states) { button.disabled = true; button.setAttribute('aria-busy','true'); }
  show(host, 'checking');

  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    controller.abort();
    if (locks.get(host) !== attempt) return;
    locks.delete(host);
    delete host.dataset.dalinStockBusy;
    hostBusy === null ? host.removeAttribute('aria-busy') : host.setAttribute('aria-busy',hostBusy);
    const sameVariant = host.dataset.productId === productId && host.querySelector('input[name="id"]')?.value === selectedId;
    for (const {button,disabled,ariaBusy} of states) {
      if (sameVariant && button.isConnected) button.disabled = disabled;
      button.dataset.puppet = 'false';
      ariaBusy === null ? button.removeAttribute('aria-busy') : button.setAttribute('aria-busy',ariaBusy);
    }
  };
  attempt.release = release;
  const current = () => locks.get(host) === attempt && !controller.signal.aborted && isCurrent();
  try {
    const result = await checkStockBeforePurchase({ endpoint: data.endpoint, variantId: variant.id, signal: controller.signal });
    const form = host.querySelector('form');
    if (!current() || !host.isConnected || !form || host.dataset.productId !== productId
        || fingerprint(new FormData(form)) !== snapshot) {
      release();
      return { allowed: false, release() {} };
    }
    if (result.status !== 'available') {
      show(host, result.status);
      release();
      return { allowed: false, release() {} };
    }
    show(host, 'available');
    attempt.approved = true;
    return { allowed: true, release };
  } catch {
    if (current()) show(host, 'unknown');
    release();
    return { allowed: false, release() {} };
  }
}

