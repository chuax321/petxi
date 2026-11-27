'use strict';
/* =====================================================================
   CLASE Reserva
   Qué hace: arma la reserva paso a paso (tipo, perros, frecuencia,
   paseador y método de pago) y la confirma.
   La usan: app.js (botones de la reserva).
   ===================================================================== */
class Reserva {
  // Empieza una reserva nueva. tipoId y paseadorId son opcionales.
  static empezar(tipoId, paseadorId = null) {
    if (estado.paseoActivo) {
      Avisos.mostrar('Ya tienes un paseo en curso', 'Termínalo antes de reservar otro.', '🐕');
      return Paseo.abrir();
    }
    const r = Almacen.reservaNueva();
    if (tipoId) r.tipo = tipoId;
    r.paseadorId = paseadorId;
    if (Precios.tienePlan() && estado.plan.tipo === r.tipo) {
      r.frecuencia = 'usarPlan';
      r.dosPerros = estado.plan.dosPerros;
    }
    estado.reserva = r;
    Almacen.guardar();
    Navegacion.irA('tipo');
  }

  // Guarda y vuelve a dibujar la pantalla
  static actualizar() {
    Almacen.guardar();
    Navegacion.mostrar();
  }

  // Si cambia el tipo, la frecuencia o el paseador, la negociación empieza de nuevo
  static reiniciarPrecio() {
    estado.reserva.negociacion = null;
    estado.reserva.oferta = CONFIG.negociacion.sugerido;
  }

  // "Luna" o "Luna y Max"
  static nombresPerros(dos) {
    return dos ? `${estado.usuario.perro} y ${estado.usuario.perro2.trim()}` : estado.usuario.perro;
  }

  static cambiarDosPerros() {
    const r = estado.reserva;
    if (r.frecuencia === 'usarPlan') return Avisos.mostrar('Tu plan define cuántos perros pasean', 'Elige "Un solo paseo" para cambiarlo.', 'ℹ️');
    r.dosPerros = !r.dosPerros;
    Reserva.actualizar();
  }

  static escribirSegundoPerro(nombre) {
    estado.usuario.perro2 = nombre;
    Almacen.guardar();
  }

  static elegirTipo(id) {
    const r = estado.reserva;
    if (r.tipo === id) return;
    r.tipo = id;
    r.bozal = false;
    const planNoSirve = r.frecuencia === 'usarPlan' && estado.plan.tipo !== id;
    if (planNoSirve || (Catalogo.plan(r.frecuencia) && !Catalogo.tipo(id).permitePlanes)) r.frecuencia = 'ocasional';
    Reserva.reiniciarPrecio();
    Reserva.actualizar();
  }

  // id: 'ocasional', 'usarPlan', 'semanal' o 'mensual'
  static elegirFrecuencia(id) {
    const r = estado.reserva;
    r.frecuencia = id;
    if (id === 'usarPlan') { r.dosPerros = estado.plan.dosPerros; r.codigo = ''; }
    Reserva.reiniciarPrecio();
    Reserva.actualizar();
  }

  static cambiarBozal() {
    estado.reserva.bozal = !estado.reserva.bozal;
    Reserva.actualizar();
  }

  // Revisa que no falte nada antes de elegir paseador
  static continuarTipo() {
    const r = estado.reserva;
    if (r.dosPerros && !estado.usuario.perro2.trim()) return Avisos.mostrar('Escribe el nombre de tu segundo perro', '', '⚠️');
    if (Catalogo.tipo(r.tipo).requiereBozal && !r.bozal) return Avisos.mostrar('Confirma el uso de bozal para continuar', '', '⚠️');
    Navegacion.irA('paseador');
  }

  static elegirPaseador(id) {
    if (estado.reserva.paseadorId !== id) Reserva.reiniciarPrecio();
    estado.reserva.paseadorId = id;
    Reserva.actualizar();
  }

  static elegirMetodoPago(id) {
    estado.reserva.metodoPago = id;
    Reserva.actualizar();
  }

  // Simula el pago y crea el paseo
  static confirmar() {
    Ventana.abrir('<div class="cargando"></div><strong>Confirmando tu reserva…</strong><small>Pago simulado</small>', 'modal', true);
    const sesion = estado;
    setTimeout(() => {
      if (sesion !== estado || estado.paseoActivo) return;   // se reinició la demo
      Paseo.crear();
      Navegacion.irA('recojo');
    }, 1400);
  }
}
