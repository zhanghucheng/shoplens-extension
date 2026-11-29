// Injected into the active tab ONLY on user click (activeTab permission).
// Extracts Shopify store metadata, theme info, script/DOM signatures, and public catalog JSON.

export function inspectPageInMainWorld() {
  const win = window;
  const doc = document;

  const html = doc.documentElement ? doc.documentElement.innerHTML : "";
  const scripts = Array.from(doc.querySelectorAll("script[src]")).map((s) => s.src);
  const links = Array.from(doc.querySelectorAll("link[href]")).map((l) => l.href);
  const inlineScripts = Array.from(doc.querySelectorAll("script:not([src])"))
    .map((s) => s.textContent || "")
    .join("\n")
    .slice(0, 120000);

  const hasShopifyGlobal = typeof win.Shopify === "object" && win.Shopify !== null;
  const hasShopifyCdn =
    scripts.some((s) => /cdn\.shopify\.com|\/cdn\/shop\//i.test(s)) ||
    links.some((l) => /cdn\.shopify\.com|\/cdn\/shop\//i.test(l)) ||
    /Shopify\.theme|shopify-section/i.test(html.slice(0, 60000));

  const isShopify = Boolean(hasShopifyGlobal || hasShopifyCdn);

  const shopifyObj = hasShopifyGlobal ? win.Shopify : {};
  const themeObj = shopifyObj.theme || {};
  const currencyObj = shopifyObj.currency || {};

  // Parse theme from inline script if window.Shopify.theme is absent
  let themeName = themeObj.name || null;
  let themeId = themeObj.id || null;
  if (!themeName) {
    const m = inlineScripts.match(/Shopify\.theme\s*=\s*(\{[^}]+\})/);
    if (m) {
      try {
        const parsed = JSON.parse(m[1]);
        themeName = parsed.name || null;
        themeId = parsed.id || null;
      } catch (_) {}
    }
  }

  const metaTitle =
    doc.querySelector('meta[property="og:site_name"]')?.content ||
    doc.title ||
    location.hostname;

  const metaDesc =
    doc.querySelector('meta[name="description"]')?.content ||
    doc.querySelector('meta[property="og:description"]')?.content ||
    "";

  // Extract social links
  const allAnchors = Array.from(doc.querySelectorAll("a[href]")).map((a) => a.href);
  const findSocial = (rx) => allAnchors.find((u) => rx.test(u)) || null;
  const socials = {
    instagram: findSocial(/instagram\.com\/(?!p\/|reel\/)/i),
    tiktok: findSocial(/tiktok\.com\/@/i),
    facebook: findSocial(/facebook\.com\/(?!sharer)/i),
    youtube: findSocial(/youtube\.com\/(@|channel|c\/)/i),
    pinterest: findSocial(/pinterest\.com\//i)
  };

  // Build searchable corpus for app detection
  const corpus = [
    scripts.join("\n"),
    links.join("\n"),
    inlineScripts.slice(0, 80000),
    Array.from(doc.querySelectorAll("[id],[class]"))
      .slice(0, 400)
      .map((el) => `${el.id} ${typeof el.className === "string" ? el.className : ""}`)
      .join(" ")
  ]
    .join("\n")
    .toLowerCase();

  return {
    isShopify,
    origin: location.origin,
    hostname: location.hostname,
    url: location.href,
    storeName: metaTitle.trim(),
    description: metaDesc.trim().slice(0, 220),
    shopDomain: shopifyObj.shop || location.hostname,
    currency: currencyObj.active || shopifyObj.currency?.active || "USD",
    country: shopifyObj.country || "",
    locale: shopifyObj.locale || doc.documentElement.lang || "en",
    themeName: themeName || "Custom / Undetected",
    themeId: themeId ? String(themeId) : null,
    socials,
    corpus
  };
}
