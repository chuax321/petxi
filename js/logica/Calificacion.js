'use strict';
/* =====================================================================
   CLASE Calificacion
   Qué hace: las estrellas, etiquetas y comentario de un paseo terminado.
   La usan: app.js, PantallasPaseo y PantallasHistorial.
   Las etiquetas se cambian en js/config.js → textos.etiquetas.
   ===================================================================== */
class Calificacion {
  // Lo que vas marcando antes de tocar "Enviar"
  static borrador = { id: null, estrellas: 0, etiquetas: [], comentario: '' };

  static limpiarBorrador(id = null) {
    Calificacion.borrador = { id, estrellas: 0, etiquetas: [], comentario: '' };
  }

  static marcarEstrellas(n) {
    Calificacion.borrador.estrellas = Number(n);
    Navegacion.mostrar();
  }

  // Marca o desmarca una etiqueta
  static marcarEtiqueta(texto) {
    const borrador = Calificacion.borrador;
    borrador.etiquetas = borrador.etiquetas.includes(texto)
      ? borrador.etiquetas.filter((t) => t !== texto) : [...borrador.etiquetas, texto];
    Navegacion.mostrar();
  }

  static escribirComentario(texto) {
    Calificacion.borrador.comentario = texto;
  }

  static enviar(id) {
    const h = estado.historial.find((x) => x.id === Number(id));
    const borrador = Calificacion.borrador;
    if (!h || !borrador.estrellas) return;
    Object.assign(h, { calificacion: borrador.estrellas, etiquetas: borrador.etiquetas, comentario: borrador.comentario.trim() });
    Almacen.guardar();
    Navegacion.irA('paseos');
    Avisos.notificar('¡Gracias por calificar!', 'Tu opinión ayuda a otros tutores.', '⭐');
  }

  // HTML: la calificación ya enviada, o el formulario para calificar. h es un paseo del historial.
  static bloque(h) {
    if (h.calificacion) {
      return `<div class="tarjeta centrado"><strong>Tu calificación</strong>
        <div class="estrellitas grandes">${'★'.repeat(h.calificacion)}<span>${'★'.repeat(5 - h.calificacion)}</span></div>
        ${h.etiquetas.length ? `<small>${h.etiquetas.join(' · ')}</small>` : ''}
        ${h.comentario ? `<p>“${Formato.limpiar(h.comentario)}”</p>` : ''}</div>`;
    }
    if (Calificacion.borrador.id !== h.id) Calificacion.limpiarBorrador(h.id);
    const borrador = Calificacion.borrador;
    return `<div class="tarjeta calificar"><strong>¿Cómo estuvo el paseo con ${Catalogo.paseador(h.paseadorId).nombre}?</strong>
      <div class="estrellas" role="group" aria-label="Estrellas">${[1, 2, 3, 4, 5].map((n) =>
        `<button type="button" class="${n <= borrador.estrellas ? 'on' : ''}" data-accion="estrella" data-valor="${n}" aria-label="${n} estrellas">★</button>`).join('')}</div>
      <div class="chips">${CONFIG.textos.etiquetas.map((t) =>
        `<button type="button" class="chip ${borrador.etiquetas.includes(t) ? 'on' : ''}" data-accion="etiqueta" data-valor="${t}">${t}</button>`).join('')}</div>
      <textarea class="entrada" data-campo="comentario" rows="3" maxlength="200" placeholder="Comentario (opcional)" aria-label="Comentario">${Formato.limpiar(borrador.comentario)}</textarea>
    </div>`;
  }

  static boton(h) {
    const { estrellas } = Calificacion.borrador;
    return `<button class="boton" data-accion="enviarCalificacion" data-valor="${h.id}" ${estrellas ? '' : 'disabled'}>
       ${estrellas ? 'Enviar calificación' : 'Toca las estrellas para calificar'}</button>`;
  }
}
