'use strict';
/* =====================================================================
   CLASE Componentes
   Qué hace: piezas visuales que se repiten en varias pantallas (cabecera,
   tarjetas, ficha del paseador, recibo...). Cada método devuelve HTML.
   La usan: las clases de la carpeta "pantallas".
   ===================================================================== */
class Componentes {
  // Trazos SVG de los íconos
  static TRAZOS = {
    atras:   'M15 5l-7 7 7 7',
    cerrar:  'M6 6l12 12M18 6L6 18',
    campana: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
    inicio:  'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
    paseos:  'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
    perfil:  'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4.5 4-6 8-6s7 1.5 8 6',
  };

  // Dibujo de las patitas (se usa en el logo y en el ícono de la app)
  static HUELLA = {
    almohadilla: 'M50 47C66 47 81 65 78 77C75 89 62 82 50 82C38 82 25 89 22 77C19 65 34 47 50 47Z',
    dedos: [[20, 47, 9, 12, -28], [37, 27, 9.5, 13, -9], [63, 27, 9.5, 13, 9], [80, 47, 9, 12, 28]], // x, y, ancho, alto, giro
    posiciones: [[34, 35, -22], [66, 66, -22]],   // dos patitas: x, y, giro
  };

  static icono(nombre) {
    return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${Componentes.TRAZOS[nombre]}"/></svg>`;
  }

