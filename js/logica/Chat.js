'use strict';
/* =====================================================================
   CLASE Chat
   Qué hace: el chat simulado con el paseador y con soporte. El paseador
   avisa lo que va pasando, envía fotos y responde según por dónde va.
   La usan: app.js (botones y formulario del chat) y Paseo.
   Las respuestas automáticas se cambian en js/config.js → chat.
   ===================================================================== */
class Chat {
  static abierto = null;     // 'paseador', 'soporte' o null
  static escribiendo = {};   // true mientras el otro "está escribiendo"

  // Datos para reemplazar {tutor}, {perro}, {paseador}, {parque}, {donde}...
  static datos() {
    const u = estado.usuario || { tutor: '', perro: 'tu perro', distrito: '' };
    const p = estado.paseoActivo;
    return {
      tutor: u.tutor, perro: p ? p.perros : u.perro,
      paseador: p ? Catalogo.paseador(p.paseadorId).nombre : 'tu paseador',
      parque: Catalogo.parque(p ? p.distrito : u.distrito),
      ...Chat.momento(p),
    };
  }

  // Lo que cambia según por dónde va el paseo
  static momento(p) {
    if (!p) {
      return { donde: 'El paseo ya terminó', falta: 'El paseo ya terminó', agua: 'Sí, tomó agua durante el paseo 💧', situacion: 'El paseo ya terminó' };
    }
    if (p.fase === 'encamino' || p.fase === 'puerta') {
      const enPuerta = p.fase === 'puerta';
      const minutos = Math.max(1, Math.ceil(Paseo.faltaLlegada(p) / 60));
      const ruta = CONFIG.mapa.rutaLlegada;
      const total = CONFIG.simulacion.minutosLlegada * 60;
      const calle = Ciudad.lugar(ruta, 1 - Paseo.faltaLlegada(p) / total, p.distrito).nombre;
      return {
        donde: enPuerta ? 'Estoy en tu puerta' : `Voy en camino por ${calle}`,
        falta: enPuerta ? 'Ya llegué: estoy en tu puerta' : `Llego en unos ${minutos} min`,
        agua: 'Llevo agua fresca para el paseo 💧',
        situacion: enPuerta ? 'Te espero en la puerta' : 'Voy camino a tu casa',
      };
    }
    const t = Reloj.leer(p.reloj);
    const { avance } = Recorrido.en(t);
    const { nombre, enParque } = Ciudad.lugar(CONFIG.mapa.rutaPaseo, avance, p.distrito);
    const pausa = Recorrido.sucesos().find((s) => s.clave === 'agua');
    const faltaAgua = pausa ? Math.ceil((pausa.segundo - t) / 60) : 0;
    return {
      donde: `Estamos ${enParque ? `en el parque (${nombre})` : `por ${nombre}`}. Llevamos ${(avance * Recorrido.kmTotal()).toFixed(1)} km`,
      falta: `Volvemos a casa en unos ${Math.ceil(Paseo.faltaPaseo(p) / 60)} min`,
      agua: faltaAgua > 0 ? `Aún no: paramos a tomar agua en unos ${faltaAgua} min 💧` : 'Sí, ya tomó agua en la pausa 💧',
      situacion: `Ahora: ${Recorrido.situacion(t).texto.toLowerCase()} (${nombre})`,
    };
  }

  static abrir(canal) {
    if (canal === 'paseador' && !estado.paseoActivo) canal = 'soporte';
    if (!estado.chats[canal].length) {
      estado.chats[canal].push({ de: 'otro', texto: Formato.rellenar(CONFIG.chat[canal].saludo, Chat.datos()), hora: Chat.hora(canal) });
      Almacen.guardar();
    }
    const pestana = (id, nombre) => `<button class="${id === canal ? 'activo' : ''}" data-accion="chat" data-valor="${id}">${nombre}</button>`;
    Avisos.cerrar();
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
    if (canal === 'paseador') {
      estado.sinLeer = 0;
      Chat.actualizarGlobos();
      Almacen.guardar();
    }
    Chat.pintar();
  }

