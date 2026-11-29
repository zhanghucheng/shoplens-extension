// ShopLens Configuration — Update checkout URL & Creem product settings before publishing
export const CONFIG = {
  APP_NAME: "ShopLens",
  VERSION: "1.0.0",
  FREE_EXPORT_LIMIT: 25,
  FREE_WATCHLIST_LIMIT: 3,
  // Replace with your live Creem.io checkout link after creating your product
  CREEM_CHECKOUT_MONTHLY_URL: "https://www.creem.io/payment/YOUR_SHOPLENS_MONTHLY_ID",
  CREEM_CHECKOUT_YEARLY_URL: "https://www.creem.io/payment/YOUR_SHOPLENS_YEARLY_ID",
  // Creem license validation endpoint (https://docs.creem.io/api-reference/endpoint/validate-license)
  CREEM_VALIDATE_ENDPOINT: "https://api.creem.io/v1/licenses/validate",
  // Optional: set your own lightweight Cloudflare Worker proxy URL for Creem API key security
  LICENSE_PROXY_URL: "",
  LANDING_URL: "https://YOUR_GITHUB_USERNAME.github.io/shoplens-extension/",
  SUPPORT_EMAIL: "support@shoplens.app"
};
