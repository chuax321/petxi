'use strict';
/* =====================================================================
   CLASE PantallaInicio
   Qué hace: la pantalla principal: saludo, botón de reservar,
   promociones y lista de servicios.
   La usa: Navegacion.
   ===================================================================== */
class PantallaInicio {
  static inicio() {
    const u = estado.usuario;
    if (!u) return Navegacion.irA('bienvenida', 'fundido');
    const T = CONFIG.textos;
    const porCalificar = estado.historial.find((h) => !h.calificacion);
    return {
      contenido: `
        <div><h2>${Formato.limpiar(Formato.rellenar(T.saludo, u))}</h2>
          <p class="suave">${Formato.limpiar(Formato.rellenar(T.pregunta, u))} · ${u.distrito}</p></div>
        ${estado.paseoActivo ? Componentes.tarjetaPaseoActivo() : `<button class="boton" data-accion="reservar">🐾 ${T.botonReservar}</button>`}
        ${porCalificar ? `<div class="tarjeta destacada"><strong>⭐ Falta tu calificación</strong>
            <small>¿Cómo estuvo el paseo con ${Catalogo.paseador(porCalificar.paseadorId).nombre}?</small>
            <button class="boton" data-accion="verDetalle" data-valor="${porCalificar.id}">Calificar ahora</button></div>` : ''}
        ${Precios.esPrimerPaseo() ? `<div class="tarjeta fila"><span class="emoji">🎉</span><span class="crece">
            <strong>${T.promoPrimerPaseo}</strong><small>Se aplica solo en tu primer paseo suelto.</small></span></div>` : ''}
        ${Precios.tienePlan() ? `<div class="tarjeta fila"><span class="emoji">📅</span><span class="crece">
            <strong>${estado.plan.nombre}</strong><small>Te quedan ${estado.plan.restantes} de ${estado.plan.total} paseos.</small></span></div>` : ''}
        <h3>Servicios</h3>
        ${CONFIG.tiposPaseo.map((t) => `<button class="tarjeta opcion" data-accion="reservar" data-valor="${t.id}">
            <span class="fila"><span class="emoji">${t.icono}</span><span class="crece"><strong>${t.nombre}</strong><small>${t.descripcion}</small></span>
            <span class="derecha"><span class="precio">${Formato.soles(t.precio)}</span><small>por hora</small></span></span></button>`).join('')}
        ${Componentes.redes()}
        <h3>¿Por qué Petxi?</h3>
        <ul class="beneficios">${T.beneficios.map((b) => `<li>${b}</li>`).join('')}</ul>
        ${!Instalacion.esApp() && !estado.ocultarInstalar ? `<div class="tarjeta"><strong>📲 Instala Petxi en tu celular</strong>
            <small>Ábrela a pantalla completa, como una app.</small>
            <div class="dos"><button class="boton" data-accion="instalar">Ver cómo</button>
            <button class="boton secundario" data-accion="ocultarInstalar">Ahora no</button></div></div>` : ''}
        <p class="nota">${T.notaDemo}</p>`,
    };
  }
}
