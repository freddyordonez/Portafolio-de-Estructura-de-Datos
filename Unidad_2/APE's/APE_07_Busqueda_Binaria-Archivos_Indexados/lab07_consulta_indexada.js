/**
 * Practica 07 - Tarea 3: Consulta por acceso aleatorio y medicion del ahorro.
 * Resuelve consultas mediante busqueda binaria sobre el indice disperso en memoria
 * y una unica lectura posicionada en disco (fs.readSync).
 */
const fs = require('fs');
const path = require('path');
const { performance } = require('perf_hooks');

// Tamano fijo de cada registro en bytes y frecuencia de muestreo del indice
const LONGITUD_REGISTRO = 64;
const INTERVALO_INDICE = 100;

// Rutas absolutas hacia el archivo de datos y su archivo de indice
const rutaCatalogo = path.join(__dirname, 'catalogo.dat');
const rutaIndice = `${rutaCatalogo}.idx`;

// Carga el indice disperso en memoria RAM para realizar busquedas rapidas
const indice = JSON.parse(fs.readFileSync(rutaIndice, 'utf8'));

/**
 * Busqueda binaria sobre el indice en memoria: devuelve el ancla anterior o igual a la clave.
 * @param {number} id
 */
function anclaPrevia(id) {
  let bajo = 0;
  let alto = indice.length - 1;
  let resultado = 0;

  while (bajo <= alto) {
    const medio = bajo + Math.floor((alto - bajo) / 2);
    if (indice[medio].id <= id) {
      // Guarda la mejor ancla candidata que no supere el id buscado
      resultado = medio;
      // Avanza hacia la derecha para intentar acercarse mas al id objetivo
      bajo = medio + 1;
    } else {
      // Descarta la mitad derecha si el ancla supera el id buscado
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
  // Obtiene el punto de referencia mas cercano desde el indice en RAM
  const ancla = anclaPrevia(id);
  // Calcula cuantos registros hay que avanzar desde el ancla hasta el objetivo
  const salto = id - ancla.id;

  // Verifica que el registro este dentro del bloque cubierto por esa ancla
  if (salto < 0 || salto >= INTERVALO_INDICE) {
    return null;
  }

  // Calcula la direccion exacta en bytes dentro del archivo fisico
  const posicion = ancla.desplazamiento + salto * LONGITUD_REGISTRO;
  // Reserva un buffer en memoria del tamano exacto de un registro
  const buffer = Buffer.alloc(LONGITUD_REGISTRO);

  // Realiza una unica lectura directa en disco saltando a la posicion calculada
  fs.readSync(fd, buffer, 0, LONGITUD_REGISTRO, posicion);
  return buffer.toString('utf8').trim();
}

// Abre el archivo en modo solo lectura ('r') para obtener su descriptor
const fd = fs.openSync(rutaCatalogo, 'r');
// Lista de claves de prueba distribuidas en distintas zonas del archivo
const idsConsulta = [1, 54321, 123456, 199999];

const t0 = performance.now();
try {
  for (const id of idsConsulta) {
    console.log(`id ${id} -> ${consultar(fd, id)}`);
  }
} finally {
  // Asegura el cierre del archivo en disco aunque ocurra un error
  fs.closeSync(fd);
}
const t1 = performance.now();

console.log(`${idsConsulta.length} consultas en ${(t1 - t0).toFixed(3)} ms, con 1 lectura de disco cada una.`);