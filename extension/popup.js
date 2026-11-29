import { CONFIG } from "./config.js";
import { SHOPIFY_APPS_DB } from "./apps-db.js";
import { inspectPageInMainWorld } from "./detector.js";
import { buildAnalyticsCSV, buildShopifyImportCSV } from "./exporter.js";

let activeTabId = null;
let storeInfo = null;
let products = [];
let bestSellers = [];
let isPro = false;

const $ = (id) => document.getElementById(id);

function fmtPrice(num, currency = "USD") {
  if (!Number.isFinite(num)) return "—";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 2
    }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}

function showStatus(elId, msg, isErr = false) {
  const el = $(elId);
  el.textContent = msg;
  el.classList.toggle("err", isErr);
  el.hidden = false;
}

// Fetch public Shopify JSON endpoints in the active tab (same-origin, zero extra host_permissions)
async function fetchCatalogInTab(tabId, mode = "initial") {
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId },
    args: [mode],
    func: async (fetchMode) => {
      const fetchJson = async (path) => {
        try {
          const r = await fetch(path, { credentials: "omit" });
          if (!r.ok) return null;
          return await r.json();
        } catch {
          return null;
        }
      };

      if (fetchMode === "all") {
        const all = [];
        for (let page = 1; page <= 20; page++) {
          const data = await fetchJson(`/products.json?limit=250&page=${page}`);
          if (!data || !Array.isArray(data.products) || data.products.length === 0) break;
          all.push(...data.products);
          if (data.products.length < 250) break;
        }
        return { products: all };
      }

      const [prodData, bestData] = await Promise.all([
        fetchJson("/products.json?limit=250&page=1"),
        fetchJson("/collections/all/products.json?sort_by=best-selling&limit=50")
      ]);
      return {
        products: (prodData && prodData.products) || [],
        bestSellers: (bestData && bestData.products) || []
      };
    }
  });
  return result || { products: [], bestSellers: [] };
}

function detectApps(corpus) {
  const found = [];
  for (const app of SHOPIFY_APPS_DB) {
    if (app.patterns.some((p) => corpus.includes(p.toLowerCase()))) {
      found.push(app);
    }
  }
  return found;
}

function renderOverview(info, apps, prods) {
  $("ovStoreName").textContent = info.storeName || info.hostname;
  $("ovShopDomain").textContent = info.shopDomain || info.hostname;
  $("ovTheme").textContent = info.themeId ? `${info.themeName} (#${info.themeId})` : info.themeName;
  $("ovCurrency").textContent = `${info.currency}${info.country ? " · " + info.country : ""}`;
  $("ovAppsTotal").textContent = `${apps.length} detected`;
  $("ovProdTotal").textContent = `${prods.length}${prods.length >= 250 ? "+" : ""} loaded`;

  const prices = prods
    .map((p) => parseFloat(p.variants?.[0]?.price || "0"))
    .filter((n) => Number.isFinite(n) && n > 0)
    .sort((a, b) => a - b);

  if (prices.length) {
    const mid = Math.floor(prices.length / 2);
    const med = prices.length % 2 ? prices[mid] : (prices[mid - 1] + prices[mid]) / 2;
    $("kpiMin").textContent = fmtPrice(prices[0], info.currency);
    $("kpiMed").textContent = fmtPrice(med, info.currency);
    $("kpiMax").textContent = fmtPrice(prices[prices.length - 1], info.currency);
  } else {
    $("kpiMin").textContent = $("kpiMed").textContent = $("kpiMax").textContent = "N/A";
  }

  const socialsBox = $("ovSocialsBox");
  const entries = Object.entries(info.socials || {}).filter(([, url]) => Boolean(url));
  if (entries.length) {
    socialsBox.innerHTML = entries
      .map(
        ([net, url]) =>
          `<a class="social-link" href="${url}" target="_blank" rel="noopener">${net.charAt(0).toUpperCase() + net.slice(1)} ↗</a>`
      )
      .join("");
    socialsBox.hidden = false;
  }
}

function renderApps(apps) {
  $("appsCount").textContent = String(apps.length);
  const container = $("appsContainer");
  if (!apps.length) {
    container.innerHTML = `<div class="section-intro">No common third-party Shopify app scripts were exposed on this page. Try browsing a product page to detect review &amp; upsell apps.</div>`;
    return;
  }
  const grouped = {};
  for (const a of apps) {
    (grouped[a.category] ||= []).push(a.name);
  }
  container.innerHTML = Object.entries(grouped)
    .map(
      ([cat, names]) => `
      <div class="app-group">
        <div class="app-cat">${cat} (${names.length})</div>
        <div class="app-chips">${names.map((n) => `<span class="app-chip">${n}</span>`).join("")}</div>
      </div>`
    )
    .join("");
}

