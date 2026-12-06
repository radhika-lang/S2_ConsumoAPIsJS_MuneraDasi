(function (app) {
  "use strict";
  const { el, estado, opciones, mostrar } = app.interfaz;
  let productos = [];
  let consultado = false;
  function actualizar() {
    mostrar(app.datos.filtrar(productos, {
      busqueda: el.buscar.value, categoria: el.categoria.value, orden: el.orden.value
    }), productos.length);
  }
  el.cargar.addEventListener("click", async () => {
    el.cargar.disabled = true;
    el.cargar.textContent = "Cargando…";
    estado("Consultando productos…");
    try {
      productos = await app.datos.consultar();
      consultado = true;
      opciones(productos);
      actualizar();
      estado(productos.length ? "Se cargaron " + productos.length + " productos." : "El catálogo está vacío.");
    } catch (error) {
      estado(error.message + (consultado ? " Se conservan los productos anteriores." : ""), "error");
    } finally {
      el.cargar.disabled = false;
      el.cargar.textContent = "Cargar productos";
    }
  });
  el.buscar.addEventListener("input", actualizar);
  el.categoria.addEventListener("change", actualizar);
  el.orden.addEventListener("change", actualizar);
})(globalThis.Tienda);
