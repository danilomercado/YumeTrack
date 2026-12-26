# YumeTrack: plan para pasar el diseño "cruzar el torii" a la app, tal cual

Diseño aprobado: https://claude.ai/artifact/WXVp6EwMcypU4V4Z9C9f2L (24/12/2026). Código base: `danilomercado/YumeTrack`, rama `main`.

## 0. Cómo se usa esta carpeta

| Carpeta o archivo | Qué es |
|---|---|
| `prototipo/` | El diseño en HTML, CSS y JS. **Es la especificación.** Si este plan y el prototipo se contradicen, gana el prototipo. |
| `para-la-app/yume.css` | La hoja de estilo del diseño, lista para copiar a la app. Ya probada encima de la base de Tailwind 4: 3114 piezas medidas en 6 tamaños, 0 diferencias. |
| `para-la-app/public/` | Los 19 recortes de personajes y la ola del pie, para copiar a `frontend/public/`. |
| [`FOTOS.md`](FOTOS.md) | Las 160 capturas a la vista, cada una con su función del prototipo y su archivo de la app. |
| `referencias/` | 160 capturas: 12 pantallas en 6 medidas, el cruce del torii paso a paso, los 7 equipos, paneles, ficha, edición y registro. |
| `herramientas/` | `capturas.js` saca las mismas capturas de la app. `comparar.js` mide clase por clase si la app quedó igual al diseño. |

Las rutas de este plan son relativas a `rediseno/`.

Para verlo, desde `rediseno/` (en Windows, `python` en lugar de `python3`): `python3 -m http.server 4130 -d prototipo` y abrir `http://localhost:4130/`. Pantallas: `#inicio #catalogo #buscar #feed #listas #lista #resena #mi-lista #perfil #usuario #seguridad #ingreso`.

### Texto para darle a Claude Code

> Leé `rediseno/PLAN.md` entero y abrí `rediseno/FOTOS.md`, `rediseno/prototipo/app.js` y `rediseno/prototipo/estilo.css` antes de tocar nada. Portá el diseño a la app siguiendo las etapas en orden, en la rama `rediseno-torii`. No reinterpretes: usá las mismas clases, las mismas medidas y los mismos tiempos. No agregues secciones ni funciones, y no saques ninguna que exista. Al terminar cada etapa corré lint, tests, build y `comparar.js`, mostrame las capturas al lado de las de `rediseno/referencias/` y esperá mi ok para la siguiente. No pongas coautor en los commits. No toques `main`.

## 1. Reglas para que quede igual

1. **Copiar, no traducir.** `yume.css` entra como archivo, con sus clases. Pasarlo a utilidades de Tailwind es donde se pierden los detalles.
2. **El HTML sale de `prototipo/app.js`.** Cada función devuelve el marcado exacto de una pieza; se pasa a JSX con las mismas etiquetas, clases y orden.
3. **Los tiempos y curvas de la sección 4 no se redondean** ni se cambian por una librería. No hace falta instalar nada: alcanza con CSS y la API de animaciones del navegador.
4. **Los datos son de la app.** Títulos, reseñas y usuarios del prototipo son de muestra (`datos.js` no se copia).
5. **Nada nuevo, nada perdido.** Lo que la app tiene y el diseño no dibujó se arma con las piezas existentes (sección 6).
6. Dentro de `.yt` no se usan utilidades de Tailwind en `button`, `img`, `h1`, `h2`, `p`, `ul`, `input`: `yume.css` está fuera de las capas de Tailwind y siempre le gana. Una pantalla está migrada entera o no está migrada.

## 2. Base visual

Tokens en `.yt` (`yume.css`, primeras líneas). Colores y fuentes son los que ya usa la app.

| Token | Valor | Uso |
|---|---|---|
| `--ink` / `--pan` / `--pan2` | `#0b0b0c` / `#151516` / `#212123` | Fondo, paneles, segundo tono |
| `--pap` | `#fafafa` | Papel: texto, sol, sección de manga |
| `--red` / `--hot` / `--deep` / `--soft` | `#e0112b` / `#f2283f` / `#b50c21` / `#ff6b7d` | Acento, hover, kanji de fondo, enlaces |
| `--mut` | `#a8a8ad` | Texto secundario |
| `--o` | `cubic-bezier(.23,1,.32,1)` | Curva de casi todo |
| `--sheet` | `cubic-bezier(.32,.72,0,1)` | Hoja, acordeón, aviso |
| `IO` (solo JS) | `cubic-bezier(.77,0,.175,1)` | Corte diagonal del destacado |
| `--H` | `100svh` | Alto de pantalla sin la barra del navegador |
| `--w` | 1280 (1600 desde 1680 px, 2040 desde 2200 px) | Ancho del contenido |
| `--u`, `--k`, `--cx` | Cambian por medida (sección 5) | Escala de la escena, tamaño de personajes, centro del torii |

Fuentes: Dela Gothic One (títulos y números) y Zen Kaku Gothic New 400/500/700/900 (texto y kanji). Ya están en `frontend/index.html`.

