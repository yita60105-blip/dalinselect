import { checkStockBeforePurchase, stockMessage } from './dalin-source-stock.js?v=variant-id-20261004';

let busy = false;
let pendingControls = [];
const selector = '[data-dalin-cart-guard] [name="checkout"]';
const signature = items => JSON.stringify(items.map(item => [item.key, item.quantity]).sort());

async function readCart(signal) {
  const root = window.Shopify?.routes?.root || '/';
  const response = await fetch(`${root}cart?view=dalin-stock`, { cache: 'no-store', signal });
  if (!response.ok) throw new Error();
  const data = await response.json();
  if (!Array.isArray(data.items) || !Array.isArray(data.checkVariantIds) || typeof data.endpoint !== 'string'
      || !Number.isInteger(data.itemCount) || data.items.some(item => typeof item.key !== 'string'
      || !Number.isInteger(item.quantity) || item.quantity < 1 || !/^[1-9]\d*$/.test(item.variantId))
      || data.checkVariantIds.some(id => !/^[1-9]\d*$/.test(id))) throw new Error();
  return data;
}

async function checkCheckout(button) {
  if (busy) return;
  busy = true;
  const host = button.closest('[data-dalin-cart-guard]');
  const controls = [...document.querySelectorAll(selector)].map(control => ({ control, disabled: control.disabled }));
  pendingControls = controls;
  const controller = new AbortController();
  const notification = button.closest('cart-notification')?.querySelector('.cart-notification');
  const closeObserver = notification ? new MutationObserver(() => {
    if (!notification.classList.contains('active')) controller.abort();
  }) : null;
  if (closeObserver) closeObserver.observe(notification, { attributes: true, attributeFilter: ['class'] });
  const show = state => {
    const messages = document.querySelectorAll('[data-dalin-cart-guard] [data-dalin-stock-message]');
    for (const message of messages) {
      message.textContent = stockMessage(state);
      message.hidden = !message.textContent;
      message.dataset.state = state;
    }
  };
  for (const { control } of controls) { control.disabled = true; control.setAttribute('aria-busy', 'true'); }
  show('checking');
  let timer;
  let continuing = false;
  try {
    const deadline = new Promise((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(new Error()); }, 15000); });
    await Promise.race([deadline, (async () => {
      const cart = await readCart(controller.signal);
      const itemVariantIds = new Set(cart.items.map(item => item.variantId));
      if (cart.checkVariantIds.some(id => !itemVariantIds.has(id))) throw new Error();
      const unique = [...new Set(cart.checkVariantIds)];
      const results = await Promise.all(unique.map(variantId => checkStockBeforePurchase({
        endpoint: cart.endpoint, variantId, signal: controller.signal,
      })));
      if (controller.signal.aborted) throw new Error();
      const rejected = results.find(result => result.status !== 'available');
      if (rejected) { show(rejected.status); return; }
      const latest = await readCart(controller.signal);
      if (controller.signal.aborted || JSON.stringify(latest) !== JSON.stringify(cart)
          || signature(latest.items) !== signature(cart.items) || !button.isConnected || !button.form
          || (notification && !notification.classList.contains('active'))) throw new Error();
      const form = button.form;
      const input = document.createElement('input');
      input.type = 'hidden'; input.name = 'checkout'; input.value = 'Checkout'; input.dataset.dalinGuardSubmit = ''; form.appendChild(input);
      continuing = true;
      HTMLFormElement.prototype.submit.call(form);
    })()]);
  } catch { show(notification && !notification.classList.contains('active') ? '' : 'unknown'); }
  finally {
    clearTimeout(timer); closeObserver?.disconnect(); controller.abort();
    if (!continuing) {
      busy = false;
      pendingControls = [];
      for (const { control, disabled } of controls) {
        if (control.isConnected) { control.disabled = disabled; control.removeAttribute('aria-busy'); }
      }
    }
  }
}

document.addEventListener('click', event => {
  const button = event.target instanceof Element ? event.target.closest(selector) : null;
  if (!button) return;
  event.preventDefault(); event.stopImmediatePropagation(); void checkCheckout(button);
}, true);
document.addEventListener('submit', event => {
  const button = event.submitter?.matches(selector) ? event.submitter
    : [...document.querySelectorAll(selector)].find(control => control.form === event.target);
  if (!button) return;
  event.preventDefault(); event.stopImmediatePropagation(); void checkCheckout(button);
}, true);
window.addEventListener('pageshow', () => {
  if (!busy) return;
  busy = false;
  for (const { control, disabled } of pendingControls) {
    if (control.isConnected) { control.disabled = disabled; control.removeAttribute('aria-busy'); }
  }
  pendingControls = [];
  document.querySelectorAll('input[data-dalin-guard-submit]').forEach(input => input.remove());
  document.querySelectorAll('[data-dalin-stock-message][data-state="checking"]').forEach(message => {
    message.textContent = '';
    message.hidden = true;
    message.dataset.state = '';
  });
});

