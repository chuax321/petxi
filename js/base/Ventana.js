'use strict';
/* =====================================================================
   CLASE Ventana
   Qué hace: abre y cierra las ventanas que aparecen encima de la pantalla
   (confirmaciones, chat, notificaciones e instrucciones).
   La usan: Chat, Avisos, Paseo, Reserva, Instalacion y PantallaPerfil.
   ===================================================================== */
class Ventana {
  static alConfirmar = null;    // qué hacer si el usuario responde "Sí"

  // clase: 'hoja' sube desde abajo, 'modal' aparece al centro
  // bloqueada: true impide cerrarla tocando el fondo
  static abrir(html, clase = 'hoja', bloqueada = false) {
    const capa = $('#capa');
    capa.hidden = false;
    capa.dataset.bloqueada = bloqueada ? 'si' : '';
    capa.innerHTML = `<div class="fondo" ${bloqueada ? '' : 'data-accion="cerrarCapa"'}></div>
      <div class="${clase}" role="dialog" aria-modal="true">${html}</div>`;
  }

  static cerrar() {
    $('#capa').hidden = true;
    $('#capa').innerHTML = '';
    Chat.abierto = null;
  }

  static botonCerrar() {
    return `<button class="icono-boton" data-accion="cerrarCapa" aria-label="Cerrar">${Componentes.icono('cerrar')}</button>`;
  }

  // Título de una hoja, con su botón X
  static titulo(texto) {
    return `<div class="fila separada"><h2>${texto}</h2>
      ${Ventana.botonCerrar()}</div>`;
  }

  // Ventana de confirmación con dos botones
  static preguntar(titulo, detalle, textoSi, funcion) {
    Ventana.alConfirmar = funcion;
    Ventana.abrir(`<h2>${titulo}</h2><p>${detalle}</p>
      <button class="boton" data-accion="confirmarSi">${textoSi}</button>
      <button class="boton secundario" data-accion="cerrarCapa">No, volver</button>`, 'modal');
  }

  static confirmarSi() {
    const funcion = Ventana.alConfirmar;
    Ventana.cerrar();
    if (funcion) funcion();
  }
}
