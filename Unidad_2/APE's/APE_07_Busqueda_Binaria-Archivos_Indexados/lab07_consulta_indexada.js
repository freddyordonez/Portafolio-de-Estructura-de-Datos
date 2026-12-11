/**
 * Práctica 07 - Tarea 3: Consulta por acceso aleatorio y medición del ahorro.
 * Resuelve consultas mediante búsqueda binaria sobre el índice disperso en memoria
 * y una única lectura posicionada en disco (fs.readSync).
 */
const fs = require('fs');
const path = require('path');
const { performance } = require('perf_hooks');

const LONGITUD_REGISTRO = 64;
const INTERVALO_INDICE = 100;

const rutaCatalogo = path.join(__dirname, 'catalogo.dat');
const rutaIndice = `${rutaCatalogo}.idx`;

const indice = JSON.parse(fs.readFileSync(rutaIndice, 'utf8'));

/**
 * Búsqueda binaria sobre el índice en memoria: devuelve el ancla anterior o igual a la clave.
 * @param {number} id
 */
function anclaPrevia(id) {
  let bajo = 0;
  let alto = indice.length - 1;
  let resultado = 0;

  while (bajo <= alto) {
    const medio = bajo + Math.floor((alto - bajo) / 2);
    if (indice[medio].id <= id) {
      resultado = medio;
      bajo = medio + 1;
    } else {
      alto = medio - 1;
    }
  }

  return indice[resultado];
}

/**
 * Consulta un registro por su ID usando un solo acceso dirigido a disco.
 * @param {number} fd Descriptor de archivo abierto en lectura
 * @param {number} id Identificador buscado
 */
function consultar(fd, id) {
  const ancla = anclaPrevia(id);
  const salto = id - ancla.id; // registros a avanzar desde el ancla

  if (salto < 0 || salto >= INTERVALO_INDICE) {
    return null;
  }

  const posicion = ancla.desplazamiento + salto * LONGITUD_REGISTRO;
  const buffer = Buffer.alloc(LONGITUD_REGISTRO);

  // UN solo acceso dirigido a disco, en lugar de recorrer el archivo
  fs.readSync(fd, buffer, 0, LONGITUD_REGISTRO, posicion);
  return buffer.toString('utf8').trim();
}

const fd = fs.openSync(rutaCatalogo, 'r');
const idsConsulta = [1, 54321, 123456, 199999];

const t0 = performance.now();
try {
  for (const id of idsConsulta) {
    console.log(`id ${id} -> ${consultar(fd, id)}`);
  }
} finally {
  fs.closeSync(fd);
}
const t1 = performance.now();

console.log(`${idsConsulta.length} consultas en ${(t1 - t0).toFixed(3)} ms, con 1 lectura de disco cada una.`);
