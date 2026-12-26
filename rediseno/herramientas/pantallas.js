// Pantallas del prototipo y su ruta en la app. Las que llevan id se completan con variables de entorno.
const { USUARIO = 'sofi_k', LISTA = 'TOKEN', RESENA = '1' } = process.env;

const PANTALLAS = [
  ['inicio', '/'],
  ['catalogo', '/catalog'],
  ['buscar', '/search'],
  ['feed', '/feed'],
  ['listas', '/lists'],
  ['lista', `/l/${LISTA}`],
  ['resena', `/reviews/${RESENA}`],
  ['mi-lista', '/my-list'],
  ['perfil', '/profile'],
  ['usuario', `/profile/${USUARIO}`],
  ['seguridad', '/settings/security'],
  ['ingreso', '/login'],
];

const TAMANOS = [
  [1920, 1080],
  [1366, 768],
  [820, 1180],
  [390, 844],
  [320, 568],
  [844, 390],
];

let playwright;
try {
  playwright = require('playwright');
} catch {
  console.error('Falta Playwright: npm init -y && npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}

// El prototipo navega con #pantalla; la app, con rutas reales. Se distingue por la barra final "/#".
const direccion = (base, [nombre, ruta]) =>
  base.endsWith('#') ? base + nombre : base.replace(/\/$/, '') + ruta;

const contexto = async (navegador, [ancho, alto], extra = {}) => {
  const celular = ancho <= 430 || alto <= 430;
  const c = await navegador.newContext({
    viewport: { width: ancho, height: alto },
    isMobile: celular,
    hasTouch: celular,
    ...extra,
  });
  const { TOKEN, USER_JSON } = process.env;
  if (TOKEN) {
    await c.addInitScript(
      ([t, u]) => {
        localStorage.setItem('token', t);
        if (u) localStorage.setItem('user', u);
      },
      [TOKEN, USER_JSON],
    );
  }
  return c;
};

module.exports = { PANTALLAS, TAMANOS, chromium: playwright.chromium, direccion, contexto };