## 3. Imagen por imagen

`--u` es la unidad de la escena: 1% del alto o 0,5% del ancho, lo que sea menor. El alto real de cada personaje es `alto × 1,25 × --u × --k`. La posición `x` se mide desde el centro del torii.

### 3.1 Equipos del inicio (`EQ`, `app.js` línea 19)

Se turnan en este orden. El orden dentro del equipo es el orden de las capas.

| Equipo | Archivo en `/characters/` | x | Alto | Sale hacia | Capa |
|---|---|---|---|---|---|
| 1 | `gojo.webp` | -34 | 62 | izquierda | atrás |
| 1 | `itachi.webp` | 4 | 62 | derecha | atrás |
| 1 | `gon.webp` | -17 | 46 | izquierda | adelante |
| 1 | `narutito.webp` | 22 | 41 | derecha | adelante |
| 2 | `goku.webp` | -34 | 82 | derecha | atrás |
| 2 | `luffy.webp` | -60 | 48 | izquierda | adelante |
| 2 | `anya.webp` | 6 | 50 | derecha | adelante |
| 3 | `gojos.webp` | -10 | 72 | derecha | atrás |
| 3 | `itadori.webp` | -58 | 74 | izquierda | adelante |
| 4 | `jotaro.webp` | -52 | 72 | izquierda | atrás |
| 4 | `ichigo.webp` | -4 | 78 | derecha | atrás |
| 4 | `deku.webp` | -26 | 42 | izquierda | adelante |
| 5 | `kimetsu.webp` | -66 | 57 | derecha | adelante |
| 6 | `thorfinn.webp` | -52 | 74 | izquierda | atrás |
| 6 | `edward.webp` | 2 | 60 | derecha | adelante |
| 6 | `levi.webp` | -34 | 40 | izquierda | adelante |
| 7 | `kaneki.webp` | -56 | 72 | izquierda | atrás |
| 7 | `sailor.webp` | -8 | 86 | derecha | atrás |
| 7 | `senku.webp` | -26 | 46 | izquierda | adelante |

El equipo 1 va con `src` directo y `fetchPriority="high"`. Los otros seis cargan 1,2 s después (`data-src`), así no frenan la entrada. Los 19 pesan 2 MB en total. `gojo`, `gon`, `itachi` y `narutito` ya existen en la app: reemplazarlos por los de esta carpeta, que tienen el recorte limpio.

### 3.2 Encabezados (`ban()`, línea 39)

Fondo rojo con borde inferior en diagonal, kanji negro gigante y personaje a la derecha. Alto: 430 px, 520 desde 1680 px, 620 desde 2200 px, 340 en celular, 230 acostado.

| Pantalla | Kanji | Imagen y clase | En compu: alto, abajo, derecha | En celular (≤760): alto, abajo, derecha |
|---|---|---|---|---|
| Catálogo | 図 | `goku` `.bp.goku` | 158%, -66%, 7% | 122%, -40%, -12% |
| Buscar | 探 | `edward` `.bp.edw` | 112%, -12%, 5% | 84%, 2%, -10% |
| Feed | 声 | `luffy` `.bp.luffy` | 104%, -2%, 4% | 74%, 4%, -14% |
| Listas | 集 | `kimetsu` `.bp.kimetsu` | 76%, 2%, 1% | 48%, 22%, -16% |
| Mi lista | 記 | `thorfinn` `.bp.thorfinn` | 150%, -62%, 11% | 116%, -30%, 2% |
| Seguridad | 守 | `jotaro` `.bp.jotaro` | 170%, -78%, 9% | 130%, -48%, 0 |

En celular hay además un degradado rojo entre el personaje y el texto (`.ban::after`) para que el título se lea.

### 3.3 Dibujos fijos

| Imagen | Origen | Dónde |
|---|---|---|
| Torii | SVG `TORII`, línea 9. Va en línea porque toma el color del texto | Inicio (negro, `--ink`), ingreso (negro), tarjeta de perfil (`#1d1d20`), pie (blanco) |
| Sol | CSS, `border-radius:50%` | Inicio e ingreso (blanco), tarjeta (rojo), pie (rojo, 230 px; 140 en celular) |
| 夢 gigante | Texto `.yume`, color `--deep` | Inicio, ingreso, perfil, perfil público |
| 動 漫 声 | Texto `.big`, 330 px (400 desde 1680, 190 en celular) | Detrás de los títulos de sección del inicio |
| Pétalos | 6 elementos de CSS (`PET`, línea 61) | Solo la escena del inicio. Se saca el `PetalField` global |
| La ola de Hokusai | `/art/wave.webp`, dominio público | Pie: en gris, `contrast(1.1) brightness(.72)`, alto 420 px, 520 desde 1680, 260 en celular |
| Ingreso | `gojo` + `itachi` al 80% de la escena | `.par.a`, al iniciar sesión |
| Registro | `gon` + `narutito` al 66% | `.par.b`, al crear cuenta |
| Íconos | `HEART`, `L`, `R`, `X`, `BELL`, línea 8 | Trazo de 2 px, extremos redondos |

