'use strict';
/* =====================================================================
   CLASE Seguimiento
   Qué hace: mientras miras el mapa en vivo, lo actualiza muchas veces por
   segundo (posición, cámara, cifras y novedades) y evita que la pantalla
   del celular se apague.
   La usan: Navegacion y app.js.
   ===================================================================== */
class Seguimiento {
  static animacion = null;   // identificador de la animación en curso
  static anterior = 0;       // momento del cuadro anterior
  static candado = null;     // permiso para mantener la pantalla encendida

  // ¿Se está viendo un mapa en vivo ahora mismo?
  static activo() {
    const fase = estado.paseoActivo?.fase;
    return (Navegacion.actual === 'recojo' && fase === 'encamino') || (Navegacion.actual === 'envivo' && fase === 'envivo');
  }

  static iniciar() {
    cancelAnimationFrame(Seguimiento.animacion);
    if (!Seguimiento.activo()) return Seguimiento.soltarPantalla();
    Seguimiento.mantenerPantalla();
    Seguimiento.anterior = performance.now();
    Seguimiento.cuadro(Seguimiento.anterior);
  }

  // Un "cuadro" de la animación; al terminar pide el siguiente
  static cuadro(ahora) {
    if (!Seguimiento.activo()) return Seguimiento.soltarPantalla();
    const dt = Math.min(0.1, Math.max(0, (ahora - Seguimiento.anterior) / 1000));
    Seguimiento.anterior = ahora;
    const p = estado.paseoActivo;
    if (p.fase === 'encamino') Seguimiento.llegada(p, dt);
    else Seguimiento.paseo(p, ahora, dt);
    Seguimiento.animacion = requestAnimationFrame(Seguimiento.cuadro);
  }

  // El paseador viene hacia tu casa
  static llegada(p, dt) {
    const total = CONFIG.simulacion.minutosLlegada * 60;
    const t = Math.min(total, Reloj.leer(p.reloj));
    const u = t / total;
    const avance = u - 0.2 * Math.sin(4 * Math.PI * u) / (4 * Math.PI);   // ritmo variable
    const ruta = CONFIG.mapa.rutaLlegada;
    const punto = Ruta.punto(ruta, avance);
    const [casaX, casaY] = CONFIG.mapa.casa;

    // La cámara encuadra al paseador y tu casa a la vez
    const ancho = Math.max(220, Math.abs(punto.x - casaX) * 1.7, Math.abs(punto.y - casaY) * 1.9);
    Mapa.enfocar({ x: (punto.x + casaX) / 2, y: (punto.y + casaY) / 2, ancho: Math.min(Ciudad.ANCHO, ancho) }, dt);
    Mapa.rastro(Ruta.desde(ruta, avance));
    Mapa.mover(punto, { caminando: u < 1 });

    const metros = Math.round(Ruta.largo(ruta) * (1 - avance) * CONFIG.mapa.metrosPorUnidad / 10) * 10;
    Seguimiento.texto('dato-llega', Formato.cronometro(total - t));
    Seguimiento.texto('dato-distancia', `${metros} m`);
    Seguimiento.texto('dato-lugar', `📍 ${Ciudad.lugar(ruta, avance, p.distrito).nombre}`);
    Seguimiento.barra(u);
  }

  // El paseo en vivo
  static paseo(p, ahora, dt) {
    const total = Recorrido.duracion();
    const t = Math.min(total, Reloj.leer(p.reloj));
    const { avance, velocidad, parada, tramo } = Recorrido.en(t);
    const ruta = CONFIG.mapa.rutaPaseo;
    const quieto = parada && t < total;
    let punto = Ruta.punto(ruta, avance);

    // En una parada el perro no está como estatua: da vueltas cortas alrededor
    if (quieto) {
      const suave = Math.max(0, Math.min(1, (t - tramo.inicio) / 20, (tramo.inicio + tramo.dura - t) / 20));
      const radio = (parada.radio || 2) * suave;
      punto = { ...punto, x: punto.x + Math.sin(ahora / 900) * radio, y: punto.y + Math.sin(ahora / 640) * radio * 0.7 };
    }
    const sucedidos = Recorrido.sucesos().slice(0, p.eventosAvisados);
    Mapa.mostrarParadas(sucedidos.filter((s) => s.lugar !== undefined));
    Mapa.enfocar({ x: punto.x, y: punto.y, ancho: Mapa.ZOOM }, dt);
    Mapa.rastro(Ruta.hasta(ruta, avance));
    Mapa.mover(punto, { caminando: !quieto && t < total, burbuja: quieto ? parada.icono : '' });

    const situacion = Recorrido.situacion(t);
    Seguimiento.texto('estado-icono', situacion.icono);
    Seguimiento.texto('dato-estado', situacion.texto);
    Seguimiento.texto('dato-lugar', `📍 ${Ciudad.lugar(ruta, avance, p.distrito).nombre}`);
    Seguimiento.texto('dato-tiempo', Formato.cronometro(t));
    Seguimiento.texto('dato-km', `${(avance * Recorrido.kmTotal()).toFixed(2)} km`);
    Seguimiento.texto('dato-velocidad', `${velocidad.toFixed(1)} km/h`);
    Seguimiento.barra(t / total);
    Seguimiento.siguiente(p, t);
    Seguimiento.bitacora(p, sucedidos);
  }

  // "Sigue: 💧 Pausa para tomar agua, en 6 min"
  static siguiente(p, t) {
    const proximo = Recorrido.sucesos().find((s) => s.segundo > t);
    Seguimiento.texto('dato-proximo', proximo
      ? `Sigue: ${proximo.icono} ${Formato.rellenar(proximo.anuncio || proximo.texto, Paseo.datos(p))}, en ${Math.ceil((proximo.segundo - t) / 60)} min`
      : '🏠 Ya están en casa');
  }

  // Agrega arriba solo las novedades que aún no estaban en la lista
  static bitacora(p, sucedidos) {
    const lista = $('#bitacora');
    if (!lista) return;
    sucedidos.slice(lista.children.length).forEach((s) => lista.insertAdjacentHTML('afterbegin',
      `<li><span>${s.icono} ${Formato.limpiar(Formato.rellenar(s.texto, Paseo.datos(p)))}</span>
        <time>${Formato.hora(p.inicio + s.segundo * 1000)}</time></li>`));
  }

  // Cambia un texto solo si es distinto (así la pantalla trabaja menos)
  static texto(id, valor) {
    const elemento = document.getElementById(id);
    if (elemento && elemento.textContent !== valor) elemento.textContent = valor;
  }

  static barra(fraccion) {
    const barra = $('#barra-avance');
    if (barra) barra.style.width = `${(fraccion * 100).toFixed(2)}%`;
  }

  // Pide al celular que no apague la pantalla mientras miras el mapa
  static async mantenerPantalla() {
    if (Seguimiento.candado || !navigator.wakeLock) return;
    try {
      const candado = await navigator.wakeLock.request('screen');
      candado.addEventListener('release', () => { Seguimiento.candado = null; });
      if (Seguimiento.activo()) Seguimiento.candado = candado;
      else candado.release();
    } catch { /* el celular no lo permitió: no pasa nada */ }
  }

  static soltarPantalla() {
    Seguimiento.candado?.release();
    Seguimiento.candado = null;
  }
}
