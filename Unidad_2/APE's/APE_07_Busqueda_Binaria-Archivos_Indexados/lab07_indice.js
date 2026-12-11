/**
 * Practica 07 - Tarea 2: Archivo de registros de longitud fija (64 bytes)
 * e indice disperso (1 ancla cada 100 registros).
 */
const fs = require('fs');
const path = require('path');

// Cada registro mide 64 bytes y se guarda un ancla cada 100 registros
const LONGITUD_REGISTRO = 64;
const INTERVALO_INDICE = 100;

/**
 * Formatea un registro a exactamente LONGITUD_REGISTRO bytes (incluyendo '\n').
 */
function formatearRegistro(id, destino, pesoKg) {
  // Construye la cadena con campos rellenados para mantener columnas de ancho fijo
  const linea =
    String(id).padStart(10, '0') +
    '|' +
    String(destino).padEnd(30, ' ') +
    '|' +
    Number(pesoKg).toFixed(2).padStart(10, ' ');

  // Rellena con espacios hasta 63 bytes y agrega el salto de linea al final
  const contenido = linea.padEnd(LONGITUD_REGISTRO - 1, ' ') + '\n';
  // Convierte el texto a un buffer binario en codificacion UTF-8
  const buffer = Buffer.from(contenido, 'utf8');

  // Valida que el registro cumpla estrictamente con la longitud fija requerida
  if (buffer.length !== LONGITUD_REGISTRO) {
    throw new Error(`Longitud inválida (${buffer.length} bytes) para id=${id}`);
  }
  return buffer;
}

/**
 * Construye catalogo.dat en disco y su indice disperso catalogo.dat.idx.
 */
function construirCatalogo(rutaDatos, cantidad) {
  // Abre el archivo en modo escritura ('w') para generar el catalogo desde cero
  const fd = fs.openSync(rutaDatos, 'w');
  const indiceDisperso = [];

  try {
    for (let i = 0; i < cantidad; i++) {
      const id = i + 1;
      // Guarda un ancla en el indice cada 100 registros con su desplazamiento en bytes
      if (i % INTERVALO_INDICE === 0) {
        indiceDisperso.push({
          id,
          desplazamiento: i * LONGITUD_REGISTRO,
        });
      }
      // Escribe el registro formateado de forma secuencial en el archivo de disco
      const registro = formatearRegistro(id, `ruta_${i % 500}`, (i % 950) + 0.5);
      fs.writeSync(fd, registro);
    }
  } finally {
    // Cierra el descriptor de archivo al finalizar o ante cualquier excepcion
    fs.closeSync(fd);
  }

  // Guarda el arreglo de anclas en disco en formato JSON
  const rutaIndice = `${rutaDatos}.idx`;
  fs.writeFileSync(rutaIndice, JSON.stringify(indiceDisperso), 'utf8');

  // Retorna la cantidad de anclas y el peso en bytes de ambos archivos
  return {
    anclas: indiceDisperso.length,
    tamanoDatosBytes: fs.statSync(rutaDatos).size,
    tamanoIndiceBytes: fs.statSync(rutaIndice).size,
  };
}

// Genera un catalogo de 200,000 registros y calcula la proporcion de espacio del indice
const CANTIDAD_REGISTROS = 200000;
const rutaCatalogo = path.join(__dirname, 'catalogo.dat');
const metricas = construirCatalogo(rutaCatalogo, CANTIDAD_REGISTROS);

const proporcionPct = ((metricas.tamanoIndiceBytes / metricas.tamanoDatosBytes) * 100).toFixed(2);

console.log(`Catálogo escrito: ${CANTIDAD_REGISTROS} registros de ${LONGITUD_REGISTRO} bytes.`);
console.log(`Anclas en índice disperso: ${metricas.anclas} (1 cada ${INTERVALO_INDICE}).`);
console.log(`Tamaño catalogo.dat:     ${(metricas.tamanoDatosBytes / 1024 / 1024).toFixed(2)} MB`);
console.log(`Tamaño catalogo.dat.idx: ${(metricas.tamanoIndiceBytes / 1024).toFixed(2)} KB (${proporcionPct}% del catálogo)`);