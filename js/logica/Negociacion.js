'use strict';
/* =====================================================================
   CLASE Negociacion
   Qué hace: el precio tipo inDrive. Propones un monto y el paseador
   acepta o hace una contraoferta.
   La usan: app.js (botones de la pantalla "Precio").
   La banda de precios se cambia en js/config.js → negociacion.
   ===================================================================== */
class Negociacion {
  // Cambia la propuesta sin salirse del mínimo y el máximo
  static fijarOferta(valor) {
    const { minimo, maximo } = CONFIG.negociacion;
    estado.reserva.oferta = Formato.redondear(Math.min(maximo, Math.max(minimo, valor)));
    Almacen.guardar();
    $('#monto').textContent = Formato.soles(estado.reserva.oferta);
    $('#rango').value = estado.reserva.oferta;
  }

  // Botones − y +  (direccion es "-1" o "1")
  static ajustar(direccion) {
    Negociacion.fijarOferta(estado.reserva.oferta + Number(direccion) * CONFIG.negociacion.paso);
  }

  static enviarPropuesta() {
    const turno = { estado: 'esperando' };
    estado.reserva.negociacion = turno;
    Reserva.actualizar();
    // setTimeout simula que el paseador está "pensando"
    setTimeout(() => {
      const r = estado.reserva;
      if (r.negociacion !== turno) return;          // el usuario cambió algo mientras esperaba
      const p = Catalogo.paseador(r.paseadorId);
      // REGLA: acepta si la propuesta llega a su mínimo; si no, contraoferta con su mínimo
      r.negociacion = r.oferta >= p.precioMinimo
        ? { estado: 'aceptada', monto: r.oferta }
        : { estado: 'contraoferta', monto: Math.min(p.precioMinimo, CONFIG.negociacion.maximo) };
      Almacen.guardar();
      if (Navegacion.actual === 'precio') Navegacion.mostrar();
    }, CONFIG.negociacion.segundosRespuesta * 1000);
  }

  static aceptarContraoferta() {
    const { monto } = estado.reserva.negociacion;
    estado.reserva.negociacion = { estado: 'aceptada', monto };
    Reserva.actualizar();
  }

  static otraPropuesta() {
    estado.reserva.negociacion = null;
    Reserva.actualizar();
  }
}
