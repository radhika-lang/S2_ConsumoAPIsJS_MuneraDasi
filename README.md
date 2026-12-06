# Catálogo de tienda

Aplicación de HTML, CSS y JavaScript que consulta productos de [DummyJSON](https://dummyjson.com/docs/products), muestra nombre, categoría, precio en dólares y existencias, y permite buscar, filtrar y ordenar. La información proviene de una API externa y requiere conexión a Internet.

## Uso

Abrí `index.html` en el navegador y pulsá **Cargar productos**. Escribí un nombre, elegí una categoría o cambiá el orden. Para repetir la consulta, pulsá de nuevo el botón. Si la consulta falla, se muestra un mensaje y se conserva la última lista cargada.

## Organización

- `index.html`: estructura y controles.
- `assets/css/style.css`: presentación adaptable.
- `src/datos.js`: consulta, validación, transformación y filtros.
- `src/interfaz.js`: construcción de tarjetas y mensajes.
- `src/main.js`: eventos y estado de la página.
- `tests/tienda.test.cjs`: pruebas del comportamiento.
- `evidencias/`: registro de pruebas y comparación antes y después.

La API entrega un objeto con `products`. Cada elemento se convierte en un producto con nombre, categoría, precio y existencias. Se descartan propiedades que no se usan. La lista transformada pasa por búsqueda, categoría y orden, y luego se dibuja en la página. El código comprueba errores de red, HTTP, JSON, formato y demora de la consulta.

## Pruebas

Con Node.js instalado, ejecutá `npm ci` y `npm test` en esta carpeta. Las pruebas comprueban transformación sin modificar la respuesta, filtros, errores, conservación de resultados y texto seguro. Para ver el cambio de la versión inicial, consultá la rama `antes` del historial y `evidencias/comparacion.json`.

