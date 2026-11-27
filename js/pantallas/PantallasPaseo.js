'use strict';
/* =====================================================================
   CLASE PantallasPaseo
   Qué hace: dibuja las pantallas mientras dura el paseo:
   recojo → en vivo → fin
   La usa: Navegacion. La lógica del paseo está en la clase Paseo.
   ===================================================================== */
class PantallasPaseo {
  static recojo() {
    const p = estado.paseoActivo;
    if (!p) return Navegacion.irA('inicio', 'fundido');
    const paseador = Catalogo.paseador(p.paseadorId);
    const chat = `<button class="boton secundario" data-accion="chat" data-valor="paseador">💬 Chat con ${paseador.nombre}</button>`;

    // El paseador todavía no llega
    if (p.fase === 'encamino') {
      return {
        contenido: `<div class="radar">${Componentes.avatar(paseador)}</div>
          <div class="centrado"><h2>${paseador.nombre} va en camino</h2>
            <p class="suave">Recogerá a ${Formato.limpiar(p.perros)} en tu domicilio de ${p.distrito}.</p></div>
          <div class="tarjeta"><strong>✅ Reserva confirmada</strong>
            <small>${p.total > 0 ? Formato.soles(p.total) + ' · ' + Catalogo.metodoPago(p.metodoPago).nombre : 'Incluido en tu plan'}</small></div>
          ${chat}<button class="enlace" data-accion="cancelarPaseo">Cancelar reserva</button>`,
        pie: '<button class="boton" disabled>Esperando el recojo…</button>',
      };
    }
    // Ya recogió al perro
    const datos = Paseo.datos(p);
    const titulo = Formato.rellenar(p.dosPerros ? CONFIG.textos.recojoDosPerros : CONFIG.textos.recojoUnPerro, datos);
    return {
      contenido: `
        <div class="tarjeta destacada respuesta"><h2>🔔 ${Formato.limpiar(titulo)}</h2>
          <small>${Formato.limpiar(Formato.rellenar(CONFIG.textos.detalleRecojo, datos))}</small></div>
        <div class="tarjeta">${Componentes.fichaPaseador(paseador)}</div>
        <div class="tarjeta"><p>📡 <strong>GPS activado</strong></p><p>🕔 Duración: ${CONFIG.demo.duracionContratada}</p></div>
        ${chat}`,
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
        <div class="tarjeta">${Mapa.html(p.distrito)}
          <div style="margin-top:12px">${Componentes.cifras(0, '0.0', 'Paseando')}</div>
          <div class="progreso"><i id="barra-avance"></i></div></div>
        <div class="dos">
          <button class="boton" data-accion="chat" data-valor="paseador">💬 Paseador</button>
          <button class="boton secundario" data-accion="chat" data-valor="soporte">🛟 Soporte</button></div>
        <div class="tarjeta"><strong>Novedades del paseo</strong><ul class="bitacora" id="bitacora"></ul></div>
        <p class="nota">Recorrido simulado y acelerado para la demostración.</p>`,
    };
  }

  static fin() {
    const h = estado.historial.find((x) => x.id === PantallasHistorial.visto) || estado.historial[0];
    if (!h) return Navegacion.irA('inicio', 'fundido');
    return {
      contenido: `
        <div class="fila separada"><strong>✅ Paseo finalizado</strong><span class="suave">${Formato.limpiar(h.perros)} · ${Catalogo.paseador(h.paseadorId).nombre}</span></div>
        <div class="tarjeta">${Mapa.html(h.distrito)}<div style="margin-top:12px">${Componentes.cifras(h.minutos, h.km, 'En casa')}</div></div>
        ${Calificacion.bloque(h)}`,
      pie: h.calificacion
        ? '<button class="boton" data-accion="pestana" data-valor="inicio">Volver al inicio</button>'
        : `${Calificacion.boton(h)}<button class="enlace" data-accion="pestana" data-valor="inicio">Calificar después</button>`,
    };
  }
}
