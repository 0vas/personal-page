# V16 y V17 · Verificación local

Desde la raíz, usa Node, npm, uv y Google Chrome. La muestra del navegador usa Chrome de escritorio y ventanas simuladas. Arranca el servidor en otra terminal después de compilar.

```sh
npm ci
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4186
```

```sh
npm install --prefix /tmp/ovas-a11y --no-audit --no-fund axe-core
AXE_JS=/tmp/ovas-a11y/node_modules/axe-core/axe.min.js uv run --with playwright python qa/audit.py /tmp/ovas-check
python3 qa/gates.py /tmp/ovas-check
uv run --with playwright python qa/flows.py
```

El control de geometría usa movimiento reducido. Las pruebas de interacción usan animaciones y omiten la introducción. Los JSON iniciales corresponden a cuatro tamaños con Studio, Atlas y Tinta forzados. La ejecución final usa los valores predeterminados y añade el análisis directo del marco de Comunidad. Su transparencia se evalúa contra el tono medio del fondo padre. Las capturas se hacen después de restaurar la transparencia. No todas las reglas pueden evaluar gradientes, lienzos o texto sobre fotografías. Los resultados automáticos no acreditan conformidad WCAG.

## V17 · Móvil y rendimiento

Repite los comandos anteriores y añade las comprobaciones táctiles y la muestra de frecuencia en Chrome.

```sh
uv run --with playwright python qa/mobile.py
uv run --with playwright python qa/frames.py
```

El primer script verifica las ocho etiquetas, las marcas de las tres instituciones y las 12 ponencias en cuatro anchos. A 320 y 390 px verifica también el registro y la apertura del gráfico. El segundo registra callbacks de requestAnimationFrame durante 4,2 segundos al abrir el disco y dejarlo girar. No mide la presentación real de la GPU, batería o temperatura. Usa el mismo equipo y cierra otras ventanas de prueba para comparar versiones.

La carpeta evidence/v17 contiene los resultados de esta versión. Las carpetas before y after documentan V16.

Comprueba el giro continuo, el arrastre, el cambio de ubicación y la preferencia de movimiento con `uv run --with playwright python qa/globe.py`.