function renderProducts() {
  const q = ($("prodSearch").value || "").trim().toLowerCase();
  const sort = $("prodSort").value;
  const source = sort === "bestselling" && bestSellers.length ? bestSellers : products;

  $("prodCount").textContent = String(products.length);

  let list = source.filter((p) => {
    if (!q) return true;
    const hay = `${p.title} ${p.vendor || ""} ${p.product_type || ""}`.toLowerCase();
    return hay.includes(q);
  });

  if (sort === "newest") {
    list = [...list].sort((a, b) => (b.published_at || "").localeCompare(a.published_at || ""));
  } else if (sort === "price-desc") {
    list = [...list].sort(
      (a, b) => parseFloat(b.variants?.[0]?.price || 0) - parseFloat(a.variants?.[0]?.price || 0)
    );
  } else if (sort === "price-asc") {
    list = [...list].sort(
      (a, b) => parseFloat(a.variants?.[0]?.price || 0) - parseFloat(b.variants?.[0]?.price || 0)
    );
  }

  const el = $("prodList");
  if (!list.length) {
    el.innerHTML = `<div class="section-intro">No public products available (some stores disable /products.json or no items match your filter).</div>`;
    return;
  }

  el.innerHTML = list
    .slice(0, 60)
    .map((p) => {
      const v0 = p.variants?.[0] || {};
      const price = parseFloat(v0.price || "0");
      const cmp = parseFloat(v0.compare_at_price || "0");
      const disc = cmp > price && cmp > 0 ? Math.round(((cmp - price) / cmp) * 100) : 0;
      const img = p.images?.[0]?.src || "";
      const url = `${storeInfo.origin}/products/${p.handle}`;
      return `
        <a class="prod-card" href="${url}" target="_blank" rel="noopener">
          ${img ? `<img class="prod-thumb" src="${img}" alt="" loading="lazy" />` : `<div class="prod-thumb"></div>`}
          <div class="prod-info">
            <div class="prod-title">${escapeHtml(p.title)}</div>
            <div class="prod-meta">
              <span>${escapeHtml(p.product_type || p.vendor || "Product")} · ${(p.variants || []).length} var</span>
              <span class="prod-price">${fmtPrice(price, storeInfo.currency)}${disc ? `<span class="disc-tag">-${disc}%</span>` : ""}</span>
            </div>
          </div>
        </a>`;
    })
    .join("");

  $("prodFooterNote").textContent = `Showing ${Math.min(list.length, 60)} of ${list.length}`;
}

function escapeHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function loadWatchlist() {
  const { watchlist = [] } = await chrome.storage.local.get("watchlist");
  const box = $("watchlistContainer");
  if (!watchlist.length) {
    box.innerHTML = `<div class="section-intro">No saved stores yet. Click <strong>☆ Save</strong> in the top right while viewing any Shopify store.</div>`;
  } else {
    box.innerHTML = watchlist
      .map(
        (w) => `
        <div class="watch-item">
          <div>
            <a class="watch-link" href="${w.origin}" target="_blank" rel="noopener">${escapeHtml(w.storeName)}</a>
            <div class="watch-sub">${escapeHtml(w.hostname)} · ${escapeHtml(w.themeName)} · ${w.productCount} products</div>
          </div>
          <button class="watch-del" data-host="${escapeHtml(w.hostname)}" title="Remove">✕</button>
        </div>`
      )
      .join("");
    box.querySelectorAll(".watch-del").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const host = btn.dataset.host;
        const { watchlist: cur = [] } = await chrome.storage.local.get("watchlist");
        await chrome.storage.local.set({ watchlist: cur.filter((x) => x.hostname !== host) });
        updateWatchButton();
        loadWatchlist();
      });
    });
  }
  updateWatchButton();
}

async function updateWatchButton() {
  if (!storeInfo) return;
  const { watchlist = [] } = await chrome.storage.local.get("watchlist");
  const exists = watchlist.some((w) => w.hostname === storeInfo.hostname);
  const btn = $("btnWatch");
  btn.textContent = exists ? "★ Saved" : "☆ Save";
  btn.classList.toggle("saved", exists);
}

function updatePlanUI() {
  const badge = $("planBadge");
  badge.textContent = isPro ? "PRO" : "FREE";
  badge.className = `badge ${isPro ? "badge-pro" : "badge-free"}`;
  $("exportLimitNote").textContent = isPro
    ? "Pro: Unlimited products"
    : `Free: up to ${CONFIG.FREE_EXPORT_LIMIT} products`;
}

