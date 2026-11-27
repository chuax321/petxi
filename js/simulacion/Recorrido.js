'use strict';
/* =====================================================================
   CLASE Recorrido
   Qué hace: el "guion" del paseo. Con las paradas de la configuración
   sabe dónde está el perro en cada segundo, a qué velocidad camina y
   qué sucesos ya ocurrieron.
   La usan: Paseo, Seguimiento y Chat.
   Las paradas se cambian en js/config.js → paradas.
   ===================================================================== */
class Recorrido {
  static guardado = {};    // cálculos que se hacen una sola vez

  // Duración del paseo, en segundos
  static duracion() {
    return CONFIG.simulacion.minutosPaseo * 60;
  }

  // Distancia total, calculada a partir del dibujo de la ruta
  static kmTotal() {
    return Ruta.largo(CONFIG.mapa.rutaPaseo) * CONFIG.mapa.metrosPorUnidad / 1000;
  }

  // El paseo en pedazos: caminar, parar, caminar, parar... cada uno con su hora de inicio
  static tramos() {
    if (Recorrido.guardado.tramos) return Recorrido.guardado.tramos;
    const paradas = [...CONFIG.paradas].sort((a, b) => a.en - b.en);
    const quieto = paradas.reduce((suma, p) => suma + p.minutos * 60, 0);
    const caminando = Math.max(60, Recorrido.duracion() - quieto);   // el resto del tiempo se camina

    const tramos = [];
    let segundo = 0;
    let lugar = 0;
    for (const parada of [...paradas, null]) {                       // null = tramo final hasta casa
      const destino = parada ? parada.en : 1;
      const dura = caminando * (destino - lugar);                    // más largo el tramo, más tiempo
      tramos.push({ inicio: segundo, dura, de: lugar, a: destino });
      segundo += dura;
      lugar = destino;
      if (parada) {
        tramos.push({ inicio: segundo, dura: parada.minutos * 60, de: lugar, a: lugar, parada });
        segundo += parada.minutos * 60;
      }
    }
    Recorrido.guardado.tramos = tramos;
    return tramos;
  }

  // Cómo va el paseo en el segundo t: avance (0 a 1), velocidad (km/h) y parada (si está quieto)
  static en(t) {
    const tramos = Recorrido.tramos();
    const tramo = tramos.find((x) => t < x.inicio + x.dura) || tramos[tramos.length - 1];
    if (tramo.parada) return { avance: tramo.de, velocidad: 0, parada: tramo.parada, tramo };

    const u = tramo.dura ? Math.min(1, Math.max(0, (t - tramo.inicio) / tramo.dura)) : 1;
    // Como en la vida real, el ritmo no es fijo: sube y baja un poco (hasta 25 %)
    const vueltas = Math.max(1, Math.round(tramo.dura / 240));
    const k = 0.25;
    const suave = u - k * Math.sin(2 * Math.PI * vueltas * u) / (2 * Math.PI * vueltas);
    const avance = tramo.de + (tramo.a - tramo.de) * suave;
    const kmPorHora = (tramo.a - tramo.de) * Recorrido.kmTotal() / (tramo.dura / 3600 || 1);
    const velocidad = t >= Recorrido.duracion() ? 0 : kmPorHora * (1 - k * Math.cos(2 * Math.PI * vueltas * u));
    return { avance, velocidad, parada: null, tramo };
  }

  // Primer segundo en el que se llega a un avance dado
  static segundoDe(avance) {
    for (let t = 0; t < Recorrido.duracion(); t += 5) {
      if (Recorrido.en(t).avance >= avance) return t;
    }
    return Recorrido.duracion();
  }

  // En qué parte de la ruta se entra y se sale del parque
  static parque() {
    if (Recorrido.guardado.parque) return Recorrido.guardado.parque;
    let entrada = 1;
    let salida = 1;
    for (let a = 0; a <= 1; a += 0.002) {
      const dentro = Ciudad.enParque(Ruta.punto(CONFIG.mapa.rutaPaseo, a));
      if (dentro && entrada === 1) entrada = a;
      if (!dentro && entrada < 1) { salida = a; break; }
    }
    Recorrido.guardado.parque = { entrada, salida };
    return Recorrido.guardado.parque;
  }

  // Texto corto del momento: "Jugando", "En el parque", "De regreso"...
  static situacion(t) {
    const { avance, parada } = Recorrido.en(t);
    if (t >= Recorrido.duracion()) return { icono: '🏠', texto: 'En casa' };
    if (parada) return { icono: parada.icono, texto: parada.estado };
    const { entrada, salida } = Recorrido.parque();
    if (avance >= entrada && avance < salida) return { icono: '🌳', texto: 'En el parque' };
    return avance < entrada ? { icono: '🚶', texto: 'Camino al parque' } : { icono: '🐾', texto: 'De regreso' };
  }

  // Todo lo que pasa durante el paseo, en orden. "segundo" dice cuándo ocurre.
  static sucesos() {
    if (Recorrido.guardado.sucesos) return Recorrido.guardado.sucesos;
    const { entrada, salida } = Recorrido.parque();
    const paradas = Recorrido.tramos().filter((x) => x.parada)
      .map((x) => ({ ...x.parada, segundo: x.inicio, lugar: x.de }));
    Recorrido.guardado.sucesos = [
      { segundo: 0, icono: '🏠', texto: 'Salida desde casa', momento: 'salida' },
      ...paradas,
      { segundo: Recorrido.segundoDe(entrada), icono: '🌳', texto: 'Llegada: {parque}', momento: 'parque', avisar: true },
      { segundo: Recorrido.segundoDe(salida), icono: '🐾', texto: 'De regreso a casa', momento: 'regreso', avisar: true },
      { segundo: Recorrido.duracion(), icono: '✅', texto: 'Llegada a casa', momento: 'llegada' },
    ].sort((a, b) => a.segundo - b.segundo);
    return Recorrido.guardado.sucesos;
  }
}
