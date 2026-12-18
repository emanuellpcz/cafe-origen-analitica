# Café Origen - motor de analítica (v1.0)

Programa en JavaScript que analiza el historial de ventas de Café Origen y muestra un reporte por consola.

## Cómo ejecutarlo

Se necesita Node.js (versión LTS). No hay que instalar paquetes.

```
node src/reporte.js           # con las 12 ventas reales del Día 1
node src/reporte.js 100000    # con 100.000 ventas generadas
node src/explorar.js          # exploración de los datos
node src/verificar.js         # compara las versiones con ciclos y con métodos
node src/medir.js             # conteo de operaciones y tiempos
```

## Preguntas que responde

- Cuánto se vendió, cuántas unidades salieron, cuál es el ticket promedio y la venta más grande.
- Cuánto se vendió en cada ciudad y cuál es su producto estrella.
- Unidades por producto y los tres productos que más dinero generaron.
- Cómo fue un día específico, con o sin ventas.
- Qué clientes repiten y a cuál enviarle un cupón de regreso.
- Qué dos productos suman una tarjeta regalo o se acercan más a un presupuesto.
- Cuál fue la mejor semana (con los totales diarios de septiembre).

## Estructura

```
src/datos.js       las 12 ventas, tal como llegaron
src/analitica.js   funciones de análisis
src/catalogo.js    productos y precios
src/generador.js   ventas de prueba
src/explorar.js    primera revisión de los datos
src/verificar.js   comparación ciclo / método
src/medir.js       mediciones
src/reporte.js     reporte final
bitacora.md        notas del proceso
RENDIMIENTO.md     complejidad y tiempos
```