#!/usr/bin/env node
/**
 * Dalin Select QA 截圖與基本檢查。
 *
 * 用法：
 *   node docs/qa/runner/shoot.mjs --base http://127.0.0.1:9292 --out docs/qa/round-1 \
 *     --pages /,/collections/all,/products/<handle>,/cart [--browser webkit] [--viewports iphone,desktop]
 *
 * 每個頁面 × 裝置會產生：
 *   <name>-<viewport>-fold.png（首屏）、<name>-<viewport>-full.png（整頁）
 * 以及 results.json：HTTP 狀態、Console 錯誤／警告、頁面錯誤、失敗請求、載入時間、
 *   橫向溢出、過小點擊範圍、缺 alt 的圖片、LINE／Threads 連結、title／meta description／JSON-LD、
 *   受保護的即時庫存元素是否存在。
 *
 * 注意：Playwright WebKit 只是模擬，不等於真實 iPhone Safari。這個腳本不會點結帳或送出任何表單。
 */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const pw = require('playwright');

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, cur, i, arr) => {
    if (cur.startsWith('--')) acc.push([cur.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : 'true']);
    return acc;
  }, []),
);

const base = (args.base || 'http://127.0.0.1:9292').replace(/\/$/, '');
const out = args.out || `docs/qa/run-${new Date().toISOString().slice(0, 10)}`;
const pages = (args.pages || '/,/collections/all,/cart').split(',').map((p) => p.trim()).filter(Boolean);
const browserName = args.browser || 'webkit';
const timeout = Number(args.timeout || 45000);

const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const VIEWPORTS = {
  // 使用者要求的最小 iPhone 尺寸（整個螢幕）
  iphone: { viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: IPHONE_UA },
  // 近似 Safari 網址列與工具列都出現時的可視範圍
  'iphone-safari-ui': { viewport: { width: 393, height: 659 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: IPHONE_UA },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
};
const viewports = (args.viewports || 'iphone,desktop').split(',').map((v) => v.trim());

const slug = (p) => (p === '/' ? 'home' : p.replace(/^\/+|\/+$/g, '').replace(/[^\w-]+/g, '_').slice(0, 60)) || 'page';

mkdirSync(out, { recursive: true });
const browserType = pw[browserName];
if (!browserType) throw new Error(`未知的瀏覽器：${browserName}`);
const browser = await browserType.launch();
const results = {
  generatedAt: new Date().toISOString(),
  base,
  browser: `${browserName} ${browser.version()}`,
  note: 'Playwright 模擬結果，不等於真實 iPhone Safari。Checkout 與付款未測試。',
  runs: [],
};

for (const vpName of viewports) {
  const vp = VIEWPORTS[vpName];
  if (!vp) {
    console.warn(`略過未知的尺寸：${vpName}`);
    continue;
  }
  const context = await browser.newContext({ ...vp, locale: 'zh-TW', timezoneId: 'Asia/Tokyo' });

  for (const p of pages) {
    const page = await context.newPage();
    const run = { page: p, viewport: vpName, console: [], pageErrors: [], failedRequests: [], badResponses: [] };
    page.on('console', (m) => {
      if (['error', 'warning'].includes(m.type())) run.console.push({ type: m.type(), text: m.text().slice(0, 500) });
    });
    page.on('pageerror', (e) => run.pageErrors.push(String(e).slice(0, 500)));
    page.on('requestfailed', (r) => run.failedRequests.push({ url: r.url(), error: r.failure()?.errorText }));
    page.on('response', (r) => {
      if (r.status() >= 400) run.badResponses.push({ url: r.url(), status: r.status() });
    });
    // 安全：不讓腳本進入結帳或付款
    await page.route(/\/(checkouts?|payments?)(\/|\?|$)/, (route) => route.abort());

    const name = `${slug(p)}-${vpName}`;
    try {
      const resp = await page.goto(base + p, { waitUntil: 'load', timeout });
      run.status = resp?.status();
      run.finalUrl = page.url();
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(500);

      await page.screenshot({ path: path.join(out, `${name}-fold.png`) });
      await page.screenshot({ path: path.join(out, `${name}-full.png`), fullPage: true });

      run.checks = await page.evaluate(async (isMobile) => {
        const nav = performance.getEntriesByType('navigation')[0];
        // LCP：用 PerformanceObserver（buffered）讀取；不支援的瀏覽器（部分 WebKit 版本）回傳 null
        const lcpMs = await new Promise((resolve) => {
          try {
            new PerformanceObserver((list) => {
              const e = list.getEntries().at(-1);
              resolve(e ? Math.round(e.startTime) : null);
            }).observe({ type: 'largest-contentful-paint', buffered: true });
            setTimeout(() => resolve(null), 300);
          } catch {
            resolve(null);
          }
        });
        const resources = performance.getEntriesByType('resource');
        const visible = (el) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
        };
        const smallTargets = isMobile
          ? [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, summary, [role=button]')]
              .filter(visible)
              .map((el) => ({ el, r: el.getBoundingClientRect() }))
              .filter(({ r }) => r.width < 44 || r.height < 44)
              .slice(0, 40)
              .map(({ el, r }) => ({
                tag: el.tagName.toLowerCase(),
                text: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('href') || '').trim().slice(0, 40),
                w: Math.round(r.width),
                h: Math.round(r.height),
              }))
          : [];
        const links = [...document.querySelectorAll('a[href]')].map((a) => a.href);
        return {
          title: document.title,
          metaDescription: document.querySelector('meta[name="description"]')?.content ?? null,
          h1Count: document.querySelectorAll('h1').length,
          jsonLdCount: document.querySelectorAll('script[type="application/ld+json"]').length,
          timing: nav
            ? {
                domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
                loadMs: Math.round(nav.loadEventEnd),
                transferKB: Math.round(resources.reduce((s, r) => s + (r.transferSize || 0), 0) / 1024),
                requests: resources.length,
              }
            : null,
          lcpMs,
          horizontalOverflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          imagesMissingAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).map((i) => i.currentSrc || i.src).slice(0, 20),
          smallTapTargets: smallTargets,
          lineLinks: links.filter((h) => /line\.me|lin\.ee/i.test(h)),
          threadsLinks: links.filter((h) => /threads\.(net|com)/i.test(h)),
          checkoutButtons: document.querySelectorAll('[name="checkout"], a[href*="/checkout"]').length,
          dalin: {
            sourceStockData: !!document.querySelector('[data-dalin-source-stock]'),
            stockMessage: (() => {
              const m = document.querySelector('[data-dalin-stock-message]');
              return m
                ? { role: m.getAttribute('role'), ariaLive: m.getAttribute('aria-live'), hidden: m.hidden, state: m.dataset.state ?? null, text: m.textContent.trim().slice(0, 120) }
                : null;
            })(),
          },
        };
      }, !!vp.isMobile);
      run.result = 'ok';
    } catch (e) {
      run.result = 'error';
      run.error = String(e).slice(0, 500);
    }
    results.runs.push(run);
    console.log(`${run.result === 'ok' ? '✓' : '✗'} ${vpName.padEnd(16)} ${p}  status=${run.status ?? '-'}  console=${run.console.length}  pageErrors=${run.pageErrors.length}`);
    await page.close();
  }
  await context.close();
}

await browser.close();
writeFileSync(path.join(out, 'results.json'), JSON.stringify(results, null, 2));
console.log(`\n輸出：${out}/（results.json 與截圖）`);
console.log('提醒：Playwright 模擬 ≠ 真實 iPhone Safari；Checkout 與付款未測試。');
