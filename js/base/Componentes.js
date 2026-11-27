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

  // Los tres datos del paseo: tiempo, distancia y estado
  static cifras(minutos, km, estadoPaseo) {
    return `<div class="cifras">
      <div><b id="dato-tiempo">${minutos} min</b><small>Tiempo</small></div>
      <div><b id="dato-km">${km} km</b><small>Distancia</small></div>
      <div><b id="dato-estado">${estadoPaseo}</b><small>Estado</small></div></div>`;
  }

  static tarjetaPaseoActivo() {
    const p = estado.paseoActivo;
    const paseador = Catalogo.paseador(p.paseadorId).nombre;
    const titulo = {
      encamino: `${paseador} va en camino`,
      recogido: `${paseador} ya recogió a ${p.perros}`,
      envivo: `Paseo en vivo: ${p.perros}`,
    }[p.fase];
    return `<div class="tarjeta destacada"><strong>🐕 ${Formato.limpiar(titulo)}</strong><small>Paseo en curso · GPS incluido</small>
      <button class="boton" data-accion="abrirPaseo">Ver paseo</button></div>`;
  }
}
