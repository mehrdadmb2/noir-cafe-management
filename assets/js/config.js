/*
 * NOIR Café public front-end configuration.
 * The API URL is public by design; ADMIN_KEY and all other secrets stay in Cloudflare.
 * Set API_BASE_URL to an empty string only when intentionally using localStorage demo mode.
 */
window.NOIR_CONFIG = Object.freeze({
  API_BASE_URL: 'https://noir-cafe-api.game-developer-mb.workers.dev',
  CAFE_NAME: 'NOIR Café',
  CURRENCY: 'تومان',
  SERVICE_FEE_PERCENT: 5,
  LOCAL_DEMO_ADMIN_PIN: '2468'
});
