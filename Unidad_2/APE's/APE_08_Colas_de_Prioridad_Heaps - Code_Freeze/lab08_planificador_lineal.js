/**
 * Práctica 08 - Tarea 1: Planificador lineal de tareas por menor consumo energético (Wh).
 * Busca el mínimo recorriendo el arreglo y elimina con splice en cada extracción (O(n) por despacho).
 */
const { performance } = require('perf_hooks');

/**
 * Genera un lote de tareas con consumo energético estimado en vatios-hora (Wh).
 * @param {number} cantidad
 * @returns {Array<{id: string, proceso: string, consumoWh: number}>}
 */
function generarTareas(cantidad) {
  const tareas = new Array(cantidad);
  for (let i = 0; i < cantidad; i++) {
    tareas[i] = {
      id: `T-${i}`,
      proceso: 'lote_de_computo',
      consumoWh: Math.round(Math.random() * 10000) / 100,
    };
  }
  return tareas;
}

/**
 * Recorre todo el arreglo para extraer la tarea con menor `consumoWh`.
 * @param {Array<{id: string, proceso: string, consumoWh: number}>} tareas
 */
function extraerMenorConsumoLineal(tareas) {
  let indiceMin = 0;
  for (let i = 1; i < tareas.length; i++) {
    if (tareas[i].consumoWh < tareas[indiceMin].consumoWh) {
      indiceMin = i;
    }
  }
  return tareas.splice(indiceMin, 1)[0];
}

const TOTAL_TAREAS = 20000;
const tareas = generarTareas(TOTAL_TAREAS);
let comparaciones = 0;

const inicio = performance.now();
while (tareas.length > 0) {
  comparaciones += tareas.length;
  extraerMenorConsumoLineal(tareas);
}
const fin = performance.now();

console.log(`[Lineal] Despacho completo en ${(fin - inicio).toFixed(2)} ms`);
console.log(`[Lineal] Comparaciones acumuladas: ${comparaciones}`);