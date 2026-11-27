'use strict';
/* =====================================================================
   CLASE PantallasPaseo
   Qué hace: dibuja las pantallas mientras dura el paseo:
   recojo (viene en camino → en tu puerta → ya salió) → en vivo → fin
   La usa: Navegacion. La lógica del paseo está en la clase Paseo y el
   movimiento del mapa en la clase Seguimiento.
   ===================================================================== */
class PantallasPaseo {
  static recojo() {
    const p = estado.paseoActivo;
    if (!p) return Navegacion.irA('inicio', 'fundido');
    const paseador = Catalogo.paseador(p.paseadorId);
    if (p.fase === 'encamino') return PantallasPaseo.enCamino(p, paseador);
    if (p.fase === 'puerta') return PantallasPaseo.enPuerta(p, paseador);
    return PantallasPaseo.yaSalio(p, paseador);
  }

  // 1) El paseador viene hacia tu casa
  static enCamino(p, paseador) {
    const pago = p.total > 0 ? Formato.soles(p.total) + ' · ' + Catalogo.metodoPago(p.metodoPago).nombre : 'Incluido en tu plan';
    return {
      contenido: `
        <div class="tarjeta">
          ${Mapa.html(p.distrito, { tipo: 'llegada', paseador })}
          <div class="estado-paseo">${Componentes.avatar(paseador)}<span class="crece">
            <strong>${paseador.nombre} va en camino</strong><small id="dato-lugar">📍 …</small></span></div>
          ${Componentes.cifras([['…', 'Llega en', 'dato-llega'], ['…', 'Distancia', 'dato-distancia'],
            [Formato.hora(Paseo.horaLlegada(p)), 'Hora aprox.']])}
          <div class="progreso"><i id="barra-avance"></i></div>
        </div>
        ${Componentes.velocidad()}
        <div class="tarjeta"><strong>✅ Reserva confirmada</strong><small>${pago}</small>
          <small>Recogerá a ${Formato.limpiar(p.perros)} en tu domicilio de ${p.distrito}.</small></div>
        ${Componentes.botonChat(`💬 Chat con ${paseador.nombre}`, 'secundario')}
        <button class="enlace" data-accion="cancelarPaseo">Cancelar reserva</button>`,
      pie: `<button class="boton" disabled>⏳ Esperando a ${paseador.nombre}</button>`,
    };
  }

  // 2) Está en tu puerta: se verifica el código antes de entregar
  static enPuerta(p, paseador) {
    const datos = Paseo.datos(p);
    return {
      contenido: `
        <div class="tarjeta destacada centrado respuesta"><div class="emoji">🔔</div>
          <h2>${Formato.rellenar(CONFIG.textos.puerta, datos)}</h2></div>
        <div class="tarjeta">${Componentes.fichaPaseador(paseador)}${Componentes.enlacePerfil(paseador.id)}</div>
        <div class="tarjeta centrado">
          <small>${Formato.limpiar(Formato.rellenar(CONFIG.textos.codigoEntrega, datos))}</small>
          <div class="codigo" id="codigo-entrega">${p.pin.split('').join(' ')}</div></div>
        ${Componentes.botonChat(`💬 Chat con ${paseador.nombre}`, 'secundario')}
        <button class="enlace" data-accion="cancelarPaseo">Cancelar reserva</button>`,
      pie: `<button class="boton" data-accion="entregar">✔ Coincide: entregar a ${Formato.limpiar(p.perros)}</button>
        <button class="enlace" data-accion="noCoincide">El código no coincide</button>`,
    };
  }

  // 3) Ya recogió a tu perro
  static yaSalio(p, paseador) {
    const datos = Paseo.datos(p);
    const titulo = Formato.rellenar(p.dosPerros ? CONFIG.textos.recojoDosPerros : CONFIG.textos.recojoUnPerro, datos);
    return {
      contenido: `
        <div class="tarjeta destacada respuesta"><h2>🐾 ${Formato.limpiar(titulo)}</h2>
          <small>${Formato.limpiar(Formato.rellenar(CONFIG.textos.detalleRecojo, datos))}</small></div>
        <div class="tarjeta">${Componentes.fichaPaseador(paseador)}</div>
        <div class="tarjeta"><p>📡 <strong>GPS activado</strong></p>
          <p>🕔 Duración: ${CONFIG.simulacion.duracionContratada}</p>
          <p>🏠 Vuelven a las ${Formato.hora(p.inicio + Recorrido.duracion() * 1000)}</p></div>
        ${Componentes.botonChat(`💬 Chat con ${paseador.nombre}`, 'secundario')}`,
      pie: '<button class="boton" data-accion="verEnVivo">Ver recorrido en vivo</button>',
    };
  }

  static enVivo() {
    const p = estado.paseoActivo;
    if (!p || p.fase !== 'envivo') return Navegacion.irA('inicio', 'fundido');
    const paseador = Catalogo.paseador(p.paseadorId);
    return {
      contenido: `
        <div class="fila separada"><span class="en-vivo">● EN VIVO</span><span class="suave">${Formato.limpiar(p.perros)} · ${paseador.nombre}</span></div>
        <div class="tarjeta">
          ${Mapa.html(p.distrito, { tipo: 'paseo', paseador })}
          <div class="estado-paseo"><span class="estado-icono" id="estado-icono">🚶</span><span class="crece">
            <strong id="dato-estado">…</strong><small id="dato-lugar">📍 …</small></span></div>
          ${Componentes.cifras([['0:00', 'Tiempo', 'dato-tiempo'], ['0.00 km', 'Distancia', 'dato-km'], ['0.0 km/h', 'Velocidad', 'dato-velocidad']])}
          <div class="progreso"><i id="barra-avance"></i></div>
          <div class="fila separada horas"><small>Salieron ${Formato.hora(p.inicio)}</small>
            <small>Vuelven ${Formato.hora(p.inicio + Recorrido.duracion() * 1000)}</small></div>
          <small class="siguiente" id="dato-proximo"></small>
        </div>
        ${Componentes.velocidad()}
        <div class="dos">
          ${Componentes.botonChat('💬 Paseador')}
          <button class="boton secundario" data-accion="chat" data-valor="soporte">🛟 Soporte</button></div>
        <div class="tarjeta"><strong>Novedades del paseo</strong><ul class="bitacora" id="bitacora"></ul></div>
        <p class="nota">Recorrido y mapa simulados para la demostración.</p>`,
    };
  }

  static fin() {
    const h = estado.historial.find((x) => x.id === PantallasHistorial.visto) || estado.historial[0];
    if (!h) return Navegacion.irA('inicio', 'fundido');
    return {
      contenido: `
        <div class="fila separada"><strong>✅ Paseo finalizado</strong><span class="suave">${Formato.limpiar(h.perros)} · ${Catalogo.paseador(h.paseadorId).nombre}</span></div>
        ${ReportePaseo.resumen(h)}
        ${Calificacion.bloque(h)}
        ${ReportePaseo.detalles(h)}
        ${Componentes.redes(CONFIG.textos.siguenosFin)}`,
      pie: h.calificacion
        ? '<button class="boton" data-accion="pestana" data-valor="inicio">Volver al inicio</button>'
        : `${Calificacion.boton(h)}<button class="enlace" data-accion="pestana" data-valor="inicio">Calificar después</button>`,
    };
  }
}
