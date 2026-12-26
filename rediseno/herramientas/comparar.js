// Compara medidas y animaciones del prototipo contra la app, clase por clase.
//   node comparar.js http://localhost:4130/# http://localhost:5173
// Sirve porque la app usa las mismas clases que el prototipo. No compara textos ni datos.
const { PANTALLAS, TAMANOS, chromium, direccion, contexto } = require('./pantallas');

const [referencia, app, solo] = process.argv.slice(2);
if (!referencia || !app) {
  console.error('Uso: node comparar.js <url del prototipo> <url de la app> [pantalla]');
  process.exit(1);
}

const PIEZAS = `.yt .nav .logo .logo>i .ln>a .ib .me .out .tabbar .tabbar>a .dock .dock>em .btn.red .btn.wh .btn.bk .btn.gl
.gate .stage .hero>.sun .hero>.yume .tori .ch.on .ch.on:nth-of-type(3)>div>img .copy .copy>h1 .copy>p .pets>i .spot .tx>h2 .tx>p .rank .pst .dots .dots>button
.tape .tape>div>span .sec .sh>h2 .big .more .rail .card .card>.cv .card>b .card>small .rb .papel .book .bk3 .hoja>img .tapa .lomo .book>b
.revs .rev .rev>.art .rev:first-child>.rm>.q .rk>strong .who .who>i .like .ft .ola .ola>img .sol .ola>.tor .fg .cr
.ban .ban>.ka .ban>.w>h1 .ban>.w>p .bp .ml .ml>.seg .seg>button .seg>.ind .gr .h3 .usg .us .us>a>i .fol
.bus .bus>input .nl2 .ck .ck>u .lss .aba .aba>.cv .lss>li>a>b .lde>h1 .top>li>a .top>li>a>strong .top>li>a>.cv
.rsn .rsn>.w .rcv .rsn>.w>div>h1 .rsn>.w>div>.q .cms .cmt .cmt>i .snd .snd>input .dos .dos>*
.pf .pfw .tilt .tcg .tcg>.tk .tcg>.sun .avt .tb>b .foil .pft>h1 .pft>dl .pft>dl>div>dd .pft>dl>div>dt .num>h2 .est .est>i ul.lg .tri .tri>p>b
.its .it .ia .ib3 .icv .itx>h2 .est2 .est2>b .pr>b .eps .eps>i .iac .pt .ex .fm .stp
.ing .esc .esc>.sun .esc>.tori .par.a .par.b .cja .cja>form.on>h1 .cja>form.on`.split(/\s+/);

const PROPIEDADES = `display position color background-color font-family font-size font-weight line-height letter-spacing word-spacing text-transform
text-align writing-mode padding-top padding-right padding-bottom padding-left margin-top margin-bottom gap grid-template-columns border-top-width
border-top-left-radius border-bottom-right-radius box-shadow opacity filter backdrop-filter clip-path object-fit object-position aspect-ratio
min-height max-width overflow-x overflow-y z-index visibility animation-name animation-duration animation-delay animation-timing-function
transition-property transition-duration transition-delay transition-timing-function transform-origin rotate`.split(/\s+/);

// Piezas de tamaño fijo: en estas también se mide ancho y alto. En el resto depende de los datos.
const FIJAS = `.nav .tabbar .dock .stage .hero>.sun .tori .ch.on .pst .card>.cv .bk3 .ban .bp .avt .tilt .icv .rcv .ola .sol .ola>.tor .top>li>a>.cv
.ck>u .us>a>i .cmt>i .who>i .est .esc>.sun .esc>.tori .par.a`.split(/\s+/);

// Medidas en px que dependen de cuántos datos hay: se miran, pero con margen o se saltean.
const SALTEAR = { '.gr': ['grid-template-columns'], '.lss': ['grid-template-columns'], '.usg': ['grid-template-columns'], '.spot': ['clip-path', 'opacity'] };

const leer = async (navegador, url, t) => {
  const c = await contexto(navegador, t);
  const g = await c.newPage();
  await g.goto(url);
  await g.waitForTimeout(1600);
  const r = await g.evaluate(
    ([piezas, props, fijas]) => {
      const o = {};
      for (const q of piezas) {
        const e = document.querySelector(q);
        if (!e) continue;
        const s = getComputedStyle(e);
        o[q] = Object.fromEntries(props.map((p) => [p, s.getPropertyValue(p)]));
        if (fijas.includes(q)) {
          o[q].width = e.offsetWidth + 'px';
          o[q].height = e.offsetHeight + 'px';
        }
        // El origen se pasa a porcentaje: en px cambia con el largo de la página.
        const [ox, oy] = s.transformOrigin.split(' ').map(parseFloat);
        const pct = (v, total) => (total ? Math.round((v / total) * 100) : 0);
        o[q]['transform-origin'] = `${pct(ox, e.offsetWidth)}% ${pct(oy, e.offsetHeight)}%`;
      }
      o['(página)'] = { desborda: String(document.documentElement.scrollWidth > innerWidth) };
      return o;
    },
    [PIEZAS, PROPIEDADES, FIJAS],
  );
  await c.close();
  return r;
};

// Medio píxel de diferencia es redondeo del navegador. En tiempos, opacidades y proporciones no se perdona nada.
const igual = (a = '', b = '') => {
  if (a === b) return true;
  const partes = (x) => x.match(/-?\d+(\.\d+)?(px)?/g) || [];
  const molde = (x) => x.replace(/-?\d+(\.\d+)?/g, '#');
  const [x, y] = [partes(a), partes(b)];
  return (
    molde(a) === molde(b) &&
    x.length === y.length &&
    x.every((v, k) => Math.abs(parseFloat(v) - parseFloat(y[k])) <= (v.endsWith('px') ? 0.6 : 0.005))
  );
};

(async () => {
  const navegador = await chromium.launch({ args: ['--no-sandbox'] });
  let revisadas = 0;
  let distintas = 0;
  const medida = async (t) => {
    for (const p of PANTALLAS.filter((x) => !solo || x[0] === solo)) {
      const [a, b] = await Promise.all([
        leer(navegador, direccion(referencia, p), t),
        leer(navegador, direccion(app, p), t),
      ]);
      for (const pieza of Object.keys(a)) {
        if (!b[pieza]) {
          distintas++;
          console.log(`${t.join('x')} ${p[0]}: falta ${pieza}`);
          continue;
        }
        revisadas++;
        for (const prop of Object.keys(a[pieza])) {
          if ((SALTEAR[pieza] || []).includes(prop) || igual(a[pieza][prop], b[pieza][prop])) continue;
          distintas++;
          console.log(`${t.join('x')} ${p[0]} ${pieza} ${prop}: "${a[pieza][prop]}" en el diseño, "${b[pieza][prop]}" en la app`);
        }
      }
    }
  };
  // De a tres medidas por vez: más rápido sin ahogar la máquina.
  for (let i = 0; i < TAMANOS.length; i += 3) await Promise.all(TAMANOS.slice(i, i + 3).map(medida));
  console.log(`${revisadas} piezas comparadas, ${distintas} diferencias`);
  await navegador.close();
  process.exitCode = distintas ? 1 : 0;
})();
