// Saca las mismas capturas de siempre, del prototipo o de la app, para ponerlas lado a lado.
//   node capturas.js http://localhost:4130/# salida-prototipo
//   node capturas.js http://localhost:5173  salida-app
//   node capturas.js http://localhost:5173  salida-app 390x844   (una sola medida)
const fs = require('fs');
const path = require('path');
const { PANTALLAS, TAMANOS, chromium, direccion, contexto } = require('./pantallas');

const [base, salida, medida] = process.argv.slice(2);
if (!base || !salida) {
  console.error('Uso: node capturas.js <url> <carpeta> [medida]');
  process.exit(1);
}
fs.mkdirSync(salida, { recursive: true });

const foto = (g, nombre, fullPage = false) =>
  g.screenshot({ path: path.join(salida, nombre + '.jpg'), type: 'jpeg', quality: 72, fullPage });

// Baja hasta el final para que se disparen las entradas y carguen las imágenes, y vuelve arriba.
const recorrer = (g) =>
  g.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 70));
    }
    scrollTo(0, 0);
  });

const pantallas = async (navegador, t) => {
  const c = await contexto(navegador, t);
  const g = await c.newPage();
  g.on('pageerror', (e) => console.log(t.join('x'), 'ERROR', e.message));
  for (const p of PANTALLAS) {
    await g.goto('about:blank');
    await g.goto(direccion(base, p));
    await g.waitForTimeout(1400);
    await recorrer(g);
    await g.waitForTimeout(700);
    await foto(g, `${t.join('x')}_${p[0]}`, true);
  }
  await c.close();
};

const cruce = async (navegador, t) => {
  const c = await contexto(navegador, t);
  const g = await c.newPage();
  await g.goto(direccion(base, PANTALLAS[0]));
  await g.waitForTimeout(1500);
  // El cruce dura 1.5 pantallas de scroll: 0 es el torii quieto y 1 el destacado abierto.
  for (const paso of [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1]) {
    await g.evaluate((p) => scrollTo(0, innerHeight * 1.5 * p), paso);
    await g.waitForTimeout(900);
    await foto(g, `cruce_${t.join('x')}_${String(paso * 100).padStart(3, '0')}`);
  }
  await g.evaluate(() => document.querySelector('.card').scrollIntoView({ block: 'center' }));
  await g.waitForTimeout(700);
  await g.click('.card');
  await g.waitForTimeout(1200);
  await foto(g, `ficha_${t.join('x')}`);
  await c.close();
};

(async () => {
  const navegador = await chromium.launch({ args: ['--no-sandbox'] });
  for (const t of TAMANOS.filter((x) => !medida || x.join('x') === medida)) {
    await Promise.all([pantallas(navegador, t), cruce(navegador, t)]);
    console.log('listo', t.join('x'));
  }
  await navegador.close();
})();
