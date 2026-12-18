/** @typedef {import("./datos").Venta} Venta */
/** @typedef {{visitas: number, comparaciones: number}} Contador */

/**
 * Usa la misma clave para «Medellín» y « medellín » al buscar y agrupar.
 * @param {string} ciudad Texto del historial o de la consulta.
 * @returns {string} Nombre en minúsculas, sin espacios en los extremos.
 */
function normalizarCiudad(ciudad) {
  return ciudad.trim().toLowerCase();
}

/**
 * Calcula cuánto dinero representa una fila.
 * @param {Venta} venta Registro con cantidad y precio unitario.
 * @returns {number} Importe en pesos colombianos.
 */
function valorVenta(venta) {
  return venta.cantidad * venta.precio;
}

/**
 * Suma el importe de cada venta, incluidas las de importe cero.
 * @param {Venta[]} ventas Historial que quieres consultar.
 * @param {Contador} [contador] Acumula las operaciones cuando se pasa desde medir.js.
 * @returns {number} Ingreso total en COP, o cero con un historial vacío.
 */
function totalVendido(ventas, contador) {
  let total = 0;
  for (const venta of ventas) {
    if (contador) contador.visitas++;
    total += valorVenta(venta);
  }
  return total;
}

/**
 * Cuenta cuántas unidades salieron del inventario.
 * @param {Venta[]} ventas Historial que quieres consultar.
 * @returns {number} Suma de cantidades, o cero si no hay filas.
 */
function unidadesVendidas(ventas) {
  let unidades = 0;
  for (const venta of ventas) {
    unidades += venta.cantidad;
  }
  return unidades;
}

/**
 * Encuentra la venta con mayor importe. En caso de empate conserva la primera.
 * @param {Venta[]} ventas Historial que quieres consultar.
 * @param {Contador} [contador] Acumula las operaciones cuando se pasa desde medir.js.
 * @returns {Venta|null} Registro completo, o null si el historial está vacío.
 */
function ventaMayor(ventas, contador) {
  let mayor = null;
  let importeMayor = -Infinity;
  for (const venta of ventas) {
    if (contador) {
      contador.visitas++;
      contador.comparaciones++;
    }
    const importe = valorVenta(venta);
    if (importe > importeMayor) {
      mayor = venta;
      importeMayor = importe;
    }
  }
  return mayor;
}

/**
 * Calcula el gasto medio por compra con cantidad positiva.
 * @param {Venta[]} ventas Historial que quieres consultar.
 * @returns {number} Promedio en COP sin redondear, o cero sin compras válidas.
 */
function ticketPromedio(ventas) {
  let total = 0;
  let compras = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      total += valorVenta(venta);
      compras++;
    }
  }
  return compras === 0 ? 0 : total / compras;
}

/**
 * Busca las ventas de una ciudad y suma su importe con un ciclo.
 * @param {Venta[]} ventas Historial que quieres consultar.
 * @param {string} ciudad Nombre de la ciudad, por ejemplo " MEDELLÍN ".
 * @returns {number} Total en COP, o cero si la ciudad no aparece.
 */
function ventasPorCiudad(ventas, ciudad) {
  const buscada = normalizarCiudad(ciudad);
  let total = 0;
  for (const venta of ventas) {
    if (normalizarCiudad(venta.ciudad) === buscada) {
      total += valorVenta(venta);
    }
  }
  return total;
}

/**
 * Acumula importes con reduce. El cero inicial también cubre el arreglo vacío.
 * @param {Venta[]} ventas Historial de ventas.
 * @returns {number} Total vendido en COP.
 */
function totalVendidoM(ventas) {
  return ventas.reduce((total, venta) => total + valorVenta(venta), 0);
}

/**
 * Suma las cantidades con un acumulador numérico.
 * @param {Venta[]} ventas Historial de ventas.
 * @returns {number} Unidades vendidas.
 */
function unidadesVendidasM(ventas) {
  return ventas.reduce((unidades, venta) => unidades + venta.cantidad, 0);
}

