'use strict';
/* =====================================================================
   CLASE Avisos
   Qué hace: muestra los mensajes que bajan desde arriba y guarda las
   notificaciones de la campana.
   La usan: casi todas las clases.
   ===================================================================== */
class Avisos {
  static reloj = null;   // temporizador que oculta el mensaje

  // Mensaje corto que desaparece solo. accion: qué pasa si lo tocas (como data-accion)
  static mostrar(titulo, detalle = '', simbolo = '🐾', accion = 'cerrarAviso', valor = '') {
    $('#avisos').innerHTML = `<button class="aviso" data-accion="${accion}" data-valor="${valor}"><span class="aviso-icono">${simbolo}</span>
      <span><strong>${Formato.limpiar(titulo)}</strong>${detalle ? `<small>${Formato.limpiar(detalle)}</small>` : ''}</span></button>`;
    clearTimeout(Avisos.reloj);
    Avisos.reloj = setTimeout(() => Avisos.cerrar(), accion === 'cerrarAviso' ? 3200 : 4500);
  }

  // Notificación que además queda guardada en la campana
  static notificar(titulo, detalle, simbolo = '🐾', accion, valor) {
    estado.avisos.unshift({ titulo, detalle, simbolo, hora: Date.now(), leido: false });
    estado.avisos = estado.avisos.slice(0, 30);   // guarda solo las últimas 30
    Almacen.guardar();
    Avisos.mostrar(titulo, detalle, simbolo, accion, valor);
    const contador = $('#contador');
    if (contador) {
      contador.textContent = estado.avisos.filter((a) => !a.leido).length;
      contador.hidden = false;
    }
  }

  static cerrar() {
    $('#avisos').innerHTML = '';
  }

  // Vibración corta (Android; el iPhone no la permite). Solo si ya tocaste la pantalla.
  static vibrar() {
    if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate([180, 90, 180]);
  }

  // Abre la lista de la campana y marca todo como leído
  static verLista() {
    Avisos.cerrar();
    Ventana.abrir(Ventana.titulo('Notificaciones') + (estado.avisos.length
      ? `<ul class="lista">${estado.avisos.map((a) => `<li><span class="aviso-icono">${a.simbolo}</span>
          <span><strong>${Formato.limpiar(a.titulo)}</strong><small>${Formato.limpiar(a.detalle)}</small><small>${Formato.fecha(a.hora)} · ${Formato.hora(a.hora)}</small></span></li>`).join('')}</ul>`
      : '<p>Aún no tienes notificaciones.</p>'));
    estado.avisos.forEach((a) => { a.leido = true; });
    Almacen.guardar();
    const contador = $('#contador');
    if (contador) contador.hidden = true;
  }
}