### 3.4 Imágenes que vienen de Kitsu

| Pieza | Imagen | Tratamiento | Si falta |
|---|---|---|---|
| `.card .cv`, `.pst`, `.icv`, `.fc`, `.rcv`, `.aba .cv`, `.top .cv` | Portada | Proporción .705, `object-fit:cover` | Recuadro `--pan2` con 夢, como hoy |
| `.tapa` (libro de manga) | Portada | Gira sobre su borde derecho | Igual |
| `.hoja` (adentro del libro) | Fondo ancho | `grayscale(1) contrast(1.15)`, parece una página impresa | La portada con el mismo filtro |
| `.lomo` | Título en japonés | Texto vertical sobre rojo | El título normal |
| `.art` en `.bg`, `.rev`, `.ia`, `.fa`, `.rsn`, `.top` | Fondo ancho | `object-position:50% 30%` más el degradado de cada pieza | Ver 3.5. **Nunca se desenfoca** |
| `.prs .cara` | Personajes del título | Círculo de 104 px, borde rojo de 4 px si es principal | No se muestra la sección |
| `.avt`, `.me .cara`, `.who` | Foto del usuario | Círculo | Inicial sobre rojo |

`prototipo/img/pers.webp` es un truco del prototipo (todas las caras en un archivo). En la app `.cara` es un `<img class="cara">` con la foto de Kitsu; `yume.css` ya trae el recorte.

**Falta en el backend.** Hoy la API manda la portada y no el fondo ancho ni el título en japonés. Sin la etapa 1 el destacado, las reseñas y la ficha salen con la portada estirada y no como en el diseño.

### 3.5 Fondos nítidos del destacado

Muchos estrenos no tienen fondo ancho en Kitsu, o lo tienen chico. El backend elige, en este orden, y lo guarda en `CoverImage`:

1. El fondo del propio título, si mide 900 px de ancho o más.
2. El de su temporada anterior o de la obra original. Salen de `anime/{id}?include=mediaRelationships.destination`, roles `prequel` y `adaptation`. Sirve el fondo si mide 900 px o más, o la portada si mide 1600 px o más, recortada a lo ancho.
3. Un fondo más chico, con la trama de puntos.
4. La portada, con la trama de puntos.

La **trama** es una capa de puntos negros cada 5 px, como la impresión de un manga: tapa la falta de resolución sin desenfocar. Ya está en `yume.css`: se activa sola con la clase `sinb` (es la portada) o `trama` (es un fondo de menos de 900 px) en la imagen. La API manda `CoverIsSmall` para saber cuál poner.

En el prototipo: Tokyo Revengers usa la portada de la temporada anterior (2927 × 4096), Tantei usa el fondo de la novela con trama (634 px) y Tsuihou Sareta usa su portada con trama. El recorte de cada uno se eligió a mano; el automático a veces va a cortar peor. Capturas: `referencias/destacado_*`.

## 4. Animación por animación

`calm()` = la persona pidió menos movimiento en su sistema. En ese caso nada se mueve solo: el inicio queda en dos bloques quietos, uno abajo del otro (clase `.still`).

### 4.1 Inicio

| # | Animación | Cuándo | Desde y hasta | Tiempo y curva | Código |
|---|---|---|---|---|---|
| 1 | Sale el sol | Al cargar | `translate 0 55%`, transparente → en su lugar | 1100 ms `--o` | CSS `sol` |
| 2 | Aparece el torii | Al cargar | `translateY(12%)`, transparente → en su lugar | 800 ms `--o`, espera 100 | CSS `tr` |
| 3 | Suben los personajes | Al cargar | `translateY(16%)`, transparente → en su lugar | 700 ms `--o`, esperas 330, 430 y 500 | CSS `cp` |
| 4 | Pétalos | Siempre | Caen 102vh, se corren `--w` y giran 520° | 9 a 12 s, lineal, en bucle | CSS `pet` |
| 5 | Profundidad con el mouse | Mover el mouse, solo antes del 30% del cruce | Atrás se corren 17 px, adelante 44 px | Resorte 70/12 | línea 137 |
| 6 | Cambio de equipo | Cada 5200 ms, solo arriba de todo, con la pestaña visible, sin ficha abierta y con las imágenes cargadas | Sale: baja 18% y se borra. Entra: sube desde 22% | Sale en 240 ms `cubic-bezier(.4,0,1,1)`, 40 ms entre uno y otro. Entra en 560 ms `--o`, 70 ms entre uno y otro | líneas 140 a 145 |
| 7 | **Cruce del torii** | Scroll de 1,5 pantallas (`.gate` mide 2,5 y `.stage` queda fija) | Ver 4.2 | Suavizado: cada cuadro avanza 20% de lo que falta | líneas 122 a 135 |
| 8 | Texto del destacado | Pasar el 72% del cruce (`.vis`) | Sube 34 px y aparece | 620 ms `--o` y opacidad 420 ms, esperas 0/50/90/130 | CSS `.tx>*` |
| 9 | Cambio de destacado | Barra completa, tocar una barra, o deslizar más de 50 px | La nueva entra desde la derecha con corte diagonal | Corte 620 ms `IO`; fondo de `translateX(9%) scale(1.06)` a quieto en 900 ms `--o` | líneas 110 a 116 |
| 10 | Texto del destacado nuevo | Con la 9 | Entra 60 px desde la derecha | 560 ms `--o`, esperas 220/270/310/340 | CSS `lt` |
| 11 | Barra de avance | Destacado visible | `scaleX(0)` → `scaleX(1)` | 7000 ms lineal, se pausa con el mouse encima | línea 109 |
| 12 | Póster que se inclina | Mouse sobre el póster | Hasta 9° por eje | Resorte 140/14 | línea 138 |
| 13 | Cinta アニメ マンガ | Siempre | Se corre 50% de su ancho | 36 s lineal en bucle; con el scroll acelera hasta 10 veces y vuelve a 120 ms de parar | línea 148 |
| 14 | Se abren los tomos | La sección entra en pantalla, una sola vez | `rotateY(-88deg)` → `rotateY(-27deg)` | 900 ms `--o`, esperas 0/60/110/150/180 | CSS `.papel.pre.in` |
| 15 | Tomo con el mouse | Hover, solo con mouse | Libro a -10° y tapa abierta 48° | 420 y 560 ms `--o` | CSS `.book:hover` |