/**
 * Filtra por ciudad y reutiliza la suma de importes sobre las coincidencias.
 * @param {Venta[]} ventas Historial de ventas.
 * @param {string} ciudad Ciudad solicitada.
 * @returns {number} Total vendido en esa ciudad, en COP.
 */
function ventasPorCiudadM(ventas, ciudad) {
  const buscada = normalizarCiudad(ciudad);
  const coincidencias = ventas.filter(venta => normalizarCiudad(venta.ciudad) === buscada);
  return totalVendidoM(coincidencias);
}

/**
 * Agrupa los ingresos por nombre de ciudad normalizado.
 * @param {Venta[]} ventas Historial de ventas.
 * @param {Contador} [contador] Acumula las operaciones cuando se pasa desde medir.js.
 * @returns {Record<string, number>} Diccionario de ciudad a total en COP.
 */
function totalPorCiudad(ventas, contador) {
  return ventas.reduce((totales, venta) => {
    if (contador) {
      contador.visitas++;
      contador.comparaciones++;
    }
    const ciudad = normalizarCiudad(venta.ciudad);
    if (!Object.hasOwn(totales, ciudad)) {
      totales[ciudad] = 0;
    }
    totales[ciudad] += valorVenta(venta);
    return totales;
  }, Object.create(null));
}

/**
 * Agrupa las unidades por el nombre exacto de cada producto.
 * @param {Venta[]} ventas Historial de ventas.
 * @returns {Record<string, number>} Diccionario de producto a unidades.
 */
function unidadesPorProducto(ventas) {
  return ventas.reduce((unidades, venta) => {
    const producto = venta.producto;
    unidades[producto] = (unidades[producto] ?? 0) + venta.cantidad;
    return unidades;
  }, Object.create(null));
}

/**
 * Agrupa los importes por producto y ordena sus totales de mayor a menor.
 * @param {Venta[]} ventas Historial de ventas.
 * @param {number} k Número entero de puestos solicitados.
 * @returns {Array<[string, number]>} Hasta k pares [producto, COP]. Con k <= 0, [].
 */
function rankingProductosPorValor(ventas, k) {
  if (k <= 0) return [];
  const ingresos = Object.create(null);
  for (const venta of ventas) {
    const producto = venta.producto;
    ingresos[producto] = (ingresos[producto] ?? 0) + valorVenta(venta);
  }
  // entries crea otra lista. sort puede mover esos pares sin tocar las ventas.
  const ranking = Object.entries(ingresos);
  ranking.sort((a, b) => b[1] - a[1]);
  return ranking.slice(0, k);
}

/**
 * Responde con los nombres del top, como en el laboratorio de Moodle.
 * @param {Venta[]} ventas Historial de ventas.
 * @param {number} k Número entero de puestos.
 * @returns {string[]} Nombres ordenados por ingreso. Si faltan productos, devuelve los disponibles.
 */
function topProductosPorValor(ventas, k) {
  return rankingProductosPorValor(ventas, k).map(([producto]) => producto);
}

/**
 * Selecciona las filas del día indicado y conserva el orden de registro.
 * @param {Venta[]} ventas Historial de ventas.
 * @param {string} fecha Fecha exacta en formato AAAA-MM-DD.
 * @returns {Venta[]} Arreglo nuevo con las filas de esa fecha, o [].
 */
function ventasDelDia(ventas, fecha) {
  return ventas.filter(venta => venta.fecha === fecha);
}

/**
 * Consulta la posición cero con independencia del tamaño del historial.
 * @param {Venta[]} ventas Historial de ventas.
 * @param {Contador} [contador] Cuenta la lectura del índice cero.
 * @returns {Venta|null} Primera venta o null si no hay ninguna.
 */
function primeraVenta(ventas, contador) {
  if (contador) contador.visitas++;
  return ventas[0] ?? null;
}

/**
 * Busca clientes con más de un registro comparando cada par de filas.
 * Es la versión de referencia que se medirá antes de trabajar en el día 3.
 * @param {Venta[]} ventas Historial de ventas, incluidas las filas de cantidad cero.
 * @returns {string[]} Códigos sin duplicados, en orden de primera aparición de los recurrentes.
 */
