'use strict';
/* =====================================================================
   CLASE PantallasHistorial
   Qué hace: "Mis paseos" (la lista) y el detalle de cada paseo terminado.
   La usan: Navegacion y app.js.
   ===================================================================== */
class PantallasHistorial {
  static visto = null;     // id del paseo que se está mirando

  static verDetalle(id) {
    PantallasHistorial.visto = Number(id);
    Navegacion.irA('detalle');
  }

  static lista() {
    const lista = estado.historial;
    const calificados = lista.filter((h) => h.calificacion);
    const km = lista.reduce((suma, h) => suma + h.km, 0);
    const promedio = calificados.length
      ? (calificados.reduce((s, h) => s + h.calificacion, 0) / calificados.length).toFixed(1) + ' ★' : '—';

    const tarjetas = lista.map((h) => {
      const p = Catalogo.paseador(h.paseadorId);
      return `<button class="tarjeta opcion" data-accion="verDetalle" data-valor="${h.id}"><span class="fila">${Componentes.avatar(p)}
        <span class="crece"><strong>${p.nombre}</strong><small>${Formato.fecha(h.inicio)} · ${Formato.hora(h.inicio)}</small>
          <small>${Catalogo.tipo(h.tipo).nombre} · ${Formato.limpiar(h.perros)}</small></span>
        <span class="derecha"><span class="precio">${h.frecuencia === 'usarPlan' ? 'Plan' : Formato.soles(h.total)}</span>
          <small>${h.calificacion ? `<span class="estrellitas">${'★'.repeat(h.calificacion)}</span>` : '<b>Calificar</b>'}</small></span></span></button>`;
    }).join('');

    return {
      contenido: `<h2>Mis paseos</h2>
        ${estado.paseoActivo ? Componentes.tarjetaPaseoActivo() : ''}
        ${lista.length ? `<div class="tarjeta cifras">
            <div><b>${lista.length}</b><small>Paseos</small></div>
            <div><b>${km.toFixed(1)} km</b><small>Recorridos</small></div>
            <div><b>${promedio}</b><small>Tu promedio</small></div></div>${tarjetas}`
          : `<div class="tarjeta centrado"><div class="emoji">🐾</div><strong>Aún no hay paseos terminados</strong>
             <small>Cuando termine tu primer paseo aparecerá aquí.</small>
             ${estado.paseoActivo ? '' : '<button class="boton" data-accion="reservar">Reservar mi primer paseo</button>'}</div>`}`,
    };
  }

  static detalle() {
    const h = estado.historial.find((x) => x.id === PantallasHistorial.visto);
    if (!h) return Navegacion.irA('paseos', 'atras');
    const p = Catalogo.paseador(h.paseadorId);
    return {
      contenido: `
        <p class="suave">${Formato.fecha(h.inicio)} · ${Formato.hora(h.inicio)} · ${Formato.limpiar(h.perros)}</p>
        <div class="tarjeta">${Componentes.fichaPaseador(p)}</div>
        <div class="tarjeta">${Mapa.html(h.distrito)}<div style="margin-top:12px">${Componentes.cifras(h.minutos, h.km, 'En casa')}</div></div>
        <div class="tarjeta">${Componentes.recibo(h.lineas, h.total)}
          <small style="margin-top:8px">${h.total > 0 ? 'Pago simulado con ' + Catalogo.metodoPago(h.metodoPago).nombre : 'Cubierto por tu plan'}</small></div>
        ${Calificacion.bloque(h)}`,
      pie: h.calificacion
        ? `<button class="boton" data-accion="repetir" data-valor="${p.id}">Reservar otra vez con ${p.nombre}</button>`
        : Calificacion.boton(h),
    };
  }
}
