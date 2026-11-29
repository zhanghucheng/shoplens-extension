// ShopLens Configuration — Update checkout URL & Creem product settings before publishing
export const CONFIG = {
  APP_NAME: "ShopLens",
  VERSION: "1.0.0",
  FREE_EXPORT_LIMIT: 25,
  FREE_WATCHLIST_LIMIT: 3,
  // Creem.io reusable Payment Links (Test Mode; switch to Live Mode URLs after KYC approval)
  CREEM_CHECKOUT_MONTHLY_URL: "https://www.creem.io/test/payment/prod_6dMlkkJsyMGwkcV0pUavtN",
  CREEM_CHECKOUT_YEARLY_URL: "https://www.creem.io/test/payment/prod_3BJvyPrg8cO9ty5hPyUYWE",
  // Creem license validation endpoint (Test Mode)
  CREEM_VALIDATE_ENDPOINT: "https://test-api.creem.io/v1/licenses/validate",
  // Optional: set your own lightweight Cloudflare Worker proxy URL for Creem API key security
  LICENSE_PROXY_URL: "",
  LANDING_URL: "https://zhanghucheng.github.io/shoplens-extension/",
  GITHUB_ISSUES_URL: "https://github.com/zhanghucheng/shoplens-extension/issues/new",
  // Optional: set a Formspree / Cloudflare Worker URL to accept direct POST feedback without leaving the extension
  FEEDBACK_ENDPOINT: "",
  SUPPORT_EMAIL: "support@shoplens.app"
};