### 4.2 El cruce, cuadro por cuadro

`p` va de 0 a 1. `ez` suaviza (`x²(3-2x)`) y `cl(p,a,b)` recorta el tramo entre `a` y `b`. Copiar la función `draw` (línea 125) sin tocar los números.

| Elemento | Qué hace |
|---|---|
| Texto y botones | Suben medio alto de pantalla y desaparecen entre 2% y 24%. Dejan de recibir clics al 15% |
| Torii | Se centra hasta el 70% y crece hasta 8 veces hacia el 86%. Se borra entre 74% y 86% |
| 夢 | Sube 16% del alto y crece 25% |
| Personajes | Salen por su lado con `p^1,5`. Los de atrás crecen hasta 2,4 veces y los de adelante hasta 3,4: eso da la profundidad |
| Sol y portal | El sol se centra hasta el 80%. El destacado se ve adentro de un círculo que nace del tamaño del sol (visible entre 4% y 20%) y se abre hasta tapar la pantalla al 84% |
| Final | Al 72% entra el texto, al 80% arranca la barra, al 88% el destacado recibe clics, al 90% se quita el recorte y al 92% se esconde la capa de adelante |

Capturas: `referencias/cruce_*_000.jpg` a `_100.jpg`.

### 4.3 El resto de la app

| # | Animación | Cuándo | Desde y hasta | Tiempo y curva | Código |
|---|---|---|---|---|---|
| 16 | Personaje del encabezado | Entrar a la pantalla | Sube 16% y aparece | 700 ms `--o`, espera 100 | CSS `.bp img` |
| 17 | Indicador del menú y de las pestañas | Cambiar de opción | Se desliza y cambia de ancho | 380 ms `--o` | `ind()`, línea 94 |
| 18 | Contenido de la pestaña | Cambiar de pestaña | Sube 12 px y aparece | 320 ms `--o` | CSS `tp` |
| 19 | Portada con el mouse | Hover | `scale(1.05)` | 500 ms `--o` (700 en Mi lista y en una lista) | CSS |
| 20 | **La portada vuela a la ficha** | Tocar un título | De donde está hasta su lugar en la hoja | 480 ms `--sheet` | `open()`, líneas 166 a 172 |
| 21 | Hoja de la ficha | Con la 20 | Sube desde abajo. Baja al cerrar | 480 ms al abrir, 280 al cerrar, `--sheet` | `open()`, `close()` |
| 22 | Velo | Con la 21 | Aparece y se va | 300 y 260 ms | ídem |
| 23 | Cerrar arrastrando | Dedo hacia abajo con la hoja arriba de todo | Sigue al dedo. Cierra con más de 160 px o más de 0,45 px/ms. Si no, vuelve | Vuelve en 380 ms `--sheet` | líneas 173 a 176 |
| 24 | Me gusta | Marcar el corazón | 9 pétalos en círculo, a 26, 38 y 50 px, girando 200° | 600 ms `--o` | `petals()`, línea 95 |
| 25 | Botones | Apretar | `scale(.96)` | 160 ms `--o` | CSS `:active` |
| 26 | Paneles (avisos, chat, foto, seguidores) | Abrir y cerrar | De `scale(.94)` a 1, desde la esquina del botón que los abre | Entra en 260 ms, sale en 170 `--o` | CSS `.panel` |
| 27 | Aviso | Después de una acción | Sube desde abajo, dura 2,6 s | 400 ms `--sheet` | CSS `.toast` |
| 28 | Editar en Mi lista | Tocar "Editar" | Se abre de 0 a su alto | 360 ms `--sheet` | CSS `.ex` |
| 29 | Barras de "En números" | Entran en pantalla, una vez | `scaleY(0)` → 1 | 620 ms `--o`, esperas 0/70/130 mezcladas | CSS `.est` |
| 30 | Tarjeta de perfil | Mouse | Hasta 16° por eje, el brillo holográfico sigue al puntero | Resorte 140/14 | `tilt()`, línea 103 |
| 31 | Abanico de portadas (Listas) | Hover | De 11° a 19° entre portadas | 460 ms `--o` | CSS `.aba` |
| 32 | Ingreso y registro | Cambiar de uno a otro | Sale un par de personajes y entra el otro, 24% | 520 ms `--o`, opacidad 260 | CSS `.par` |
| 33 | Interruptor | Tocar | Corre 20 px | 260 ms `--o`, color 200 | CSS `.ck` |
| 34 | Botones de los carriles | Tocar | Avanza 75% del ancho visible | Scroll suave del navegador | `wire()`, línea 101 |

