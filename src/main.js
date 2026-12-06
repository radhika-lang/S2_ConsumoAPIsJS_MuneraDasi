(function (app) {
  "use strict";
  const { el, estado, opciones, mostrar } = app.interfaz;
  let productos = [];
  let consultado = false;
  let esperaBusqueda;
  function actualizar() {
    mostrar(app.datos.filtrar(productos, {
      busqueda: el.buscar.value, categoria: el.categoria.value, orden: el.orden.value
    }), productos.length);
  }
  el.cargar.addEventListener("click", async () => {
    clearTimeout(esperaBusqueda);
    el.cargar.disabled = true;
    el.cargar.textContent = "Cargando…";
    el.productos.setAttribute("aria-busy", "true");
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
      el.productos.setAttribute("aria-busy", "false");
    }
  });
  el.buscar.addEventListener("input", () => {
    clearTimeout(esperaBusqueda);
    esperaBusqueda = setTimeout(actualizar, 180);
  });
  el.categoria.addEventListener("change", () => { clearTimeout(esperaBusqueda); actualizar(); });
  el.orden.addEventListener("change", () => { clearTimeout(esperaBusqueda); actualizar(); });
})(globalThis.Tienda);
