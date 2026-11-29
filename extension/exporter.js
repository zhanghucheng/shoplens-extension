// RFC-4180 CSV builders for Clean Analytics CSV and Official Shopify Product Import CSV

function esc(val) {
  const s = val == null ? "" : String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function stripHtml(html) {
  if (!html) return "";
  return String(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildAnalyticsCSV(products, origin, currency = "USD") {
  const headers = [
    "Product ID",
    "Title",
    "Handle",
    "Vendor",
    "Product Type",
    "Price",
    "Compare At Price",
    "Discount %",
    "Currency",
    "Available",
    "Variants Count",
    "First SKU",
    "Tags",
    "Published At",
    "Product URL",
    "Main Image URL"
  ];

  const rows = [headers.map(esc).join(",")];

  for (const p of products) {
    const v0 = (p.variants && p.variants[0]) || {};
    const price = parseFloat(v0.price || "0") || 0;
    const compareAt = parseFloat(v0.compare_at_price || "0") || 0;
    const discountPct =
      compareAt > price && compareAt > 0
        ? Math.round(((compareAt - price) / compareAt) * 100)
        : 0;
    const available = (p.variants || []).some((v) => v.available !== false);
    const tags = Array.isArray(p.tags) ? p.tags.join("; ") : String(p.tags || "");
    const img = (p.images && p.images[0] && p.images[0].src) || "";
    const url = `${origin}/products/${p.handle}`;

    rows.push(
      [
        p.id,
        p.title,
        p.handle,
        p.vendor || "",
        p.product_type || "",
        price.toFixed(2),
        compareAt > 0 ? compareAt.toFixed(2) : "",
        discountPct > 0 ? `${discountPct}%` : "",
        currency,
        available ? "Yes" : "No",
        (p.variants || []).length,
        v0.sku || "",
        tags,
        (p.published_at || p.created_at || "").slice(0, 10),
        url,
        img
      ]
        .map(esc)
        .join(",")
    );
  }

  // Add UTF-8 BOM so Excel opens international characters cleanly
  return "\uFEFF" + rows.join("\r\n");
}

export function buildShopifyImportCSV(products) {
  const headers = [
    "Handle",
    "Title",
    "Body (HTML)",
    "Vendor",
    "Type",
    "Tags",
    "Published",
    "Option1 Name",
    "Option1 Value",
    "Option2 Name",
    "Option2 Value",
    "Option3 Name",
    "Option3 Value",
    "Variant SKU",
    "Variant Grams",
    "Variant Inventory Policy",
    "Variant Fulfillment Service",
    "Variant Price",
    "Variant Compare At Price",
    "Variant Requires Shipping",
    "Variant Taxable",
    "Image Src",
    "Image Position",
    "Status"
  ];

  const rows = [headers.map(esc).join(",")];

  for (const p of products) {
    const options = p.options || [];
    const variants = p.variants && p.variants.length ? p.variants : [{}];
    const images = p.images || [];
    const tags = Array.isArray(p.tags) ? p.tags.join(", ") : String(p.tags || "");

    variants.forEach((v, idx) => {
      const isFirst = idx === 0;
      const img = images[idx] || (isFirst ? images[0] : null);
      rows.push(
        [
          p.handle,
          isFirst ? p.title : "",
          isFirst ? stripHtml(p.body_html || "").slice(0, 4000) : "",
          isFirst ? p.vendor || "" : "",
          isFirst ? p.product_type || "" : "",
          isFirst ? tags : "",
          isFirst ? "TRUE" : "",
          options[0]?.name || "Title",
          v.option1 || "Default Title",
          options[1]?.name || "",
          v.option2 || "",
          options[2]?.name || "",
          v.option3 || "",
          v.sku || "",
          v.grams || 0,
          "deny",
          "manual",
          v.price || "0.00",
          v.compare_at_price || "",
          v.requires_shipping !== false ? "TRUE" : "FALSE",
          v.taxable !== false ? "TRUE" : "FALSE",
          img?.src || "",
          img ? idx + 1 : "",
          isFirst ? "active" : ""
        ]
          .map(esc)
          .join(",")
      );
    });
  }

  return "\uFEFF" + rows.join("\r\n");
}
