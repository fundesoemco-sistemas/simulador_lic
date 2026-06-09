export class SimuladorLicitacion {
  presupuesto: number;
  minOferentes: number;
  maxOferentes: number;
  minPorcentaje: number;
  maxPorcentaje: number;
  numSimulaciones: number;
  tipoMercado: string;

  constructor(presupuesto: number, minOferentes: number, maxOferentes: number, minPorcentaje: number, maxPorcentaje: number, numSimulaciones: number, tipoMercado: string = 'agresivo') {
    this.presupuesto = presupuesto;
    this.minOferentes = minOferentes;
    this.maxOferentes = maxOferentes;
    this.minPorcentaje = minPorcentaje;
    this.maxPorcentaje = maxPorcentaje;
    this.numSimulaciones = numSimulaciones;
    this.tipoMercado = tipoMercado;
  }

  generarOfertaRealista(min: number, max: number, tipoMercado: string = 'agresivo'): number {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    let num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    num = num / 6.0 + 0.5;

    if (num > 1 || num < 0) return this.generarOfertaRealista(min, max, tipoMercado);

    // Si el mercado es agresivo, aplicamos el sesgo a la baja
    if (tipoMercado === 'agresivo') {
      num = Math.pow(num, 1.5);
    }
    // Si es un mercado conservador (precios altos), podríamos sesgar a la inversa
    else if (tipoMercado === 'conservador') {
      num = Math.pow(num, 0.7);
    }

    return min + num * (max - min);
  }

  //función original solo para el cálculo de la cantidad de competidores
  generarAleatorio(min: number, max: number): number {
    return Math.random() * (max - min) + min;
  }

  calcularMediana(ofertas: number[]): number {
    const ordenadas = [...ofertas].sort((a, b) => a - b);
    const mitad = Math.floor(ordenadas.length / 2);
    if (ordenadas.length % 2 === 0) return (ordenadas[mitad - 1] + ordenadas[mitad]) / 2;
    return ordenadas[mitad];
  }

  calcularMediaGeometrica(ofertas: number[]): number {
    const producto = ofertas.reduce((acc, val) => acc * val, 1);
    return Math.pow(producto, 1 / ofertas.length);
  }

  calcularMediaAritmeticaBaja(ofertas: number[]): number {
    const vMin = Math.min(...ofertas);
    const promedio = ofertas.reduce((acc, val) => acc + val, 0) / ofertas.length;
    return (vMin + promedio) / 2;
  }

  encontrarGanador(ofertas: number[], valorObjetivo: number): number {
    let ganador = ofertas[0];
    let menorDiferencia = Math.abs(ofertas[0] - valorObjetivo);

    for (let i = 1; i < ofertas.length; i++) {
      const diferencia = Math.abs(ofertas[i] - valorObjetivo);
      if (diferencia < menorDiferencia) {
        menorDiferencia = diferencia;
        ganador = ofertas[i];
      }
    }
    return ganador;
  }

  ejecutarSimulacionParaOferta(miOferta: number) {
    let victorias = { medianaAbsoluta: 0, mediaGeometrica: 0, mediaAritmeticaBaja: 0, menorValor: 0, total: 0 };

    for (let i = 0; i < this.numSimulaciones; i++) {
      const numOferentes = Math.floor(this.generarAleatorio(this.minOferentes, this.maxOferentes + 1));
      let escenarioOfertas: number[] = [];

      // AQUÍ INYECTAMOS EL NUEVO COMPORTAMIENTO REALISTA
      for (let j = 0; j < numOferentes - 1; j++) {
        escenarioOfertas.push(this.generarOfertaRealista(this.minPorcentaje, this.maxPorcentaje, this.tipoMercado));
      }

      escenarioOfertas.push(miOferta);

      const metodo = Math.floor(Math.random() * 4);
      let ofertaGanadora = 0;

      if (metodo === 0) {
        const mediana = this.calcularMediana(escenarioOfertas);
        ofertaGanadora = this.encontrarGanador(escenarioOfertas, mediana);
        if (ofertaGanadora === miOferta) victorias.medianaAbsoluta++;
      } else if (metodo === 1) {
        const mediaGeom = this.calcularMediaGeometrica(escenarioOfertas);
        ofertaGanadora = this.encontrarGanador(escenarioOfertas, mediaGeom);
        if (ofertaGanadora === miOferta) victorias.mediaGeometrica++;
      } else if (metodo === 2) {
        const xb = this.calcularMediaAritmeticaBaja(escenarioOfertas);
        ofertaGanadora = this.encontrarGanador(escenarioOfertas, xb);
        if (ofertaGanadora === miOferta) victorias.mediaAritmeticaBaja++;
      } else if (metodo === 3) {
        ofertaGanadora = Math.min(...escenarioOfertas);
        if (ofertaGanadora === miOferta) victorias.menorValor++;
      }
    }

    victorias.total = victorias.medianaAbsoluta + victorias.mediaGeometrica + victorias.mediaAritmeticaBaja + victorias.menorValor;
    return victorias;
  }

  obtenerDistribucionMercado(paso: number = 0.1) {
    const tamañoMuestra = 10000;
    const histograma: Record<string, number> = {};

    // Inicializar el diccionario para todos los porcentajes posibles en el rango
    for (let i = this.minPorcentaje; i <= this.maxPorcentaje; i += paso) {
      histograma[i.toFixed(1)] = 0;
    }

    // Generar la muestra y agruparla
    for (let i = 0; i < tamañoMuestra; i++) {
      let oferta = this.generarOfertaRealista(this.minPorcentaje, this.maxPorcentaje, this.tipoMercado);

      // Buscar la caja (bucket) más cercana
      let bucket = Math.round(oferta / paso) * paso;
      if (bucket > this.maxPorcentaje) bucket = this.maxPorcentaje;
      if (bucket < this.minPorcentaje) bucket = this.minPorcentaje;

      const key = bucket.toFixed(1);
      if (histograma[key] !== undefined) {
        histograma[key]++;
      }
    }

    // Convertir el diccionario en un array para Recharts
    return Object.keys(histograma).map(key => ({
      rango: parseFloat(key),
      volumen: histograma[key]
    })).sort((a, b) => a.rango - b.rango);
  }

  // --- FUNCIÓN ACTUALIZADA: INYECTA TU OFERTA EN EL EJEMPLO ---
  generarEscenarioEjemplo(miOfertaRecomendada?: number) {
    // 1. Elegimos cuántos oferentes habrán en este ejemplo
    const numOferentes = Math.floor(this.generarAleatorio(this.minOferentes, this.maxOferentes + 1));
    let escenario = [];

    // Si enviaste tu oferta, ocupa 1 lugar en la mesa
    const competidoresExtra = miOfertaRecomendada ? numOferentes - 1 : numOferentes;

    // 2. Generamos los competidores
    for (let j = 0; j < competidoresExtra; j++) {
      escenario.push({
        competidor: '',
        oferta: parseFloat(this.generarOfertaRealista(this.minPorcentaje, this.maxPorcentaje, this.tipoMercado).toFixed(2)),
        esMiOferta: false
      });
    }

    // 3. Inyectamos la Oferta Robusta en la mesa
    if (miOfertaRecomendada !== undefined) {
      escenario.push({
        competidor: '🌟 TU OFERTA ROBUSTA',
        oferta: miOfertaRecomendada,
        esMiOferta: true
      });
    }

    // 4. Los ordenamos del más barato al más caro
    escenario.sort((a, b) => a.oferta - b.oferta);

    // 5. Asignar nombres secuenciales a los competidores
    let propCount = 1;
    return escenario.map(item => {
      if (item.esMiOferta) return item;
      return {
        ...item,
        competidor: `Proponente ${propCount++}`
      };
    });
  }

  evaluarRangoOfertas(paso: number = 0.1) {
    let resultados = [];
    for (let oferta = this.minPorcentaje; oferta <= this.maxPorcentaje; oferta += paso) {
      oferta = parseFloat(oferta.toFixed(2));
      const desempeño = this.ejecutarSimulacionParaOferta(oferta);
      resultados.push({
        ofertaEvaluada: oferta,
        victoriasTotales: desempeño.total,
        tasaExitoGeneral: ((desempeño.total / this.numSimulaciones) * 100).toFixed(2) + '%',
        desgloseMetodos: desempeño
      });
    }
    return resultados;
  }
}