**Resorte**: movimiento que persigue un objetivo y conserva la velocidad, así se puede interrumpir a mitad de camino sin saltos. Está en `spring(rigidez, freno, función)`, línea 92; copiarlo igual.

## 5. Celular, tablet y pantallas grandes

Ya está todo en `yume.css`. Esta tabla es para revisar que no se pierda nada.

| Medida | Qué cambia |
|---|---|
| Hasta 1080 px | El menú pasa a una barra de pestañas abajo (66 px, respeta `safe-area-inset-bottom`). El chat sube a 94 px del borde. Grillas de 5 pasan a 3 |
| 761 a 1080 px, vertical (tablet) | Escena centrada: `--u:min(.9vw,.5vh)`, `--k:1.1`, `--cx:50%`. Ingreso con la escena arriba (46vh). Las barras del destacado suben a 92 px para no quedar bajo las pestañas |
| Hasta 760 px (celular) | `--u:.93vw`, `--k:1.18`, `--cx:50%`: torii centrado abajo y texto arriba. Póster del destacado al 43% arriba a la derecha y texto abajo. Tarjetas de 62vw, tomos de 46vw, sin flechas (se desliza con el dedo). Ficha a todo el ancho con manija para arrastrar. Grillas de 2. Paneles de lado a lado. Ingreso con la escena arriba (34vh) |
| Hasta 760 px de ancho y 640 de alto | El destacado va sin póster |
| Hasta 374 px | Márgenes de 14 px, botones y textos más chicos |
| Acostado (alto ≤520, ancho ≥500) | Barra de pestañas de 440 px centrada, solo kanji. Escena al 72%. Perfil en dos columnas |
| Alto ≤345 | Se va el párrafo del inicio |
| Alto entre 521 y 820, ancho ≥761 (notebook) | Encabezado de la ficha más bajo (300 px) |
| Desde 1680 px (Full HD) | Contenido de 1600 px, texto de 18,5 px, tarjetas de 312, tomos de 262 |
| Desde 2200 px (2K) | Contenido de 2040 px, texto de 21 px, tarjetas de 392 |

Cuidados en el teléfono real:
- Usar `100svh` (ya está en `--H`) y no `100vh`: la barra del navegador haría saltar la escena.
- Todo hover está adentro de `@media(hover:hover) and (pointer:fine)`. No agregar hover afuera.
- El chat en el celular tiene un bug pendiente en `pendiente.md`. El panel nuevo no tapa toda la pantalla: probar con el teclado abierto que el campo quede a la vista y que el último mensaje se vea.
- Los botones principales miden 44 px o más; acostado bajan un poco. En pantallas táctiles, `yume.css` lleva los campos a 16 px de letra como mínimo (el prototipo tenía algunos en 15,5): con menos, iPhone hace zoom solo al tocarlos.

## 6. Pantalla por pantalla

El diseño se armó con datos de muestra; la lógica de cada pantalla (pedidos, estados, errores) se conserva y solo cambia lo que devuelve el `return`.

