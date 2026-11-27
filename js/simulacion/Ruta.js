'use strict';
/* =====================================================================
   CLASE Ruta
   Qué hace: matemática de un camino hecho de puntos [x, y]: cuánto mide,
   dónde estás a cierta fracción del camino y hacia dónde miras.
   La usan: Recorrido, Mapa, Seguimiento y Chat.
   "avance" siempre va de 0 (inicio) a 1 (final).
   ===================================================================== */
class Ruta {
  // Distancia entre dos puntos (teorema de Pitágoras)
  static distancia([x1, y1], [x2, y2]) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  // Longitud total: la suma de todos los tramos
  static largo(puntos) {
    let total = 0;
    for (let i = 1; i < puntos.length; i++) total += Ruta.distancia(puntos[i - 1], puntos[i]);
    return total;
  }

  // Punto del camino a cierta fracción, y el rumbo (0° = hacia arriba, 90° = a la derecha)
  static punto(puntos, avance) {
    let falta = Ruta.largo(puntos) * Math.min(1, Math.max(0, avance));
    let i = 1;
    // Recorre tramo por tramo hasta encontrar en cuál cae el punto
    while (i < puntos.length - 1 && falta > Ruta.distancia(puntos[i - 1], puntos[i])) {
      falta -= Ruta.distancia(puntos[i - 1], puntos[i]);
      i++;
    }
    const [x1, y1] = puntos[i - 1];
    const [x2, y2] = puntos[i];
    const tramo = Ruta.distancia(puntos[i - 1], puntos[i]);
    const k = tramo ? Math.min(1, falta / tramo) : 0;      // qué parte de ese tramo
    return {
      x: x1 + (x2 - x1) * k,
      y: y1 + (y2 - y1) * k,
      rumbo: Math.atan2(x2 - x1, y1 - y2) * 180 / Math.PI,
      tramo: i,                                              // el punto al que se dirige
    };
  }

  // Lo ya caminado (para pintar el rastro)
  static hasta(puntos, avance) {
    const p = Ruta.punto(puntos, avance);
    return [...puntos.slice(0, p.tramo), [p.x, p.y]];
  }

  // Lo que falta por caminar
  static desde(puntos, avance) {
    const p = Ruta.punto(puntos, avance);
    return [[p.x, p.y], ...puntos.slice(p.tramo)];
  }

  // Formato que entiende SVG: "x,y x,y x,y"
  static texto(puntos) {
    return puntos.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  }
}
