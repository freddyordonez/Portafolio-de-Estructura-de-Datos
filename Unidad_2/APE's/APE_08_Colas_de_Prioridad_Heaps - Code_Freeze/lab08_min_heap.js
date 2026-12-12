/**
 * Práctica 08 - Tarea 2: Cola de prioridad Min-Heap sobre un arreglo (sin punteros).
 * Mantiene la tarea de menor `consumoWh` en la raíz mediante aritmética de índices:
 * padre(i) = Math.floor((i - 1) / 2), hijoIzq(i) = 2 * i + 1, hijoDer(i) = 2 * i + 2.
 * Complejidad de inserción (sift-up) y extracción del mínimo (sift-down): O(log n).
 */
class MinHeapEnergetico {
  constructor() {
    this.datos = [];
    this.comparaciones = 0;
  }

  padre(i) {
    return Math.floor((i - 1) / 2);
  }

  hijoIzq(i) {
    return 2 * i + 1;
  }

  hijoDer(i) {
    return 2 * i + 2;
  }

  get tamano() {
    return this.datos.length;
  }

  intercambiar(a, b) {
    const temp = this.datos[a];
    this.datos[a] = this.datos[b];
    this.datos[b] = temp;
  }

  /**
   * Flotación (sift-up): sube el nodo insertado hasta restaurar la propiedad de Min-Heap. O(log n).
   */
  insertar(tarea) {
    this.datos.push(tarea);
    let i = this.datos.length - 1;

    while (i > 0) {
      this.comparaciones++;
      const indicePadre = this.padre(i);
      if (this.datos[i].consumoWh >= this.datos[indicePadre].consumoWh) {
        break;
      }
      this.intercambiar(i, indicePadre);
      i = indicePadre;
    }
  }

  /**
   * Hundimiento (sift-down): extrae la raíz (menor consumo), mueve el último elemento a la raíz
   * y lo hace descender hasta restaurar la invariante del Min-Heap. O(log n).
   */
  extraerMinimo() {
    if (this.datos.length === 0) return null;

    const minimo = this.datos[0];
    const ultimo = this.datos.pop();

    if (this.datos.length > 0) {
      this.datos[0] = ultimo;
      let i = 0;

      while (true) {
        let menor = i;
        const izq = this.hijoIzq(i);
        const der = this.hijoDer(i);

        if (izq < this.datos.length) {
          this.comparaciones++;
          if (this.datos[izq].consumoWh < this.datos[menor].consumoWh) {
            menor = izq;
          }
        }

        if (der < this.datos.length) {
          this.comparaciones++;
          if (this.datos[der].consumoWh < this.datos[menor].consumoWh) {
            menor = der;
          }
        }

        if (menor === i) break;

        this.intercambiar(i, menor);
        i = menor;
      }
    }

    return minimo;
  }
}

module.exports = { MinHeapEnergetico };