async function triggerCsvDownload(mode) {
  if (!products.length) {
    showStatus("exportStatus", "No public products found on this store.", true);
    return;
  }
  if (mode === "shopify" && !isPro) {
    showStatus("exportStatus", "Shopify Import CSV is a Pro feature. Exporting Analytics CSV (up to 25 items) or upgrade in Pro tab.", true);
    return;
  }

  let exportList = products;
  if (!isPro && products.length > CONFIG.FREE_EXPORT_LIMIT) {
    exportList = products.slice(0, CONFIG.FREE_EXPORT_LIMIT);
  }

  const csv =
    mode === "shopify"
      ? buildShopifyImportCSV(exportList)
      : buildAnalyticsCSV(exportList, storeInfo.origin, storeInfo.currency);

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const slug = (storeInfo.hostname || "shopify-store").replace(/[^a-z0-9.-]/gi, "_");
  const filename = `${slug}-${mode}-${new Date().toISOString().slice(0, 10)}.csv`;

  await chrome.downloads.download({ url, filename, saveAs: false });
  setTimeout(() => URL.revokeObjectURL(url), 5000);

  const note =
    !isPro && products.length > CONFIG.FREE_EXPORT_LIMIT
      ? `Exported ${exportList.length} of ${products.length} products (Free cap). Upgrade to Pro for unlimited export.`
      : `Exported ${exportList.length} products to ${filename}`;
  showStatus("exportStatus", note, false);
}

async function activateLicense() {
  const key = ($("licenseInput").value || "").trim();
  if (!key) {
    showStatus("licenseStatus", "Please enter your Creem license key.", true);
    return;
  }
  showStatus("licenseStatus", "Validating license key...");

  try {
    const endpoint = CONFIG.LICENSE_PROXY_URL || CONFIG.CREEM_VALIDATE_ENDPOINT;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, instance_name: "ShopLens Chrome Extension" })
    });

    if (res.ok) {
      const data = await res.json();
      if (data.status === "active" || data.valid === true) {
        isPro = true;
        await chrome.storage.local.set({ licenseKey: key, isPro: true });
        updatePlanUI();
        showStatus("licenseStatus", "Pro unlocked! Enjoy unlimited exports and watchlists.");
        return;
      }
    }
    showStatus("licenseStatus", "Invalid or inactive license key. Check your Creem receipt email.", true);
  } catch {
    showStatus("licenseStatus", "Could not reach license server. Check your internet connection.", true);
  }
}

