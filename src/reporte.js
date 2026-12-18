const { ventas } = require("./datos");
const { catalogo } = require("./catalogo");
const {
  valorVenta, totalVendido, unidadesVendidas, ventaMayor, ticketPromedio,
  totalPorCiudad, unidadesPorProducto, rankingProductosPorValor, ventasDelDia, primerClienteUnico,
  mejorSemana, parMasCercano, comboRegalo
} = require("./analitica");

/**
 * Prepara un importe para la consola. Los cálculos conservan sus decimales.
 * @param {number} valor Importe en COP.
 * @returns {string} Pesos colombianos redondeados al entero más próximo.
 */
function pesos(valor) {
  return valor.toLocaleString("es-CO", {
    style: "currency", currency: "COP", maximumFractionDigits: 0,
  });
}

const args = process.argv.slice(2);
const nArg = args[0] ? parseInt(args[0], 10) : null;
const datasetActivo = nArg && !isNaN(nArg) ? generarVentas(nArg) : ventas;

/**
 * Imprime los indicadores para todas las ventas o para un día filtrado.
 * @param {string} titulo Encabezado de esta sección.
 * @param {import("./datos").Venta[]} registros Ventas incluidas en el resumen.
 */
function mostrarResumen(titulo, registros) {
  const mayor = ventaMayor(registros);
  console.log("\n" + titulo);
  if (registros.length === 0) {
    console.log("Sin ventas registradas.");
    return;
  }
  console.log("Registros:", registros.length);
  console.log("Total vendido:", pesos(totalVendido(registros)));
  console.log("Unidades vendidas:", unidadesVendidas(registros));
  console.log("Ticket promedio:", pesos(ticketPromedio(registros)));
  console.log("Venta mayor: #" + mayor.id, "·", mayor.producto, "·", pesos(valorVenta(mayor)));
}

console.log("CAFÉ ORIGEN · REPORTE DE VENTAS");
mostrarResumen("Resumen general", ventas);

console.log("\nVentas por ciudad (COP)");
console.table(Object.entries(totalPorCiudad(ventas)).map(([ciudad, total]) => ({
  Ciudad: ciudad.charAt(0).toUpperCase() + ciudad.slice(1),
  Ingresos: pesos(total),
})));

console.log("\nUnidades por producto");
const porUnidades = Object.entries(unidadesPorProducto(ventas));
porUnidades.sort((a, b) => b[1] - a[1]);
console.table(porUnidades.map(([Producto, Unidades]) => ({ Producto, Unidades })));

console.log("\nTop 3 de productos por valor");
console.table(rankingProductosPorValor(ventas, 3).map(([producto, total], indice) => ({
  Puesto: indice + 1, Producto: producto, Ingresos: pesos(total),
})));

for (const fecha of ["2026-09-04", "2026-09-07"]) {
  mostrarResumen("Resumen del " + fecha, ventasDelDia(ventas, fecha));
}

console.log("------------------------------------------------------------");
console.log(" 7. ANÁLISIS COMERCIALES (Combos, Cupones y Rachas)");
console.log("------------------------------------------------------------");
const comboSugerido = comboRegalo(catalogo, 87000);
console.log(` Combo regalo ($87.000):`, comboSugerido ? comboRegalo(catalogo, 87000) : "Sin combinación");

const clienteCupon = primerClienteUnico(datasetActivo);
console.log(` Primer cliente único para cupón: ${clienteCupon || "Ninguno"}`);

// Simulación de racha semanal de 7 días (ej. con las primeras ventas o datos simulados)
const ventasDiariasSimuladas = [320, 410, 280, 390, 510, 620, 700, 300, 290, 450, 480, 530, 610, 680, 350, 330, 420, 470, 560, 640, 710, 380, 360, 440, 500, 590, 650, 720, 400, 370];
const mejorRacha = mejorSemana(ventasDiariasSimuladas, 7);
console.log(` Mejor semana (7 días): Inicia en día ${mejorRacha.indiceInicio + 1} con un total de ${mejorRacha.total} miles COP`);

const parIdeal = parMasCercano(catalogo, 100000);
console.log(` Par más cercano a presupuesto ($100.000):`, parIdeal);

console.timeEnd("Tiempo total de ejecución del reporte");
console.log("============================================================");