/*
 * NOIR Café front-end configuration.
 * Keep API_BASE_URL empty to run the complete local demo with browser storage.
 * When deploying the optional Cloudflare Worker, paste its public workers.dev URL here.
 */
window.NOIR_CONFIG = Object.freeze({
  API_BASE_URL: 'https://noir-cafe-api.game-developer-mb.workers.dev',
  CAFE_NAME: 'NOIR Café',
  CURRENCY: 'تومان',
  SERVICE_FEE_PERCENT: 5,
  LOCAL_DEMO_ADMIN_PIN: '2468'
});
