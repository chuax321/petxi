'use strict';
/* =====================================================================
   CLASE ReportePaseo
   Qué hace: el reporte de un paseo terminado: mapa con todo el recorrido,
   actividades, nota del paseador, fotos y paso a paso.
   La usan: PantallasPaseo (pantalla "fin") y PantallasHistorial (detalle).
   h es un paseo del historial.
   ===================================================================== */
class ReportePaseo {
  // Mapa con todo el recorrido y las cifras principales
  static resumen(h) {
    const paradas = (h.bitacora || []).filter((s) => s.lugar !== undefined);
    return `<div class="tarjeta">
      ${Mapa.html(h.distrito, { tipo: 'resumen', paradas })}
      <div style="margin-top:12px">${Componentes.cifras([[`${h.minutos} min`, 'Duración'], [`${h.km} km`, 'Distancia'],
        [paradas.length || '—', 'Paradas']])}</div>
      <small class="siguiente">🕔 De ${Formato.hora(h.inicio)} a ${Formato.hora(h.inicio + h.minutos * 60000)}</small></div>`;
  }

  // Lo demás del reporte (los paseos antiguos no lo tienen)
  static detalles(h) {
    if (!h.bitacora) return '';
    const paseador = Catalogo.paseador(h.paseadorId).nombre;
    const actividades = h.bitacora.filter((s) => s.resumen);
    return `
      <div class="tarjeta"><strong>Actividades</strong>
        <div class="actividades">${actividades.map((s) => `<span>${s.icono} ${s.resumen}</span>`).join('')}</div></div>
      <div class="tarjeta"><strong>📝 Nota de ${paseador}</strong><p>${Formato.limpiar(h.nota)}</p></div>
      ${h.fotos?.length ? `<div class="tarjeta"><strong>📸 Fotos del paseo</strong>
        <div class="galeria">${h.fotos.map((foto) => Fotos.html(foto)).join('')}</div></div>` : ''}
      <div class="tarjeta"><strong>Paso a paso</strong>
        <ul class="bitacora">${h.bitacora.map((s) => `<li><span>${s.icono} ${Formato.limpiar(s.texto)}</span>
          <time>${Formato.hora(s.hora)}</time></li>`).join('')}</ul></div>`;
  }
}
