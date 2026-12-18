# Bitácora de uso de IA

La calificación de esta bitácora corresponde al uso de IA. Cuenta qué consultaste, cómo verificaste la respuesta y qué decidiste hacer con ella.

Cuando uses IA para trabajar en el proyecto, copia esta ficha al final del archivo. Una o dos frases por respuesta bastan. Guarda la pregunta tal como la escribiste. Si incluía una contraseña o datos personales, omite esa parte.

## Ficha para copiar

**Fecha y MiniReto:**  
**¿Para qué usé la IA?**  
**¿Qué problema quería resolver?**  
**¿Qué le pregunté exactamente?**  
**¿Cómo comprobé la respuesta?**  
**¿Qué usé, cambié o descarté?**  

## Dos ejemplos ficticios

### Entender un acumulador

- **Uso:** entender una línea de `totalPorCiudad`.
- **Problema:** no entendía qué valor tenía el acumulador la segunda vez que aparecía Medellín.
- **Pregunta:** «Si la primera venta de Medellín vale 84.000 y la siguiente 42.000, ¿cuánto vale `totales[ciudad]` antes y después de cada suma?».
- **Comprobación:** seguí las dos ventas en papel. La primera dejó 84.000 y la segunda llevó el total a 126.000.
- **Decisión:** usé la explicación para leer el ciclo. El código ya daba el resultado esperado.

### Revisar una sugerencia

- **Uso:** revisar el cálculo del ticket promedio.
- **Problema:** al dividir por la cantidad de filas del 4 de septiembre me daba 60.000 COP.
- **Pregunta:** «Ese día hay dos filas y una tiene cantidad cero. ¿Qué debería contar en el denominador?».
- **Comprobación:** revisé las filas 7 y 8. Solo la 7 registra una compra con unidades. Ejecuté `node src/verificar.js` y comparé el resultado con 120.000 / 1.
- **Decisión:** descarté dividir por `ventas.length` para este indicador.

## Mi registro

# MiniReto 10: Busca complementos y cuenta frecuencias

## 1. Función comboRegalo()

### Entender el problema

**Objetivo:**

Crear una función que encuentre dos productos del catálogo cuyos precios sumados sean iguales al valor de un combo de regalo.

**Entradas:**
- `catalogo`: arreglo de objetos que contiene los productos y sus respectivos precios.
- `combo`: valor total que deben sumar los dos productos.

**Salidas:**
- Una cadena de texto con los nombres de los dos productos que completan el valor del combo.
- `null` si no existe ninguna pareja de productos que cumpla la condición.

**Restricciones:**
- Se deben encontrar dos productos diferentes.
- La suma de sus precios debe ser exactamente igual al valor del combo.
- Si no existe una pareja válida, la función debe devolver `null`.
- No se debe modificar el catálogo original.

### 2. Ejemplos y casos de prueba

Se utilizaron los siguientes escenarios para comprobar el comportamiento de la función:

| Valor del combo | Productos esperados | Resultado esperado |
|---|---|---|
| $87.000 | Origen Huila 500 g ($42.000) + Origen Sierra 500 g ($45.000) | Pareja encontrada |
| $61.000 | Origen Nariño 250 g ($26.000) + Taza de cerámica ($35.000) | Pareja encontrada |
| $5.000 | No existe una pareja que complete este valor | `null` |

### 3. Primera solución: fuerza bruta

Para resolver el problema inicialmente se utilizó una estrategia de fuerza bruta mediante dos ciclos `for` anidados.

El primer ciclo selecciona un producto y el segundo recorre los productos posteriores para compararlos con el producto seleccionado.

En cada comparación se suman los precios de ambos productos. Si el resultado coincide con el valor del combo, la función devuelve los nombres de los dos productos. Si termina de recorrer el catálogo sin encontrar una pareja, devuelve `null`.

**Complejidad temporal: O(n²)**

La solución utiliza dos ciclos anidados, por lo que la cantidad de comparaciones aumenta de manera cuadrática con el tamaño del catálogo.

Para un catálogo de 8 productos, en el peor caso se realizan:

7 + 6 + 5 + 4 + 3 + 2 + 1 = 28 comparaciones.

Si duplicamos la cantidad de productos, el número de comparaciones aumenta aproximadamente cuatro veces.

**Complejidad espacial: O(1)**

La función utiliza una cantidad constante de variables auxiliares y no crea una estructura adicional que crezca con el tamaño del catálogo.