async function init() {
  // Restore license state
  const stored = await chrome.storage.local.get(["isPro", "licenseKey"]);
  isPro = Boolean(stored.isPro);
  if (stored.licenseKey) $("licenseInput").value = stored.licenseKey;
  updatePlanUI();

  // Wire tabs
  document.querySelectorAll(".tab").forEach((t) => {
    t.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((x) => x.classList.remove("active"));
      document.querySelectorAll(".panel").forEach((x) => x.classList.remove("active"));
      t.classList.add("active");
      $(`tab-${t.dataset.tab}`).classList.add("active");
    });
  });

  // Wire sample links
  document.querySelectorAll("[data-open]").forEach((btn) => {
    btn.addEventListener("click", () => chrome.tabs.create({ url: btn.dataset.open }));
  });

  // Wire buttons
  $("btnExportAnalytics").addEventListener("click", () => triggerCsvDownload("analytics"));
  $("btnExportShopify").addEventListener("click", () => triggerCsvDownload("shopify"));
  $("prodSearch").addEventListener("input", renderProducts);
  $("prodSort").addEventListener("change", renderProducts);
  $("btnActivate").addEventListener("click", activateLicense);
  $("btnBuyMonthly").addEventListener("click", () => chrome.tabs.create({ url: CONFIG.CREEM_CHECKOUT_MONTHLY_URL }));
  $("btnBuyYearly").addEventListener("click", () => chrome.tabs.create({ url: CONFIG.CREEM_CHECKOUT_YEARLY_URL }));

  const buildFeedbackPayload = () => {
    const type = $("fbType").value;
    const msg = ($("fbMessage").value || "").trim();
    const email = ($("fbEmail").value || "").trim();
    const attach = $("fbAttachHost").checked;
    const meta = [
      `Version: ShopLens v${CONFIG.VERSION}`,
      `Plan: ${isPro ? "Pro" : "Free"}`,
      attach && storeInfo ? `Store: ${storeInfo.hostname} (Theme: ${storeInfo.themeName})` : null,
      email ? `Reply Email: ${email}` : null
    ].filter(Boolean).join("\n");
    return { type, msg, email, meta };
  };

  $("btnFbSubmit").addEventListener("click", async () => {
    const { type, msg, email, meta } = buildFeedbackPayload();
    if (!msg) return showStatus("fbStatus", "Please describe the issue or suggestion first.", true);

    if (CONFIG.FEEDBACK_ENDPOINT) {
      showStatus("fbStatus", "Sending feedback...");
      try {
        const res = await fetch(CONFIG.FEEDBACK_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ product: "ShopLens", type, message: msg, email, meta })
        });
        if (res.ok) {
          $("fbMessage").value = "";
          return showStatus("fbStatus", "Thank you! Feedback received.");
        }
      } catch {}
    }

    const title = encodeURIComponent(`[${type}] ${msg.slice(0, 60)}`);
    const body = encodeURIComponent(`### Feedback Details\n${msg}\n\n### Context\n${meta}`);
    const label = encodeURIComponent(type === "bug" ? "bug" : "user-feedback");
    chrome.tabs.create({ url: `${CONFIG.GITHUB_ISSUES_URL}?title=${title}&body=${body}&labels=${label}` });
    $("fbMessage").value = "";
    showStatus("fbStatus", "Opened pre-filled feedback form. Thank you for helping improve ShopLens!");
  });

  $("btnFbEmail").addEventListener("click", () => {
    const { type, msg, meta } = buildFeedbackPayload();
    if (!msg) return showStatus("fbStatus", "Please enter your feedback first.", true);
    const subj = encodeURIComponent(`[ShopLens ${type}] Feedback`);
    const body = encodeURIComponent(`${msg}\n\n---\n${meta}`);
    chrome.tabs.create({ url: `mailto:${CONFIG.SUPPORT_EMAIL}?subject=${subj}&body=${body}` });
    showStatus("fbStatus", "Opened email draft.");
  });

  $("btnLoadAll").addEventListener("click", async () => {
    const btn = $("btnLoadAll");
    btn.disabled = true;
    btn.textContent = "Fetching all pages...";
    try {
      const res = await fetchCatalogInTab(activeTabId, "all");
      if (res.products?.length) {
        products = res.products;
        renderOverview(storeInfo, detectApps(storeInfo.corpus), products);
        renderProducts();
        btn.textContent = `Loaded ${products.length} products ✓`;
      } else {
        btn.textContent = "No additional products";
      }
    } catch {
      btn.textContent = "Failed to fetch";
    }
  });

  $("btnWatch").addEventListener("click", async () => {
    const { watchlist = [] } = await chrome.storage.local.get("watchlist");
    const exists = watchlist.some((w) => w.hostname === storeInfo.hostname);
    if (exists) {
      await chrome.storage.local.set({ watchlist: watchlist.filter((w) => w.hostname !== storeInfo.hostname) });
    } else {
      if (!isPro && watchlist.length >= CONFIG.FREE_WATCHLIST_LIMIT) {
        showStatus("exportStatus", `Free watchlist supports up to ${CONFIG.FREE_WATCHLIST_LIMIT} stores. Upgrade to Pro for unlimited.`, true);
        return;
      }
      watchlist.unshift({
        hostname: storeInfo.hostname,
        origin: storeInfo.origin,
        storeName: storeInfo.storeName,
        themeName: storeInfo.themeName,
        productCount: products.length,
        savedAt: Date.now()
      });
      await chrome.storage.local.set({ watchlist });
    }
    loadWatchlist();
  });

  // Inspect active tab
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id || !/^https?:\/\//i.test(tab.url || "")) {
      $("loadingState").hidden = true;
      $("notShopifyState").hidden = false;
      $("storeHost").textContent = "Unsupported page";
      return;
    }

    activeTabId = tab.id;
    $("storeHost").textContent = new URL(tab.url).hostname;

    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: activeTabId },
      world: "MAIN",
      func: inspectPageInMainWorld
    });

    storeInfo = result;
    if (!storeInfo || !storeInfo.isShopify) {
      $("loadingState").hidden = true;
      $("notShopifyState").hidden = false;
      return;
    }

    const apps = detectApps(storeInfo.corpus || "");
    const catalog = await fetchCatalogInTab(activeTabId, "initial");
    products = catalog.products || [];
    bestSellers = catalog.bestSellers || [];

    $("loadingState").hidden = true;
    $("dashboard").hidden = false;
    $("btnWatch").hidden = false;

    renderOverview(storeInfo, apps, products);
    renderApps(apps);
    renderProducts();
    loadWatchlist();
  } catch (err) {
    $("loadingState").hidden = true;
    $("notShopifyState").hidden = false;
    $("notShopifyMsg").textContent = `Could not inspect this page (${err.message || "restricted browser page"}). Open a live Shopify store and try again.`;
  }
}

init();
