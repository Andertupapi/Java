const readline = require('readline');
const chalk = require('chalk');
const productos = require('./Data/Productos');
const {
  agregarAlCarrito,
  eliminarDelCarrito,
  vaciarCarrito,
  mostrarCarrito,
  calcularTotal,
  generarTicket,
  buscarProducto,
  generarReportes,
  encontrarProducto
} = require('./Services/Ventas');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function mostrarMenu() {
  console.log(chalk.bold.cyan("\nBienvenido al sistema Delicia"));
  console.log("1. Registrar venta");
  console.log("2. Listar productos");
  console.log("3. Buscar producto");
  console.log("4. Ver carrito");
  console.log("5. Calcular total");
  console.log("6. Generar ticket");
  console.log("7. Reportes");
  console.log("8. Salir");
}

function listarProductos() {
  console.log(chalk.bold.blue("\n📋 CATÁLOGO DE PRODUCTOS:"));
  productos.forEach(p => {
    console.log(`ID: ${p.id} | ${p.nombre} - S/${p.precio.toFixed(2)} (${p.categoria})`);
  });
}

function preguntarYAgregar() {
  rl.question("Producto: ", (producto) => {
    if (!producto.trim()) {
      console.log(chalk.red("❌ Entrada vacía."));
      preguntarYAgregar();
      return;
    }

    rl.question("Cantidad: ", (cantStr) => {
      const cantidad = parseFloat(cantStr);
      if (isNaN(cantidad)) {
        console.log(chalk.red("❌ Cantidad no válida."));
        preguntarYAgregar();
        return;
      }

      const exito = agregarAlCarrito(producto, cantidad, productos);
      if (!exito) {
        preguntarYAgregar();
        return;
      }

      rl.question("¿Agregar otro producto? (s/n): ", (respuesta) => {
        if (respuesta.toLowerCase() === 's') {
          preguntarYAgregar();
        } else {
          mostrarMenu();
          iniciarApp();
        }
      });
    });
  });
}

function iniciarApp() {
  rl.question("Seleccione una opción: ", (opcion) => {
    switch (opcion.trim()) {
      case '1':
        preguntarYAgregar();
        break;

      case '2':
        listarProductos();
        mostrarMenu();
        iniciarApp();
        break;

      case '3':
        rl.question("Nombre del producto a buscar: ", (nombre) => {
          buscarProducto(nombre, productos);
          mostrarMenu();
          iniciarApp();
        });
        break;

      case '4':
        mostrarCarrito();
        mostrarMenu();
        iniciarApp();
        break;

      case '5':
        const totales = calcularTotal();
        if (totales) {
          console.log(chalk.yellow.bold("\n=== TOTALES ==="));
          console.log(`Subtotal: S/${totales.subtotal}`);
          console.log(`Descuento: S/${totales.descuento}`);
          console.log(`IGV (18%): S/${totales.igv}`);
          console.log(`TOTAL FINAL: S/${totales.total}`);
        }
        mostrarMenu();
        iniciarApp();
        break;

      case '6':
        generarTicket();
        mostrarMenu();
        iniciarApp();
        break;

      case '7':
        generarReportes(productos);
        mostrarMenu();
        iniciarApp();
        break;

      case '8':
        console.log(chalk.green("👋 ¡Gracias por usar Delicia!"));
        rl.close();
        break;

      default:
        console.log(chalk.red("❌ Opción no válida, por favor intente nuevamente."));
        mostrarMenu();
        iniciarApp();
    }
  });
}

// Iniciar la aplicación
mostrarMenu();
iniciarApp();