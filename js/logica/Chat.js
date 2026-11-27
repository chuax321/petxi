'use strict';
/* =====================================================================
   CLASE Chat
   Qué hace: el chat simulado con el paseador y con soporte.
   La usan: app.js (botones y formulario del chat).
   Las respuestas automáticas se cambian en js/config.js → chat.
   ===================================================================== */
class Chat {
  static abierto = null;     // 'paseador', 'soporte' o null
  static escribiendo = {};   // true mientras el otro "está escribiendo"

  // Datos para reemplazar {tutor}, {perro}, {paseador} y {parque}
  static datos() {
    const u = estado.usuario || { tutor: '', perro: 'tu perro', distrito: '' };
    const p = estado.paseoActivo;
    return {
      tutor: u.tutor, perro: p ? p.perros : u.perro,
      paseador: p ? Catalogo.paseador(p.paseadorId).nombre : 'tu paseador',
      parque: Catalogo.parque(p ? p.distrito : u.distrito),
    };
  }

  static abrir(canal) {
    if (canal === 'paseador' && !estado.paseoActivo) canal = 'soporte';
    if (!estado.chats[canal].length) {
      estado.chats[canal].push({ de: 'otro', texto: Formato.rellenar(CONFIG.chat[canal].saludo, Chat.datos()) });
      Almacen.guardar();
    }
    const pestana = (id, nombre) => `<button class="${id === canal ? 'activo' : ''}" data-accion="chat" data-valor="${id}">${nombre}</button>`;
    Ventana.abrir(`
      <div class="fila"><div class="pestanas">${estado.paseoActivo ? pestana('paseador', Chat.datos().paseador) : ''}${pestana('soporte', 'Soporte Petxi')}</div>
        ${Ventana.botonCerrar()}</div>
      <div class="mensajes" id="mensajes" aria-live="polite"></div>
      <div class="rapidas">${CONFIG.chat[canal].rapidas.map((t) =>
        `<button data-accion="respuestaRapida" data-valor="${t}">${t}</button>`).join('')}</div>
      <form data-form="mensaje" class="en-linea">
        <input class="entrada" name="texto" maxlength="200" autocomplete="off" placeholder="Escribe un mensaje" aria-label="Mensaje">
        <button class="boton">Enviar</button></form>`, 'hoja chat');
    Chat.abierto = canal;
    Chat.pintar();
  }

  // Dibuja los mensajes del chat abierto
  static pintar() {
    const caja = $('#mensajes');
    if (!caja || !Chat.abierto) return;
    caja.innerHTML = estado.chats[Chat.abierto].map((m) => `<div class="msg ${m.de}">${Formato.limpiar(m.texto)}</div>`).join('')
      + (Chat.escribiendo[Chat.abierto] ? '<div class="msg puntos"><i></i><i></i><i></i></div>' : '');
    caja.scrollTop = caja.scrollHeight;
  }

  static enviar(texto) {
    const canal = Chat.abierto;
    texto = texto.trim();
    if (!canal || !texto) return;
    estado.chats[canal].push({ de: 'yo', texto });
    Chat.escribiendo[canal] = true;
    Almacen.guardar();
    Chat.pintar();

    const sesion = estado;
    const datos = Chat.datos();
    setTimeout(() => {
      Chat.escribiendo[canal] = false;
      if (sesion !== estado) return;       // se reinició la demo
      // Busca la primera regla cuyas palabras aparezcan en tu mensaje
      const guion = CONFIG.chat[canal];
      const mensaje = Formato.sinTildes(texto);
      const regla = guion.reglas.find((r) => r.palabras.some((palabra) => mensaje.includes(palabra)));
      const respuesta = Formato.rellenar(regla ? regla.respuesta : guion.porDefecto, datos);
      estado.chats[canal].push({ de: 'otro', texto: respuesta });
      Almacen.guardar();
      if (Chat.abierto === canal) Chat.pintar();
      else Avisos.notificar('Nuevo mensaje', respuesta, '💬');
    }, 1200);
  }
}
