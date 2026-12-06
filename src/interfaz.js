(function (app) {
  "use strict";
  const porId = (id) => document.getElementById(id);
  const el = { cargar: porId("cargar"), buscar: porId("buscar"),
    categoria: porId("categoria"), orden: porId("orden"),
    productos: porId("productos"), resumen: porId("resumen"), vacio: porId("vacio"), mensaje: porId("mensaje") };
  const dinero = new Intl.NumberFormat("es-CR", { style: "currency", currency: "USD" });

  function estado(texto, tipo = "normal") {
    el.mensaje.textContent = texto;
    el.mensaje.dataset.tipo = tipo;
  }
  function opciones(productos) {
    const anterior = el.categoria.value;
    const categorias = [...new Set(productos.map((p) => p.categoria))].sort();
    el.categoria.replaceChildren(new Option("Todas", ""));
    categorias.forEach((nombre) => el.categoria.add(new Option(nombre, nombre)));
    if (categorias.includes(anterior)) el.categoria.value = anterior;
    [el.buscar, el.categoria, el.orden].forEach((control) => { control.disabled = false; });
  }
  function tarjeta(producto) {
    const li = document.createElement("li");
    const nombre = document.createElement("h3"); nombre.textContent = producto.nombre;
    const categoria = document.createElement("p"); categoria.className = "detalle";
    categoria.textContent = producto.categoria;
    const precio = document.createElement("p"); precio.className = "precio";
    precio.textContent = dinero.format(producto.precio);
    const stock = document.createElement("p"); stock.className = "detalle";
    stock.textContent = producto.unidades > 0 ? "Disponibles: " + producto.unidades : "Sin existencias";
    li.append(nombre, categoria, precio, stock);
    return li;
  }
  function mostrar(visibles, total) {
    const fragmento = document.createDocumentFragment();
    visibles.forEach((producto) => fragmento.append(tarjeta(producto)));
    el.productos.replaceChildren(fragmento);
    el.resumen.textContent = visibles.length + " de " + total + " productos mostrados.";
    el.vacio.hidden = visibles.length > 0 || total === 0;
  }
  app.interfaz = { el, estado, opciones, mostrar };
})((globalThis.Tienda = globalThis.Tienda || {}));
