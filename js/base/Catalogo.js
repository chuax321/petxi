'use strict';
/* =====================================================================
   CLASE Catalogo
   Qué hace: busca información dentro de CONFIG: tipos de paseo,
   paseadores, planes, distritos y métodos de pago.
   La usan: las pantallas y las clases de la carpeta "logica".
   ===================================================================== */
class Catalogo {
  // Si no encuentra el id, estos tres devuelven el primero de la lista
  static tipo(id) {
    return CONFIG.tiposPaseo.find((t) => t.id === id) || CONFIG.tiposPaseo[0];
  }

  static paseador(id) {
    return CONFIG.paseadores.find((p) => p.id === id) || CONFIG.paseadores[0];
  }

  static metodoPago(id) {
    return CONFIG.metodosPago.find((m) => m.id === id) || CONFIG.metodosPago[0];
  }

  // Devuelve undefined si no es un plan (por ejemplo, "ocasional")
  static plan(id) {
    return CONFIG.planes.find((p) => p.id === id);
  }

  static distrito(nombre) {
    return CONFIG.distritos.find((d) => d.nombre === nombre) || CONFIG.distritos[0];
  }

  // Zona de paseo de un distrito
  static parque(distrito) {
    return Catalogo.distrito(distrito).parque;
  }
}
