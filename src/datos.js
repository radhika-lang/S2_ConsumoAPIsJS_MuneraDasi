(function (app) {
  "use strict";
  const API = "https://dummyjson.com/products?limit=0";
  const normalizar = (valor) => String(valor).normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");

  function convertir(respuesta) {
    if (!respuesta || !Array.isArray(respuesta.products)) {
      throw new Error("El catálogo llegó con un formato inesperado.");
    }
    return respuesta.products.map((item) => {
      if (!item || !Number.isInteger(item.id) || typeof item.title !== "string" ||
          !item.title.trim() || !Number.isFinite(item.price) || item.price < 0) {
        throw new Error("Algunos productos llegaron incompletos.");
      }
      const { id, title, price, category = "Sin categoría", stock = 0 } = item;
      return { id, nombre: title.trim(), nombreBusqueda: normalizar(title.trim()),
        precio: price, categoria: category,
        unidades: Number.isFinite(stock) ? stock : 0 };
    });
  }

  async function consultar({ solicitar = globalThis.fetch, espera = 10000 } = {}) {
    const control = new AbortController();
    const reloj = setTimeout(() => control.abort(), espera);
    try {
      const respuesta = await solicitar(API, { signal: control.signal });
      if (!respuesta.ok) throw new Error("La tienda respondió con error HTTP " + respuesta.status + ".");
      let json;
      try { json = await respuesta.json(); }
      catch { throw new Error("No se pudo leer la respuesta de la tienda."); }
      return convertir(json);
    } catch (error) {
      if (error.name === "AbortError") throw new Error("La consulta tardó demasiado. Intentá otra vez.");
      if (error instanceof TypeError) throw new Error("No se pudo conectar. Revisá internet e intentá otra vez.");
      throw error;
    } finally { clearTimeout(reloj); }
  }

  function filtrar(productos, { busqueda = "", categoria = "", orden = "nombre" } = {}) {
    const texto = normalizar(busqueda.trim());
    const resultado = productos.filter((p) =>
      p.nombreBusqueda.includes(texto) && (!categoria || p.categoria === categoria));
    return [...resultado].sort(orden === "precio"
      ? (a, b) => a.precio - b.precio || a.nombre.localeCompare(b.nombre, "es")
      : (a, b) => a.nombre.localeCompare(b.nombre, "es"));
  }

  app.datos = { API, convertir, consultar, filtrar };
})((globalThis.Tienda = globalThis.Tienda || {}));
