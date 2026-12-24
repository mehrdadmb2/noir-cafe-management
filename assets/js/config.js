/* NOIR Café · public demo configuration
 * DEMO_MODE is intentionally enabled for the university showcase. Do not use
 * public admin access or demo payment flows with real customer or payment data.
 */
window.NOIR_CONFIG = Object.freeze({
  API_BASE_URL: 'https://noir-cafe-api.game-developer-mb.workers.dev',
  REPOSITORY_URL: 'https://github.com/mehrdadmb2/noir-cafe-management',
  SITE_URL: 'https://mehrdadmb2.github.io/noir-cafe-management/',
  SERVICE_FEE_PERCENT: 5,
  DEMO_MODE: true,
  LOCAL_DEMO_FALLBACK: true,
  API_TIMEOUT_MS: 4800,
  REFRESH_INTERVAL_MS: 25000,
  ANIMATION_PROFILE: 'auto'
});
