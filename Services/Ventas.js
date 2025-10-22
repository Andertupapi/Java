const chalk = require('chalk');

// Variables globales del carrito y ventas (en memoria)
let carrito = [];
let historialVentas = []; // Para reporte de productos más vendidos

// Buscar producto por ID o nombre (case-insensitive)
function encontrarProducto(criterio, productos) {
  const lowerCriterio = criterio.toString().toLowerCase();
  return productos.find(p =>
    p.id.toString() === lowerCriterio ||
    p.nombre.toLowerCase() === lowerCriterio
  );
}

// Agregar producto al carrito
function agregarAlCarrito(nombreProducto, cantidad, productos) {
  if (cantidad <= 0 || isNaN(cantidad)) {
    console.log(chalk.red("❌ Cantidad inválida. Debe ser un número mayor a 0."));
    return false;
  }

  const producto = encontrarProducto(nombreProducto, productos);
  if (!producto) {
    console.log(chalk.red("❌ Producto no encontrado."));
    return false;
  }

  const itemExistente = carrito.find(item => item.id === producto.id);
  if (itemExistente) {
    itemExistente.cantidad += cantidad;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: cantidad
    });
  }

  console.log(chalk.green(`✅ ${producto.nombre} agregado (${cantidad} x S/${producto.precio.toFixed(2)} = S/${(producto.precio * cantidad).toFixed(2)})`));
  return true;
}

// Eliminar producto del carrito
function eliminarDelCarrito(criterio) {
  const index = carrito.findIndex(item =>
    item.id.toString() === criterio.toString() ||
    item.nombre.toLowerCase() === criterio.toString().toLowerCase()
  );

  if (index === -1) {
    console.log(chalk.red("❌ Producto no encontrado en el carrito."));
    return false;
  }

  const eliminado = carrito.splice(index, 1)[0];
  console.log(chalk.green(`✅ ${eliminado.nombre} eliminado del carrito.`));
  return true;
}

// Vaciar carrito
function vaciarCarrito() {
  if (carrito.length === 0) {
    console.log(chalk.yellow("⚠️ El carrito ya está vacío."));
    return;
  }
  carrito = [];
  console.log(chalk.green("✅ Carrito vaciado."));
}

// Mostrar carrito
function mostrarCarrito() {
  if (carrito.length === 0) {
    console.log(chalk.yellow("🛒 El carrito está vacío."));
    return;
  }

  console.log(chalk.blue("\n=== CARRITO ==="));
  carrito.forEach((item, i) => {
    console.log(`${i + 1}. ${item.nombre} - ${item.cantidad} x S/${item.precio.toFixed(2)} = S/${(item.precio * item.cantidad).toFixed(2)}`);
  });
}

// Calcular total
function calcularTotal() {
  if (carrito.length === 0) {
    console.log(chalk.yellow("⚠️ El carrito está vacío. No se puede calcular el total."));
    return null;
  }

  const subtotal = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  let descuento = 0;

  if (subtotal >= 100) descuento = subtotal * 0.15;
  else if (subtotal >= 50) descuento = subtotal * 0.10;
  else if (subtotal >= 20) descuento = subtotal * 0.05;

  const subtotalConDescuento = subtotal - descuento;
  const igv = subtotalConDescuento * 0.18;
  const total = subtotalConDescuento + igv;

  return {
    subtotal: subtotal.toFixed(2),
    descuento: descuento.toFixed(2),
    igv: igv.toFixed(2),
    total: total.toFixed(2)
  };
}

// Generar ticket
function generarTicket() {
  if (carrito.length === 0) {
    console.log(chalk.red("❌ No hay productos en el carrito para generar un ticket."));
    return;
  }

  const totales = calcularTotal();
  if (!totales) return;

  console.log(chalk.bold.blue("\nRESUMEN DE COMPRA"));
  console.log(chalk.blue("---------------------"));
  console.log(chalk.bold("Producto       Cant.   Precio   Subtotal"));

  carrito.forEach(item => {
    const subtotalItem = (item.precio * item.cantidad).toFixed(2);
    console.log(
      `${item.nombre.padEnd(14)} ${String(item.cantidad).padEnd(6)} ${item.precio.toFixed(2).padStart(7)} ${subtotalItem.padStart(10)}`
    );
  });

  console.log(chalk.blue("---------------------"));
  console.log(`Subtotal: S/${totales.subtotal}`);
  console.log(`Descuento: S/${totales.descuento}`);
  console.log(`IGV (18%): S/${totales.igv}`);
  console.log(chalk.yellow.bold(`TOTAL FINAL: S/${totales.total}`));
  console.log(chalk.green("\n     ¡Gracias por su compra!\n"));

  // Registrar venta en historial para reportes
  historialVentas.push(...carrito.map(item => ({ ...item })));
  carrito = []; // Vaciar carrito tras la venta
}

// Buscar producto
function buscarProducto(nombre, productos) {
  const producto = productos.find(p => p.nombre.toLowerCase() === nombre.toLowerCase());
  if (producto) {
    console.log(chalk.green(`✅ Producto encontrado: ${producto.nombre} - S/${producto.precio.toFixed(2)} (${producto.categoria})`));
  } else {
    console.log(chalk.red("❌ Producto no encontrado."));
  }
}

// Reportes
function generarReportes(productos) {
  // Top 3 más caros
  const topCaros = [...productos]
    .sort((a, b) => b.precio - a.precio)
    .slice(0, 3);

  console.log(chalk.bold.blue("\n📊 TOP 3 PRODUCTOS MÁS CAROS:"));
  topCaros.forEach(p => console.log(`- ${p.nombre}: S/${p.precio.toFixed(2)}`));

  // Productos más vendidos (en esta sesión)
  const ventasPorProducto = {};
  historialVentas.forEach(item => {
    if (ventasPorProducto[item.id]) {
      ventasPorProducto[item.id].cantidad += item.cantidad;
    } else {
      ventasPorProducto[item.id] = { ...item };
    }
  });

  const masVendidos = Object.values(ventasPorProducto)
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 3);

  console.log(chalk.bold.blue("\n🔥 PRODUCTOS MÁS VENDIDOS EN ESTA SESIÓN:"));
  if (masVendidos.length === 0) {
    console.log("Ninguna venta registrada aún.");
  } else {
    masVendidos.forEach(item => console.log(`- ${item.nombre}: ${item.cantidad} unidades`));
  }

  // Resumen del carrito actual
  const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
  const montoAcumulado = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  console.log(chalk.bold.blue("\n🛒 RESUMEN DEL CARRITO ACTUAL:"));
  console.log(`Total de ítems: ${totalItems}`);
  console.log(`Monto acumulado: S/${montoAcumulado.toFixed(2)}`);
}

// Exportar funciones
module.exports = {
  agregarAlCarrito,
  eliminarDelCarrito,
  vaciarCarrito,
  mostrarCarrito,
  calcularTotal,
  generarTicket,
  buscarProducto,
  generarReportes,
  encontrarProducto,
  carrito
};