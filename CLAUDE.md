# YumeTrack

## Rediseño en curso (rama `rediseno-torii`)

El diseño aprobado está en `rediseno/` y se copia tal cual. Antes de tocar una pantalla:

1. Leé `rediseno/PLAN.md` entero.
2. Mirá las capturas de esa pantalla en `rediseno/referencias/` (índice en `rediseno/FOTOS.md`).
3. Leé su función en `rediseno/prototipo/app.js` y sus estilos en `rediseno/prototipo/estilo.css`.

Reglas:

- Si el plan y el prototipo se contradicen, gana el prototipo.
- Mismas etiquetas, clases, medidas, tiempos y curvas. No traducir a Tailwind ni usar librerías de animación.
- No agregar secciones ni funciones, y no sacar ninguna que exista. Los datos salen de la app, no de `datos.js`.
- Una etapa por vez, en el orden de la sección 7 del plan. Al terminarla: lint, tests, build, `comparar.js` y capturas al lado de las de referencia. Esperar el ok de Danilo antes de seguir.
- Un commit por etapa, sin coautor. No tocar `main`.
