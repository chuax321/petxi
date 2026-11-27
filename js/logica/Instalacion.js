'use strict';
/* =====================================================================
   CLASE Instalacion
   Qué hace: permite instalar la web como app en el celular y muestra
   las instrucciones. También dibuja el ícono con código.
   La usan: app.js, PantallaBienvenida y PantallaInicio.
   ===================================================================== */
class Instalacion {
  // ¿Ya se abrió desde el ícono, como app?
  static esApp() {
    return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  }

  static esIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  // Ícono de la app dibujado con código (lo usa Android y la pestaña del navegador)
  static icono(lado) {
    const lienzo = document.createElement('canvas');
    lienzo.width = lienzo.height = lado;
    const c = lienzo.getContext('2d');
    c.fillStyle = CONFIG.colores.marino;
    c.fillRect(0, 0, lado, lado);
    c.fillStyle = CONFIG.colores.azul;
    c.scale(lado / 100, lado / 100);
    const huella = Componentes.HUELLA;
    huella.posiciones.forEach(([x, y, giro]) => {
      c.save();
      c.translate(x, y); c.rotate(giro * Math.PI / 180); c.scale(.46, .46); c.translate(-50, -50);
      c.fill(new Path2D(huella.almohadilla));
      huella.dedos.forEach(([dx, dy, rx, ry, g]) => {
        c.beginPath(); c.ellipse(dx, dy, rx, ry, g * Math.PI / 180, 0, Math.PI * 2); c.fill();
      });
      c.restore();
    });
    return lienzo.toDataURL('image/png');
  }

  static agregarEnlace(rel, href) {
    const enlace = document.createElement('link');
    enlace.rel = rel;
    enlace.href = href;
    document.head.appendChild(enlace);
  }

  // "Manifiesto": lo que Android necesita para instalar la web como app
  static preparar() {
    Instalacion.agregarEnlace('icon', Instalacion.icono(64));
    const url = location.href.split(/[?#]/)[0];
    if (Instalacion.esIOS() || !url.startsWith('http')) return;    // el iPhone usa las etiquetas <meta> de index.html
    const manifiesto = {
      name: 'Petxi', short_name: 'Petxi', start_url: url, scope: new URL('./', url).href,
      display: 'standalone', orientation: 'portrait',
      background_color: CONFIG.colores.marino, theme_color: CONFIG.colores.marino,
      icons: [192, 512].map((n) => ({ src: Instalacion.icono(n), sizes: `${n}x${n}`, type: 'image/png' })),
    };
    Instalacion.agregarEnlace('manifest', 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(manifiesto)));
  }

  static verInstrucciones() {
    Ventana.abrir(`${Ventana.titulo('Instalar Petxi')}
      <strong>📱 En iPhone (Safari)</strong>
      <ol><li>Abre este link en <b>Safari</b>.</li>
        <li>Toca <b>Compartir</b> (si no lo ves, toca primero <b>⋯</b> junto a la dirección).</li>
        <li>Elige <b>Agregar a inicio</b> (o «Añadir a pantalla de inicio»).</li>
        <li>Deja activado <b>Abrir como app web</b> y toca <b>Agregar</b>.</li></ol>
      <strong>🤖 En Android (Chrome)</strong>
      <ol><li>Toca el menú <b>⋮</b>.</li><li>Elige <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.</li></ol>
      <small>La app instalada guarda sus datos aparte: regístrate desde el ícono.</small>`);
  }

  // Quita la tarjeta "Instala Petxi" de la pantalla de inicio
  static ocultarTarjeta() {
    estado.ocultarInstalar = true;
    Almacen.guardar();
    Navegacion.mostrar();
  }
}
