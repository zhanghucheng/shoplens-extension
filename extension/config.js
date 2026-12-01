// ShopLens Configuration — Update checkout URL & Creem product settings before publishing
export const CONFIG = {
  APP_NAME: "ShopLens",
  VERSION: "1.0.0",
  FREE_EXPORT_LIMIT: 25,
  FREE_WATCHLIST_LIMIT: 3,
  // Creem.io reusable Payment Links (Live Mode)
  CREEM_CHECKOUT_MONTHLY_URL: "https://www.creem.io/payment/prod_7ZDOWSBeotpId5KS1ewANf",
  CREEM_CHECKOUT_YEARLY_URL: "https://www.creem.io/payment/prod_5poKfFLgqibzw3RchlQg3y",
  // Creem license validation endpoint (Live Mode)
  CREEM_VALIDATE_ENDPOINT: "https://api.creem.io/v1/licenses/validate",
  // Optional: set your own lightweight Cloudflare Worker proxy URL for Creem API key security
  LICENSE_PROXY_URL: "",
  LANDING_URL: "https://shoplens.meloza.app/",
  GITHUB_ISSUES_URL: "https://github.com/zhanghucheng/shoplens-extension/issues/new",
  // Optional: set a Formspree / Cloudflare Worker URL to accept direct POST feedback without leaving the extension
  FEEDBACK_ENDPOINT: "",
  SUPPORT_EMAIL: "support@meloza.app"
};