  // Dibuja los mensajes del chat abierto
  static pintar() {
    const caja = $('#mensajes');
    if (!caja || !Chat.abierto) return;
    caja.innerHTML = estado.chats[Chat.abierto].map((m) => `<div class="msg ${m.de}${m.foto ? ' con-foto' : ''}">
        ${m.foto ? Fotos.html(m.foto) : ''}${Formato.limpiar(m.texto)}${m.hora ? `<time>${Formato.hora(m.hora)}</time>` : ''}</div>`).join('')
      + (Chat.escribiendo[Chat.abierto] ? '<div class="msg puntos"><i></i><i></i><i></i></div>' : '');
    caja.scrollTop = caja.scrollHeight;
  }

  // La hora de un mensaje: en el chat del paseador manda el reloj del paseo
  static hora(canal) {
    return canal === 'paseador' && estado.paseoActivo ? Paseo.horaActual(estado.paseoActivo) : Date.now();
  }

  // Un mensaje que llega del paseador
  static recibir(texto, hora, foto = null) {
    const mensaje = { de: 'otro', texto, hora };
    if (foto) mensaje.foto = foto;
    estado.chats.paseador.push(mensaje);
    if (Chat.abierto === 'paseador') Chat.pintar();
    else {
      estado.sinLeer = (estado.sinLeer || 0) + 1;
      Chat.actualizarGlobos();
    }
    Almacen.guardar();
  }

  // Número rojo de mensajes sin leer en los botones del chat
  static actualizarGlobos() {
    document.querySelectorAll('.globo').forEach((globo) => {
      globo.textContent = estado.sinLeer;
      globo.hidden = !estado.sinLeer;
    });
  }

  static enviar(texto) {
    const canal = Chat.abierto;
    texto = texto.trim();
    if (!canal || !texto) return;
    estado.chats[canal].push({ de: 'yo', texto, hora: Chat.hora(canal) });
    Chat.escribiendo[canal] = true;
    Almacen.guardar();
    Chat.pintar();

    // Busca la primera regla cuyas palabras aparezcan en tu mensaje
    const guion = CONFIG.chat[canal];
    const mensaje = Formato.sinTildes(texto);
    const regla = guion.reglas.find((r) => r.palabras.some((palabra) => mensaje.includes(palabra)));
    const sesion = estado;
    // El otro tarda un poco en escribir su respuesta
    setTimeout(() => {
      Chat.escribiendo[canal] = false;
      if (sesion !== estado) return;       // se reinició la demo
      Chat.responder(canal, regla, guion.porDefecto);
    }, 1500 + Math.random() * 1000);
  }

  static responder(canal, regla, porDefecto) {
    const p = estado.paseoActivo;
    let plantilla = regla ? regla.respuesta : porDefecto;
    let foto = null;
    if (regla?.foto) {                     // pediste una foto
      if (p?.fase === 'envivo') {
        const parada = Recorrido.en(Reloj.leer(p.reloj)).parada;
        foto = Fotos.nueva(p, Paseo.horaActual(p), parada?.foto || 'paseo');
        p.fotos.push(foto);
      } else plantilla = p ? regla.antes : '{situacion} 🐾';
    }
    const respuesta = Formato.rellenar(plantilla, Chat.datos());
    const hora = Chat.hora(canal);
    if (canal === 'paseador' && p) Chat.recibir(respuesta, hora, foto);
    else {
      estado.chats[canal].push({ de: 'otro', texto: respuesta, hora });
      Almacen.guardar();
      if (Chat.abierto === canal) Chat.pintar();
    }
    if (Chat.abierto !== canal) Avisos.notificar('Nuevo mensaje', respuesta, '💬', 'chat', canal);
  }
}
