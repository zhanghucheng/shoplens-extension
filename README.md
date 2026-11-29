# ShopLens — Shopify Store Inspector & CSV Exporter

A privacy-first Chrome Extension (Manifest V3) for e-commerce operators, DTC founders, and dropshippers to inspect any Shopify store's theme, 50+ installed apps, best-sellers, pricing range, and export clean CSVs in one click.

## Features
- **Instant Shopify & Theme Detection**: Reveals theme name, theme ID, store currency, country, and social profiles.
- **50+ App & Pixel Signatures**: Detects Klaviyo, Judge.me, Loox, Yotpo, Recharge, Gorgias, PageFly, Meta Pixel, TikTok Pixel, Triple Whale, Klarna, and more.
- **Best-Sellers & Catalog Explorer**: Search, sort by best-selling / newest / price, and paginate full product catalogs.
- **1-Click CSV Export**: Clean Excel-ready Analytics CSV (Free up to 25 items) + Official Shopify Product Import CSV & Unlimited Export (Pro).
- **Minimal Permissions**: Uses `activeTab` + `scripting` on click only — zero `<all_urls>` host permissions for fast Chrome Web Store approval.

## Local Testing in Chrome
1. Open `chrome://extensions` in Chrome / Edge / Arc.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select the `extension/` folder.
4. Visit any Shopify storefront (e.g. `allbirds.com`, `gymshark.com`) and click the **ShopLens** toolbar icon.

## Packaging for Chrome Web Store
Run `./scripts/package.sh` to build `dist/shoplens-chrome-v1.0.0.zip`.

## Monetization Setup (Creem.io MoR)
1. Create a Free + Pro product ($19/mo, $149/yr) on [Creem.io](https://www.creem.io/) with License Keys enabled.
2. Update `extension/config.js` with your Creem checkout URLs.
3. Enable GitHub Pages on this repository (`Settings → Pages → main branch → /docs`) to host the live landing page and Privacy Policy at `$0/month`.