### 4. Propuesta de optimización

La solución de fuerza bruta funciona, pero realiza demasiadas comparaciones cuando el catálogo aumenta de tamaño.

Para mejorarla se utilizó una estructura de datos `Map`, que permite almacenar información mediante una relación de clave y valor.

La idea consiste en guardar los productos que ya hemos recorrido para consultar rápidamente si existe uno que complete el precio del combo.

**Información almacenada en el Map:**

- Clave: precio del producto.
- Valor: nombre del producto.

La estrategia consiste en calcular cuánto dinero falta para completar el combo y consultar si ese precio ya está guardado en el `Map`.

Por ejemplo, si el combo cuesta $87.000 y encontramos un producto de $45.000:

87.000 - 45.000 = 42.000

Necesitamos encontrar un producto que cueste $42.000. Si ese precio ya está registrado en el `Map`, significa que encontramos una pareja válida.

### 5. Implementación optimizada: comboRegaloMap()

La solución optimizada utiliza un único ciclo `for` y un `Map` para evitar recorrer repetidamente el catálogo.

El procedimiento es el siguiente:

1. Crear un `Map` vacío llamado `vistos`.
2. Recorrer el catálogo de productos.
3. Obtener el precio del producto actual.
4. Calcular el precio faltante restando el precio actual al valor del combo.
5. Consultar con `.has()` si el precio faltante existe como clave dentro del `Map`.
6. Si existe, recuperar el producto anterior mediante `.get()` y devolver la pareja encontrada.
7. Si no existe, guardar el precio y el producto actual mediante `.set()`.
8. Si termina el recorrido sin encontrar una pareja, devolver `null`.

Es importante consultar el precio faltante antes de guardar el producto actual. De esta manera evitamos que un producto pueda emparejarse consigo mismo.

**Complejidad temporal: O(n) promedio**

La función recorre el catálogo una sola vez. Las operaciones `.has()`, `.get()` y `.set()` tienen un costo promedio constante, por lo que el recorrido completo tiene complejidad lineal.

**Complejidad espacial: O(n)**

El `Map` puede almacenar hasta un registro por cada producto recorrido. Por eso, el espacio adicional utilizado crece proporcionalmente al tamaño del catálogo.

### 6. Traza de funcionamiento: combo de $87.000

Se utiliza el ejemplo de Origen Huila 500 g ($42.000) y Origen Sierra 500 g ($45.000).

| Producto actual | Precio | Precio faltante | ¿Está en el Map? | Acción |
|---|---:|---:|---|---|
| Origen Nariño 250 g | $26.000 | $61.000 | No | Guardar Nariño |
| Origen Huila 500 g | $42.000 | $45.000 | No | Guardar Huila |
| Origen Sierra 500 g | $45.000 | $42.000 | Sí | Recuperar Huila y devolver pareja |

Al llegar al producto Sierra, la función calcula que faltan $42.000 para completar el combo.

Como el precio de $42.000 ya está guardado en el `Map`, recupera el producto Origen Huila 500 g y devuelve la pareja.

**Resultado:**

Origen Sierra 500 g y Origen Huila 500 g encajan para reclamar el combo de regalo.

### 7. Comparación entre las dos soluciones

| Característica | Fuerza bruta | Optimizada con Map |
|---|---|---|
| Ciclos principales | Dos ciclos anidados | Un ciclo |
| Estructura auxiliar | No requiere | Map |
| Tiempo promedio | O(n²) | O(n) |
| Espacio adicional | O(1) | O(n) |
| Estrategia | Comparar parejas de productos | Buscar el precio complementario |

### 8. Conclusión

La optimización de `comboRegalo()` demuestra cómo una estructura de datos puede reducir el trabajo que necesita realizar un algoritmo.

La primera solución compara los productos entre sí, lo que genera una complejidad temporal cuadrática O(n²).

La segunda solución utiliza un `Map` para recordar los productos que ya fueron recorridos y consultar rápidamente si existe un precio complementario. Esto permite reducir la complejidad temporal promedio a O(n), a cambio de utilizar espacio adicional O(n).

Con esta mejora se evita realizar comparaciones innecesarias y se obtiene una solución más eficiente para trabajar con catálogos de mayor tamaño.

# MiniReto 10 — Busca complementos y cuenta frecuencias

## 1. Entender el problema

En este reto trabajé con tres funciones para analizar el catálogo de productos y el historial de ventas de Café Origen.

Los objetivos fueron:

1. Encontrar dos productos cuyos precios sumen un presupuesto determinado.
2. Identificar el producto que más aparece en las ventas de cada ciudad.
3. Encontrar el primer cliente que aparece exactamente una vez en el historial.

---

## 2. Función `comboRegalo()`

### ¿Qué recibe y qué debe devolver?

Recibe el catálogo de productos y un presupuesto (`combo`).

Debe encontrar dos productos diferentes cuyos precios sumen exactamente ese presupuesto. Si no encuentra una pareja, devuelve `null`.

### Casos de prueba

| Presupuesto | Resultado esperado y obtenido |
|---:|---|
| $7.000 | `null` |
| $87.000 | Origen Huila 500 g + Origen Sierra 500 g |
| $61.000 | Origen Nariño 250 g + Taza de cerámica |

### Solución inicial: fuerza bruta

Utilicé dos ciclos anidados para comparar cada producto con los productos que aparecen después de él.

La condición `j = i + 1` evita comparar un producto consigo mismo y evita revisar dos veces la misma pareja.

**Complejidad temporal:** O(n²).

En el peor caso, con los 8 productos del catálogo, se realizan:

7 + 6 + 5 + 4 + 3 + 2 + 1 = 28 comparaciones.

**Complejidad espacial:** O(1), porque no se necesita una estructura adicional que crezca con el catálogo.

### Optimización con `Map`

Después implementé `comboRegaloMap()`.

La idea es guardar en un `Map` los precios que ya recorrí y sus respectivos nombres de producto.

Para cada producto calculo el complemento:

`presupuesto - precioActual`

Luego verifico si ese precio ya existe en el `Map`.

- Si existe, encontré una pareja.
- Si no existe, guardo el producto actual para futuras comparaciones.

Es importante revisar el complemento antes de guardar el producto actual. Así evito utilizar el mismo producto dos veces.

**Complejidad temporal:** O(n) promedio, porque cada producto se procesa una vez y las búsquedas e inserciones en `Map` son O(1) promedio.

**Complejidad espacial:** O(n), porque el mapa puede almacenar hasta todos los productos recorridos.

### Comparación de resultados

Las dos funciones encontraron las mismas parejas:

- Con $87.000: Origen Huila 500 g y Origen Sierra 500 g.
- Con $61.000: Origen Nariño 250 g y Taza de cerámica.
- Con $7.000: no existe una pareja, por lo que ambas devuelven `null`.

La versión optimizada muestra los nombres en orden inverso respecto a la versión inicial. Esto no cambia la pareja encontrada ni la validez del resultado.

---

## 3. Función `productoEstrellaPorCiudad()`

### ¿Qué debe hacer?

Debe identificar qué producto aparece más veces en el historial de ventas de cada ciudad.

El resultado incluye el nombre de la ciudad, el producto con más apariciones y la cantidad de apariciones.

También debe unificar ciudades escritas con diferencias de espacios o mayúsculas y minúsculas. Para esto reutilicé `normalizarCiudad()`.

### Estrategia utilizada

Implementé una estructura de `Map` anidada:

- El primer `Map` almacena cada ciudad.
- Dentro de cada ciudad, otro `Map` almacena los productos y su frecuencia.

En el primer recorrido cuento las apariciones de cada producto por ciudad.

Después recorro los mapas para encontrar el producto con la frecuencia más alta.

Utilicé la comparación estricta `>` para actualizar el producto estrella. Si hay un empate, se conserva el primer producto que alcanzó la frecuencia máxima, respetando el orden de inserción.

### Resultado obtenido con los datos reales

```javascript
{
  "medellín": {
    producto: "Origen Huila 500 g",
    apariciones: 2
  },
  "bogotá": {
    producto: "Origen Nariño 250 g",
    apariciones: 3
  },
  "cali": {
    producto: "Prensa francesa",
    apariciones: 1
  },
  "pereira": {
    producto: "Origen Huila 500 g",
    apariciones: 1
  }
}
```

### Complejidad

**Complejidad temporal:** O(n) promedio. Se recorre el historial para contar y luego se revisan las frecuencias almacenadas. El trabajo total está limitado por la cantidad de registros.

**Complejidad espacial:** O(n) en el peor caso, porque se pueden almacenar las combinaciones de ciudades y productos encontradas.

### Observación importante

La función cuenta apariciones de registros, no unidades vendidas. Por eso, una venta con `cantidad: 0` también cuenta como una aparición del producto en el historial.

