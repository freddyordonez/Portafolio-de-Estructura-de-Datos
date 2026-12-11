/**
 * Práctica 07 - Tarea 2: Archivo de registros de longitud fija (64 bytes)
 * e índice disperso (1 ancla cada 100 registros).
 */
const fs = require('fs');
const path = require('path');

const LONGITUD_REGISTRO = 64;
const INTERVALO_INDICE = 100;

/**
 * Formatea un registro a exactamente LONGITUD_REGISTRO bytes (incluyendo '\n').
 */
function formatearRegistro(id, destino, pesoKg) {
  const linea =
    String(id).padStart(10, '0') +
    '|' +
    String(destino).padEnd(30, ' ') +
    '|' +
    Number(pesoKg).toFixed(2).padStart(10, ' ');

  const contenido = linea.padEnd(LONGITUD_REGISTRO - 1, ' ') + '\n';
  const buffer = Buffer.from(contenido, 'utf8');

  if (buffer.length !== LONGITUD_REGISTRO) {
    throw new Error(`Longitud inválida (${buffer.length} bytes) para id=${id}`);
  }
  return buffer;
}

/**
 * Construye `catalogo.dat` en disco y su índice disperso `catalogo.dat.idx`.
 */
function construirCatalogo(rutaDatos, cantidad) {
  const fd = fs.openSync(rutaDatos, 'w');
  const indiceDisperso = [];

  try {
    for (let i = 0; i < cantidad; i++) {
      const id = i + 1;
      if (i % INTERVALO_INDICE === 0) {
        indiceDisperso.push({
          id,
          desplazamiento: i * LONGITUD_REGISTRO,
        });
      }
      const registro = formatearRegistro(id, `ruta_${i % 500}`, (i % 950) + 0.5);
      fs.writeSync(fd, registro);
    }
  } finally {
    fs.closeSync(fd);
  }

  const rutaIndice = `${rutaDatos}.idx`;
  fs.writeFileSync(rutaIndice, JSON.stringify(indiceDisperso), 'utf8');

  return {
    anclas: indiceDisperso.length,
    tamanoDatosBytes: fs.statSync(rutaDatos).size,
    tamanoIndiceBytes: fs.statSync(rutaIndice).size,
  };
}

const CANTIDAD_REGISTROS = 200000;
const rutaCatalogo = path.join(__dirname, 'catalogo.dat');
const metricas = construirCatalogo(rutaCatalogo, CANTIDAD_REGISTROS);

const proporcionPct = ((metricas.tamanoIndiceBytes / metricas.tamanoDatosBytes) * 100).toFixed(2);

console.log(`Catálogo escrito: ${CANTIDAD_REGISTROS} registros de ${LONGITUD_REGISTRO} bytes.`);
console.log(`Anclas en índice disperso: ${metricas.anclas} (1 cada ${INTERVALO_INDICE}).`);
console.log(`Tamaño catalogo.dat:     ${(metricas.tamanoDatosBytes / 1024 / 1024).toFixed(2)} MB`);
console.log(`Tamaño catalogo.dat.idx: ${(metricas.tamanoIndiceBytes / 1024).toFixed(2)} KB (${proporcionPct}% del catálogo)`);