| Ruta y archivo | Diseño | Datos | Atención |
|---|---|---|---|
| `/` `Home.jsx` | `V.inicio` | `getTrendingTitlesRequest(16)`: los 6 primeros al destacado y el resto al carril. `getTrendingMangaRequest(10)`. `getGlobalFeedRequest` (3) | El título de la sección usa `currentSeasonLabel()`. La escena no espera a la API |
| `/catalog` `Catalog.jsx` | `V.catalogo` | `getCatalogTitlesRequest`, `getCatalogMangaRequest`, `getGlobalFeedRequest`, `getFollowingFeedRequest` | Conservar "cargar más" |
| `/search` `Search.jsx` | `V.buscar` | `searchTitlesRequest`, `searchUsersRequest` | Busca mientras se escribe, como hoy. Antes de escribir se muestra el texto actual en `.vac` |
| `/feed` `Feed.jsx` | `V.feed` | `getGlobalFeedRequest`, `getFollowingFeedRequest`, `getActivityRequest`, `getSuggestionsRequest` | La app tiene una tercera pestaña, **Actividad**, que el diseño no dibujó: se suma a `.seg` |
| `/lists` `Lists.jsx` | `V.listas` | `getMyListsRequest`, `createListRequest` | |
| `/l/:token` `ListDetail.jsx` | `V.lista` | `getListRequest`, `updateListRequest`, `removeListItemRequest`, `deleteListRequest` | Descripción debajo del título. Al editar, el formulario usa `.nl2`. "Quitar" es un `.ib2` a la derecha de cada fila, solo para quien es dueño. Es pública: la ven personas sin cuenta |
| `/reviews/:id` `ReviewDetail.jsx` | `V.resena` | `getReviewDetailRequest`, `toggleLikeRequest`, `ReviewComments` | Conservar responder, borrar y reaccionar. Traer el arreglo del commit `14e94a9`: en `main` esta página se rompe |
| `/my-list` `MyList.jsx` | `V['mi-lista']` | `getUserTitlesRequest`, `updateUserTitleRequest`, `deleteUserTitleRequest` | La barra de episodios se dibuja si hay total y es 60 o menos; con más se usa una sola barra continua. Confirmar antes de eliminar |
| `/profile` `Profile.jsx` | `V.perfil` | `getMyProfileRequest`, `getUserTitlesRequest`, `getProfileStatsRequest`, `updateMyProfileRequest`, `getFollowersRequest`, `getFollowingRequest` | `.est`: una barra por título hasta 60; con más, repartir 60 en proporción. "Ver perfil público" se conserva como tercer botón `.btn.bk` |
| `/profile/:username` `PublicProfile.jsx` | `V.usuario` | `getPublicProfileRequest`, `startConversationRequest`, `followUserRequest` | Si sos vos, sigue mandando a `/profile`. Suma `ProfileStats` y `ReportMenu` |
| `/settings/security` `SecuritySettings.jsx` | `V.seguridad` | `getMfaStatusRequest`, `setupMfaRequest`, `enableMfaRequest`, `disableMfaRequest`, `changePasswordRequest` | El QR, el código y los códigos de recuperación van dentro de la primera tarjeta de `.dos` |
| `/login` y `/register` | `V.ingreso` | `loginRequest`, `loginMfaRequest`, `registerRequest` | Un solo componente para las dos rutas: así el cambio de personajes se anima. Conservar sugerencias de usuario |
| Ficha, `TitleDetailModal.jsx` | `ficha()` | `getTitleDetailRequest`, `getTitleCharactersRequest`, `getTitleReviewsRequest`, `EpisodeThread` | "Agregar a una lista" (ya existe) va al final, con `h2`, un `select` y un `.btn.gl` |

### Lo que la app tiene y el diseño no dibujó

| Pieza | Cómo se arma |
|---|---|
| `/forgot-password`, `/reset-password` y el código de dos pasos al entrar | Mismo `.ing`, con `gojo` + `itachi` y otro `form.on` |
| `/admin/reports` | `.lde` para el título y filas `.us` con botones `.btn.gl` y `.btn.red` |
| Página inexistente | Escena `.esc` a pantalla completa, sin personajes, con el texto actual y un `.btn.wh` |
| `NewChatPanel` | Otra vista de `.panel.p-chat`, con un campo y la lista `.usl`. Se abre con un `.btn` "+ Nuevo" en la cabecera del chat |
| `AvatarPicker` | `.panel.p-foto`: buscador arriba y grilla `.fts`. Conserva los dos pasos y "Quitar foto" |
| `ReportMenu` | `.ib` de tres puntos al lado del corazón. Se abre como `.panel`. En las reseñas suma "Seguir a…", que hoy es un botón aparte en la tarjeta |
| `ConfirmModal` | `.panel` centrado con velo y dos `.btn` |
| `ActivityCard` | Fila `.us` con portada chica a la izquierda y etiqueta `.est2 b` a la derecha |
| Carga | Las mismas cajas en `--pan2`, con opacidad de .5 a 1 en 1,2 s. Sin rueditas |
| Vacío o error | `.vac` con los textos actuales; si hay error, un `.btn.gl` "Reintentar" |
| Servidor despertando | El texto actual, dentro de `.toast.on` fijo hasta que responda |
| Sin sesión | Arriba: Inicio, Feed y Catálogo, "Ingresar" (`.out`) y "Crear cuenta" (`.btn.red` de 44 px). Barra de abajo: 家 Inicio, 声 Feed, 図 Catálogo y 入 Ingresar |
| Seguridad, Denuncias y Cerrar sesión en celular | Hoy viven en el menú desplegable, que desaparece. Van en la columna "Tu cuenta" del pie, como enlaces |

## 7. Etapas

