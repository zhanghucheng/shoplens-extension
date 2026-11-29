# Chrome Web Store Listing Copy — ShopLens

## Extension Name (max 45 chars recommended)
`ShopLens — Shopify Store Inspector & CSV Exporter`

## Short Description (max 132 chars)
`Inspect any Shopify store's theme, 50+ installed apps, best-sellers, pricing insights, and export product catalogs to CSV in 1 click.`

## Category
`Shopping` or `Workflow & Planning`

## Detailed Description (SEO Optimized)
Uncover what powers winning Shopify stores in one click — without bloated dashboards or intrusive background tracking.

ShopLens is a lightweight, privacy-first Chrome extension built for Shopify merchants, dropshippers, DTC founders, and e-commerce agencies.

WHAT YOU CAN DO WITH SHOPLENS:
• Instant Store & Theme Detection — Verify if any website runs on Shopify and reveal its active theme name, theme ID, currency, and locale.
• 50+ Shopify App & Pixel Detector — Automatically detect installed apps across Email/SMS (Klaviyo, Omnisend, Privy), Reviews (Loox, Judge.me, Yotpo, Okendo), Upsell/Loyalty (Recharge, Rebuy, Smile.io), Page Builders (PageFly, GemPages), Support (Gorgias, Tidio), and Tracking Pixels (Meta, TikTok, GA4, Triple Whale).
• Best-Sellers & Pricing Analytics — View live best-selling products, newest launches, min/median/max price range, and active discount percentages.
• 1-Click CSV Export — Export clean Analytics CSVs (Excel-ready UTF-8) or official Shopify Product Import CSVs (Pro) with SKUs, variants, tags, and image URLs.
• Competitor Watchlist — Bookmark stores locally for fast re-checks.

PRIVACY FIRST:
ShopLens only runs when you explicitly click the extension icon. It requires zero broad background permissions and never tracks your browsing history.

## Permission Justifications (Paste directly into Chrome Web Store Privacy Practices tab)
- **activeTab**: Required to inspect the current storefront page's public Shopify metadata and public `/products.json` catalog only when the user clicks the extension icon.
- **scripting**: Required to read public storefront theme variables (`window.Shopify`) and script tags on the active tab upon user click.
- **storage**: Used exclusively to persist the user's local competitor watchlist and optional Pro license status on-device.
- **downloads**: Used exclusively to download CSV files generated locally when the user clicks "Export CSV".
- **Single Purpose Statement**: Inspect public Shopify storefronts for theme, installed apps, and product catalog data, and export that catalog to CSV.