  static logoPatitas() {
    const huella = Componentes.HUELLA;
    const dedos = huella.dedos.map(([x, y, rx, ry, g]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${g} ${x} ${y})"/>`).join('');
    const patas = huella.posiciones.map(([x, y, g]) =>
      `<g transform="translate(${x} ${y}) rotate(${g}) scale(.46) translate(-50 -50)"><path d="${huella.almohadilla}"/>${dedos}</g>`).join('');
    return `<svg class="patitas" viewBox="0 0 100 100" aria-hidden="true">${patas}</svg>`;
  }

  // Barra superior: logo o flecha ←, título, campana y pasos
  static cabecera(info) {
    if (info.sinCabecera) return '';
    const sinLeer = estado.avisos.filter((a) => !a.leido).length;
    const campana = estado.usuario
      ? `<button class="icono-boton" data-accion="verAvisos" aria-label="Notificaciones">${Componentes.icono('campana')}
           <span class="contador" id="contador" ${sinLeer ? '' : 'hidden'}>${sinLeer}</span></button>`
      : '<span class="hueco"></span>';

    if (!info.atras) {   // pantallas principales: logo + campana
      return `<div class="barra"><span class="marca"><span class="caja-logo">${Componentes.logoPatitas()}</span>
        <span>${CONFIG.marca.parte1}<b>${CONFIG.marca.parte2}</b></span></span>${campana}</div>`;
    }
    return `<div class="barra">
        <button class="icono-boton" data-accion="atras" aria-label="Atrás">${Componentes.icono('atras')}</button>
        <h1>${info.titulo}</h1>${campana}
      </div>${info.paso ? Componentes.pasos(info) : ''}`;
  }

  // Indicador de progreso: Reserva → Recojo → En vivo → Fin
  static pasos({ paso, subpaso }) {
    const lista = CONFIG.textos.pasos.map((nombre, i) => {
      const n = i + 1;
      const clase = n < paso ? 'hecho' : n === paso ? 'activo' : '';
      return `<li class="${clase}"><span>${n < paso ? '✓' : n}</span>${nombre}</li>`;
    }).join('');
    const detalle = subpaso
      ? `<div class="subpasos">${[1, 2, 3, 4].map((n) => `<i class="${n <= subpaso ? 'on' : ''}"></i>`).join('')}</div>` : '';
    return `<ol class="pasos" aria-label="Progreso">${lista}</ol>${detalle}`;
  }

  // Tarjeta que se puede elegir (se marca con borde naranja)
  static opcion(accion, valor, elegida, contenido) {
    return `<button type="button" class="tarjeta opcion ${elegida ? 'elegida' : ''}" data-accion="${accion}" data-valor="${valor}" aria-pressed="${elegida}">${contenido}</button>`;
  }

  // Tarjeta con palanca de encendido / apagado
  static interruptor(accion, activo, titulo, detalle) {
    return `<button type="button" class="tarjeta interruptor" role="switch" aria-checked="${activo}" data-accion="${accion}">
       <span class="crece"><strong>${titulo}</strong><small>${detalle}</small></span><span class="palanca"></span></button>`;
  }

  // Círculo con la inicial del paseador
  static avatar(p) {
    return `<span class="avatar" style="background:${p.color}">${p.nombre.charAt(0)}</span>`;
  }

  // Paseos del paseador: los de CONFIG más los que hiciste con él en la app
  static totalPaseos(p) {
    return p.paseos + estado.historial.filter((h) => h.paseadorId === p.id).length;
  }

  static fichaPaseador(p, extra = '') {
    return `<span class="fila">${Componentes.avatar(p)}<span class="crece">
        <strong>${p.nombre}</strong> ${extra}
        <small>★ ${p.calificacion.toFixed(1)} · ${Componentes.totalPaseos(p)} paseos · ${p.distrito}</small>
        <span class="verificado">✔ ${CONFIG.textos.verificado}</span>
      </span></span>`;
  }

  // Detalle del precio, línea por línea
  static recibo(lineas, total) {
    return `<ul class="recibo">
      ${lineas.map((l) => `<li class="${l.clase || ''}"><span>${Formato.limpiar(l.texto)}</span><span>${Formato.soles(l.monto)}</span></li>`).join('')}
      <li class="total"><span>Total</span><span>${Formato.soles(total)}</span></li></ul>`;
  }

  // Tres datos en fila. Cada uno: [valor, nombre, id opcional para actualizarlo]
  static cifras(datos) {
    return `<div class="cifras">${datos.map(([valor, nombre, id]) =>
      `<div><b ${id ? `id="${id}"` : ''}>${valor}</b><small>${nombre}</small></div>`).join('')}</div>`;
  }

  static tarjetaPaseoActivo() {
    const p = estado.paseoActivo;
    const paseador = Catalogo.paseador(p.paseadorId).nombre;
    const [titulo, boton] = {
      encamino: [`${paseador} va en camino`, 'Ver en el mapa'],
      puerta: [`${paseador} está en tu puerta`, `Entregar a ${p.perros}`],
      envivo: [`Paseo en vivo: ${p.perros}`, 'Ver recorrido en vivo'],
    }[p.fase];
    return `<div class="tarjeta destacada"><strong>🐕 ${Formato.limpiar(titulo)}</strong><small id="eta-tarjeta">${Paseo.resumen(p)}</small>
      <button class="boton" data-accion="abrirPaseo">${Formato.limpiar(boton)}</button></div>`;
  }

  // Botones para elegir la velocidad de la simulación
  static velocidad() {
    const actual = Reloj.factor();
    return `<div class="velocidad" role="group" aria-label="Velocidad de la simulación"><span>⏱️ Velocidad de la simulación</span>
      ${CONFIG.simulacion.velocidades.map((v) => `<button type="button" class="${v.factor === actual ? 'activo' : ''}" aria-pressed="${v.factor === actual}"
        data-accion="velocidad" data-valor="${v.factor}">${v.nombre} ×${v.factor}</button>`).join('')}</div>`;
  }

  // Botón del chat con el paseador, con el número de mensajes sin leer
  static botonChat(texto, clase = '') {
    return `<button class="boton ${clase}" data-accion="chat" data-valor="paseador">${texto}
      <span class="globo" ${estado.sinLeer ? '' : 'hidden'}>${estado.sinLeer || 0}</span></button>`;
  }

  static enlacePerfil(id) {
    return `<button type="button" class="enlace enlace-perfil" data-accion="verPaseador" data-valor="${id}">Ver perfil y reseñas</button>`;
  }

  // Botones "Síguenos": abren Instagram y TikTok fuera de la app
  static redes(titulo = CONFIG.textos.siguenos) {
    return `<div class="redes"><strong>${titulo}</strong><div class="dos">${CONFIG.redes.map((r) =>
      `<a class="red ${r.id}" href="${r.url}" target="_blank" rel="noopener">${Componentes.logoRed(r.id)}
        <span>${r.nombre}<small>${r.usuario}</small></span></a>`).join('')}</div></div>`;
  }

  // Dibujo simple del logo de cada red
  static logoRed(id) {
    const dibujos = {
      instagram: `<rect x="3" y="3" width="18" height="18" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/>
        <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.4" fill="currentColor"/>`,
      tiktok: '<path fill="currentColor" d="M14 3h3c.3 2.3 1.8 3.9 4 4.2v3c-1.5 0-2.9-.5-4-1.3v6.4a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v3.1a2.8 2.8 0 1 0 1.9 2.6z"/>',
    };
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${dibujos[id] || ''}</svg>`;
  }
}