Rama `rediseno-torii`, que sale de `main` y ya trae esta carpeta. Un commit por etapa, sin coautor. Cada etapa termina con: `npm run lint`, `npm test`, `npm run build`, `comparar.js` de esa pantalla en 0 y las capturas al lado de `referencias/`.

### Etapa 1. Backend: que Kitsu mande lo que falta
1. `TitleSearchResultDto` y `KitsuAnimeDto`: sumar `CoverImage`, `CoverIsSmall`, `PosterImageLarge` y `TitleJa`, todos opcionales. A `KitsuAnimeDto` también `Status` y `StartDate`, que hoy no tiene.
2. `KitsuService`: leer `coverImage.original` (con `large` de respaldo y la búsqueda de 3.5 solo para los 6 destacados, guardada en caché: son pedidos extra a Kitsu), `posterImage.large` y `titles.ja_jp`. Son **tres lugares**: `GetTitlesListAsync`, `GetTitleByIdAsync` y la copia manual de `TranslateSynopsesAsync`. Si se olvida el tercero, justo los 6 destacados quedan sin fondo.
3. Entidad `Title`: `CoverImageUrl` y `TitleJa` opcionales, con migración `AddTitleCoverAndJapaneseTitle`. Completarlos en `UserTitleService` y `TitleResolver`.
4. Sumar `CoverImageUrl` a `UserTitleListItemDto`, `FeedItemDto`, `ReviewDetailDto` y a los ítems de `ListsController`. A `UserTitleListItemDto` también `TitleJa` y `ExternalId`: sin el id de Kitsu no se puede abrir la ficha desde Mi lista ni desde el perfil.
5. Títulos ya guardados: una tarea al arrancar que complete de a uno por segundo los que tengan `CoverImageUrl` en `null`, y guarde `""` si Kitsu no tiene fondo, para no volver a preguntar.
6. `normalizeTitle` en `titleService.js`: agregar los campos nuevos. Esa función descarta todo lo que no nombra.
7. Traer `14e94a9`.

Listo cuando: `dotnet test YumeTrack.Tests` pasa, con una prueba nueva para fondo presente, fondo ausente y título japonés, y `/api/Titles/trending` devuelve `coverImage`.

### Etapa 2. Base y marco
1. Copiar `yume.css` a `frontend/src/styles/` e importarlo **después** de `index.css`. Copiar las imágenes.
2. `src/diseno/`: `iconos.jsx`, `resorte.js`, `usarInclinacion.js`, `Indicador.jsx`, `Segmentos.jsx`, `Portada.jsx`, `Fondo.jsx`, `Tarjeta.jsx`, `Libro.jsx`, `Carril.jsx`, `Encabezado.jsx`, `MeGusta.jsx`, `Panel.jsx`.
3. `Navbar`, `Footer`, `ToastContext` y `ChatDock` nuevos, dentro de `<div class="yt">`. Mientras dure la migración, cada pantalla lista lleva su propio `.yt`; las viejas siguen afuera.
4. `AppRouter`: quitar `PetalField` y la clase `page-enter`. Un elemento con `transform` cambia la referencia de lo que está fijo adentro.

### Etapa 3. Inicio
Escena, cruce, equipos, destacado, cinta, carriles, libros y reseñas. Es la etapa más larga: primero quieta (con "reducir movimiento" activado se ve la versión sin animar), después el cruce y al final los equipos.

### Etapa 4. Ficha
Hoja, vuelo de la portada, arrastre y barra de acciones. Se dibuja con un portal (un componente que se renderiza en otra parte del HTML) apuntado a un nodo **adentro** de `.yt`, o pierde colores y fuentes.

### Etapa 5. Mi lista, perfil propio y perfil público
### Etapa 6. Catálogo, buscar, feed, listas, lista y reseña
### Etapa 7. Ingreso, registro, contraseña, seguridad, chat, avisos, denuncias y página inexistente
### Etapa 8. Limpieza y cierre
Borrar la carpeta `rediseno/` y la sección del rediseño de `CLAUDE.md`. Borrar de `index.css` y `components/` lo que nadie usa, correr todo en las 6 medidas, probar en un teléfono real y recién ahí abrir el PR.

### Cómo se pasa el motor a React

```jsx
// Escena.jsx: React dibuja una vez; el motor mueve los nodos sin pasar por React.
const Escena = memo(({ destacados }) => {
  const raiz = useRef(null);
  useEffect(() => {
    if (!destacados.length) return undefined;
    return cruzarTorii(raiz.current); // devuelve la función que limpia todo
  }, [destacados]);
  return <section className="gate" ref={raiz}>{/* marcado de V.inicio */}</section>;
});
```

`cruzarTorii` es la función `gate()` del prototipo con tres cambios: recibe el nodo en lugar de buscarlo, usa `raiz.querySelector`, y devuelve una función que quita los listeners, desconecta el observador, corta `setInterval`, `setTimeout` y `requestAnimationFrame` y cancela las animaciones.