function clientesRecurrentes(ventas) {
  const recurrentes = [];
  for (let i = 0; i < ventas.length; i++) {
    for (let j = i + 1; j < ventas.length; j++) {
      const cliente = ventas[i].cliente;
      if (cliente === ventas[j].cliente && !recurrentes.includes(cliente)) {
        recurrentes.push(cliente);
      }
    }
  }
  return recurrentes;
}

function clientesRecurrentesSet(ventas){
  const vistos = new Set();
  const recurrentes = new Set();

  for (const venta of ventas) {
    const cliente = venta.cliente;

    if (vistos.has(cliente)) {
      recurrentes.add(cliente);
    } else {
      vistos.add(cliente);
    }
  }
  return Array.from(recurrentes);
}

function comprasPorCliente(ventas) {
  const compras = new Map();

  for (const venta of ventas) {
    const cliente = venta.cliente;

    if (compras.has(cliente)) {
      const cantidadActual = compras.get(cliente);
      compras.set(cliente, cantidadActual + 1);
    } else {
      compras.set(cliente, 1);
    }
  }

  return compras;
}

function clientesRecurrentesMap(ventas) {
  const compras = comprasPorCliente(ventas);
  const recurrentes = [];

  for (const [cliente, cantidad] of compras) {
    if (cantidad > 1) {
      recurrentes.push(cliente);
    }
  }

  return recurrentes;
}

/**
 * Calcula el total creando las etapas de la consulta como arreglos intermedios.
 * @param {Venta[]} ventas Historial de ventas.
 * @param {string} ciudad Ciudad solicitada.
 * @returns {number} Ingreso de esa ciudad en COP.
 */
function totalCiudadCadena(ventas, ciudad) {
  const buscada = normalizarCiudad(ciudad);
  return ventas
    .map(venta => ({ ...venta, ciudad: normalizarCiudad(venta.ciudad) }))
    .filter(venta => venta.ciudad === buscada)
    .map(valorVenta)
    .reduce((total, importe) => total + importe, 0);
}

/**
 * Usa el recorrido del día 1 para sumar en el momento de encontrar cada coincidencia.
 * @param {Venta[]} ventas Historial de ventas.
 * @param {string} ciudad Ciudad solicitada.
 * @returns {number} El mismo total que la cadena, con un acumulador y un solo ciclo.
 */
function totalCiudadUnaPasada(ventas, ciudad) {
  return ventasPorCiudad(ventas, ciudad);
}

const {catalogo} = require("./catalogo")

function comboRegalo(catalogo, combo){

  let resultado = ""
  let precioActual = 0

  for(let i = 0; i < catalogo.length;i++){
    for(let j = i + 1;j < catalogo.length; j++){

      precioActual = catalogo[i].precio;
      if(precioActual + catalogo[j].precio === combo){

        resultado = catalogo[i].producto + " y " + catalogo[j].producto + " encajarian para reclamar el combo de regalo"
        return resultado

      }
    }
  }
  resultado = null
  return resultado
}

function comboRegaloMap(catalogo, combo){

  const vistos = new Map();
  for(let i of catalogo){
    const productoActual = i.precio
    const comparacion = combo - productoActual
    if(vistos.has(comparacion)){

      const primerPrecio = vistos.get(comparacion)
      const resultado = i.producto + " y " + primerPrecio + " encajarian para reclamar el combo de regalo"
      return resultado

    }
    else{
      vistos.set(i.precio, i.producto);
    }
  }
  return null
}

console.log(comboRegalo(catalogo, 7000))

function productoEstrellaPorCiudad(ventas) {
    if (ventas.length === 0) return {};

    // Map<ciudad, Map<producto, apariciones>>
    const frecuenciasPorCiudad = new Map();

    for (let i = 0; i < ventas.length; i++) {
        const ciudad = normalizarCiudad(ventas[i].ciudad);
        const prod = ventas[i].producto;

        if (!frecuenciasPorCiudad.has(ciudad)) {
            frecuenciasPorCiudad.set(ciudad, new Map());
        }

        const mapaProductos = frecuenciasPorCiudad.get(ciudad);
        mapaProductos.set(prod, (mapaProductos.get(prod) || 0) + 1);
    }

    const resultado = {};
    for (const [ciudad, mapaProductos] of frecuenciasPorCiudad.entries()) {
        let estrella = null;
        let maxApariciones = 0;

        for (const [prod, apariciones] of mapaProductos.entries()) {
            // Desempate estricto (>): mantiene el primero que alcanzó el máximo
            if (apariciones > maxApariciones) {
                maxApariciones = apariciones;
                estrella = prod;
            }
        }

        resultado[ciudad] = {
            producto: estrella,
            apariciones: maxApariciones
        };
    }

    return resultado;
}