En Cali, los productos tienen la misma frecuencia máxima: una aparición cada uno. Se conserva `Prensa francesa` porque fue el primero que alcanzó esa frecuencia.

---

## 4. Función `primerClienteUnico()`

### ¿Qué debe hacer?

Debe encontrar el primer cliente del historial que aparece exactamente una vez.

Si el historial está vacío o ningún cliente aparece una sola vez, debe devolver `null`.

### Estrategia utilizada

Implementé una solución con dos recorridos y un `Map`.

**Primer recorrido:**

- Creo un `Map` llamado `conteo`.
- Recorro las ventas.
- Guardo cada código de cliente y aumento su contador cada vez que vuelve a aparecer.

**Segundo recorrido:**

- Recorro nuevamente las ventas en su orden original.
- Consulto la frecuencia de cada cliente.
- Cuando encuentro uno cuya frecuencia es exactamente `1`, lo retorno inmediatamente.

El segundo recorrido es importante porque permite devolver el primer cliente único según el orden original del historial.

### Resultado obtenido con los datos reales

```javascript
"C04"
```

El cliente `C04` aparece una sola vez y es el primer cliente que cumple esa condición en el historial.

### Complejidad

**Complejidad temporal:** O(n), porque se realizan dos recorridos del historial.

**Complejidad espacial:** O(k), donde k es la cantidad de clientes diferentes. En el peor caso, O(n).

---

## 5. Conclusión general

En este mini-reto aprendí a utilizar `Map` para resolver problemas relacionados con búsquedas y frecuencias.

En `comboRegaloMap()` utilicé el complemento de un precio para evitar comparar cada producto con todos los demás.

En `productoEstrellaPorCiudad()` utilicé un `Map` anidado para agrupar productos por ciudad y contar sus apariciones.

En `primerClienteUnico()` utilicé un mapa de frecuencias y dos recorridos para encontrar el primer cliente que aparece exactamente una vez.

La principal conclusión es que las estructuras `Map` permiten almacenar y consultar información de manera eficiente. En los problemas trabajados, permitieron obtener soluciones de tiempo O(n) promedio, frente a la comparación por pares de la solución inicial de `comboRegalo()`, que tiene complejidad O(n²).

## MiniReto 11: mejor semana y presupuesto

Primeras tres ventanas (miles de pesos)

```
[320 410 280 390 510 620 700] 300 290   = 3230
 320 [410 280 390 510 620 700 300] 290  = 3230 - 320 + 300 = 3210
 320 410 [280 390 510 620 700 300 290]  = 3210 - 410 + 290 = 3090
```

La mejor semana empieza el día 24 de septiembre y suma 3.670. Fuerza bruta y ventana deslizante coinciden con septiembre y con 100.000 días al azar. Tiempos con 100.000 días: 0,15 ms la ventana y 0,79 ms la fuerza bruta. La diferencia es pequeña porque k es solo 7.

Traza de parMasCercano con 100.000 (precios ordenados, en miles: 18 26 35 42 45 79 95 120)

| izq | der | suma | qué hago |
|---|---|---|---|
| 18 | 120 | 138 | se pasa, bajo el derecho |
| 18 | 95 | 113 | se pasa, bajo el derecho |
| 18 | 79 | 97 | sirve, es la mejor; subo el izquierdo |
| 26 | 79 | 105 | se pasa, bajo el derecho |
| 26 | 45 | 71 | sirve pero es menor; subo el izquierdo |
| 35 | 45 | 80 | menor; subo el izquierdo |
| 42 | 45 | 87 | menor; subo el izquierdo y se cruzan |

Resultado: Filtros de papel y Huila 1 kg. Con 140.000 da Sierra 500 g y Prensa francesa. Con 40.000 da null.

mejorSemanaBruta es O(n·k). mejorSemana es O(n) porque cada día entra y sale de la suma una sola vez. parMasCercano es O(n log n) por el ordenamiento; el recorrido con punteros es O(n). Si k es mayor que los días, las dos funciones de semana devuelven índice -1 y total 0.


Resumen Minireto #12

1: Exploracion de datos

2: Ciclos

3: Metodos y agrupaciones

4: Reporte

5: Generador

6: Diagnostico del reporte de lentitud

7: Comparacion de memoria

8: Informe de rendimiento

9: Recurrentes con set y map

10: Combos y frecuencias

11: Mejor semana y presupuesto

12: Informe final y lanzamiento