Con la lista vacía la escena tiene que verse igual: conviene arrancar el cruce siempre y tolerar cero destacados (fondo `--ink`). Así, si Render está dormido, la persona ve el torii y no una pantalla en blanco.

## 8. Lo que tenés que entender sí o sí

1. **Por qué el cruce no usa `useState`.** Cambia en cada cuadro, 60 veces por segundo. Si pasara por React, volvería a dibujar la pantalla entera cada vez. Se escribe directo en el estilo del nodo.
2. **Quién manda sobre las clases.** El motor agrega y quita `on`, `vis` y `top`. Si React vuelve a dibujar ese nodo con otra `className`, las pisa. Por eso `memo` y clases constantes en esos nodos.
3. **Por qué hay que limpiar en `useEffect`.** En desarrollo, StrictMode monta cada componente dos veces. Sin limpieza quedan dos relojes cambiando equipos a la vez.
4. **`position: sticky`.** La escena queda fija mientras pasa `.gate`. Si algún elemento de arriba tiene `overflow:hidden`, deja de funcionar. `.yt` usa `overflow-x:clip` a propósito.
5. **La migración corre sola en producción** al arrancar el backend. Las dos columnas nuevas aceptan `null`, así que la versión anterior sigue funcionando si hay que volver atrás.

## 9. Qué puede fallar

| Riesgo | Señal | Qué hacer |
|---|---|---|
| Tailwind y `yume.css` mezclados en una pantalla | Botones sin fondo o sin espacio | Regla 6 de la sección 1 |
| La base de la app separa las palabras de los títulos | Títulos más anchos, cortes de línea distintos | Ya corregido en `yume.css` (`word-spacing:0`) |
| `.rail` existe en la app y en el diseño | Carriles raros | Borrar la regla vieja en la etapa 3 |
| Kitsu no tiene fondo para ese título | Imagen con trama de puntos | Es el respaldo previsto, sección 3.5 |
| Kitsu no devuelve personajes de mangas ni de algunos animes | Falta la sección | Ya se oculta sola |
| Títulos larguísimos | Desbordan | Clases `lg` y `xl`: en el destacado con más de 26 y 60 letras (en celular, `xl` se corta en 5 renglones para no pisar el póster); en la ficha con más de 18 y 40 |
| Título japonés largo en el lomo | Se corta | Cortar en el primer espacio, guion, `～` o `：` y dejar 11 caracteres |
| Teléfono viejo | El vidrio (`backdrop-filter`) traba el scroll | Medir antes de tocar; si pasa, fondo liso en ese caso |
| Render dormido | Listas vacías cerca de un minuto | Ver la nota de hosting de abajo |

**Derechos.** Los personajes son recortes de pósters oficiales y pertenecen a sus estudios. Para un proyecto personal es habitual; si algún día YumeTrack cobra o se publicita, hay que reemplazarlos.

## 10. Cómo se comprueba que quedó igual

```bash
# en herramientas/, una sola vez
npm init -y && npm i -D playwright && npx playwright install chromium

# medidas, letras, colores y tiempos, pieza por pieza
node comparar.js http://localhost:4130/# http://localhost:5173 catalogo

# las mismas capturas, ahora de la app
node capturas.js http://localhost:5173 salida-app 390x844
```

Las pantallas con sesión necesitan `TOKEN` y `USER_JSON` (los valores `token` y `user` de `localStorage`, de una cuenta de prueba). `USUARIO`, `LISTA` y `RESENA` indican qué perfil, lista y reseña abrir. No guardar el token en el repo.

`comparar.js` avisa si falta una clase o si una medida, un color o un tiempo no coincide. No juzga el contenido: con datos reales cambian los textos y las portadas, y una pieza puede faltar porque la cuenta de prueba no tiene datos. Las animaciones que hace JavaScript (cruce, equipos, vuelo de la portada, arrastre) se miran a ojo, con la app y el prototipo uno al lado del otro.

En las capturas de página completa del inicio, el tramo negro debajo del torii es normal: es el recorrido del cruce visto sin scroll.

Lista final:
- [ ] 12 pantallas en 6 medidas, `comparar.js` sin diferencias que no sean de datos
- [ ] Cruce del torii: 7 pasos iguales a `referencias/cruce_*`
- [ ] 7 equipos en compu y en celular
- [ ] Ninguna pantalla se desborda a los costados entre 320 y 2560 px
- [ ] Con "reducir movimiento", todo se ve y nada se mueve solo
- [ ] Teclado: Tab recorre todo, Escape cierra ficha y paneles, y el foco vuelve a donde estaba
- [ ] Un iPhone y un Android reales: cruce, arrastre de la ficha y chat con el teclado abierto

## Hosting

El front en Vercel está bien. Lo lento es el backend: Render gratis se duerme a los 15 minutos sin visitas y tarda cerca de un minuto en despertar. Se soluciona gratis con un monitor (UptimeRobot, cada 5 minutos) apuntado a `https://yumetrack-hue2.onrender.com/health`, que responde sin tocar la base.
