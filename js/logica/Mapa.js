'use strict';
/* =====================================================================
   CLASE Mapa
   Qué hace: dibuja el mapa SIMULADO (no es un mapa real, es un dibujo SVG)
   y mueve al perro por la ruta.
   La usan: PantallasPaseo, PantallasHistorial y Navegacion.
   La forma de la ruta se cambia en js/config.js → mapa.ruta.
   ===================================================================== */
class Mapa {
  static animacion = null;   // identificador de la animación en curso

  static html(distrito) {
    const parque = Catalogo.parque(distrito);
    const ruta = CONFIG.mapa.ruta;
    return `<svg class="mapa" viewBox="0 0 320 290" role="img" aria-label="Mapa simulado del recorrido">
      <rect width="320" height="290" fill="#DDE8DD"/>
      <g fill="#A9D3A0"><rect x="122" y="87" width="31" height="56" rx="6"/><rect x="167" y="87" width="31" height="56" rx="6"/></g>
      <path d="M50 0V290 M115 0V290 M160 0V290 M205 0V290 M270 0V290 M0 80H320 M0 150H320 M0 215H320 M0 245H320"
            stroke="#fff" stroke-width="13" fill="none"/>
      <g font-size="15" text-anchor="middle"><text x="137" y="121">🌳</text><text x="182" y="121">🌳</text><text x="238" y="188">🌳</text><text x="82" y="188">🏢</text></g>
      <path id="ruta" class="ruta-plan" d="${ruta}"/>
      <path id="recorrido" class="ruta-hecha" d="${ruta}"/>
      <text x="14" y="276" font-size="20">🏠</text>
      <rect x="8" y="8" width="${parque.length * 7 + 36}" height="26" rx="13" fill="#fff"/>
      <text x="18" y="26" font-size="12.5" font-weight="700" fill="#0B2540">📍 ${parque}</text>
      <g id="marcador" transform="translate(50 245)"><circle r="15"/><text y="6" text-anchor="middle" font-size="17">🐶</text></g>
    </svg>`;
  }

  // Coloca al perro según el avance: 0 = salida, 1 = llegada
  static moverPerro(avance) {
    const ruta = $('#ruta');
    if (!ruta) return;
    const largo = ruta.getTotalLength();                    // 1) longitud total de la ruta
    const punto = ruta.getPointAtLength(largo * avance);    // 2) punto (x, y) a esa distancia
    $('#marcador').setAttribute('transform', `translate(${punto.x} ${punto.y})`);  // 3) mover el perro
    const trazo = $('#recorrido');                          // 4) pintar lo ya caminado
    trazo.style.strokeDasharray = largo;
    trazo.style.strokeDashoffset = largo * (1 - avance);
  }

  // Actualiza el mapa y los datos muchas veces por segundo mientras miras "En vivo"
  static animar() {
    cancelAnimationFrame(Mapa.animacion);
    const cuadro = () => {
      const p = estado.paseoActivo;
      if (Navegacion.actual !== 'envivo' || !p) return;
      const avance = Paseo.avance(p);
      const eventos = Paseo.eventosHasta(avance);
      Mapa.moverPerro(avance);
      $('#dato-tiempo').textContent = Math.floor(avance * CONFIG.demo.minutosSimulados) + ' min';
      $('#dato-km').textContent = (avance * CONFIG.demo.kmSimulados).toFixed(1) + ' km';
      $('#dato-estado').textContent = eventos.length ? eventos[eventos.length - 1].estado : 'Paseando';
      $('#barra-avance').style.width = (avance * 100) + '%';

      const bitacora = $('#bitacora');
      if (bitacora.children.length !== eventos.length) {
        bitacora.innerHTML = eventos.map((e) => `<li><span>${Formato.limpiar(Formato.rellenar(e.texto, Paseo.datos(p)))}</span>
          <time>${Formato.hora(p.inicio + e.en * CONFIG.demo.minutosSimulados * 60000)}</time></li>`).reverse().join('');
      }
      Mapa.animacion = requestAnimationFrame(cuadro);       // repite en el siguiente cuadro
    };
    cuadro();
  }
}
