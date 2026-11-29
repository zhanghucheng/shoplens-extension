// Signature database of 50+ popular Shopify apps, pixels, and infrastructure tools
export const SHOPIFY_APPS_DB = [
  // Email & SMS Marketing
  { name: "Klaviyo", category: "Email & SMS", patterns: ["klaviyo.com", "static.klaviyo.com", "_learnq"] },
  { name: "Omnisend", category: "Email & SMS", patterns: ["omnisend.com", "omnisnippet1.com"] },
  { name: "Mailchimp", category: "Email & SMS", patterns: ["chimpstatic.com", "mailchimp.com"] },
  { name: "Privy", category: "Email & SMS", patterns: ["privy.com", "widget.privy.com"] },
  { name: "Attentive", category: "Email & SMS", patterns: ["attn.tv", "attentivemobile.com"] },
  { name: "Postscript SMS", category: "Email & SMS", patterns: ["postscript.io", "sdk.postscript.io"] },
  { name: "SMSBump / Yotpo SMS", category: "Email & SMS", patterns: ["smsbump.com"] },
  { name: "PushOwl", category: "Email & SMS", patterns: ["pushowl.com"] },

  // Reviews & UGC
  { name: "Judge.me", category: "Reviews & UGC", patterns: ["judge.me", "cdn.judge.me", "jdgm"] },
  { name: "Loox Reviews", category: "Reviews & UGC", patterns: ["loox.io", "loox-reviews"] },
  { name: "Yotpo Reviews", category: "Reviews & UGC", patterns: ["yotpo.com", "staticw2.yotpo.com"] },
  { name: "Stamped.io", category: "Reviews & UGC", patterns: ["stamped.io", "cdn1.stamped.io"] },
  { name: "Okendo", category: "Reviews & UGC", patterns: ["okendo.io", "d3hw6dc1ow8pp2.cloudfront.net"] },
  { name: "AliReviews", category: "Reviews & UGC", patterns: ["alireviews.io", "fireapps.io"] },
  { name: "Fera Reviews", category: "Reviews & UGC", patterns: ["fera.ai"] },
  { name: "Trustpilot", category: "Reviews & UGC", patterns: ["trustpilot.com", "widget.trustpilot.com"] },

  // Upsell, Conversion & Loyalty
  { name: "ReConvert", category: "Upsell & Loyalty", patterns: ["reconvert.io", "stilyoapps.com"] },
  { name: "Zipify", category: "Upsell & Loyalty", patterns: ["zipify.com", "zipifypages"] },
  { name: "Bold Commerce", category: "Upsell & Loyalty", patterns: ["boldapps.net", "boldcommerce.com"] },
  { name: "Smile.io Loyalty", category: "Upsell & Loyalty", patterns: ["smile.io", "sweettooth.io"] },
  { name: "LoyaltyLion", category: "Upsell & Loyalty", patterns: ["loyaltylion.net", "loyaltylion.com"] },
  { name: "Vitals", category: "Upsell & Loyalty", patterns: ["vitals.co", "cdn.vitals.co"] },
  { name: "Hextom Bars", category: "Upsell & Loyalty", patterns: ["hextom.com"] },
  { name: "Fomo", category: "Upsell & Loyalty", patterns: ["fomo.com", "load.fomo.com"] },
  { name: "Rebuy Engine", category: "Upsell & Loyalty", patterns: ["rebuyengine.com"] },
  { name: "Frequently Bought Together", category: "Upsell & Loyalty", patterns: ["codeblackbelt.com"] },

  // Subscriptions & Payments / BNPL
  { name: "Recharge Subscriptions", category: "Subscriptions & BNPL", patterns: ["rechargeapps.com", "rechargepayments.com"] },
  { name: "Skio Subscriptions", category: "Subscriptions & BNPL", patterns: ["skio.com"] },
  { name: "Appstle Subscriptions", category: "Subscriptions & BNPL", patterns: ["appstle.com"] },
  { name: "Klarna", category: "Subscriptions & BNPL", patterns: ["klarna.com", "klarnacdn.net"] },
  { name: "Afterpay / Clearpay", category: "Subscriptions & BNPL", patterns: ["afterpay.com", "static.afterpay.com"] },
  { name: "Affirm", category: "Subscriptions & BNPL", patterns: ["affirm.com", "cdn1.affirm.com"] },
  { name: "Sezzle", category: "Subscriptions & BNPL", patterns: ["sezzle.com", "widget.sezzle.com"] },
  { name: "Shop Pay", category: "Subscriptions & BNPL", patterns: ["shop.app", "shopify-payment-button"] },

  // Page Builders & Storefront
  { name: "PageFly", category: "Page Builder & UI", patterns: ["pagefly.io", "__pagefly"] },
  { name: "GemPages", category: "Page Builder & UI", patterns: ["gempages.net", "d1um8515vdn9kb.cloudfront.net"] },
  { name: "Shogun", category: "Page Builder & UI", patterns: ["getshogun.com", "shogun-root"] },
  { name: "EComposer", category: "Page Builder & UI", patterns: ["ecomposer.io"] },
  { name: "Weglot Translate", category: "Page Builder & UI", patterns: ["weglot.com", "cdn.weglot.com"] },
  { name: "Langify", category: "Page Builder & UI", patterns: ["langify-app.com"] },
  { name: "Boost AI Search", category: "Page Builder & UI", patterns: ["boostcommerce.net", "boost-pfs"] },

  // Customer Support & Chat
  { name: "Gorgias", category: "Support & Chat", patterns: ["gorgias.chat", "gorgias.io"] },
  { name: "Tidio Chat", category: "Support & Chat", patterns: ["tidio.co", "code.tidio.co"] },
  { name: "Zendesk", category: "Support & Chat", patterns: ["zdassets.com", "zendesk.com"] },
  { name: "Intercom", category: "Support & Chat", patterns: ["intercom.io", "intercomcdn.com"] },
  { name: "Shopify Inbox", category: "Support & Chat", patterns: ["shopify-chat", "inbox.shopify.com"] },
  { name: "AfterShip Tracking", category: "Support & Chat", patterns: ["aftership.com", "am-assets.aftership.com"] },
  { name: "ParcelPanel", category: "Support & Chat", patterns: ["parcelpanel.com"] },

  // Ads, Analytics & Tracking Pixels
  { name: "Meta Pixel (Facebook)", category: "Ads & Analytics", patterns: ["connect.facebook.net", "fbevents.js", "fbq("] },
  { name: "TikTok Pixel", category: "Ads & Analytics", patterns: ["analytics.tiktok.com", "ttq.load"] },
  { name: "Google Tag Manager", category: "Ads & Analytics", patterns: ["googletagmanager.com/gtm.js"] },
  { name: "Google Analytics 4", category: "Ads & Analytics", patterns: ["googletagmanager.com/gtag/js", "google-analytics.com"] },
  { name: "Pinterest Tag", category: "Ads & Analytics", patterns: ["s.pinimg.com/ct/core.js", "pintrk("] },
  { name: "Snapchat Pixel", category: "Ads & Analytics", patterns: ["sc-static.net/scevent.min.js"] },
  { name: "Hotjar", category: "Ads & Analytics", patterns: ["static.hotjar.com"] },
  { name: "Microsoft Clarity", category: "Ads & Analytics", patterns: ["clarity.ms/tag"] },
  { name: "Triple Whale", category: "Ads & Analytics", patterns: ["triplewhale.com", "api.config-security.com"] }
];
