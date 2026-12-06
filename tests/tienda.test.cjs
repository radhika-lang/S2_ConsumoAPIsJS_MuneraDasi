const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const root = path.resolve(__dirname, '..');
const ejemplo = [
  { id: 1, title: 'Café molido', category: 'groceries', price: 8.5, stock: 3 },
  { id: 2, title: 'Lámpara', category: 'home-decoration', price: 20, stock: 0 },
  { id: 3, title: 'Cafetera', category: 'home-decoration', price: 15, stock: 5 }
];
function abrir() {
  const dom = new JSDOM(fs.readFileSync(path.join(root, 'index.html'), 'utf8'),
    { runScripts: 'outside-only', url: 'http://localhost/' });
  dom.window.AbortController = AbortController;
  for (const f of ['datos', 'interfaz', 'main'])
    dom.window.eval(fs.readFileSync(path.join(root, 'src', f + '.js'), 'utf8'));
  return dom;
}
const esperar = (ms = 15) => new Promise((resolve) => setTimeout(resolve, ms));

test('Transforma sin alterar la respuesta y filtra, ordena y busca acentos', () => {
  const dom = abrir(), d = dom.window.Tienda.datos, original = JSON.stringify(ejemplo);
  const lista = d.convertir({ products: ejemplo });
  assert.equal(JSON.stringify(ejemplo), original);
  assert.equal(d.filtrar(lista, { busqueda: 'cafe' }).length, 2);
  assert.equal(d.filtrar(lista, { categoria: 'groceries' }).length, 1);
  assert.equal(JSON.stringify(d.filtrar(lista, { orden: 'precio' }).map(x => x.precio)), '[8.5,15,20]');
  dom.window.close();
});
test('Respuestas vacías e incompletas se distinguen', () => {
  const dom = abrir(), d = dom.window.Tienda.datos;
  assert.deepEqual(d.convertir({ products: [] }), []);
  assert.throws(() => d.convertir({}), /formato/);
  assert.throws(() => d.convertir({ products: [{ id: 1, title: 'X' }] }), /incompletos/);
  dom.window.close();
});
test('HTTP, JSON, red y timeout producen errores legibles', async () => {
  const dom = abrir(), { consultar } = dom.window.Tienda.datos;
  await assert.rejects(consultar({ solicitar: async () => ({ ok: false, status: 503 }) }), /503/);
  await assert.rejects(consultar({ solicitar: async () => ({ ok: true, json: async () => { throw Error('json'); } }) }), /leer/);
  await assert.rejects(consultar({ solicitar: async () => { throw new dom.window.TypeError('red'); } }), /conectar/);
  await assert.rejects(consultar({
    espera: 5,
    solicitar: (_url, { signal }) => new Promise((_ok, fail) =>
      signal.addEventListener('abort', () => fail(new DOMException('abort', 'AbortError'))))
  }), /tardó/);
  dom.window.close();
});
test('Carga el catálogo, agrupa pulsaciones y conserva productos si falla la recarga', async () => {
  const dom = abrir(), w = dom.window, e = w.Tienda.interfaz.el;
  w.fetch = async () => ({ ok: true, json: async () => ({ products: ejemplo }) });
  e.cargar.click(); await esperar();
  assert.equal(e.productos.children.length, 3);
  assert.equal(e.productos.getAttribute('aria-busy'), 'false');
  const buscar = e.buscar;
  for (const texto of ['c', 'ca', 'caf', 'cafe']) {
    buscar.value = texto; buscar.dispatchEvent(new w.Event('input'));
  }
  assert.equal(e.productos.children.length, 3);
  await esperar(210);
  assert.equal(e.productos.children.length, 2);
  w.fetch = async () => { throw new w.TypeError('red'); };
  e.cargar.click(); await esperar();
  assert.equal(e.productos.children.length, 2);
  assert.match(e.mensaje.textContent, /conservan/);
  assert.equal(e.cargar.disabled, false);
  dom.window.close();
});
test('El catálogo muestra texto sin interpretar HTML y anuncia resultados', () => {
  const dom = abrir(), w = dom.window, ui = w.Tienda.interfaz;
  ui.mostrar([{ id: 4, nombre: '<img src=x onerror=alert(1)>', categoria: 'ofertas', precio: 2, unidades: 0 }], 1);
  assert.equal(ui.el.productos.querySelector('img'), null);
  assert.match(ui.el.productos.textContent, /Sin existencias/);
  assert.match(ui.el.productos.textContent, /US\$|USD|\$/);
  assert.equal(ui.el.resumen.getAttribute('aria-live'), 'polite');
  dom.window.close();
});
