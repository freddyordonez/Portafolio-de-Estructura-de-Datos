/**
 * Práctica 08 - Tarea 3: Benchmark comparativo de planificación energética.
 * Compara la extracción lineal O(n) frente a `MinHeapEnergetico` O(log n)
 * para volúmenes de 1,000, 5,000 y 20,000 tareas (midiendo ms, comparaciones y Wh).
 * Contexto del proyecto: Autocompletado FIAVL — Loja (Grupo 04, UNL).
 */
const { MinHeapEnergetico } = require('./lab08_min_heap');

const VOLUMENES = [1000, 5000, 20000];
const SEED_BASE = 20261204;

// Generador determinista (LCG) para reproducir exactamente el mismo lote de tareas
function generarTareas(cantidad, seed = SEED_BASE) {
  let estado = seed >>> 0;
  const siguienteRandom = () => {
    estado = (1664525 * estado + 1013904223) >>> 0;
    return estado / 0x100000000;
  };

  const tareas = new Array(cantidad);
  for (let i = 0; i < cantidad; i++) {
    // Consumo energético simulado entre 5 Wh y 500 Wh
    const consumoWh = Math.round((5 + siguienteRandom() * 495) * 100) / 100;
    tareas[i] = {
      id: `T-${i + 1}`,
      modulo: i % 2 === 0 ? 'FIAVL-Trie' : 'FIAVL-Cache',
      consumoWh,
    };
  }
  return tareas;
}

// Estrategia lineal: busca el mínimo en O(n) y extrae con splice
function ejecutarLineal(tareasIniciales) {
  const cola = tareasIniciales.map((t) => ({ ...t }));
  let comparaciones = 0;
  let energiaTotalWh = 0;

  const inicio = performance.now();

  while (cola.length > 0) {
    let idxMin = 0;
    for (let i = 1; i < cola.length; i++) {
      comparaciones++;
      if (cola[i].consumoWh < cola[idxMin].consumoWh) {
        idxMin = i;
      }
    }
    const [tareaMin] = cola.splice(idxMin, 1);
    energiaTotalWh += tareaMin.consumoWh;
  }

  const fin = performance.now();
  return {
    tiempoMs: fin - inicio,
    comparaciones,
    energiaTotalWh: Math.round(energiaTotalWh * 100) / 100,
  };
}

// Estrategia con Min-Heap: inserta y extrae el mínimo en O(log n)
function ejecutarMinHeap(tareasIniciales) {
  const heap = new MinHeapEnergetico();
  let energiaTotalWh = 0;

  const inicio = performance.now();

  for (let i = 0; i < tareasIniciales.length; i++) {
    heap.insertar({ ...tareasIniciales[i] });
  }

  while (heap.tamano > 0) {
    const tareaMin = heap.extraerMinimo();
    energiaTotalWh += tareaMin.consumoWh;
  }

  const fin = performance.now();
  return {
    tiempoMs: fin - inicio,
    comparaciones: heap.comparaciones,
    energiaTotalWh: Math.round(energiaTotalWh * 100) / 100,
  };
}

function correrBenchmark() {
  console.log('=== APE 08 - Tarea 3: Benchmark Planificador Lineal vs MinHeapEnergetico ===\n');

  for (const n of VOLUMENES) {
    const lote = generarTareas(n, SEED_BASE + n);
    const resLineal = ejecutarLineal(lote);
    const resHeap = ejecutarMinHeap(lote);

    console.log(`--- Volumen: ${n} tareas ---`);
    console.log(
      `[Lineal O(n)]   Tiempo: ${resLineal.tiempoMs.toFixed(2)} ms | Comparaciones: ${resLineal.comparaciones} | Energía: ${resLineal.energiaTotalWh} Wh`
    );
    console.log(
      `[Min-Heap O(log n)] Tiempo: ${resHeap.tiempoMs.toFixed(2)} ms | Comparaciones: ${resHeap.comparaciones} | Energía: ${resHeap.energiaTotalWh} Wh`
    );
    console.log('');
  }
}

correrBenchmark();
