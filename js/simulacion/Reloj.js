'use strict';
/* =====================================================================
   CLASE Reloj
   Qué hace: el reloj del paseo. Cuenta cuántos segundos "del paseo" han
   pasado, que pueden ir más rápido que los reales (velocidad ×10, ×60).
   La usan: Paseo, Seguimiento y app.js (botones de velocidad).
   Las velocidades se cambian en js/config.js → simulacion.
   ===================================================================== */
class Reloj {
  // Un reloj en cero. "desde" es la hora real en que empezó a contar.
  static nuevo() {
    return { segundos: 0, desde: Date.now() };
  }

  // Velocidad elegida (si no se eligió ninguna, la inicial)
  static factor() {
    return estado.velocidad || CONFIG.simulacion.velocidadInicial;
  }

  // Segundos del paseo = lo acumulado + (tiempo real transcurrido × velocidad)
  static leer(reloj) {
    return reloj.segundos + (Date.now() - reloj.desde) / 1000 * Reloj.factor();
  }

  // Cambia la velocidad sin que el paseo "salte": primero guarda lo ya avanzado
  static cambiarVelocidad(factor) {
    const p = estado.paseoActivo;
    if (p) p.reloj = { segundos: Reloj.leer(p.reloj), desde: Date.now() };
    estado.velocidad = Number(factor);
    Almacen.guardar();
    document.querySelectorAll('[data-accion="velocidad"]').forEach((boton) => {
      const elegido = Number(boton.dataset.valor) === estado.velocidad;
      boton.classList.toggle('activo', elegido);
      boton.setAttribute('aria-pressed', elegido);
    });
  }
}