function primerClienteUnico(ventas) {
    if (ventas.length === 0) return null;

    // Primer recorrido: contar frecuencia de cada cliente en Map
    const conteo = new Map();
    for (let i = 0; i < ventas.length; i++) {
        const cliente = ventas[i].cliente;
        conteo.set(cliente, (conteo.get(cliente) || 0) + 1);
    }

    // Segundo recorrido: retornar el primer cliente con frecuencia === 1
    for (let i = 0; i < ventas.length; i++) {
        const cliente = ventas[i].cliente;
        if (conteo.get(cliente) === 1) {
            return cliente;
        }
    }

    return null;
}

function mejorSemanaBruta(dias, k) {
  if (!dias || dias.length === 0 || k <= 0 || k > dias.length) {
    return { indiceInicio: -1, total: 0 };
  }

  let maxSuma = -Infinity;
  let mejorIndice = 0;

  for (let i = 0; i <= dias.length - k; i++) {
    let suma = 0;
    for (let j = i; j < i + k; j++) {
      suma += dias[j];
    }
    if (suma > maxSuma) {
      maxSuma = suma;
      mejorIndice = i;
    }
  }

  return { indiceInicio: mejorIndice, total: maxSuma };
}

function mejorSemana(dias, k) {
  if (!dias || dias.length === 0 || k <= 0 || k > dias.length) {
    return { indiceInicio: -1, total: 0 };
  }

  // Calcular la primera ventana de tamaño k
  let sumaActual = 0;
  for (let i = 0; i < k; i++) {
    sumaActual += dias[i];
  }

  let maxSuma = sumaActual;
  let mejorIndice = 0;

  // Deslizar la ventana
  for (let i = k; i < dias.length; i++) {
    sumaActual = sumaActual - dias[i - k] + dias[i];
    if (sumaActual > maxSuma) {
      maxSuma = sumaActual;
      mejorIndice = i - k + 1;
    }
  }

  return { indiceInicio: mejorIndice, total: maxSuma };
}

function parMasCercano(preciosCatalogo, presupuesto) {
  // Ordenar precios de menor a mayor numéricamente
  const ordenados = [...preciosCatalogo].sort((a, b) => a.precio - b.precio);

  let izquierda = 0;
  let derecha = ordenados.length - 1;
  let mejorPar = null;
  let maxSuma = -1;

  while (izquierda < derecha) {
    const suma = ordenados[izquierda].precio + ordenados[derecha].precio;

    if (suma <= presupuesto) {
      if (suma > maxSuma) {
        maxSuma = suma;
        mejorPar = [ordenados[izquierda].producto, ordenados[derecha].producto];
      }
      izquierda++; // Buscar una suma mayor moviendo el puntero izquierdo hacia arriba
    } else {
      derecha--; // Reducir la suma moviendo el puntero derecho hacia abajo
    }
  }

  return mejorPar;
}



module.exports = {
  totalCiudadCadena, totalCiudadUnaPasada,
  clientesRecurrentes, clientesRecurrentesSet, comprasPorCliente, clientesRecurrentesMap,
  primeraVenta,
  ventasDelDia,
  normalizarCiudad, valorVenta, totalVendido, unidadesVendidas,
  ventaMayor, ticketPromedio, ventasPorCiudad, totalVendidoM, unidadesVendidasM,
  ventasPorCiudadM, totalPorCiudad, unidadesPorProducto, rankingProductosPorValor,
  topProductosPorValor, productoEstrellaPorCiudad, primerClienteUnico, mejorSemanaBruta,
  mejorSemana, parMasCercano, comboRegalo
};
