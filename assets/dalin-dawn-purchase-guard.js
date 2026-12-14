import { checkMappedSourceStock, hasSourceStock, stockMessage } from './dalin-source-stock.js?v=variant-id-20261004';

const attempts = new WeakMap();
const approvedSubmits = new WeakSet();
const generation = new WeakMap();
let sequence = 0;

function mapping(host) {
  try { return JSON.parse(host.querySelector('[data-dalin-source-stock]')?.textContent || 'null'); }
  catch { return null; }
}

function currentVariantId(host, form) {
  const data = mapping(host);
  const selector = host.closest('product-info')?.querySelector('variant-selects')
    || host.closest('quick-add-modal')?.querySelector('variant-selects');
  if (selector && data?.variants?.some(variant => Array.isArray(variant.options))) {
    const values = [];
    for (const group of selector.querySelectorAll('fieldset, .product-form__input--dropdown')) {
      const chosen = group.querySelector('input:checked') || group.querySelector('select')?.selectedOptions[0];
      if (!chosen) continue;
      values.push(chosen.value);
    }
    if (values.length) {
      const match = data.variants.find(variant => variant.options?.length === values.length
        && variant.options.every((value, index) => value === values[index]));
      return match?.id || '';
    }
  }
  return form.querySelector('[name="id"]')?.value || '';
}

function show(host, state) {
  const message = host.querySelector('[data-dalin-stock-message]');
  if (!message) return;
  message.textContent = stockMessage(state);
  message.dataset.state = state;
  message.hidden = !message.textContent;
}

function clearAttempt(host, attempt, restore = true) {
  if (attempt.done) return;
  attempt.done = true;
  attempt.controller.abort();
  clearTimeout(attempt.timer);
  attempt.variantInput?.removeEventListener('change', attempt.onIdChange);
  if (attempts.get(host) === attempt) attempts.delete(host);
  if (restore) {
    for (const item of attempt.buttons) {
      if (!item.button.isConnected) continue;
      item.button.disabled = item.disabled;
      item.button.classList.remove('loading');
      item.button.removeAttribute('aria-busy');
    }
    host.querySelector('.loading__spinner')?.classList.add('hidden');
    host.removeAttribute('aria-busy');
  }
}

function variantChanged(event) {
  if (!(event.target instanceof Element) || !event.target.closest('variant-selects')) return;
  const info = event.target.closest('product-info');
  const host = info?.querySelector('product-form');
  if (!host) return;
  generation.set(host, (generation.get(host) || 0) + 1);
  const attempt = attempts.get(host);
  if (attempt) clearAttempt(host, attempt);
  show(host, '');
}
document.addEventListener('change', variantChanged, true);

function liveOptionsId(host, form) {
  return currentVariantId(host, form);
}

function waitForVariant(form, input, variantId, signal) {
  if (input.value === variantId) return Promise.resolve(true);
  return new Promise((resolve, reject) => {
    const finish = (value, error) => {
      clearTimeout(timer);
      input.removeEventListener('change', changed);
      signal.removeEventListener('abort', aborted);
      error ? reject(error) : resolve(value);
    };
    const changed = () => { if (input.value === variantId) finish(true); };
    const aborted = () => finish(false, new DOMException('Selection changed', 'AbortError'));
    const timer = setTimeout(() => finish(false), 5000);
    input.addEventListener('change', changed);
    signal.addEventListener('abort', aborted, { once: true });
    changed();
  });
}

document.addEventListener('submit', event => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || approvedSubmits.has(form)) {
    if (form instanceof HTMLFormElement) approvedSubmits.delete(form);
    return;
  }
  const host = form.closest('product-form');
  if (!host?.querySelector('[data-dalin-source-stock]')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (attempts.has(host)) return;

  const data = mapping(host);
  if (!data) { show(host, 'unknown'); return; }
  if (!hasSourceStock(host)) return;

  const variantId = liveOptionsId(host, form);
  const selectedGeneration = generation.get(host) || 0;
  const controller = new AbortController();
  const buttons = [...host.querySelectorAll('button[type="submit"]')]
    .map(button => ({ button, disabled: button.disabled }));
  const attempt = { id: ++sequence, generation: selectedGeneration, variantId, controller, buttons, done: false };
  attempts.set(host, attempt);
  for (const { button } of buttons) { button.disabled = true; button.classList.add('loading'); button.setAttribute('aria-busy', 'true'); }
  host.setAttribute('aria-busy', 'true');
  show(host, 'checking');
  attempt.variantInput = form.querySelector('[name="id"]');

  (async () => {
    try {
      if (!variantId || !attempt.variantInput) throw new Error('Missing selected variant');
      const resolved = await waitForVariant(form, attempt.variantInput, variantId, controller.signal);
      if (!resolved || controller.signal.aborted) {
        if (attempts.get(host) === attempt && !controller.signal.aborted) {
          show(host, 'unknown');
          clearAttempt(host, attempt);
        }
        return;
      }
      const result = await checkMappedSourceStock(host, variantId, controller.signal);
      if (attempts.get(host) !== attempt || controller.signal.aborted
          || attempt.generation !== (generation.get(host) || 0)
          || liveOptionsId(host, form) !== variantId || attempt.variantInput.value !== variantId) return;
      if (result.status !== 'available') { show(host, result.status); clearAttempt(host, attempt); return; }

      const submitter = event.submitter?.form === form ? event.submitter : buttons[0]?.button;
      clearAttempt(host, attempt);
      show(host, '');
      approvedSubmits.add(form);
      form.requestSubmit(submitter || undefined);
    } catch (error) {
      if (attempts.get(host) === attempt && attempt.generation === (generation.get(host) || 0)) {
        if (error?.name !== 'AbortError') show(host, 'unknown');
        clearAttempt(host, attempt);
      }
    }
  })();
}, true);


