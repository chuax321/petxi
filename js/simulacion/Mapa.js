'use strict';
/* =====================================================================
   CLASE Mapa
   Qué hace: arma el mapa (barrio + ruta + marcadores) y lo actualiza:
   mueve al paseador, pinta el rastro, pone las paradas y mueve la cámara.
   La usan: PantallasPaseo, ReportePaseo, Seguimiento y app.js.
   El barrio lo dibuja la clase Ciudad.
   ===================================================================== */
class Mapa {
  static seguir = true;     // true: la cámara sigue al paseador · false: se ve todo el barrio
  static camara = null;     // lo que se está viendo: { x, y, ancho }
  static ZOOM = 270;        // ancho que se ve al seguir (en unidades del mapa)

  // tipo: 'llegada' (el paseador viene), 'paseo' (en vivo) o 'resumen' (ya terminó)
  static html(distrito, { tipo, paseador = null, paradas = [] }) {
    const { casa, rutaLlegada, rutaPaseo } = CONFIG.mapa;
    const vivo = tipo !== 'resumen';
    const grande = vivo ? 1 : 1.8;   // en el resumen se ve todo: los íconos se agrandan
    const rastro = { llegada: Ruta.texto(rutaLlegada), paseo: '', resumen: Ruta.texto(rutaPaseo) }[tipo];
    if (vivo) Mapa.camara = null;
    return `<div class="mapa-caja">
      <svg ${vivo ? 'id="mapa"' : ''} class="mapa" viewBox="0 0 600 540" role="img" aria-label="Mapa referencial del paseo">
        ${Ciudad.dibujar(distrito)}
        ${tipo === 'paseo' ? `<polyline class="ruta-plan" points="${Ruta.texto(rutaPaseo)}"/>` : ''}
        <polyline ${vivo ? 'id="rastro"' : ''} class="${tipo === 'llegada' ? 'ruta-llegada' : 'ruta-hecha'}" points="${rastro}"/>
        <g ${vivo ? 'id="pines"' : ''}>${Mapa.pines(paradas, grande)}</g>
        <g ${vivo ? 'id="casa"' : ''} transform="translate(${casa}) scale(${grande})">
          <circle r="13" class="pin-casa"/><text y="5" class="emoji-mapa">🏠</text></g>
        ${vivo ? Mapa.marcador(paseador, tipo === 'paseo') : ''}
      </svg>
      ${vivo ? `<span class="mapa-gps">GPS en vivo</span>
        <button class="mapa-boton" data-accion="camara">${Mapa.textoBoton()}</button>` : ''}
      <span class="mapa-escala" ${vivo ? 'id="escala"' : ''} style="width:${Mapa.anchoEscala(600)}%">100 m</span>
      <span class="mapa-nota">Mapa referencial</span>
    </div>`;
  }

  // El marcador del paseador: halo, flecha de dirección, inicial, perro y globo de actividad
  static marcador(paseador, conPerro) {
    return `<g id="marcador">
      <circle class="halo" r="16">
        <animate attributeName="r" values="15;31" dur="1.8s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0.45;0" dur="1.8s" repeatCount="indefinite"/></circle>
      <path id="rumbo" class="rumbo" d="M0 -27L8 -14H-8Z"/>
      <circle r="15" class="avatar-mapa" fill="${paseador.color}"/>
      <text y="5.5" class="inicial-mapa">${paseador.nombre.charAt(0)}</text>
      ${conPerro ? '<g transform="translate(13 11)"><circle r="10" class="pin-casa"/><text y="4.5" class="emoji-mapa chico">🐶</text></g>' : ''}
      <g id="burbuja" transform="translate(0 -34)" hidden><circle r="14" class="burbuja"/><text y="6" class="emoji-mapa grande"></text></g>
    </g>`;
  }

  // Marcas de las paradas. Cada una tiene "lugar" (0 a 1) en la ruta y un ícono.
  static pines(paradas, escala) {
    return paradas.map(({ lugar, icono }) => {
      const { x, y } = Ruta.punto(CONFIG.mapa.rutaPaseo, lugar);
      return `<g class="pin" data-x="${x}" data-y="${y}" transform="translate(${x} ${y}) scale(${escala})">
        <circle r="9"/><text y="3.5">${icono}</text></g>`;
    }).join('');
  }

  // Cuántas unidades del mapa mide un píxel de la pantalla (para que los íconos no se agranden con el zoom)
  static escala() {
    const svg = $('#mapa');
    return svg && Mapa.camara ? Mapa.camara.ancho / (svg.clientWidth || 320) : 1;
  }

  static mover({ x, y, rumbo }, { caminando, burbuja = '' }) {
    const marcador = $('#marcador');
    if (!marcador) return;
    marcador.setAttribute('transform', `translate(${x} ${y}) scale(${Mapa.escala()})`);
    $('#rumbo').setAttribute('transform', `rotate(${rumbo})`);
    $('#rumbo').style.display = caminando ? '' : 'none';
    const globo = $('#burbuja');
    globo.toggleAttribute('hidden', !burbuja);
    if (globo.lastElementChild.textContent !== burbuja) globo.lastElementChild.textContent = burbuja;
  }

  static rastro(puntos) {
    $('#rastro')?.setAttribute('points', Ruta.texto(puntos));
  }

  static mostrarParadas(paradas) {
    const grupo = $('#pines');
    if (grupo && grupo.children.length !== paradas.length) grupo.innerHTML = Mapa.pines(paradas, Mapa.escala());
  }

  // Mueve la cámara suavemente hacia { x, y, ancho }. dt = segundos desde el cuadro anterior.
  static enfocar(objetivo, dt) {
    const svg = $('#mapa');
    if (!svg) return;
    const meta = Mapa.seguir ? objetivo : { x: 300, y: 270, ancho: Ciudad.ANCHO };
    if (!Mapa.camara) Mapa.camara = { ...meta };
    else {
      const paso = 1 - Math.exp(-dt * 3);       // avanza una parte de lo que le falta
      for (const dato of ['x', 'y', 'ancho']) Mapa.camara[dato] += (meta[dato] - Mapa.camara[dato]) * paso;
    }
    const { x, y, ancho } = Mapa.camara;
    const alto = ancho * Ciudad.ALTO / Ciudad.ANCHO;
    const dentro = (valor, maximo) => Math.min(maximo, Math.max(0, valor));   // no salir del mapa
    svg.setAttribute('viewBox', `${dentro(x - ancho / 2, Ciudad.ANCHO - ancho)} ${dentro(y - alto / 2, Ciudad.ALTO - alto)} ${ancho} ${alto}`);

    const escala = Mapa.escala();
    $('#casa').setAttribute('transform', `translate(${CONFIG.mapa.casa}) scale(${escala})`);
    document.querySelectorAll('#pines .pin').forEach((pin) =>
      pin.setAttribute('transform', `translate(${pin.dataset.x} ${pin.dataset.y}) scale(${escala})`));
    $('#escala').style.width = Mapa.anchoEscala(ancho) + '%';
  }

  // Ancho de la regla de 100 m, en porcentaje del mapa
  static anchoEscala(anchoVisible) {
    return (100 / CONFIG.mapa.metrosPorUnidad / anchoVisible * 100).toFixed(1);
  }

  static textoBoton() {
    return Mapa.seguir ? '🗺️ Ver todo' : '🎯 Seguir';
  }

  static alternarCamara() {
    Mapa.seguir = !Mapa.seguir;
    const boton = $('.mapa-boton');
    if (boton) boton.textContent = Mapa.textoBoton();
  }
}
