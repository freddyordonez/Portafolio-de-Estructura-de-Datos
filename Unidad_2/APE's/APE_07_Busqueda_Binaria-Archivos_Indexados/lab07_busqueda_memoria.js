/**
 * Práctica 07 - Tarea 1: Búsqueda secuencial O(n) vs. búsqueda binaria O(log n) en memoria.
 * Precondición para búsqueda binaria: el catálogo debe estar ordenado por la clave (`id`).
 */
const { performance } = require('perf_hooks');

/**
 * Genera un arreglo de registros ya ordenado por `id`.
 * @param {number} cantidad
 * @returns {Array<{id: number, destino: string}>}
 */
function generarCatalogo(cantidad) {
  const catalogo = new Array(cantidad);
  for (let i = 0; i < cantidad; i++) {
    catalogo[i] = {
      id: i + 1,
      destino: `ruta_${(i * 7919) % 500}`,
    };
  }
  return catalogo;
}

/**
 * Búsqueda secuencial: no exige orden previo. Complejidad O(n).
 */
function buscarSecuencial(catalogo, id) {
  let comparaciones = 0;
  for (let i = 0; i < catalogo.length; i++) {
    comparaciones++;
    if (catalogo[i].id === id) {
      return { indice: i, comparaciones };
    }
  }
  return { indice: -1, comparaciones };
}

/**
 * Búsqueda binaria: exige orden total previo por la clave. Complejidad O(log n).
 */
function buscarBinaria(catalogo, id) {
  let bajo = 0;
  let alto = catalogo.length - 1;
  let comparaciones = 0;

  while (bajo <= alto) {
    const medio = bajo + Math.floor((alto - bajo) / 2);
    comparaciones++;

    if (catalogo[medio].id === id) {
      return { indice: medio, comparaciones };
    }
    if (catalogo[medio].id < id) {
      bajo = medio + 1;
    } else {
      alto = medio - 1;
    }
  }

  return { indice: -1, comparaciones };
}

const TOTAL_REGISTROS = 1000000;
const CLAVE_BUSCADA = 999999;

const catalogo = generarCatalogo(TOTAL_REGISTROS);

const t0Sec = performance.now();
const r1 = buscarSecuencial(catalogo, CLAVE_BUSCADA);
const t1Sec = performance.now();

const t0Bin = performance.now();
const r2 = buscarBinaria(catalogo, CLAVE_BUSCADA);
const t1Bin = performance.now();

console.log(`=== BÚSQUEDA EN MEMORIA (N = ${TOTAL_REGISTROS}, clave = ${CLAVE_BUSCADA}) ===`);
console.log(`Secuencial | índice: ${r1.indice} | comparaciones: ${r1.comparaciones} | ${(t1Sec - t0Sec).toFixed(3)} ms`);
console.log(`Binaria    | índice: ${r2.indice} | comparaciones: ${r2.comparaciones} | ${(t1Bin - t0Bin).toFixed(3)} ms`);
