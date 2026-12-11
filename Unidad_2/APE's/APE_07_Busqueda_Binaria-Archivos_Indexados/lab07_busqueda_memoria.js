/**
 * Practica 07 - Tarea 1: Busqueda secuencial O(n) vs. busqueda binaria O(log n) en memoria.
 * Precondicion para busqueda binaria: el catalogo debe estar ordenado por la clave (id).
 */
// Importa la herramienta de medicion de tiempo de alta precision de Node.js
const { performance } = require('perf_hooks');

/**
 * Genera un arreglo de registros ya ordenado de forma ascendente por id.
 * @param {number} cantidad
 * @returns {Array<{id: number, destino: string}>}
 */
function generarCatalogo(cantidad) {
  // Preasigna el tamano del arreglo para optimizar el uso de memoria
  const catalogo = new Array(cantidad);
  for (let i = 0; i < cantidad; i++) {
    // Asigna un identificador secuencial y una ruta calculada de forma determinista
    catalogo[i] = {
      id: i + 1,
      destino: `ruta_${(i * 7919) % 500}`,
    };
  }
  return catalogo;
}

/**
 * Busqueda secuencial: recorre elemento por elemento sin exigir orden previo. Complejidad O(n).
 */
function buscarSecuencial(catalogo, id) {
  let comparaciones = 0;
  for (let i = 0; i < catalogo.length; i++) {
    // Incrementa el contador por cada evaluacion realizada
    comparaciones++;
    if (catalogo[i].id === id) {
      // Retorna la posicion encontrada y el total de comparaciones
      return { indice: i, comparaciones };
    }
  }
  // Retorna -1 si el elemento no existe en el arreglo
  return { indice: -1, comparaciones };
}

/**
 * Busqueda binaria: divide el espacio de busqueda a la mitad en cada paso.
 * Exige orden total previo sobre la clave. Complejidad O(log n).
 */
function buscarBinaria(catalogo, id) {
  let bajo = 0;
  let alto = catalogo.length - 1;
  let comparaciones = 0;

  while (bajo <= alto) {
    // Calcula el punto medio evitando desbordamiento de enteros
    const medio = bajo + Math.floor((alto - bajo) / 2);
    comparaciones++;

    if (catalogo[medio].id === id) {
      return { indice: medio, comparaciones };
    }
    if (catalogo[medio].id < id) {
      // Si el valor del medio es menor, descarta toda la mitad izquierda
      bajo = medio + 1;
    } else {
      // Si el valor del medio es mayor, descarta toda la mitad derecha
      alto = medio - 1;
    }
  }

  return { indice: -1, comparaciones };
}

// Parametros de prueba: un millon de registros y busqueda cerca del final (peor caso secuencial)
const TOTAL_REGISTROS = 1000000;
const CLAVE_BUSCADA = 999999;

const catalogo = generarCatalogo(TOTAL_REGISTROS);

// Ejecuta y mide el tiempo de la busqueda lineal
const t0Sec = performance.now();
const r1 = buscarSecuencial(catalogo, CLAVE_BUSCADA);
const t1Sec = performance.now();

// Ejecuta y mide el tiempo de la busqueda logaritmica
const t0Bin = performance.now();
const r2 = buscarBinaria(catalogo, CLAVE_BUSCADA);
const t1Bin = performance.now();

console.log(`=== BÚSQUEDA EN MEMORIA (N = ${TOTAL_REGISTROS}, clave = ${CLAVE_BUSCADA}) ===`);
console.log(`Secuencial | índice: ${r1.indice} | comparaciones: ${r1.comparaciones} | ${(t1Sec - t0Sec).toFixed(3)} ms`);
console.log(`Binaria    | índice: ${r2.indice} | comparaciones: ${r2.comparaciones} | ${(t1Bin - t0Bin).toFixed(3)} ms`);