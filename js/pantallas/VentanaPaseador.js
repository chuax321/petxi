'use strict';
/* =====================================================================
   CLASE VentanaPaseador
   Qué hace: la ventana con el perfil de un paseador: datos, verificaciones
   y reseñas (las de ejemplo y las que tú le dejaste).
   La usa: app.js (enlace "Ver perfil y reseñas").
   ===================================================================== */
class VentanaPaseador {
  static abrir(id) {
    const p = Catalogo.paseador(id);
    const estrellas = (n) => `<span class="estrellitas">${'★'.repeat(n)}<span>${'★'.repeat(5 - n)}</span></span>`;
    // Tus calificaciones con este paseador van primero
    const tuyas = estado.historial.filter((h) => h.paseadorId === p.id && h.calificacion)
      .map((h) => ({ autor: 'Tú', estrellas: h.calificacion, texto: h.comentario }));
    const resenas = [...tuyas, ...(p.resenas || [])];

    Ventana.abrir(`
      ${Ventana.titulo(p.nombre)}
      <div class="tarjeta">${Componentes.fichaPaseador(p)}
        <p class="sobre">${p.sobre}${p.experiencia ? ` <b>${p.experiencia}.</b>` : ''}</p></div>
      <strong>Verificaciones de Petxi</strong>
      <ul class="verificaciones">${CONFIG.textos.verificaciones.map((v) => `<li>✔ ${v}</li>`).join('')}</ul>
      <strong>Reseñas</strong>
      <ul class="lista">${resenas.map((r) => `<li><span class="crece">${estrellas(r.estrellas)}
        ${r.texto ? `<p>“${Formato.limpiar(r.texto)}”</p>` : ''}<small>${r.autor}</small></span></li>`).join('')
        || '<li>Aún no tiene reseñas.</li>'}</ul>
      <p class="nota">Reseñas de ejemplo (datos simulados).</p>
      ${Navegacion.actual === 'paseador' ? `<button class="boton" data-accion="elegirDesdePerfil" data-valor="${p.id}">Elegir a ${p.nombre}</button>` : ''}`);
  }
}
